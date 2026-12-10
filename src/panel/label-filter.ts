import { mountBadge, mountButton, mountSelect } from "@openchamber/sdk/ui";
import { mountLabelSelector } from "./label-selector.js";
import { addButtonIcon } from "./button-icon.js";
import { tooltip } from "./tooltips.js";

export type LabelFilter = {
  condition: "contains" | "excludes" | "empty" | "nonempty";
  selected: string[];
};

export function mountLabelFilter(root: HTMLElement, change: (filter: LabelFilter) => void) {
  const boundary = document.createElement("span");
  boundary.className = "label-filter";
  root.append(boundary);
  const triggerRoot = document.createElement("span");
  const dropdown = document.createElement("div");
  dropdown.className = "label-filter-dropdown";
  dropdown.hidden = true;
  dropdown.setAttribute("role", "region");
  dropdown.setAttribute("aria-label", "Label filter");
  const triggerHandle = mountButton(triggerRoot, {
    label: "",
    variant: "outline",
    onClick: () => {
      if (dropdown.hidden) {
        dropdown.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        place();
        trigger.focus();
      } else close(true);
    },
  });
  addButtonIcon(triggerRoot, "filter");
  const trigger = triggerRoot.querySelector("button")!;
  trigger.setAttribute("aria-label", "Labels");
  trigger.setAttribute("aria-expanded", "false");
  const countRoot = document.createElement("span");
  countRoot.className = "label-filter-count";
  countRoot.setAttribute("aria-hidden", "true");
  const count = mountBadge(countRoot, { label: "", tone: "primary" });
  countRoot.hidden = true;
  trigger.append(countRoot);
  boundary.append(triggerRoot, dropdown);
  const conditionRoot = document.createElement("div");
  conditionRoot.className = "label-filter-condition";
  const caption = document.createElement("span");
  caption.textContent = "Labels";
  const selectRoot = document.createElement("span");
  const options = [
    { id: "contains", label: "Contains" },
    { id: "excludes", label: "Does not contain" },
    { id: "empty", label: "Is empty" },
    { id: "nonempty", label: "Is not empty" },
  ];
  const condition = mountSelect(selectRoot, {
    label: "Label condition",
    options,
    value: "contains",
    onChange: (value) => change({ ...current, condition: value as LabelFilter["condition"] }),
  });
  const conditionTrigger = selectRoot.querySelector("button")!;
  selectRoot.querySelector<HTMLElement>(".oc-sdk-field-label")!.hidden = true;
  conditionRoot.append(caption, selectRoot);
  const selectorRoot = document.createElement("div");
  selectorRoot.className = "metadata-editor";
  let current: LabelFilter = { condition: "contains", selected: [] };
  let available: string[] = [];
  let query = "";
  let context: string | null = null;
  const unary = () => current.condition === "empty" || current.condition === "nonempty";
  const selector = mountLabelSelector(
    selectorRoot,
    {
      query: (value) => {
        query = value;
        paintSelector();
      },
      select: (label) => {
        change({ ...current, selected: [...current.selected, label] });
        query = "";
        selector.input.update({ value: "" });
        paintSelector();
      },
      remove: (label) => {
        change({ ...current, selected: current.selected.filter((value) => value !== label) });
      },
    },
    "Search labels",
  );
  const clearRoot = document.createElement("span");
  const clear = mountButton(clearRoot, {
    label: "Clear label filter",
    variant: "ghost",
    size: "sm",
    onClick: () => {
      change({ condition: "contains", selected: [] });
      clearRoot.querySelector("button")!.focus();
    },
  });
  dropdown.append(conditionRoot, selectorRoot, clearRoot);
  function paintSelector() {
    const focused = selector.editor.contains(document.activeElement)
      ? document.activeElement
      : null;
    selectorRoot.hidden = unary();
    selector.update({
      selected: current.selected,
      available,
      query,
      disabled: false,
      editing: true,
      emptyMessage: "No matching labels",
    });
    if (focused && !focused.isConnected && !dropdown.hidden) conditionTrigger.focus();
  }
  function close(restoreFocus = false) {
    if (dropdown.hidden) return;
    if (conditionTrigger.getAttribute("aria-expanded") === "true") conditionTrigger.click();
    dropdown.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    query = "";
    selector.input.update({ value: "" });
    paintSelector();
    if (restoreFocus) trigger.focus();
  }
  function place() {
    if (!dropdown.hidden) {
      dropdown.style.maxHeight = `${Math.max(0, innerHeight - boundary.getBoundingClientRect().bottom - 12)}px`;
      // The trigger sits before section controls; keep its wider picker inside the panel gutter.
      const right = boundary.getBoundingClientRect().right;
      const edge = Math.min(innerWidth - 16, Math.max(right, dropdown.offsetWidth + 16));
      dropdown.style.right = `${right - edge}px`;
    }
  }
  const onPointer = (event: PointerEvent) => {
    // A selected option can be removed during activation. Classify its original event path.
    const path = event.composedPath();
    if (!path.includes(boundary)) close();
    else if (
      event.button === 0 &&
      !path.some(
        (node) =>
          node instanceof HTMLElement &&
          node.matches('button, input, textarea, a[href], [tabindex], [contenteditable="true"]'),
      )
    )
      // Non-focusable inside surfaces must not move focus to the body and trigger dismissal.
      event.preventDefault();
  };
  const onFocus = (event: FocusEvent) => {
    if (!event.composedPath().includes(boundary)) close();
  };
  const onFocusOut = (event: FocusEvent) => {
    if (event.relatedTarget instanceof Node && boundary.contains(event.relatedTarget)) return;
    // Selector updates move removed-control focus to the condition trigger before this check.
    queueMicrotask(() => {
      if (!boundary.contains(document.activeElement)) close();
    });
  };
  const onKey = (event: KeyboardEvent) => {
    // SDK condition-menu Escape is handled before the event reaches this boundary.
    if (event.key !== "Escape" || event.defaultPrevented || dropdown.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    close(true);
  };
  boundary.addEventListener("keydown", onKey);
  boundary.addEventListener("focusout", onFocusOut);
  // Preserve typing focus without cancelling WebKit's touch-generated click.
  selector.editor.addEventListener("mousedown", (event) => {
    if (event.button === 0 && (event.target as Element).closest("button")) event.preventDefault();
  });
  selector.control.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      const first = selector.editor.querySelector<HTMLButtonElement>(
        ".metadata-suggestions button",
      );
      first?.click();
    }
  });
  document.addEventListener("pointerdown", onPointer, true);
  document.addEventListener("focusin", onFocus, true);
  window.addEventListener("resize", place);
  return {
    close,
    update(filter: LabelFilter, labels: string[], nextContext: string | null) {
      if (context !== nextContext) close();
      context = nextContext;
      const conditionChanged = current.condition !== filter.condition;
      current = filter;
      available = labels;
      if (conditionChanged) condition.update({ value: current.condition });
      countRoot.hidden = !unary() && !current.selected.length;
      count.update({ label: unary() ? "•" : String(current.selected.length) });
      const conditionLabel = options.find((option) => option.id === current.condition)!.label;
      const description = unary()
        ? conditionLabel
        : `${conditionLabel}, ${current.selected.length} ${current.selected.length === 1 ? "label" : "labels"} selected`;
      tooltip(trigger, `Labels: ${description}`);
      place();
      trigger.setAttribute("aria-description", description);
      paintSelector();
    },
    dispose() {
      document.removeEventListener("pointerdown", onPointer, true);
      document.removeEventListener("focusin", onFocus, true);
      window.removeEventListener("resize", place);
      boundary.removeEventListener("keydown", onKey);
      boundary.removeEventListener("focusout", onFocusOut);
      condition.dispose();
      selector.dispose();
      clear.dispose();
      count.dispose();
      triggerHandle.dispose();
      boundary.remove();
    },
  };
}
