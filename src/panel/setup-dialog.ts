import { mountButton } from "@openchamber/sdk/ui";
import { ServiceRequestError, type Client, type Scope } from "./client.js";
import type { Notify } from "./presentation.js";

export function mountSetupDialog(
  root: HTMLElement,
  client: Client,
  callbacks: {
    notify: Notify;
    current: () => string | null;
    scope: () => Scope | null;
    ready: (directory: string) => void;
  },
) {
  const dialog = document.createElement("dialog");
  const title = document.createElement("h2");
  title.id = "setup-title";
  title.textContent = "Set up OpenSpec?";
  dialog.setAttribute("aria-labelledby", title.id);
  const description = document.createElement("p");
  let message = "";
  let lastNotice = "";
  const actions = document.createElement("div");
  actions.className = "create-actions";
  const cancelRoot = document.createElement("span");
  const confirmRoot = document.createElement("span");
  const retryRoot = document.createElement("span");
  let target: string | null = null;
  let targetScope: Scope | null = null;
  let pending = false;
  let disposed = false;
  const unresolved = new Set<string>();
  const cancel = mountButton(cancelRoot, {
    label: "Cancel",
    size: "sm",
    variant: "secondary",
    onClick: () => {
      if (!pending) dialog.close();
    },
  });
  const confirm = mountButton(confirmRoot, {
    label: "Set up",
    size: "sm",
    onClick: () => {
      if (target && !pending && !unresolved.has(target)) void setup(target);
    },
  });
  const retry = mountButton(retryRoot, {
    label: "Retry read",
    size: "sm",
    variant: "secondary",
    onClick: () => {
      if (target && !pending) void reconcile(target);
    },
  });
  actions.append(cancelRoot, retryRoot, confirmRoot);
  dialog.append(title, description, actions);
  root.append(dialog);
  dialog.addEventListener("cancel", (event) => {
    if (pending) event.preventDefault();
  });
  function paint() {
    confirmRoot.hidden = !!target && unresolved.has(target);
    retryRoot.hidden = !target || !unresolved.has(target);
    confirm.update({ loading: pending });
    retry.update({ disabled: pending });
    cancel.update({ disabled: pending });
    if (message !== lastNotice) {
      lastNotice = message;
      if (message) callbacks.notify("error", message);
    }
  }
  async function reconcile(origin: string) {
    pending = true;
    paint();
    try {
      await client.list(origin, targetScope?.root, targetScope?.planning);
      if (targetScope && (await client.skills(targetScope)).location === "none")
        throw new Error("No OpenSpec skills were found.");
      unresolved.delete(origin);
      if (!disposed && callbacks.current() === origin) {
        dialog.close();
        callbacks.ready(origin);
      }
    } catch (caught) {
      unresolved.add(origin);
      if (!disposed && target === origin && callbacks.current() === origin)
        message = `Setup outcome is unresolved. Retry the read of the original project. ${caught instanceof Error ? caught.message : ""}`;
    } finally {
      pending = false;
      if (!disposed) paint();
    }
  }
  async function setup(origin: string) {
    pending = true;
    message = "";
    paint();
    try {
      await client.setup(origin, targetScope);
      if (!disposed && callbacks.current() === origin) {
        dialog.close();
        callbacks.ready(origin);
      }
    } catch (caught) {
      if (caught instanceof ServiceRequestError && caught.outcome !== "unknown") {
        if (!disposed && target === origin && callbacks.current() === origin)
          message = caught.message;
      } else {
        unresolved.add(origin);
        await reconcile(origin);
      }
    } finally {
      pending = false;
      if (!disposed) paint();
    }
  }
  return {
    open() {
      target = callbacks.current();
      targetScope = callbacks.scope();
      if (!target || dialog.open) return;
      description.textContent = targetScope
        ? `Install OpenCode skills for the saved workflows in ${target}. The CLI may install skills for your account. This leaves the openspec folder unchanged.`
        : `Create openspec/ in ${target}, with a config file, changes folder and specs folder, and install OpenCode skills. The CLI may install skills for your account.`;
      message = unresolved.has(target)
        ? "The previous setup outcome is unresolved. Read the original project before another attempt."
        : "";
      paint();
      dialog.showModal();
      cancelRoot.querySelector("button")!.focus();
    },
    update() {
      if (target && (callbacks.current() !== target || callbacks.scope() !== targetScope)) {
        dialog.close();
        target = null;
      }
    },
    dispose() {
      disposed = true;
      dialog.close();
      cancel.dispose();
      confirm.dispose();
      retry.dispose();
      dialog.remove();
    },
  };
}
