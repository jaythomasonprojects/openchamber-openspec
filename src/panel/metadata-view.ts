import { mountButton, mountTextField } from "@openchamber/sdk/ui";
import type { Metadata } from "../contracts.js";
import { mountAreaBadges } from "./area-badges.js";
import { tooltip } from "./tooltips.js";
import { fieldLabelRow, mountIconButton, type Notify } from "./presentation.js";
import { mountLabelSelector } from "./label-selector.js";

export type MetadataField = "goal" | "labels";
export type MetadataState = Metadata & {
  key: string;
  readOnly: boolean;
  disabled: boolean;
  canGenerate: boolean;
  suggestions: string[];
  save: (field: MetadataField, value: string | string[]) => Promise<Metadata>;
  generate: (field: MetadataField) => Promise<Metadata>;
};

export function mountMetadata(root: HTMLElement, notify: Notify) {
  const fieldsRoot = document.createElement("div");
  fieldsRoot.className = "field-group";
  root.append(fieldsRoot);
  let current: MetadataState | null = null;
  let restoringFocus = false;
  const nativeSizing = CSS.supports("field-sizing", "content");
  const fields = new Map<
    MetadataField,
    {
      editor: HTMLElement;
      display: HTMLElement;
      wandRoot: HTMLElement;
      wand: ReturnType<typeof mountButton>;
      input: ReturnType<typeof mountTextField>;
      control: HTMLInputElement | HTMLTextAreaElement;
      areas?: ReturnType<typeof mountAreaBadges>;
      selector?: ReturnType<typeof mountLabelSelector>;
      editing: boolean;
      pending: boolean;
      draft: string;
      labels: string[];
      original: string;
      generation: number;
    }
  >();
  for (const field of ["goal", "labels"] as const) {
    const inputRoot = document.createElement("div");
    inputRoot.className = "metadata-editor";
    fieldsRoot.append(inputRoot);
    const selector =
      field === "labels"
        ? mountLabelSelector(inputRoot, {
            query: (text) => {
              fields.get("labels")!.draft = text;
              paintChoices();
            },
            select: addLabel,
            remove: (label) => {
              begin("labels");
              const entry = fields.get("labels")!;
              if (!entry.editing) return;
              entry.labels = entry.labels.filter((value) => value !== label);
              paintChoices();
              entry.control.focus();
            },
          })
        : undefined;
    const input =
      selector?.input ??
      mountTextField(inputRoot, {
        label: field === "goal" ? "Goal" : "Labels",
        value: "",
        multiline: field === "goal",
        rows: 1,
        onChange: (text) => {
          fields.get(field)!.draft = text;
          if (field === "goal") sizeGoal();
          else paintChoices();
        },
      });
    const control = inputRoot.querySelector<HTMLInputElement | HTMLTextAreaElement>(
      "input, textarea",
    )!;
    control.setAttribute("aria-label", field === "goal" ? "Goal" : "Add label");
    const sdkField = inputRoot.querySelector<HTMLElement>(".oc-sdk-field")!;
    const editor = selector?.editor ?? sdkField;
    const display = document.createElement("div");
    const areas = field === "labels" ? mountAreaBadges(display) : undefined;
    const wandRoot = document.createElement("span");
    const wand = mountIconButton(
      wandRoot,
      "wand",
      `Generate ${field} with your small model`,
      () => void generate(field),
    );
    fieldLabelRow(inputRoot, wandRoot);
    inputRoot.append(display);
    const entry = {
      editor,
      display,
      wandRoot,
      wand,
      input,
      control,
      areas,
      selector,
      editing: false,
      pending: false,
      draft: "",
      labels: [] as string[],
      original: "",
      generation: 0,
    };
    fields.set(field, entry);
    control.addEventListener("focus", () => {
      if (!restoringFocus) begin(field);
      if (field === "goal") sizeGoal();
    });
    control.addEventListener("beforeinput", () => begin(field));
    editor.addEventListener("click", (event) => {
      const target = event.target as Element;
      // Escape retains input focus, so clicking it again must also reopen editing.
      if (!target.closest("button")) begin(field);
      if (!target.closest("button, input, textarea")) control.focus();
    });
    editor.addEventListener("pointerdown", (event) => {
      // Keep the input focused until a chip or suggestion's click has applied its draft change.
      if (event.button === 0 && (event.target as Element).closest("button")) event.preventDefault();
    });
    editor.addEventListener("keydown", (event) => {
      if (event.isComposing) return;
      if (event.key === "Enter" && event.target === control) begin(field);
      if (!entry.editing) return;
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        end(field);
      } else if (event.key === "Enter" && event.target === control) {
        event.preventDefault();
        if (field === "labels") addLabel(entry.draft);
        else void save(field);
      }
    });
    editor.addEventListener("focusout", (event) => {
      if (event.relatedTarget instanceof Node && editor.contains(event.relatedTarget)) return;
      queueMicrotask(() => {
        if (field === "goal") sizeGoal();
        if (entry.editing && !editor.contains(document.activeElement)) void save(field);
      });
    });
  }
  function sizeGoal() {
    const control = fields.get("goal")!.control;
    if (!control.getClientRects().length) return;
    if (nativeSizing) return;
    control.style.height = "auto";
    control.style.height = `${control.scrollHeight}px`;
  }
  let goalWidth = -1;
  const resize = nativeSizing
    ? null
    : new ResizeObserver(([entry]) => {
        if (entry.contentRect.width === goalWidth) return;
        goalWidth = entry.contentRect.width;
        sizeGoal();
      });
  resize?.observe(fields.get("goal")!.editor);
  function focus(field: MetadataField) {
    restoringFocus = true;
    fields.get(field)!.control.focus({ preventScroll: true });
    restoringFocus = false;
  }
  function end(field: MetadataField, restoreFocus = true) {
    fields.get(field)!.editing = false;
    paint(field);
    if (restoreFocus) focus(field);
  }
  function begin(field: MetadataField) {
    if (!current || current.readOnly || current.disabled) return;
    const entry = fields.get(field)!;
    if (entry.pending || entry.editing) return;
    entry.editing = true;
    entry.draft = field === "goal" ? (current.goal ?? "") : "";
    entry.labels = [...current.affectedAreas];
    entry.original = field === "goal" ? entry.draft.trim() : JSON.stringify(entry.labels);
    paint(field);
    if (field === "labels") paintChoices();
  }
  function addLabel(text: string) {
    const entry = fields.get("labels")!;
    const label = text.trim().toLowerCase();
    if (label && !entry.labels.includes(label)) entry.labels.push(label);
    entry.draft = "";
    entry.input.update({ value: "" });
    paintChoices();
    entry.control.focus();
  }
  function paintChoices() {
    const entry = fields.get("labels")!;
    const query = entry.draft.trim().toLowerCase();
    entry.selector!.update({
      selected: entry.editing ? entry.labels : (current?.affectedAreas ?? []),
      available: current?.suggestions ?? [],
      query: entry.draft,
      disabled: Boolean(current?.disabled || entry.pending),
      editing: entry.editing,
      caseSensitive: true,
      create:
        query && !entry.labels.includes(query) && !current?.suggestions.includes(query)
          ? query
          : undefined,
    });
  }
  async function save(field: MetadataField) {
    const entry = fields.get(field)!;
    if (!current || !entry.editing || entry.pending) return;
    const restoreFocus = entry.editor.contains(document.activeElement);
    const value = field === "goal" ? entry.draft.trim() : entry.labels;
    if ((typeof value === "string" ? value : JSON.stringify(value)) === entry.original) {
      end(field, restoreFocus);
      return;
    }
    const captured = current;
    const operation = ++entry.generation;
    const active = () => current?.key === captured.key && entry.generation === operation;
    entry.editing = false;
    entry.pending = true;
    paint(field);
    const unfocused = document.activeElement;
    try {
      await captured.save(field, value);
      if (active()) notify("success", `${field === "goal" ? "Goal" : "Labels"} saved.`);
    } catch (caught) {
      if (active())
        notify("error", caught instanceof Error ? caught.message : "Metadata could not be saved.");
    } finally {
      if (active()) {
        entry.pending = false;
        paint(field);
        if (
          restoreFocus &&
          (document.activeElement === unfocused || document.activeElement === document.body)
        )
          focus(field);
      }
    }
  }
  async function generate(field: MetadataField) {
    const entry = fields.get(field)!;
    if (!current || current.readOnly || current.disabled || !current.canGenerate || entry.pending)
      return;
    const captured = current;
    const operation = ++entry.generation;
    const active = () => current?.key === captured.key && entry.generation === operation;
    entry.editing = false;
    entry.pending = true;
    paint(field);
    try {
      await captured.generate(field);
      if (active())
        notify("success", `${field === "goal" ? "Goal" : "Labels"} generated and saved.`);
    } catch (caught) {
      if (active())
        notify("error", caught instanceof Error ? caught.message : "Generation failed.");
    } finally {
      if (active()) {
        entry.pending = false;
        paint(field);
      }
    }
  }
  function paint(field: MetadataField) {
    if (!current) return;
    const entry = fields.get(field)!;
    entry.editor.dataset.editing = String(entry.editing);
    entry.display.hidden = field !== "labels" || !current.readOnly;
    entry.editor.hidden = field === "labels" && current.readOnly;
    entry.wandRoot.hidden = current.readOnly;
    entry.input.update({
      value: entry.editing ? entry.draft : field === "goal" ? (current.goal ?? "") : "",
      disabled: current.disabled || entry.pending,
      placeholder: current.readOnly
        ? ""
        : field === "goal"
          ? "Empty. Click to write a goal, or use the wand."
          : "Add label...",
    });
    entry.control.readOnly = current.readOnly;
    if (field === "goal") sizeGoal();
    else if (!entry.editing) paintChoices();
    entry.areas?.update(current.affectedAreas);
    entry.wand.update({
      disabled: current.disabled || !current.canGenerate || entry.pending,
      loading: entry.pending,
    });
    tooltip(
      entry.wandRoot.querySelector("button")!,
      current.canGenerate
        ? `Generate ${field} with your small model`
        : "Write a proposal before generating metadata.",
    );
  }
  return {
    update(next: MetadataState | null) {
      if (current?.key !== next?.key) {
        for (const entry of fields.values()) {
          entry.editing = entry.pending = false;
          entry.generation++;
        }
      }
      current = next;
      if (next) {
        paint("goal");
        paint("labels");
      } else {
        for (const entry of fields.values()) {
          entry.input.update({ value: "" });
          entry.areas?.update([]);
        }
      }
    },
    dispose() {
      current = null;
      resize?.disconnect();
      for (const entry of fields.values()) {
        entry.generation++;
        if (entry.selector) entry.selector.dispose();
        else entry.input.dispose();
        entry.wand.dispose();
        entry.areas?.dispose();
      }
      fieldsRoot.remove();
    },
  };
}
