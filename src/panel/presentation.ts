import { mountBanner, mountButton, type BannerProps } from "@openchamber/sdk/ui";
import type { Skills } from "../contracts.js";
import { availableWorkflows, offeredSkills } from "./workflow.js";
import { addButtonIcon, createIcon } from "./button-icon.js";
import { tooltip } from "./tooltips.js";
import type { HostClient, ToastRequest } from "@openchamber/sdk";

export type Notify = (kind: ToastRequest["kind"], message: string) => Promise<void>;

export function createNotifier(host: Pick<HostClient, "toast">): Notify {
  return async (kind, message) => {
    if (message) await host.toast({ kind, message, persistent: kind === "error" }).catch(() => {});
  };
}

export function mountAlert(root: HTMLElement) {
  root.hidden = true;
  let banner: ReturnType<typeof mountBanner> | null = null;
  return {
    update(value: BannerProps | null) {
      root.hidden = !value;
      if (!value) return;
      if (banner) banner.update({ body: undefined, action: undefined, ...value });
      else banner = mountBanner(root, value);
      const title = root.querySelector(".oc-sdk-banner-title")!;
      title.querySelector("svg")?.remove();
      if (value.tone === "warning" || value.tone === "error")
        title.prepend(createIcon(value.tone === "warning" ? "failed" : "stop"));
      const body = root.querySelector(".oc-sdk-banner-body")!;
      // The SDK accepts strings, so add safe code nodes after its paint rather than injecting HTML.
      body.replaceChildren();
      for (const [index, part] of (value.body ?? "").split("`").entries()) {
        if (index % 2) {
          const code = document.createElement("code");
          code.textContent = part;
          body.append(code);
        } else body.append(document.createTextNode(part));
      }
    },
    dispose() {
      banner?.dispose();
      root.remove();
    },
  };
}

export function mountIconButton(
  root: HTMLElement,
  icon: Parameters<typeof addButtonIcon>[1],
  label: string,
  onClick: () => void,
) {
  root.classList.add("icon-button");
  const handle = mountButton(root, {
    label: "",
    variant: "ghost",
    size: "sm",
    onClick,
  });
  addButtonIcon(root, icon);
  const button = root.querySelector("button")!;
  button.setAttribute("aria-label", label);
  tooltip(button, label);
  return handle;
}

export function mountRefreshTime(root: HTMLElement) {
  const time = document.createElement("time");
  time.className = "refresh-time";
  time.hidden = true;
  root.append(time);
  let current: number | null = null;
  return {
    update(timestamp: number | null) {
      if (timestamp === current) return;
      current = timestamp;
      time.hidden = timestamp === null;
      if (timestamp === null) {
        time.removeAttribute("datetime");
        time.textContent = "";
        return;
      }
      const date = new Date(timestamp);
      time.dateTime = date.toISOString();
      time.textContent = `Refreshed ${date.toLocaleString([], {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })}`;
    },
  };
}

export function mountBackButton(root: HTMLElement, close: () => void) {
  root.className = "header-back";
  return mountIconButton(root, "back", "Back to changes", close);
}

let fieldId = 0;

export function fieldLabelRow(root: HTMLElement, actions: HTMLElement) {
  const field = root.querySelector<HTMLElement>(".oc-sdk-field")!;
  const caption = field.querySelector<HTMLElement>(".oc-sdk-field-label")!;
  const control = field.querySelector<HTMLInputElement | HTMLTextAreaElement>("input, textarea")!;
  control.id ||= `openspec-field-${++fieldId}`;
  const label = document.createElement("label");
  label.htmlFor = control.id;
  label.append(caption);
  const row = document.createElement("div");
  row.className = "field-label-row";
  row.append(label, actions);
  // Keep action buttons outside the SDK's implicit input label.
  root.classList.add("oc-sdk", "oc-sdk-field");
  root.prepend(row);
}

export function skillGuidance(value: Skills | null, custom?: string) {
  if (!value) return "";
  const skills = value.skills;
  const missing = offeredSkills(availableWorkflows(value)).filter(
    (skill) => !skills.includes(skill),
  );
  const core = missing.length
    ? `Missing workflow skills: ${missing.join(", ")}. Run \`openspec config profile\`, then \`openspec update\`.`
    : "";
  const extra =
    custom && !skills.includes(custom)
      ? `Missing custom skill: ${custom}. Custom config skills are not supplied by those core commands.`
      : "";
  return [core, extra].filter(Boolean).join("\n");
}
