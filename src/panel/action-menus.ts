import type { HostClient, HostDevice, JsonValue } from "@openchamber/sdk";
import { mountButton, mountMenu, type ButtonSize, type ButtonVariant } from "@openchamber/sdk/ui";
import { actionMenuSelectionTopic, decodeActionMenuSelection } from "../contracts.js";
import type { ActionMenuContent, ActionMenuRow } from "./action-menu-content.js";
import type { Notify } from "./presentation.js";
import { tooltip } from "./tooltips.js";

export type ActionMenu = Pick<ActionMenuContent, "label"> & {
  identity: string;
  items: ActionMenuRow[];
  select: (id: string) => void;
};

type Opening = {
  id: string;
  trigger: HTMLButtonElement;
  read: () => ActionMenu | null;
  content: ActionMenu;
  choices: Map<string, string>;
  stop: () => void;
};

export const visibleActionTrigger = (button: HTMLButtonElement) =>
  button.isConnected &&
  !button.disabled &&
  button.getClientRects().length > 0 &&
  getComputedStyle(button).visibility === "visible";

const signature = ({ label, identity, items }: ActionMenu) =>
  JSON.stringify([label, identity, items]);

export const sameActionMenu = (current: ActionMenu | null, captured: ActionMenu) =>
  !!current && signature(current) === signature(captured);

export type ActionMenus = ReturnType<typeof mountActionMenus>;

type TriggerProps = {
  label: string;
  name: string;
  variant: ButtonVariant;
  size: ButtonSize;
  hint?: string;
  hintMode?: "action";
  disabled?: boolean;
  formFactor?: HostDevice["formFactor"] | null;
};

export function mountActionMenu(
  root: HTMLElement,
  menus: ActionMenus,
  read: () => ActionMenu | null,
  decorate: (button: HTMLButtonElement) => void,
  initial: TriggerProps,
) {
  let props = initial;
  let trigger: HTMLButtonElement;
  let control: ReturnType<typeof mountTrigger>;
  const expanded = () => trigger.getAttribute("aria-expanded") === "true";
  const currentMenu = () => {
    const content = read();
    return (
      content && {
        ...content,
        identity: JSON.stringify([content.identity, props.formFactor]),
      }
    );
  };

  function mountTrigger() {
    const { label, variant, size, disabled } = props;
    root.classList.toggle("desktop-action-menu", props.formFactor === "desktop");
    if (props.formFactor !== "desktop") {
      const button = mountButton(root, {
        label,
        variant,
        size,
        disabled,
        onClick: () => menus.open(trigger, currentMenu),
      });
      return {
        update: ({ label, variant, size, disabled }: TriggerProps) =>
          button.update({ label, variant, size, disabled }),
        obsolete: () => false,
        dispose() {
          menus.retire(trigger);
          button.dispose();
        },
      };
    }

    let opening: { content: ActionMenu; choices: Map<string, string> } | null = null;
    let selectionEvent: MouseEvent | KeyboardEvent | null = null;
    const events = new AbortController();
    const { signal } = events;
    const current = (content: ActionMenu) =>
      visibleActionTrigger(trigger) && sameActionMenu(currentMenu(), content);
    const menu = mountMenu(root, {
      label,
      variant,
      size,
      items: [],
      onSelect: (id) => {
        const captured = opening;
        const choice = captured?.choices.get(id);
        const liveEvent = selectionEvent && selectionEvent.eventPhase !== Event.NONE;
        selectionEvent = null;
        if (!liveEvent || !captured || choice === undefined || !current(captured.content)) return;
        opening = null;
        captured.content.select(choice);
      },
    });
    const button = root.querySelector("button")!;
    const observer = new MutationObserver(() => {
      if (!expanded()) replace();
    });
    const capture = (event: MouseEvent) => {
      if (expanded()) return;
      const content = currentMenu();
      if (!content?.items.length || !visibleActionTrigger(button)) {
        event.stopImmediatePropagation();
        return;
      }
      button.focus({ preventScroll: true });
      // The SDK flips the menu when needed but doesn't shrink it to fit the chosen side.
      const anchor = button.getBoundingClientRect();
      const room = Math.max(anchor.top, window.innerHeight - anchor.bottom) - 8;
      root.style.setProperty("--action-menu-room", `${Math.max(0, room)}px`);
      const choices = new Map<string, string>();
      const items = content.items.map((item, index) => {
        if ("separator" in item) return item;
        const id = String(index);
        if (!item.disabled) choices.set(id, item.id);
        return { ...item, id };
      });
      opening = { content, choices };
      menu.update({ items });
      observer.observe(button, { attributes: true, attributeFilter: ["aria-expanded"] });
    };
    // The SDK closes before calling onSelect. Arm it only from an event in the mounted menu.
    const accept = (event: MouseEvent | KeyboardEvent) => {
      const selector = event instanceof KeyboardEvent ? '[role="menu"]' : '[role="menuitem"]';
      if (
        !expanded() ||
        !(event.target instanceof Element) ||
        !event.target.closest(selector) ||
        (event instanceof KeyboardEvent && event.key !== "Enter" && event.key !== " ")
      )
        return;
      selectionEvent = event;
    };
    root.addEventListener("click", accept, { capture: true, signal });
    root.addEventListener("keydown", accept, { capture: true, signal });
    button.addEventListener("click", capture, { capture: true, signal });
    button.addEventListener(
      "click",
      () => root.querySelector('[role="menu"]')?.setAttribute("aria-label", props.name),
      { signal },
    );
    return {
      update: ({ label, variant, size }: TriggerProps) => menu.update({ label, variant, size }),
      obsolete: () => !!opening && !current(opening.content),
      dispose() {
        opening = null;
        observer.disconnect();
        events.abort();
        menu.dispose();
      },
    };
  }

  function mount() {
    control = mountTrigger();
    trigger = root.querySelector("button")!;
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-expanded", "false");
    decorate(trigger);
    paint();
  }
  function paint() {
    trigger.disabled = !!props.disabled;
    trigger.setAttribute("aria-label", props.name);
    tooltip(trigger, props.hint ?? props.name, props.hintMode);
  }
  function replace(restoreFocus = root.contains(document.activeElement)) {
    control.dispose();
    mount();
    if (restoreFocus && visibleActionTrigger(trigger)) trigger.focus({ preventScroll: true });
  }

  mount();
  return {
    get trigger() {
      return trigger;
    },
    expanded,
    retire() {
      if (!expanded()) return;
      if (props.formFactor === "desktop") replace();
      else menus.retire(trigger);
    },
    reconcile() {
      if (control.obsolete()) replace();
    },
    update(next: Partial<TriggerProps>) {
      const previous = props;
      props = { ...props, ...next };
      const changedButton =
        previous.label !== props.label ||
        previous.variant !== props.variant ||
        previous.size !== props.size;
      if (
        (previous.formFactor === "desktop") !== (props.formFactor === "desktop") ||
        control.obsolete() ||
        (props.formFactor === "desktop" && expanded() && changedButton)
      )
        replace();
      else {
        if (changedButton || previous.disabled !== props.disabled) control.update(props);
        paint();
      }
    },
    dispose() {
      control.dispose();
      root.classList.remove("desktop-action-menu");
    },
  };
}

export function mountActionMenus(host: HostClient, notify: Notify) {
  const ownerId = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  let sequence = 0;
  let supported = false;
  let active: Opening | null = null;

  function current(opening: Opening): boolean {
    return (
      supported &&
      visibleActionTrigger(opening.trigger) &&
      sameActionMenu(opening.read(), opening.content)
    );
  }

  function retire(opening: Opening, close: boolean, focus = false) {
    if (active !== opening) return;
    active = null;
    opening.stop();
    opening.trigger.setAttribute("aria-expanded", "false");
    if (close) void host.closePopover(opening.id).catch(() => {});
    if (focus && current(opening)) opening.trigger.focus({ preventScroll: true });
  }

  function reconcile() {
    if (active && !current(active)) retire(active, true);
  }

  const offReady = host.onReady((ready) => {
    supported = ready.features?.popovers === true;
    reconcile();
  });
  const offClosed = host.onPopoverClosed(({ id, reason }) => {
    if (active?.id === id) retire(active, false, reason === "escape");
  });
  const offSelection = host.onServiceEvent(({ topic, data }) => {
    if (!active || topic !== actionMenuSelectionTopic) return;
    const opening = active;
    let selected;
    try {
      selected = decodeActionMenuSelection(data);
    } catch {
      return;
    }
    if (selected.ownerId !== ownerId || selected.openingId !== opening.id) return;
    const choice = opening.choices.get(selected.itemId);
    if (choice === undefined) return;
    const applicable = current(opening);
    retire(opening, true, applicable);
    if (applicable && current(opening)) opening.content.select(choice);
  });

  return {
    open(trigger: HTMLButtonElement, read: () => ActionMenu | null) {
      const content = read();
      if (!content?.items.length || !visibleActionTrigger(trigger)) return;
      if (active) {
        const same = active.trigger === trigger && current(active);
        retire(active, true);
        if (same) return;
      }
      if (!supported) {
        void notify("error", "Action menus require an OpenChamber host with popover support.");
        return;
      }
      trigger.focus({ preventScroll: true });
      const { x, y, width, height } = trigger.getBoundingClientRect();
      const id = `${ownerId}-${++sequence}`;
      const choices = new Map<string, string>();
      const items = content.items.map((item, index): ActionMenuRow => {
        if ("separator" in item) return item;
        const key = String(index);
        if (!item.disabled) choices.set(key, item.id);
        return { id: key, label: item.label, disabled: item.disabled ?? false };
      });
      const data: JsonValue = { ownerId, label: content.label, items };
      if (JSON.stringify(data).length > 16_000) {
        void notify("error", "The action menu is too large to open.");
        return;
      }

      const listeners = new AbortController();
      const { signal } = listeners;
      const observer = new MutationObserver(reconcile);
      const opening: Opening = {
        id,
        trigger,
        read,
        content,
        choices,
        stop: () => {
          listeners.abort();
          observer.disconnect();
        },
      };
      const dismiss = () => retire(opening, true);
      const outside = (event: Event) => {
        if (!event.composedPath().includes(trigger)) dismiss();
      };
      const escape = (event: KeyboardEvent) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        event.stopPropagation();
        retire(opening, true, true);
      };
      const anchorActivity = () => {
        if (active === opening)
          void host
            .setPopoverAnchorActive(
              id,
              trigger.matches(":hover") || document.activeElement === trigger,
            )
            .catch(() => {});
      };
      active = opening;
      trigger.setAttribute("aria-expanded", "true");
      document.addEventListener("scroll", dismiss, { capture: true, signal });
      document.addEventListener("pointerdown", outside, { capture: true, signal });
      document.addEventListener("focusin", outside, { capture: true, signal });
      window.addEventListener("keydown", escape, { capture: true, signal });
      window.addEventListener("resize", dismiss, { signal });
      for (const event of ["pointerenter", "pointerleave", "focus", "blur"])
        trigger.addEventListener(event, anchorActivity, { signal });
      observer.observe(document.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ["hidden", "style", "class", "disabled"],
      });

      void host
        .openPopover({
          id,
          anchor: { x, y, width, height },
          width: 232,
          height: Math.min(480, Math.max(48, 8 + items.length * 32)),
          side: "bottom",
          focus: true,
          data,
        })
        .then(() => {
          if (active === opening && current(opening)) anchorActivity();
          else {
            if (active === opening) retire(opening, false);
            void host.closePopover(id).catch(() => {});
          }
        })
        .catch(() => {
          if (active !== opening) return;
          const applicable = current(opening);
          retire(opening, true, applicable);
          if (applicable) void notify("error", "Could not open the action menu.");
        });
    },
    reconcile,
    retire(trigger: HTMLButtonElement) {
      if (active?.trigger === trigger) retire(active, true);
    },
    dispose() {
      if (active) retire(active, true);
      offReady();
      offClosed();
      offSelection();
    },
  };
}
