import type { HostClient } from "@openchamber/sdk";
import { mountButton, mountCheckbox, mountSwitch, mountTextField } from "@openchamber/sdk/ui";
import { ServiceRequestError, type Client, type Scope } from "./client.js";
import { setTooltips, tooltip } from "./tooltips.js";
import { createNotifier, fieldLabelRow, mountAlert, mountIconButton } from "./presentation.js";
import manifest from "../../package.json";
import { coreWorkflows } from "../contracts.js";
import { addButtonIcon } from "./button-icon.js";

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
  const extensionSection = document.createElement("section");
  extensionSection.className = "settings-extension section-stack";
  const extensionTitle = document.createElement("h3");
  extensionTitle.textContent = "Extension";
  const openSpecSection = document.createElement("section");
  openSpecSection.className = "settings-openspec section-stack";
  const openSpecTitle = document.createElement("h3");
  openSpecTitle.textContent = "OpenSpec";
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
    description: "Show hints on hover.",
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
  let telemetryReady = false;
  let telemetryGeneration = 0;
  // Profile reads share this value, but cannot settle an independent telemetry save.
  let telemetryMutation: { value: boolean } | null = null;
  let directory: string | null = null;
  let generation = 0;
  let profileGeneration = 0;
  let scope: Scope | null = null;
  let savedWorkflows: string[] = [];
  let selectedWorkflows = new Set<string>();
  let profileReady = false;
  let applying = false;
  // Reconciliation owns the submitted selection until it settles, even when newer reads win.
  let workflowFailure: { directory: string; scope: Scope | null; workflows: string[] } | null =
    null;
  const workflowSection = document.createElement("section");
  workflowSection.className = "settings-workflows section-stack";
  workflowSection.setAttribute("role", "group");
  const workflowTitle = document.createElement("div");
  workflowTitle.id = "settings-workflows-label";
  workflowTitle.className = "oc-sdk oc-sdk-field-label";
  workflowTitle.textContent = "Workflows";
  workflowSection.setAttribute("aria-labelledby", workflowTitle.id);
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
        if (!profileReady || applying || (coreWorkflows as readonly string[]).includes(id)) return;
        if (checked) selectedWorkflows.add(id);
        else selectedWorkflows.delete(id);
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
  addButtonIcon(applyRoot, "settings");
  workflowSection.append(workflowTitle, workflowDescription, picker, applyRoot);
  function paintWorkflows() {
    for (const { id, hint, target, handle } of checkboxes) {
      handle.update({
        checked: selectedWorkflows.has(id),
        disabled: !profileReady || applying || (coreWorkflows as readonly string[]).includes(id),
      });
      tooltip(target.querySelector("button")!, hint);
    }
    const changed =
      savedWorkflows.length !== selectedWorkflows.size ||
      savedWorkflows.some((workflow) => !selectedWorkflows.has(workflow));
    apply.update({ disabled: !profileReady || applying || !changed, loading: applying });
  }
  function acceptProfile(
    value: Awaited<ReturnType<Client["settingsConfig"]>>,
    telemetryRead: number,
  ) {
    if (telemetryRead === telemetryGeneration) {
      telemetryGeneration++;
      telemetry = value.enabled;
      telemetryReady = true;
      paintTelemetry();
    }
    profileReady = value.profile !== null;
    savedWorkflows = [...(value.profile?.workflows ?? [])];
    selectedWorkflows = new Set([...coreWorkflows, ...savedWorkflows]);
    if (workflowFailure?.directory === directory && workflowFailure.scope === scope) {
      const submitted = workflowFailure.workflows;
      if (
        savedWorkflows.length !== submitted.length ||
        savedWorkflows.some((workflow) => !submitted.includes(workflow))
      )
        selectedWorkflows = new Set(submitted);
    }
    paintWorkflows();
    if (!profileReady) notify("error", "The OpenSpec workflow profile is unavailable.");
  }
  async function applyWorkflows() {
    if (!directory) return;
    const capturedDirectory = directory;
    const capturedScope = scope;
    const submitted = [...selectedWorkflows];
    let saved = false;
    const current = () => !disposed && directory === capturedDirectory && scope === capturedScope;
    applying = true;
    workflowFailure = null;
    paintWorkflows();
    try {
      const result = await client.workflows(capturedDirectory, submitted, capturedScope);
      saved = true;
      if (!current()) return;
      profileReady = false;
      await callbacks.skillsChanged(capturedScope);
      if (!current()) return;
      const observation = ++profileGeneration;
      const telemetryRead = telemetryGeneration;
      const observed = await client.settingsConfig(capturedDirectory);
      if (current() && observation === profileGeneration) acceptProfile(observed, telemetryRead);
      if (!current()) return;
      notify(
        ["updated", "skipped"].includes(result.update.status) ? "success" : "error",
        result.update.status === "updated"
          ? "Workflows saved and skills updated."
          : result.update.status === "skipped"
            ? "Workflows saved."
            : result.update.status === "failed"
              ? `Workflows saved, but skills were not updated: ${result.update.message}`
              : result.update.status === "missing"
                ? `Workflows saved, but skills were not fully installed. ${result.update.message}`
                : `Workflows saved, but installation could not be verified. ${result.update.message}`,
      );
    } catch (caught) {
      if (!current()) return;
      if (saved) {
        notify(
          "error",
          `Workflows saved, but installation could not be verified. ${caught instanceof Error ? caught.message : "Refresh to read the current skills."}`,
        );
        return;
      }
      workflowFailure = {
        directory: capturedDirectory,
        scope: capturedScope,
        workflows: submitted,
      };
      selectedWorkflows = new Set(submitted);
      if (caught instanceof ServiceRequestError && caught.outcome === "unknown") {
        profileReady = false;
        notify("error", `Workflow save outcome is uncertain. ${caught.message}`);
        try {
          await callbacks.skillsChanged(capturedScope);
          if (!current()) return;
          const observation = ++profileGeneration;
          const telemetryRead = telemetryGeneration;
          const observed = await client.settingsConfig(capturedDirectory);
          if (!current() || observation !== profileGeneration) return;
          acceptProfile(observed, telemetryRead);
        } catch {
          if (current())
            notify(
              "error",
              `Outcome is unresolved; reopen Settings to read the profile before another attempt. ${caught.message}`,
            );
        }
      } else {
        notify("error", caught instanceof Error ? caught.message : "Workflows could not be saved.");
      }
    } finally {
      if (current()) workflowFailure = null;
      applying = false;
      if (!disposed) paintWorkflows();
    }
  }
  function paintTelemetry() {
    telemetrySwitch.update({
      checked: telemetryMutation?.value ?? telemetry,
      disabled: !!telemetryMutation || !telemetryReady,
    });
  }
  const telemetrySwitch = mountSwitch(telemetryRoot, {
    label: "OpenSpec telemetry",
    description:
      "Send anonymous usage data to the OpenSpec maintainers. Environment variables such as OPENSPEC_TELEMETRY or DO_NOT_TRACK still turn it off.",
    checked: true,
    disabled: true,
    onChange: (enabled) => {
      if (!directory || telemetryMutation || !telemetryReady) return;
      const captured = directory;
      const mutation = { value: enabled };
      const current = () => !disposed && directory === captured;
      telemetryGeneration++;
      telemetryMutation = mutation;
      paintTelemetry();
      void client
        .telemetry(captured, enabled)
        .then(
          (value) => {
            if (telemetryMutation === mutation) telemetryMutation = null;
            if (!current()) return;
            telemetryGeneration++;
            telemetry = value;
            telemetryReady = true;
            notify("success", "Telemetry setting saved.");
          },
          async (caught: unknown) => {
            if (telemetryMutation === mutation) telemetryMutation = null;
            if (!current()) return;
            const observation = ++telemetryGeneration;
            if (caught instanceof ServiceRequestError && caught.outcome === "unknown") {
              telemetryReady = false;
              paintTelemetry();
              try {
                const value = await client.telemetry(captured);
                if (!current() || observation !== telemetryGeneration) return;
                telemetry = value;
                telemetryReady = true;
                notify("info", "The current telemetry setting was read after an uncertain save.");
              } catch {
                if (current() && observation === telemetryGeneration)
                  notify(
                    "error",
                    "Outcome is unresolved; telemetry could not be observed. Reopen settings to read it before another attempt.",
                  );
              }
              return;
            }
            telemetryReady = true;
            notify(
              "error",
              caught instanceof Error ? caught.message : "Telemetry could not be saved.",
            );
          },
        )
        .finally(() => {
          if (telemetryMutation === mutation) telemetryMutation = null;
          if (!disposed) paintTelemetry();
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
  extensionSection.append(extensionTitle, tooltipRoot);
  openSpecSection.append(openSpecTitle, telemetryRoot, workflowSection);
  aboutRoot.append(versionTitle, aboutAlert, versions);
  body.append(project, extensionSection, openSpecSection, aboutRoot);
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
    const telemetryRead = telemetryGeneration;
    alert.update(null);
    cli.update({
      value: directory ? "Loading version…" : "Select a project to read OpenSpec settings.",
    });
    telemetryReady = false;
    paintTelemetry();
    profileReady = false;
    paintWorkflows();
    if (!directory) return;
    const captured = directory;
    void client.settingsConfig(captured).then(
      (value) => {
        if (started !== generation || profileRead !== profileGeneration) return;
        acceptProfile(value, telemetryRead);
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
      if (directory !== next || scope !== nextScope) workflowFailure = null;
      scope = nextScope;
      if (directory !== next) {
        directory = next;
        telemetryGeneration++;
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
