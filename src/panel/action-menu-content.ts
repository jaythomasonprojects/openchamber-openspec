import type { HostClient, HostReadyContext } from "@openchamber/sdk";
import { mountButton, moveListSelection, navigationKey } from "@openchamber/sdk/ui";
import { decodeActionMenuId } from "../contracts.js";
import { createClient } from "./client.js";

export type ActionMenuRow = { separator: true } | { id: string; label: string; disabled?: boolean };

export type ActionMenuContent = { ownerId: string; label: string; items: ActionMenuRow[] };

function decodeContent(value: unknown): ActionMenuContent {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Invalid action menu.");
  const { ownerId, label, items } = value as Record<string, unknown>;
  if (
    typeof label !== "string" ||
    !label.trim() ||
    label.length > 160 ||
    !Array.isArray(items) ||
    !items.length ||
    items.length > 32
  )
    throw new Error("Invalid action menu.");
  const ids = new Set<string>();
  const rows = items.map((item: unknown): ActionMenuRow => {
    if (!item || typeof item !== "object" || Array.isArray(item))
      throw new Error("Invalid action menu item.");
    const row = item as Record<string, unknown>;
    if (row.separator === true && Object.keys(row).length === 1) return { separator: true };
    const id = decodeActionMenuId(row.id);
    if (
      ids.has(id) ||
      typeof row.label !== "string" ||
      !row.label.trim() ||
      row.label.length > 160 ||
      (row.disabled !== undefined && typeof row.disabled !== "boolean")
    )
      throw new Error("Invalid action menu item.");
    ids.add(id);
    return { id, label: row.label, disabled: row.disabled === true };
  });
  return { ownerId: decodeActionMenuId(ownerId), label, items: rows };
}

export function mountActionMenuContent(
  root: HTMLElement,
  host: HostClient,
  popover: HostReadyContext["popover"],
): () => void {
  const resize = new ResizeObserver(() => {
    void host.setHeight(Math.ceil(root.getBoundingClientRect().height)).catch(() => {});
  });
  resize.observe(root);
  let content: ActionMenuContent;
  let openingId: string;
  try {
    content = decodeContent(popover?.data);
    openingId = decodeActionMenuId(popover?.id);
  } catch {
    root.textContent = "This action menu is unavailable.";
    root.setAttribute("role", "alert");
    return () => resize.disconnect();
  }

  const client = createClient(host);
  const menu = document.createElement("div");
  menu.className = "action-menu-list";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", content.label);
  menu.tabIndex = -1;
  root.append(menu);
  const items = content.items.filter((row) => "id" in row);
  const buttons = new Map<string, HTMLButtonElement>();
  const handles: ReturnType<typeof mountButton>[] = [];
  let attempted = false;
  let selected: string | null = null;

  function focusItem(id: string | null) {
    selected = id;
    for (const [key, button] of buttons) button.tabIndex = key === id ? 0 : -1;
    (id === null ? menu : buttons.get(id))?.focus();
  }

  function select(itemId: string) {
    if (attempted) return;
    attempted = true;
    for (const handle of handles) handle.update({ disabled: true });
    menu.focus({ preventScroll: true });
    // Only the live owner may close after accepting a selection from the relay.
    void client.selectActionMenu({ ownerId: content.ownerId, openingId, itemId }).catch(() => {
      const message = "Could not confirm delivery of the menu selection.";
      void host.toast({ kind: "error", message }).catch(() => {
        const alert = document.createElement("p");
        alert.setAttribute("role", "alert");
        alert.textContent = message;
        root.append(alert);
      });
    });
  }

  for (const row of content.items) {
    if ("separator" in row) {
      const separator = document.createElement("div");
      separator.setAttribute("role", "separator");
      menu.append(separator);
      continue;
    }
    const handle = mountButton(menu, {
      label: row.label,
      variant: "ghost",
      disabled: row.disabled,
      onClick: () => select(row.id),
    });
    const button = menu.lastElementChild as HTMLButtonElement;
    button.setAttribute("role", "menuitem");
    handles.push(handle);
    buttons.set(row.id, button);
  }
  const navigate = (event: KeyboardEvent) => {
    if (
      event.target === menu &&
      (event.key === "Enter" || event.key === " ") &&
      selected !== null &&
      !attempted
    ) {
      event.preventDefault();
      buttons.get(selected)?.click();
      return;
    }
    const key = navigationKey(event, "vertical");
    if (!key || attempted) return;
    event.preventDefault();
    focusItem(moveListSelection(items, selected, key));
  };
  menu.addEventListener("keydown", navigate);
  focusItem(moveListSelection(items, null, "first"));
  return () => {
    resize.disconnect();
    menu.removeEventListener("keydown", navigate);
    for (const handle of handles) handle.dispose();
    menu.remove();
  };
}
