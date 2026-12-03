import type { HostClient } from "@openchamber/sdk";
import { mountButton, mountCheckbox, mountSwitch, mountTextField } from "@openchamber/sdk/ui";
import { ServiceRequestError, type Client, type Scope } from "./client.js";
import { setTooltips, tooltip } from "./tooltips.js";
import { createNotifier, fieldLabelRow, mountAlert, mountIconButton } from "./presentation.js";
import manifest from "../../package.json";

export function mountSettings(
  root: HTMLElement,
  host: HostClient,
  client: Client,
  callbacks: { setup: () => void; skillsChanged: (scope: Scope | null) => Promise<void> },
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
  let profileGeneration = 0;
  let scope: Scope | null = null;
  let savedWorkflows: string[] = [];
  let selectedWorkflows = new Set<string>();
  let profileReady = false;
  let applying = false;
  const workflowSection = document.createElement("section");
  workflowSection.className = "settings-workflows section-stack";
  const workflowTitle = document.createElement("h3");
  workflowTitle.textContent = "Workflows";
  const workflowDescription = document.createElement("p");
  workflowDescription.textContent =
    "Choose the OpenSpec workflows your agents get. Applies to every project on this OpenChamber server.";
  const picker = document.createElement("div");
  picker.className = "workflow-picker";
  const workflowOptions = [
    ["propose", "Propose change", "Create proposal, design, and tasks from a request"],
    ["explore", "Explore ideas", "Investigate a problem before implementation"],
    ["new", "New change", "Create a new change scaffold quickly"],
    ["continue", "Continue change", "Create a change's next planning artefact"],
    ["apply", "Apply tasks", "Implement tasks from the current change"],
    ["update", "Update change", "Revise the planning artefacts of an existing change"],
    ["ff", "Fast-forward", "Create all of a change's planning artefacts in one go"],
    ["sync", "Sync specs", "Sync change artefacts with specs"],
    ["archive", "Archive change", "Finalise and archive a completed change"],
    ["bulk-archive", "Bulk archive", "Archive multiple completed changes together"],
    ["verify", "Verify change", "Run verification checks against a change"],
    ["onboard", "Onboard", "Guided onboarding flow for OpenSpec"],
  ] as const;
  const checkboxes = workflowOptions.map(([id, label, hint]) => {
    const target = document.createElement("div");
    picker.append(target);
    const handle = mountCheckbox(target, {
      label,
      checked: false,
      disabled: true,
      onChange: (checked) => {
        if (!profileReady || applying) return;
        if (checked) selectedWorkflows.add(id);
        else selectedWorkflows.delete(id);
        if (selectedWorkflows.has("archive") || selectedWorkflows.has("bulk-archive"))
          selectedWorkflows.add("sync");
        paintWorkflows();
      },
    });
    return { id, hint, target, handle };
  });
  const applyRoot = document.createElement("div");
  const apply = mountButton(applyRoot, {
    label: "Apply",
    size: "sm",
    disabled: true,
    onClick: () => {
      if (profileReady && !applying) void applyWorkflows();
    },
  });
  workflowSection.append(workflowTitle, workflowDescription, picker, applyRoot);
  function paintWorkflows() {
    const required = selectedWorkflows.has("archive") || selectedWorkflows.has("bulk-archive");
    for (const { id, hint, target, handle } of checkboxes) {
      handle.update({
        checked: selectedWorkflows.has(id),
        disabled: !profileReady || applying || (id === "sync" && required),
      });
      tooltip(
        target.querySelector("button")!,
        id === "sync" && required ? "Required by Archive" : hint,
      );
    }
    const changed =
      savedWorkflows.length !== selectedWorkflows.size ||
      savedWorkflows.some((workflow) => !selectedWorkflows.has(workflow));
    apply.update({ disabled: !profileReady || applying || !changed, loading: applying });
  }
  function acceptProfile(value: Awaited<ReturnType<Client["settingsConfig"]>>) {
    telemetry = value.enabled;
    telemetrySwitch.update({ checked: value.enabled, disabled: false });
    profileReady = value.profile !== null;
    selectedWorkflows = new Set(value.profile?.workflows ?? []);
    if (selectedWorkflows.has("archive") || selectedWorkflows.has("bulk-archive"))
      selectedWorkflows.add("sync");
    savedWorkflows = [...selectedWorkflows];
    paintWorkflows();
    if (!profileReady) notify("error", "The OpenSpec workflow profile is unavailable.");
  }
  async function applyWorkflows() {
    if (!directory) return;
    const capturedDirectory = directory;
    const capturedScope = scope;
    const submitted = [...selectedWorkflows];
    const current = () => !disposed && directory === capturedDirectory && scope === capturedScope;
    applying = true;
    paintWorkflows();
    try {
      const result = await client.workflows(capturedDirectory, submitted, capturedScope);
      if (!current()) return;
      notify(
        result.update.status === "failed" ? "error" : "success",
        result.update.status === "failed"
          ? `Workflows saved, but skills were not updated: ${result.update.message}`
          : result.update.status === "skipped"
            ? "Workflows saved."
            : "Workflows saved and skills updated.",
      );
      profileReady = false;
      await callbacks.skillsChanged(capturedScope);
      const observation = ++profileGeneration;
      const observed = await client.settingsConfig(capturedDirectory);
      if (current() && observation === profileGeneration) acceptProfile(observed);
    } catch (caught) {
      if (!current()) return;
      if (caught instanceof ServiceRequestError && caught.outcome === "unknown") {
        profileReady = false;
        selectedWorkflows = new Set(submitted);
        try {
          await callbacks.skillsChanged(capturedScope);
          const observation = ++profileGeneration;
          const observed = await client.settingsConfig(capturedDirectory);
          if (!current() || observation !== profileGeneration) return;
          acceptProfile(observed);
          const confirmed =
            savedWorkflows.length === submitted.length &&
            savedWorkflows.every((workflow) => submitted.includes(workflow));
          if (!confirmed) selectedWorkflows = new Set(submitted);
          notify(
            confirmed ? "info" : "error",
            confirmed
              ? `The current workflow profile was read after an uncertain save. ${caught.message}`
              : `Workflow save was not confirmed. Your selection was kept. ${caught.message}`,
          );
        } catch {
          if (current())
            notify(
              "error",
              `Outcome is unresolved; reopen Settings to read the profile before another attempt. ${caught.message}`,
            );
        }
      } else {
        selectedWorkflows = new Set(submitted);
        notify("error", caught instanceof Error ? caught.message : "Workflows could not be saved.");
      }
    } finally {
      applying = false;
      if (!disposed) paintWorkflows();
    }
  }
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
  body.append(project, preferences, workflowSection, aboutRoot);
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
    const profileRead = ++profileGeneration;
    alert.update(null);
    cli.update({
      value: directory ? "Loading version…" : "Select a project to read OpenSpec settings.",
    });
    telemetrySwitch.update({ disabled: true });
    profileReady = false;
    paintWorkflows();
    if (!directory) return;
    const captured = directory;
    void client.settingsConfig(captured).then(
      (value) => {
        if (started !== generation || profileRead !== profileGeneration) return;
        acceptProfile(value);
      },
      (caught: unknown) => {
        if (started === generation && profileRead === profileGeneration)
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
    update(next: string | null, setupAvailable: boolean, nextScope: Scope | null) {
      canSetup = !!next && setupAvailable;
      project.hidden = !canSetup;
      scope = nextScope;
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
      checkboxes.forEach(({ handle }) => handle.dispose());
      apply.dispose();
      cli.dispose();
      extension.dispose();
      versionLinks.forEach((link) => link.dispose());
      alert.dispose();
      close.dispose();
      dialog.remove();
    },
  };
}
