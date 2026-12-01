import { mountMenu, type MenuItem } from "@openchamber/sdk/ui";
import type { Stage } from "../model.js";
import { mountWorkflowButton } from "./workflow-button.js";
import { workflows, type Workflow, type WorkflowIntent } from "./workflow.js";

export type PrimaryIntent = WorkflowIntent;
type State = {
  id: string;
  stage: Stage;
  disabled: boolean;
  pending?: boolean;
  skills?: string[] | null;
  action: (intent: PrimaryIntent) => void;
};

export function mountPrimaryAction(
  root: HTMLElement,
  { defaultLast = false, compact = false } = {},
) {
  root.classList.add("workflow-actions");
  const controls = new Map<
    Workflow,
    { root: HTMLElement; handle: ReturnType<typeof mountWorkflowButton> }
  >();
  let state: State | null = null;
  let opened: State | null = null;
  const moreRoot = document.createElement("span");
  const more = compact
    ? mountMenu(moreRoot, {
        label: "More",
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
          const intent = workflows[captured.stage]
            .slice(1)
            .flatMap((workflow) =>
              (["current", "chat", "worktree"] as const).map(
                (destination): WorkflowIntent => `${workflow}:${destination}`,
              ),
            )
            .find((intent) => intent === id);
          if (intent) captured.action(intent);
        },
      })
    : null;
  const trigger = moreRoot.querySelector("button");
  const capture = (event: Event) => {
    if (!state || state.disabled || state.pending) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (trigger?.getAttribute("aria-expanded") !== "true") opened = state;
  };
  trigger?.addEventListener("click", capture, true);
  return {
    update(next: State) {
      state = next;
      const order = [...(compact ? workflows[next.stage].slice(0, 1) : workflows[next.stage])];
      if (defaultLast) order.push(order.shift()!);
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
        const label = workflow[0]!.toUpperCase() + workflow.slice(1);
        const hint = `Add ${label} to the current chat. Use the arrow to run it in a new chat or worktree.`;
        control.handle.update({
          label,
          variant: workflow === workflows[next.stage][0] ? "default" : "secondary",
          tooltip: hint,
          disabled: next.disabled || next.pending,
          identity: JSON.stringify([next.id, next.stage, next.action]),
          activate: () => next.action(`${workflow}:current`),
          items: [
            { id: "chat", label: "New chat", disabled: next.disabled || next.pending },
            { id: "worktree", label: "New worktree", disabled: next.disabled || next.pending },
          ],
          select: (id) => next.action(`${workflow}:${id === "chat" ? "chat" : "worktree"}`),
        });
        if (root.children[index] !== control.root)
          root.insertBefore(control.root, root.children[index] ?? null);
      }
      if (more && trigger) {
        const items: MenuItem[] = [];
        for (const workflow of workflows[next.stage].slice(1)) {
          if (items.length) items.push({ separator: true });
          const label = workflow[0]!.toUpperCase() + workflow.slice(1);
          for (const [destination, place] of [
            ["current", "current chat"],
            ["chat", "new chat"],
            ["worktree", "new worktree"],
          ] as const)
            items.push({
              id: `${workflow}:${destination}`,
              label: `${label} in ${place}`,
              disabled: next.disabled || next.pending,
            });
        }
        more.update({ items });
        trigger.disabled = next.disabled || !!next.pending;
        if (moreRoot.parentElement !== root) root.append(moreRoot);
      }
    },
    dispose() {
      state = opened = null;
      trigger?.removeEventListener("click", capture, true);
      more?.dispose();
      moreRoot.remove();
      for (const control of controls.values()) {
        control.handle.dispose();
        control.root.remove();
      }
      controls.clear();
    },
  };
}
