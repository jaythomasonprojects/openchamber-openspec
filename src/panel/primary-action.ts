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

export function mountPrimaryAction(root: HTMLElement, defaultLast = false) {
  root.classList.add("workflow-actions");
  const controls = new Map<
    Workflow,
    { root: HTMLElement; handle: ReturnType<typeof mountWorkflowButton> }
  >();
  return {
    update(next: State) {
      const order = [...workflows[next.stage]];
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
    },
    dispose() {
      for (const control of controls.values()) {
        control.handle.dispose();
        control.root.remove();
      }
      controls.clear();
    },
  };
}
