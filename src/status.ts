import { connectHost } from "@openchamber/sdk";
import { applyHostReady } from "@openchamber/sdk/ui";
import { mountStatusController } from "./panel/status-controller.js";
import { mountActionMenuContent } from "./panel/action-menu-content.js";
import { mountDevice } from "./panel/device.js";

const root = document.querySelector<HTMLElement>("#root");
if (!root) throw new Error("Status section root is missing");
const host = connectHost();
const device = mountDevice();
let mounted = false;
let disposed = false;
let unmount: (() => void) | undefined;
const offTheme = host.onReady((ready) => {
  applyHostReady(ready, document.documentElement);
  device.update(ready.device, ready.surface);
  root.style.visibility = "visible";
  if (mounted) return;
  mounted = true;
  if (ready.surface === "popover") {
    unmount = mountActionMenuContent(root, host, ready.popover);
  } else if (ready.surface === "status") {
    queueMicrotask(() => {
      if (disposed) return;
      const dispose = mountStatusController(host, root);
      let height = -1;
      const resize = new ResizeObserver(() => {
        const next = Math.ceil(root.getBoundingClientRect().height);
        if (next === height) return;
        height = next;
        void host.setHeight(next).catch(() => {});
      });
      resize.observe(root);
      unmount = () => {
        resize.disconnect();
        dispose();
      };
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
