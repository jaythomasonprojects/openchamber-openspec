import {
  mountButton,
  mountMenu,
  type ButtonSize,
  type ButtonVariant,
  type MenuItem,
} from "@openchamber/sdk/ui";
import { tooltip } from "./tooltips.js";

type Props = {
  label: string;
  variant?: ButtonVariant;
  tooltip: string;
  disabled?: boolean;
  identity: string;
  activate: () => void;
  items: MenuItem[];
  select: (id: string) => void;
};

export function mountWorkflowButton(root: HTMLElement) {
  const group = document.createElement("span");
  group.className = "workflow-button";
  const mainRoot = document.createElement("span");
  const menuRoot = document.createElement("span");
  group.append(mainRoot, menuRoot);
  root.append(group);
  let props: Props | null = null;
  let opened: Props | null = null;
  const main = mountButton(mainRoot, {
    label: "",
    size: "sm",
    onClick: () => {
      if (props && !props.disabled) props.activate();
    },
  });
  mainRoot.querySelector("button")!.classList.add("workflow-main");
  const menu = mountMenu(menuRoot, {
    label: "▾",
    size: "sm",
    items: [],
    onSelect: (id) => {
      const captured = opened;
      opened = null;
      if (!captured || props?.disabled || captured.identity !== props?.identity) return;
      captured.select(id);
    },
  });
  const arrow = menuRoot.querySelector("button")!;
  arrow.classList.add("workflow-destination");
  const capture = (event: Event) => {
    if (!props?.items.length || props.disabled) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if (arrow.getAttribute("aria-expanded") !== "true") opened = props;
  };
  arrow.addEventListener("click", capture, true);
  const labelPopup = () => {
    menuRoot
      .querySelector('[role="menu"]')
      ?.setAttribute("aria-label", `Run ${props?.label ?? ""} in`);
  };
  menuRoot.addEventListener("click", labelPopup);
  return {
    setSize(size: ButtonSize) {
      main.update({ size });
      menu.update({ size });
      // Menu props omit disabled; its native trigger repaint must retain our guard.
      arrow.disabled = !!props?.disabled;
    },
    update(next: Props) {
      props = next;
      main.update({
        label: next.label,
        variant: next.variant ?? "default",
        disabled: next.disabled,
      });
      menu.update({ variant: next.variant ?? "default", items: next.items });
      arrow.disabled = !!next.disabled;
      arrow.setAttribute("aria-label", `Run ${next.label} in`);
      tooltip(mainRoot.querySelector("button")!, next.tooltip);
      tooltip(arrow, next.tooltip);
    },
    dispose() {
      arrow.removeEventListener("click", capture, true);
      menuRoot.removeEventListener("click", labelPopup);
      menu.dispose();
      main.dispose();
      group.remove();
      props = opened = null;
    },
  };
}
