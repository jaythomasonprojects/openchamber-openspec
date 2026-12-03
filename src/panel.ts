import { connectHost } from "@openchamber/sdk";
import { applyHostReady } from "@openchamber/sdk/ui";
import { mountController } from "./panel/controller.js";
import { mountDevice } from "./panel/device.js";

const root = document.querySelector<HTMLElement>("#root");
if (!root) throw new Error("Panel root is missing");
const host = connectHost();
const device = mountDevice();
const offTheme = host.onReady((ready) => {
  applyHostReady(ready, document.documentElement);
  device.update(ready.device, ready.surface);
  document.documentElement.classList.add("oc-themed");
  root.style.visibility = "visible";
});
const unmount = mountController(host, root);
window.addEventListener(
  "pagehide",
  () => {
    offTheme();
    device.dispose();
    unmount();
    host.dispose();
  },
  { once: true },
);
