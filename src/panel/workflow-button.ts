import { mountButton, type ButtonSize, type ButtonVariant } from "@openchamber/sdk/ui";
import type { HostDevice } from "@openchamber/sdk";
import { mountActionMenu, type ActionMenus } from "./action-menus.js";
import type { ActionMenuRow } from "./action-menu-content.js";
import { tooltip } from "./tooltips.js";

type Props = {
  label: string;
  variant?: ButtonVariant;
  tooltip: string;
  disabled?: boolean;
  formFactor?: HostDevice["formFactor"] | null;
  identity: string;
  activate: () => void;
  items: ActionMenuRow[];
  select: (id: string) => void;
};

export function mountWorkflowButton(root: HTMLElement, menus: ActionMenus) {
  const group = document.createElement("span");
  group.className = "workflow-button";
  const mainRoot = document.createElement("span");
  const menuRoot = document.createElement("span");
  group.append(mainRoot, menuRoot);
  root.append(group);
  let props: Props | null = null;
  const main = mountButton(mainRoot, {
    label: "",
    size: "sm",
    onClick: () => {
      if (props && !props.disabled) props.activate();
    },
  });
  mainRoot.querySelector("button")!.classList.add("workflow-main");
  const menu = mountActionMenu(
    menuRoot,
    menus,
    () => {
      const captured = props;
      if (!captured?.items.length || captured.disabled) return null;
      return {
        label: `Run ${captured.label} in`,
        identity: captured.identity,
        items: captured.items,
        select: captured.select,
      };
    },
    (button) => button.classList.add("workflow-destination"),
    { label: "▾", name: "", size: "sm", variant: "default" },
  );
  return {
    setSize(size: ButtonSize) {
      main.update({ size });
      menu.update({ size });
    },
    update(next: Props) {
      props = next;
      main.update({
        label: next.label,
        variant: next.variant ?? "default",
        disabled: next.disabled,
      });
      menu.update({
        variant: next.variant ?? "default",
        disabled: next.disabled,
        formFactor: next.formFactor,
        name: `Run ${next.label} in`,
        hint: next.tooltip,
      });
      tooltip(mainRoot.querySelector("button")!, next.tooltip);
    },
    dispose() {
      menu.dispose();
      main.dispose();
      group.remove();
      props = null;
    },
  };
}
