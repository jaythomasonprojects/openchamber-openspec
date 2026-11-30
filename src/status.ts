import { connectHost } from "@openchamber/sdk";
import { applyHostReady } from "@openchamber/sdk/ui";
import { mountStatusController } from "./panel/status-controller.js";

const root = document.querySelector<HTMLElement>("#root");
if (!root) throw new Error("Status section root is missing");
const host = connectHost();
const offTheme = host.onReady((ready) => {
  applyHostReady(ready, document.documentElement);
  root.style.visibility = "visible";
});
const dispose = mountStatusController(host, root);
let height = -1;
const resize = new ResizeObserver(() => {
  const next = Math.ceil(root.getBoundingClientRect().height);
  if (next === height) return;
  height = next;
  void host.setHeight(next).catch(() => {});
});
resize.observe(root);
window.addEventListener(
  "pagehide",
  () => {
    resize.disconnect();
    offTheme();
    dispose();
    host.dispose();
  },
  { once: true },
);
