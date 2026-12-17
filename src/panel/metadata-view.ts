import { mountTextField } from "@openchamber/sdk/ui";
import type { Metadata } from "../contracts.js";
import { mountAreaBadges } from "./area-badges.js";
import { mountLabelSelector } from "./label-selector.js";
import { tooltip } from "./tooltips.js";
import { fieldLabelRow, mountIconButton, type Notify } from "./presentation.js";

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
  const fields = document.createElement("div");
  fields.className = "field-group";
  root.append(fields);
  let current: MetadataState | null = null;
  let editing = false;
  let restoringFocus = false;
  let draft = "";
  let original = "";
  let labelDraft: { query: string; labels: string[]; original: string } | null = null;
  const operations = {
    goal: { generation: 0, pending: false },
    labels: { generation: 0, pending: false },
  };
  const nativeSizing = CSS.supports("field-sizing", "content");
  const goalRoot = document.createElement("div");
  goalRoot.className = "metadata-editor";
  const labelsRoot = document.createElement("div");
  labelsRoot.className = "metadata-editor";
  fields.append(goalRoot, labelsRoot);
  const goalInput = mountTextField(goalRoot, {
    label: "Goal",
    value: "",
    multiline: true,
    rows: 1,
    onChange: (text) => {
      draft = text;
      sizeGoal();
    },
  });
  const goal = goalRoot.querySelector("textarea")!;
  goal.setAttribute("aria-label", "Goal");
  const wandRoots = {
    goal: document.createElement("span"),
    labels: document.createElement("span"),
  };
  const wand = (field: MetadataField) =>
    mountIconButton(wandRoots[field], "wand", `Generate ${field} with your small model`, () => {
      if (!current?.canGenerate) return;
      void run(field, (captured) => captured.generate(field), true);
    });
  const wands = { goal: wand("goal"), labels: wand("labels") };
  fieldLabelRow(goalRoot, wandRoots.goal);
  const selector = mountLabelSelector(labelsRoot, {
    query: (text) => {
      if (!labelDraft) return;
      labelDraft.query = text;
      paintLabels();
    },
    select: addLabel,
    remove: (label) => {
      const edit = beginLabels();
      if (!edit) return;
      edit.labels = edit.labels.filter((value) => value !== label);
      paintLabels();
      selector.control.focus();
    },
  });
  fieldLabelRow(labelsRoot, wandRoots.labels);
  const display = document.createElement("div");
  const areas = mountAreaBadges(display);
  labelsRoot.append(display);

  function beginLabels() {
    if (!current || current.disabled || current.readOnly || operations.labels.pending) return null;
    if (!labelDraft) {
      const labels = [...current.affectedAreas];
      labelDraft = { query: "", labels, original: JSON.stringify(labels) };
      paintLabels();
    }
    return labelDraft;
  }

  function addLabel(text: string) {
    if (!labelDraft) return;
    const label = text.trim().toLowerCase();
    if (label && !labelDraft.labels.includes(label)) labelDraft.labels.push(label);
    labelDraft.query = "";
    paintLabels();
    selector.control.focus();
  }

  function paintLabels() {
    const labels = current?.affectedAreas ?? [];
    const disabled = !current || current.disabled || operations.labels.pending;
    const { query, labels: selected } = labelDraft ?? { query: "", labels };
    const candidate = query.trim().toLowerCase();
    const available = current?.suggestions ?? [];
    selector.editor.hidden = !current || current.readOnly;
    selector.editor.dataset.editing = String(!!labelDraft);
    selector.input.update({ value: query, disabled });
    selector.update({
      selected,
      available,
      query,
      disabled,
      editing: !!labelDraft,
      caseSensitive: true,
      create:
        candidate && !selected.includes(candidate) && !available.includes(candidate)
          ? candidate
          : undefined,
    });
    display.hidden = !current?.readOnly;
    areas.update(labels);
  }

  selector.control.addEventListener("focus", () => {
    if (!restoringFocus) beginLabels();
  });
  selector.control.addEventListener("beforeinput", beginLabels);
  selector.editor.addEventListener("click", (event) => {
    const target = event.target as Element;
    if (target.closest("button") || !beginLabels()) return;
    if (!target.closest("input")) selector.control.focus();
  });
  const keepLabelFocus = (event: MouseEvent) => {
    if (event.button === 0 && !(event.target as Element).closest("input")) event.preventDefault();
  };
  selector.editor.addEventListener("pointerdown", (event) => {
    // Prevent mouse-generated blur before click; touch must keep WebKit's synthesized click.
    if (event.pointerType === "mouse") keepLabelFocus(event);
  });
  selector.editor.addEventListener("mousedown", keepLabelFocus);
  selector.editor.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Enter" && event.target === selector.control) {
      const edit = beginLabels();
      if (!edit) return;
      event.preventDefault();
      addLabel(edit.query);
    } else if (event.key === "Escape" && labelDraft) {
      event.preventDefault();
      event.stopPropagation();
      labelDraft = null;
      restoringFocus = true;
      selector.control.focus({ preventScroll: true });
      restoringFocus = false;
      paintLabels();
    }
  });
  selector.editor.addEventListener("focusout", (event) => {
    const edit = labelDraft;
    if (
      !edit ||
      (event.relatedTarget instanceof Node && selector.editor.contains(event.relatedTarget))
    )
      return;
    // An internal control can disappear during activation, with focus restored before this check.
    queueMicrotask(() => {
      if (labelDraft !== edit || selector.editor.contains(document.activeElement)) return;
      labelDraft = null;
      if (JSON.stringify(edit.labels) === edit.original) paintLabels();
      else void run("labels", (captured) => captured.save("labels", edit.labels));
    });
  });

  function sizeGoal() {
    if (nativeSizing || !goal.getClientRects().length) return;
    goal.style.height = "auto";
    goal.style.height = `${goal.scrollHeight}px`;
  }
  let goalWidth = -1;
  const resize = nativeSizing
    ? null
    : new ResizeObserver(([entry]) => {
        if (entry.contentRect.width === goalWidth) return;
        goalWidth = entry.contentRect.width;
        sizeGoal();
      });
  resize?.observe(goal);
  const focusGoal = () => {
    restoringFocus = true;
    goal.focus({ preventScroll: true });
    restoringFocus = false;
  };
  const beginGoal = () => {
    if (editing || !current || current.readOnly || current.disabled || operations.goal.pending)
      return;
    editing = true;
    draft = current.goal ?? "";
    original = draft.trim();
    paintGoal();
  };
  goal.addEventListener("click", beginGoal);
  goal.addEventListener("focus", () => {
    if (!restoringFocus) beginGoal();
    sizeGoal();
  });
  goal.addEventListener("beforeinput", beginGoal);
  const saveGoal = () => {
    if (!editing) return;
    editing = false;
    const value = draft.trim();
    if (value === original) paintGoal();
    else void run("goal", (captured) => captured.save("goal", value));
  };
  goal.addEventListener("keydown", (event) => {
    if (event.isComposing) return;
    if (event.key === "Enter") beginGoal();
    if (!editing) return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      editing = false;
      paintGoal();
      focusGoal();
    } else if (event.key === "Enter") {
      event.preventDefault();
      saveGoal();
    }
  });
  goal.addEventListener("focusout", () =>
    queueMicrotask(() => {
      sizeGoal();
      if (document.activeElement !== goal) saveGoal();
    }),
  );

  function paintGoal() {
    goalInput.update({
      value: editing ? draft : (current?.goal ?? ""),
      disabled: Boolean(current?.disabled || operations.goal.pending),
      placeholder: current?.readOnly ? "" : "Empty. Click to write a goal, or use the wand.",
    });
    goal.readOnly = current?.readOnly ?? true;
    sizeGoal();
  }
  function paint() {
    paintGoal();
    paintLabels();
    for (const field of ["goal", "labels"] as const) {
      wandRoots[field].hidden = !current || current.readOnly;
      const pending = operations[field].pending;
      wands[field].update({
        disabled: !current?.canGenerate || current.disabled || pending,
        loading: pending,
      });
      tooltip(
        wandRoots[field].querySelector("button")!,
        current?.canGenerate
          ? `Generate ${field} with your small model`
          : "Write a proposal before generating metadata.",
      );
    }
  }
  async function run(
    field: MetadataField,
    request: (captured: MetadataState) => Promise<Metadata>,
    generate = false,
  ) {
    const captured = current;
    const operation = operations[field];
    if (!captured || captured.readOnly || captured.disabled || operation.pending) return;
    const generation = ++operation.generation;
    const active = () => current?.key === captured.key && operation.generation === generation;
    const restoreFocus = field === "goal" && !generate && document.activeElement === goal;
    const title = field === "goal" ? "Goal" : "Labels";
    if (field === "goal") editing = false;
    else labelDraft = null;
    operation.pending = true;
    paint();
    const unfocused = document.activeElement;
    try {
      await request(captured);
      if (active()) void notify("success", `${title}${generate ? " generated and" : ""} saved.`);
    } catch (caught) {
      if (active())
        void notify(
          "error",
          caught instanceof Error
            ? caught.message
            : generate
              ? "Generation failed."
              : "Metadata could not be saved.",
        );
    } finally {
      if (active()) {
        operation.pending = false;
        paint();
        if (
          restoreFocus &&
          (document.activeElement === unfocused || document.activeElement === document.body)
        )
          focusGoal();
      }
    }
  }
  return {
    update(next: MetadataState | null) {
      if (current?.key !== next?.key) {
        editing = false;
        labelDraft = null;
        for (const operation of Object.values(operations)) {
          operation.generation++;
          operation.pending = false;
        }
      }
      current = next;
      if (next?.disabled || next?.readOnly) labelDraft = null;
      paint();
    },
    dispose() {
      current = null;
      labelDraft = null;
      resize?.disconnect();
      goalInput.dispose();
      areas.dispose();
      selector.dispose();
      wands.goal.dispose();
      wands.labels.dispose();
      fields.remove();
    },
  };
}
