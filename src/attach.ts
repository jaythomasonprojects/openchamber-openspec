import { connectHost } from "@openchamber/sdk";
import { applyHostReady } from "@openchamber/sdk/ui";
import { mountAttachPicker } from "./panel/attach-picker.js";

const root = document.querySelector<HTMLElement>("#root");
if (!root) throw new Error("Attach picker root is missing");
const host = connectHost();
const offTheme = host.onReady((ready) => {
  applyHostReady(ready, document.documentElement);
  root.style.visibility = "visible";
});
const dispose = mountAttachPicker(host, root);
window.addEventListener(
  "pagehide",
  () => {
    offTheme();
    dispose();
    host.dispose();
  },
  { once: true },
);
