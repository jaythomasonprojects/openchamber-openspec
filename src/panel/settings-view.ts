import type { HostClient } from "@openchamber/sdk";
import { mountButton, mountSwitch, mountTextField } from "@openchamber/sdk/ui";
import { ServiceRequestError, type Client } from "./client.js";
import { setTooltips } from "./tooltips.js";
import { createNotifier, fieldLabelRow, mountAlert, mountIconButton } from "./presentation.js";
import manifest from "../../package.json";

export function mountSettings(
  root: HTMLElement,
  host: HostClient,
  client: Client,
  callbacks: { setup: () => void },
) {
  const notify = createNotifier(host);
  const dialog = document.createElement("dialog");
  dialog.className = "settings-dialog section-stack";
  const title = document.createElement("h2");
  title.id = "settings-title";
  title.textContent = "Settings";
  dialog.setAttribute("aria-labelledby", title.id);
  const body = document.createElement("div");
  body.className = "section-stack";
  const preferences = document.createElement("div");
  preferences.className = "field-group";
  let canSetup = false;
  const project = document.createElement("section");
  project.className = "settings-project section-stack";
  project.hidden = true;
  const setupRoot = document.createElement("div");
  const setup = mountButton(setupRoot, {
    label: "Set up OpenSpec",
    size: "sm",
    onClick: () => {
      if (!canSetup) return;
      dialog.close();
      callbacks.setup();
    },
  });
  project.append(setupRoot);
  const tooltipRoot = document.createElement("div");
  let tooltips = true;
  let disposed = false;
  let tooltipGeneration = 0;
  const tooltipsSwitch = mountSwitch(tooltipRoot, {
    label: "Tooltips",
    description: "Show hints on hover. Saved in this extension.",
    checked: true,
    onChange: (enabled) => {
      const operation = ++tooltipGeneration;
      const current = () => !disposed && tooltipGeneration === operation;
      tooltips = enabled;
      setTooltips(enabled);
      tooltipsSwitch.update({ checked: enabled });
      const capturedDirectory = directory;
      void host.storage
        .set("settings:tooltips", enabled)
        .then(async () => {
          if (!capturedDirectory) return;
          try {
            await client.notifySettings(capturedDirectory, "tooltips");
          } catch (caught) {
            if (current())
              notify(
                "error",
                `Tooltips saved, but synchronisation failed: ${caught instanceof Error ? caught.message : "notification unavailable"}`,
              );
          }
        })
        .catch((caught: unknown) => {
          if (current())
            notify(
              "error",
              caught instanceof Error ? caught.message : "Tooltips could not be saved.",
            );
        });
    },
  });
  const initialTooltipGeneration = tooltipGeneration;
  void host.storage
    .get("settings:tooltips")
    .then((value) => {
      if (disposed || initialTooltipGeneration !== tooltipGeneration || typeof value !== "boolean")
        return;
      tooltips = value;
      setTooltips(value);
      tooltipsSwitch.update({ checked: value });
    })
    .catch(() => {});
  const telemetryRoot = document.createElement("div");
  tooltipRoot.querySelector("button")!.setAttribute("aria-label", "Tooltips");
  let telemetry = true;
  let directory: string | null = null;
  let generation = 0;
  const telemetrySwitch = mountSwitch(telemetryRoot, {
    label: "OpenSpec telemetry",
    description:
      "Send anonymous usage data to the OpenSpec maintainers. Environment variables such as OPENSPEC_TELEMETRY or DO_NOT_TRACK still turn it off.",
    checked: true,
    disabled: true,
    onChange: (enabled) => {
      if (!directory) return;
      const captured = directory;
      const started = generation;
      const previous = telemetry;
      let observed = true;
      telemetry = enabled;
      telemetrySwitch.update({ checked: enabled, disabled: true });
      void client
        .telemetry(captured, enabled)
        .then(
          (value) => {
            if (started !== generation) return;
            telemetry = value;
            notify("success", "Telemetry setting saved.");
          },
          async (caught: unknown) => {
            if (started !== generation) return;
            if (caught instanceof ServiceRequestError && caught.outcome === "unknown") {
              observed = false;
              try {
                const value = await client.telemetry(captured);
                if (started !== generation) return;
                telemetry = value;
                observed = true;
                notify("info", "The current telemetry setting was read after an uncertain save.");
              } catch {
                if (started === generation)
                  notify(
                    "error",
                    "Outcome is unresolved; telemetry could not be observed. Reopen settings to read it before another attempt.",
                  );
              }
              return;
            }
            telemetry = previous;
            notify(
              "error",
              caught instanceof Error ? caught.message : "Telemetry could not be saved.",
            );
          },
        )
        .finally(() => {
          if (started === generation)
            telemetrySwitch.update({ checked: telemetry, disabled: !observed });
        });
    },
  });
  const versionTitle = document.createElement("h3");
  telemetryRoot.querySelector("button")!.setAttribute("aria-label", "OpenSpec telemetry");
  versionTitle.textContent = "About";
  const aboutRoot = document.createElement("section");
  aboutRoot.className = "settings-about section-stack";
  const aboutAlert = document.createElement("div");
  aboutAlert.className = "about-alert";
  const alert = mountAlert(aboutAlert);
  const versions = document.createElement("div");
  versions.className = "field-group";
  const cliRoot = document.createElement("div");
  const extensionRoot = document.createElement("div");
  versions.append(cliRoot, extensionRoot);
  const cli = mountTextField(cliRoot, {
    label: "OpenSpec CLI",
    value: "",
    disabled: true,
    onChange: () => {},
  });
  const extension = mountTextField(extensionRoot, {
    label: "OpenChamber OpenSpec extension",
    value: manifest.version,
    disabled: true,
    onChange: () => {},
  });
  const versionLinks: ReturnType<typeof mountIconButton>[] = [];
  for (const [fieldRoot, url, name] of [
    [cliRoot, "https://github.com/Fission-AI/OpenSpec", "OpenSpec CLI on GitHub"],
    [
      extensionRoot,
      "https://github.com/jaythomasonprojects/openchamber-openspec",
      "OpenChamber OpenSpec extension on GitHub",
    ],
  ] as const) {
    const linkRoot = document.createElement("span");
    versionLinks.push(
      mountIconButton(linkRoot, "github", name, () => {
        void host.openUrl(url).catch(() => {});
      }),
    );
    fieldLabelRow(fieldRoot, linkRoot);
  }
  const closeRoot = document.createElement("span");
  const close = mountButton(closeRoot, {
    label: "Close",
    size: "sm",
    variant: "ghost",
    onClick: () => dialog.close(),
  });
  closeRoot.querySelector("button")!.setAttribute("aria-label", "Close settings");
  preferences.append(tooltipRoot, telemetryRoot);
  aboutRoot.append(versionTitle, aboutAlert, versions);
  body.append(project, preferences, aboutRoot);
  const actions = document.createElement("footer");
  actions.className = "dialog-actions";
  actions.append(closeRoot);
  dialog.append(title, body, actions);
  root.append(dialog);
  function paintVersion(value: Awaited<ReturnType<Client["settingsVersion"]>>) {
    cli.update({ value: value.version });
    const updateCommand = value.update.command;
    alert.update(
      value.update.status === "offline"
        ? { tone: "warning", title: "The update check failed." }
        : value.update.status === "available"
          ? {
              tone: "warning",
              title: "OpenSpec CLI update available",
              body: [
                value.update.latest ? `Latest: ${value.update.latest}.` : "",
                updateCommand ? `Run \`${updateCommand}\`` : "",
              ]
                .filter(Boolean)
                .join(" "),
            }
          : null,
    );
  }
  function read() {
    const started = ++generation;
    alert.update(null);
    cli.update({
      value: directory ? "Loading version…" : "Select a project to read OpenSpec settings.",
    });
    telemetrySwitch.update({ disabled: true });
    if (!directory) return;
    const captured = directory;
    void client.telemetry(captured).then(
      (value) => {
        if (started !== generation) return;
        telemetry = value;
        telemetrySwitch.update({ checked: value, disabled: false });
      },
      (caught: unknown) => {
        if (started === generation)
          notify(
            "error",
            caught instanceof Error
              ? caught.message
              : "Telemetry could not be read. Reopen settings to try again.",
          );
      },
    );
    void client.settingsVersion(captured).then(
      (value) => {
        if (started !== generation) return;
        paintVersion(value);
      },
      (caught: unknown) => {
        if (started === generation) {
          cli.update({ value: "" });
          alert.update({
            tone: "error",
            title: "The update check failed.",
            body: caught instanceof Error ? caught.message : undefined,
          });
        }
      },
    );
  }
  return {
    open() {
      read();
      tooltipsSwitch.update({ checked: tooltips });
      dialog.showModal();
      closeRoot.querySelector("button")!.focus();
    },
    update(next: string | null, setupAvailable: boolean) {
      canSetup = !!next && setupAvailable;
      project.hidden = !canSetup;
      if (directory !== next) {
        directory = next;
        generation++;
        if (dialog.open) read();
      }
    },
    dispose() {
      disposed = true;
      generation++;
      dialog.close();
      setup.dispose();
      tooltipsSwitch.dispose();
      telemetrySwitch.dispose();
      cli.dispose();
      extension.dispose();
      versionLinks.forEach((link) => link.dispose());
      alert.dispose();
      close.dispose();
      dialog.remove();
    },
  };
}
