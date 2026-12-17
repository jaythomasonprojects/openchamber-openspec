import { connectHost } from "@openchamber/sdk";
import { applyHostReady } from "@openchamber/sdk/ui";
import { mountController } from "./panel/controller.js";
import { mountDevice } from "./panel/device.js";
import { mountActionMenuContent } from "./panel/action-menu-content.js";

const root = document.querySelector<HTMLElement>("#root");
if (!root) throw new Error("Panel root is missing");
const host = connectHost();
const device = mountDevice();
let mounted = false;
let unmount: (() => void) | undefined;
let disposed = false;
const offTheme = host.onReady((ready) => {
  applyHostReady(ready, document.documentElement);
  device.update(ready.device, ready.surface);
  document.documentElement.classList.add("oc-themed");
  root.style.visibility = "visible";
  if (mounted) return;
  mounted = true;
  if (ready.surface === "popover") {
    unmount = mountActionMenuContent(root, host, ready.popover);
  } else if (ready.surface === "panel" || ready.surface === "dialog" || ready.surface === "page") {
    // Mount outside the SDK's ready-listener loop; the controller gets the normal ready replay.
    queueMicrotask(() => {
      if (!disposed) unmount = mountController(host, root);
    });
  }
});
window.addEventListener(
  "pagehide",
  () => {
    disposed = true;
    offTheme();
    device.dispose();
    unmount?.();
    host.dispose();
  },
  { once: true },
);
