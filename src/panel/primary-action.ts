import { mountMenu, type MenuItem } from "@openchamber/sdk/ui";
import type { Stage } from "../model.js";
import { mountWorkflowButton } from "./workflow-button.js";
import { addButtonIcon } from "./button-icon.js";
import { tooltip } from "./tooltips.js";
import {
  workflowDestinations,
  stageWorkflows,
  type Workflow,
  type WorkflowIntent,
} from "./workflow.js";

export type PrimaryIntent = WorkflowIntent;
type State = {
  id: string;
  stage: Stage;
  disabled: boolean;
  pending?: boolean;
  available?: ReadonlySet<Workflow> | null;
  action: (intent: PrimaryIntent) => void;
};

const actionLabel = (workflow: Workflow) =>
  workflow === "ff" ? "Fast-forward" : workflow[0]!.toUpperCase() + workflow.slice(1);

export function mountPrimaryAction(root: HTMLElement) {
  root.classList.add("workflow-actions");
  const controls = new Map<
    Workflow,
    { root: HTMLElement; handle: ReturnType<typeof mountWorkflowButton> }
  >();
  let state: State | null = null;
  let opened: State | null = null;
  const moreRoot = document.createElement("span");
  moreRoot.className = "primary-more";
  const more = mountMenu(moreRoot, {
    label: "",
    variant: "secondary",
    size: "sm",
    items: [],
    onSelect: (id) => {
      const captured = opened;
      opened = null;
      if (
        !captured ||
        !state ||
        state.disabled ||
        state.pending ||
        captured.id !== state.id ||
        captured.stage !== state.stage
      )
        return;
      const intent = stageWorkflows(captured.stage, captured.available)
        .slice(1)
        .flatMap((workflow) =>
          workflowDestinations(workflow).map(
            (destination): WorkflowIntent => `${workflow}:${destination}`,
          ),
        )
        .find((intent) => intent === id);
      if (intent) captured.action(intent);
    },
  });
  const trigger = moreRoot.querySelector("button")!;
  trigger.classList.add("workflow-more");
  addButtonIcon(moreRoot, "more");
  trigger.setAttribute("aria-label", "More");
  tooltip(trigger, "More");
  const capture = (event: Event) => {
    if (!state || state.disabled || state.pending) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (trigger.getAttribute("aria-expanded") !== "true") opened = state;
  };
  trigger.addEventListener("click", capture, true);
  let revealScrollPending = false;
  let revealedLayout = "";
  let deferred: { button: HTMLButtonElement; state: State; presentation: string } | null = null;
  const presentation = () => root.closest<HTMLElement>(".board-shell")?.dataset.presentation ?? "";
  const ownedTrigger = (target: EventTarget | null) =>
    target instanceof Element
      ? target.closest<HTMLButtonElement>(".workflow-more, .workflow-main, .workflow-destination")
      : null;
  const revealFocus = () => {
    if (getComputedStyle(root).getPropertyValue("--constrained-actions").trim() !== "1") return;
    const button = ownedTrigger(document.activeElement);
    if (!button || !root.contains(button) || !root.clientWidth) return;
    const viewport = root.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    const delta =
      box.left < viewport.left ? box.left - viewport.left : Math.max(0, box.right - viewport.right);
    const previous = root.scrollLeft;
    root.scrollLeft += delta;
    if (root.scrollLeft !== previous) revealScrollPending = true;
  };
  const deferMenu = (event: MouseEvent) => {
    const button = ownedTrigger(event.target);
    if (!revealScrollPending || !button || button.classList.contains("workflow-main")) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (state && !state.disabled && !state.pending && !button.disabled)
      deferred = { button, state, presentation: presentation() };
  };
  const scrolled = (event: Event) => {
    if (event.target !== root) return;
    revealScrollPending = false;
    const activation = deferred;
    deferred = null;
    if (
      activation &&
      activation.state === state &&
      activation.presentation === presentation() &&
      root.isConnected &&
      root.getClientRects().length &&
      root.contains(activation.button) &&
      document.activeElement === activation.button &&
      !activation.button.disabled &&
      !state?.disabled &&
      !state?.pending
    )
      // The SDK's captured scroll dismissal has run before this strip-local listener.
      activation.button.click();
  };
  const focusLeft = () => {
    deferred = null;
  };
  root.addEventListener("focusin", revealFocus);
  root.addEventListener("focusout", focusLeft);
  root.addEventListener("click", deferMenu, true);
  root.addEventListener("scroll", scrolled);
  return {
    reconcileLayout() {
      const style = getComputedStyle(root);
      const size = style.getPropertyValue("--constrained-actions").trim() === "1" ? "xs" : "sm";
      more.update({ size });
      trigger.disabled = !!state?.disabled || !!state?.pending;
      for (const control of controls.values()) control.handle.setSize(size);
      if (deferred?.presentation !== presentation()) deferred = null;
      const layout = JSON.stringify([presentation(), size, style.fontSize, root.clientWidth]);
      // Activity renders must not take back a strip the user panned away from keyboard focus.
      if (layout !== revealedLayout) {
        revealedLayout = layout;
        revealFocus();
      }
    },
    update(next: State) {
      deferred = null;
      state = next;
      const offered = stageWorkflows(next.stage, next.available);
      const order = offered.slice(0, 1);
      const hasMore = offered.length > 1;
      if (!hasMore) moreRoot.remove();
      else if (moreRoot.parentElement !== root) root.prepend(moreRoot);
      for (const [workflow, control] of controls)
        if (!order.includes(workflow)) {
          control.handle.dispose();
          control.root.remove();
          controls.delete(workflow);
        }
      for (const [index, workflow] of order.entries()) {
        let control = controls.get(workflow);
        if (!control) {
          const target = document.createElement("span");
          control = { root: target, handle: mountWorkflowButton(target) };
          controls.set(workflow, control);
        }
        const label = actionLabel(workflow);
        const destinations = workflowDestinations(workflow);
        const hint = `Add ${label} to the current chat. Use the arrow to run it in a new chat${destinations.includes("worktree") ? " or worktree" : ""}.`;
        control.handle.update({
          label,
          variant: workflow === offered[0] ? "default" : "secondary",
          tooltip: hint,
          disabled: next.disabled || next.pending,
          identity: JSON.stringify([next.id, next.stage, next.action]),
          activate: () => next.action(`${workflow}:current`),
          items: destinations
            .filter((destination) => destination !== "current")
            .map((destination) => ({
              id: destination,
              label: destination === "chat" ? "New chat" : "New worktree",
              disabled: next.disabled || next.pending,
            })),
          select: (id) => {
            const destination = destinations.find((item) => item !== "current" && item === id);
            if (destination) next.action(`${workflow}:${destination}`);
          },
        });
        const position = index + (hasMore ? 1 : 0);
        if (root.children[position] !== control.root)
          root.insertBefore(control.root, root.children[position] ?? null);
      }
      const items: MenuItem[] = [];
      for (const workflow of offered.slice(1)) {
        if (items.length) items.push({ separator: true });
        const label = actionLabel(workflow);
        for (const destination of workflowDestinations(workflow)) {
          const place = { current: "current chat", chat: "new chat", worktree: "new worktree" }[
            destination
          ];
          items.push({
            id: `${workflow}:${destination}`,
            label: `${label} in ${place}`,
            disabled: next.disabled || next.pending,
          });
        }
      }
      more.update({ items });
      trigger.disabled = next.disabled || !!next.pending;
    },
    dispose() {
      deferred = null;
      revealScrollPending = false;
      root.removeEventListener("focusin", revealFocus);
      root.removeEventListener("focusout", focusLeft);
      root.removeEventListener("click", deferMenu, true);
      root.removeEventListener("scroll", scrolled);
      state = opened = null;
      trigger.removeEventListener("click", capture, true);
      more.dispose();
      moreRoot.remove();
      for (const control of controls.values()) {
        control.handle.dispose();
        control.root.remove();
      }
      controls.clear();
    },
  };
}
