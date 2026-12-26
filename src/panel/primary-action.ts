import type { HostDevice } from "@openchamber/sdk";
import { mountButton } from "@openchamber/sdk/ui";
import type { Stage } from "../model.js";
import type { ActionMenuRow } from "./action-menu-content.js";
import { mountActionMenu, type ActionMenu, type ActionMenus } from "./action-menus.js";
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
  context: string;
  formFactor?: HostDevice["formFactor"] | null;
  stage: Stage;
  disabled: boolean;
  pending?: boolean;
  available?: ReadonlySet<Workflow> | null;
  action: (intent: PrimaryIntent) => void;
  untrack?: () => void;
};

const actionLabel = (workflow: Workflow) =>
  workflow === "ff" ? "Fast-forward" : workflow[0]!.toUpperCase() + workflow.slice(1);

const draftHint = (label: string) => `Prepare an unsent ${label} draft in the current chat.`;

export function mountPrimaryAction(
  root: HTMLElement,
  menus: ActionMenus,
  { combined = false } = {},
) {
  root.classList.add("workflow-actions");
  const controls = new Map<
    Workflow,
    { root: HTMLElement; handle: ReturnType<typeof mountWorkflowButton> }
  >();
  let state: State | null = null;
  let items: ActionMenuRow[] = [];
  const primaryRoot = document.createElement("span");
  const primary = combined
    ? mountButton(primaryRoot, {
        label: "",
        size: "xs",
        onClick: () => {
          if (!state || state.disabled || state.pending) return;
          const workflow = stageWorkflows(state.stage, state.available)[0];
          if (workflow) state.action(`${workflow}:current`);
        },
      })
    : null;
  const primaryButton = primaryRoot.querySelector("button");
  primaryButton?.classList.add("workflow-main");
  const moreRoot = document.createElement("span");
  moreRoot.className = "primary-more";
  let moreSize: "xs" | "sm" = combined ? "xs" : "sm";
  let revealScrollPending = false;
  let revealedLayout = "";
  let deferred: { button: HTMLButtonElement; state: State; presentation: string } | null = null;
  const presentation = () => root.closest<HTMLElement>(".board-shell")?.dataset.presentation ?? "";
  const identity = (captured: State) =>
    JSON.stringify([captured.context, captured.id, captured.stage, presentation()]);
  const readMore = (): ActionMenu | null => {
    const captured = state;
    if (!captured || captured.disabled || captured.pending) return null;
    return {
      label: "More",
      identity: identity(captured),
      items,
      select: (id) => {
        if (id === "untrack") captured.untrack?.();
        else captured.action(id as PrimaryIntent);
      },
    };
  };
  const more = mountActionMenu(
    moreRoot,
    menus,
    readMore,
    (button) => {
      button.classList.add("workflow-more");
      addButtonIcon(moreRoot, "more");
    },
    {
      label: "",
      name: "More",
      hint: "Show more actions for this change.",
      hintMode: "action",
      variant: combined ? "ghost" : "secondary",
      size: moreSize,
    },
  );
  const ownedTrigger = (target: EventTarget | null) =>
    target instanceof Element
      ? target.closest<HTMLButtonElement>(".workflow-more, .workflow-main, .workflow-destination")
      : null;
  const revealFocus = () => {
    const style = getComputedStyle(root);
    if (style.getPropertyValue("--constrained-actions").trim() !== "1") return;
    const button = ownedTrigger(document.activeElement);
    if (!button || !root.contains(button) || !root.clientWidth) return;
    const viewport = root.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    let left = viewport.left;
    let right = viewport.right;
    if (combined && button === primaryButton) {
      const clearance = Math.max(0, Math.floor((viewport.width - box.width) / 2));
      left += Math.min(parseFloat(style.paddingLeft), clearance);
      right -= Math.min(parseFloat(style.paddingRight), clearance);
    }
    const delta = box.left < left ? box.left - left : Math.max(0, box.right - right);
    const previous = root.scrollLeft;
    root.scrollLeft += delta;
    if (root.scrollLeft !== previous) revealScrollPending = true;
  };
  const deferMenu = (event: MouseEvent) => {
    const button = ownedTrigger(event.target);
    if (!button || button.disabled || button.classList.contains("workflow-main")) return;
    button.focus({ preventScroll: true });
    if (!revealScrollPending) return;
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
      // Captured scroll dismissal has run before this strip-local listener.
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
      const size =
        combined || style.getPropertyValue("--constrained-actions").trim() === "1" ? "xs" : "sm";
      moreSize = size;
      more.update({ size });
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
      const order = combined ? [] : offered.slice(0, 1);
      const first = offered[0];
      const hasMore = (combined && !!first) || offered.length > 1 || !!next.untrack;
      if (primary && first) {
        if (primaryRoot.parentElement !== root) root.prepend(primaryRoot);
        const label = actionLabel(first);
        primary.update({ label, disabled: next.disabled || next.pending });
        if (primaryButton) tooltip(primaryButton, draftHint(label), "action");
      } else primaryRoot.remove();
      if (!hasMore) moreRoot.remove();
      else if (moreRoot.parentElement !== root) {
        if (combined) root.append(moreRoot);
        else root.prepend(moreRoot);
      }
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
          control = { root: target, handle: mountWorkflowButton(target, menus) };
          controls.set(workflow, control);
        }
        const label = actionLabel(workflow);
        const destinations = workflowDestinations(workflow).filter((item) => item !== "current");
        const items = destinations.map((destination) => ({
          id: destination,
          label: destination === "chat" ? "New chat" : "New worktree",
          disabled: next.disabled || next.pending,
        }));
        control.handle.update({
          label,
          variant: workflow === offered[0] ? "default" : "secondary",
          tooltip: draftHint(label),
          destinationHint: `Choose where to run ${label}: ${items.map((item) => item.label.toLowerCase()).join(" or ")}.`,
          disabled: next.disabled || next.pending,
          formFactor: next.formFactor,
          identity: identity(next),
          activate: () => next.action(`${workflow}:current`),
          items,
          select: (id) => {
            const destination = destinations.find((item) => item === id);
            if (destination) next.action(`${workflow}:${destination}`);
          },
        });
        const position = index + (hasMore ? 1 : 0);
        if (root.children[position] !== control.root)
          root.insertBefore(control.root, root.children[position] ?? null);
      }
      items = [];
      for (const [index, workflow] of offered.entries()) {
        if (index === 0 && !combined) continue;
        const destinations = workflowDestinations(workflow).filter(
          (destination) => index !== 0 || destination !== "current",
        );
        if (!destinations.length) continue;
        if (items.length) items.push({ separator: true });
        const label = actionLabel(workflow);
        for (const destination of destinations) {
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
      if (next.untrack) {
        if (items.length) items.push({ separator: true });
        items.push({
          id: "untrack",
          label: "Untrack in this chat",
          disabled: next.disabled || next.pending,
        });
      }
      more.update({ formFactor: next.formFactor, disabled: next.disabled || next.pending });
    },
    dispose() {
      deferred = null;
      revealScrollPending = false;
      root.removeEventListener("focusin", revealFocus);
      root.removeEventListener("focusout", focusLeft);
      root.removeEventListener("click", deferMenu, true);
      root.removeEventListener("scroll", scrolled);
      state = null;
      primary?.dispose();
      primaryRoot.remove();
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
