import { mountButton, mountTabs, mountTextField } from "@openchamber/sdk/ui";
import { missingWorkflowSkills, type Skills, type SkillsCheck } from "../contracts.js";
import { ServiceRequestError, type Client, type Scope } from "./client.js";
import type { createResources, ReadState } from "./resources.js";
import { mountDocumentLayout } from "./layout.js";
import { mountWorkflowButton } from "./workflow-button.js";
import { mountDocumentPanel } from "./document-panel.js";
import { addButtonIcon } from "./button-icon.js";
import { tooltip } from "./tooltips.js";
import { type ProjectAction, type Destination } from "./workflow.js";
import { mountAlert, mountBackButton, skillGuidance, type Notify } from "./presentation.js";
import releaseFeatures from "../release-features.json";
import type { ActionMenus } from "./action-menus.js";

export function mountProjectView(
  root: HTMLElement,
  client: Client,
  resources: ReturnType<typeof createResources>,
  menus: ActionMenus,
  callbacks: {
    notify: Notify;
    close: () => void;
    refresh: () => void;
    openUrl: (url: string) => void;
    skillsChanged: (scope: Scope) => Promise<void>;
  },
) {
  const layout = mountDocumentLayout(root, "project-page");
  layout.panel.id = "project-document-panel";
  layout.shell.hidden = true;
  const backRoot = document.createElement("span");
  const back = mountBackButton(backRoot, callbacks.close);
  const title = document.createElement("h1");
  const titleRow = document.createElement("div");
  titleRow.className = "detail-title-row";
  titleRow.append(backRoot, title);
  const fieldsRoot = layout.properties;
  const values = new Map<string, ReturnType<typeof mountTextField>>();
  for (const label of ["Planning root"]) {
    const target = document.createElement("div");
    fieldsRoot.append(target);
    values.set(
      label,
      mountTextField(target, { label, value: "", disabled: true, onChange: () => {} }),
    );
  }
  let activeTab: "config" | "specs" = "config";
  const tabRoot = document.createElement("nav");
  tabRoot.className = "artifact-tabs";
  tabRoot.setAttribute("aria-label", "Project artefacts");
  const tabs = mountTabs(tabRoot, {
    items: [
      { id: "config", label: "Config" },
      { id: "specs", label: "Specs", count: 0 },
    ],
    activeId: "config",
    onChange: (id) => {
      if ((id !== "config" && id !== "specs") || id === activeTab) return;
      activeTab = id;
      paintTabs();
      paintSelected();
      if (id === "config") readConfigDocument();
      layout.alignDocument();
    },
    trackBackground: true,
  });
  const notices = layout.notices;
  notices.className = "project-notices";
  const alert = mountAlert(notices);
  layout.header.append(titleRow);
  layout.toolbar.append(tabRoot);
  const empty = document.createElement("p");
  empty.className = "notice";
  const documents = document.createElement("div");
  const documentPanel = mountDocumentPanel(documents, {
    ...callbacks,
    expand: (id) => readSpec(id),
  });
  const specsPane = document.createElement("section");
  specsPane.append(empty, documents);
  const configPane = document.createElement("section");
  const configEmpty = document.createElement("p");
  configEmpty.className = "notice";
  const configDocuments = document.createElement("div");
  const configPanel = mountDocumentPanel(configDocuments, callbacks);
  configPane.append(configEmpty, configDocuments);
  layout.panel.append(configPane, specsPane);
  linkTabs();
  paintSelected();
  const refreshRoot = document.createElement("span");
  const refresh = mountButton(refreshRoot, {
    label: "",
    size: "sm",
    variant: "ghost",
    onClick: callbacks.refresh,
  });
  addButtonIcon(refreshRoot, "refresh");
  refreshRoot.querySelector("button")!.setAttribute("aria-label", "Refresh");
  tooltip(refreshRoot.querySelector("button")!, "Refresh");
  layout.utilities.append(refreshRoot);
  const configActionRoot = document.createElement("span");
  const specsActionRoot = document.createElement("span");
  if (releaseFeatures.projectAuthoring) layout.actions.append(configActionRoot, specsActionRoot);
  const configAction = releaseFeatures.projectAuthoring
    ? mountWorkflowButton(configActionRoot, menus)
    : null;
  const specsAction = releaseFeatures.projectAuthoring
    ? mountWorkflowButton(specsActionRoot, menus)
    : null;
  let scope: Scope | null = null;
  let generation = 0;
  let scopeGeneration = 0;
  let visible = false;
  let specs: ReadState<string[]> | null = null;
  let specCount = 0;
  let config: ReadState<Awaited<ReturnType<Client["projectConfig"]>>> | null = null;
  let configDocument: ReadState<Awaited<ReturnType<Client["projectConfigDocument"]>>> | null = null;
  let actionState: {
    identity: string;
    pending: (action: ProjectAction) => boolean;
    run: (action: ProjectAction, destination: Destination) => void;
  } | null = null;
  let availableSkills: Skills | null = null;
  let skillsCheck: ReadState<SkillsCheck> | null = null;
  let checkGeneration = 0;
  let syncing = false;
  let syncIssue: string | null = null;
  function readSkillsCheck() {
    if (!scope) return Promise.resolve(null);
    const captured = scope;
    const started = checkGeneration;
    const read = resources.retained(captured, "skills-check", "", () =>
      client.skillsCheck(captured),
    );
    skillsCheck = read.state;
    paintAlert();
    if (read.completion)
      void read.completion.then((state) => {
        if (scope !== captured || checkGeneration !== started) return;
        skillsCheck = state;
        paintAlert();
      });
    return read.completion ?? Promise.resolve(read.state);
  }
  async function syncSkills() {
    if (!scope || syncing) return;
    const captured = scope;
    const started = scopeGeneration;
    const current = () => scope === captured && scopeGeneration === started;
    syncing = true;
    paintAlert();
    try {
      const result = await client.sync(captured);
      if (!current()) return;
      await callbacks.skillsChanged(captured);
      if (!current()) return;
      let check: ReadState<SkillsCheck> | null;
      let observation: number;
      // Refresh replaces the evidence, not Sync. Join its retained read without starting another update.
      do {
        observation = checkGeneration;
        check = await readSkillsCheck();
        if (!current()) return;
      } while (observation !== checkGeneration);
      if (check?.error) throw check.error;
      if (!check?.value || check.pending)
        throw new Error("The current skills check could not verify Sync.");
      const stillMissing =
        !availableSkills ||
        availableSkills.location === "none" ||
        missingWorkflowSkills(availableSkills).length > 0;
      const outOfDate = !!check?.value && (check.value.global || check.value.projectFiles > 0);
      syncIssue =
        result.status !== "updated"
          ? result.message
          : stillMissing
            ? "Expected OpenSpec skills are still missing."
            : outOfDate
              ? "OpenSpec skills are still out of sync."
              : null;
      callbacks.notify(syncIssue ? "error" : "success", syncIssue ?? "OpenSpec skills synced.");
    } catch (caught) {
      if (!current()) return;
      syncIssue = caught instanceof Error ? caught.message : "Skills could not be verified.";
      const failure = syncIssue;
      if (caught instanceof ServiceRequestError && caught.outcome === "unknown") {
        try {
          await callbacks.skillsChanged(captured);
          if (current()) {
            syncIssue = `${failure} Sync outcome was uncertain. The current skills were read without repeating the update.`;
            callbacks.notify("error", syncIssue);
          }
        } catch (verification) {
          if (current()) {
            syncIssue = `${failure} Sync outcome is unresolved. ${verification instanceof Error ? verification.message : "Skills could not be verified."}`;
            callbacks.notify("error", syncIssue);
          }
        }
      } else
        callbacks.notify(
          "error",
          caught instanceof Error ? caught.message : "Skills could not be synced.",
        );
    } finally {
      if (current()) {
        syncing = false;
        paintAlert();
      }
    }
  }
  function linkTabs() {
    tabRoot.querySelectorAll<HTMLElement>('[role="tab"]').forEach((tab, index) => {
      tab.id = `project-document-tab-${index}`;
      tab.setAttribute("aria-controls", layout.panel.id);
    });
    layout.panel.setAttribute(
      "aria-labelledby",
      tabRoot.querySelector('[role="tab"][aria-selected="true"]')?.id ?? "",
    );
  }
  function paintTabs() {
    const focused = tabRoot.contains(document.activeElement);
    tabs.update({
      items: [
        { id: "config", label: "Config" },
        { id: "specs", label: "Specs", count: specCount },
      ],
      activeId: activeTab,
    });
    linkTabs();
    if (focused) tabRoot.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus();
  }
  function paintSelected() {
    configPane.hidden = activeTab !== "config";
    specsPane.hidden = activeTab !== "specs";
  }
  function paintConfigDocument() {
    const value = configDocument?.value;
    configEmpty.textContent = configDocument?.pending ? "Loading config…" : "No config yet";
    configEmpty.hidden = !!configDocument?.error || !!value?.config;
    configPanel.update(
      value?.config
        ? [
            {
              key: value.config,
              label: value.config,
              text: value.content ?? "",
              format: "text",
              hasContent: value.content !== null,
              status: configDocument?.pending ? "Loading document…" : null,
            },
          ]
        : [],
      "config",
      false,
    );
  }
  function readConfigDocument() {
    if (!scope) return;
    const captured = scope;
    const started = generation;
    const previous = configDocument?.value;
    const read = resources.retained(captured, "project-config-document", "", () =>
      client.projectConfigDocument(captured),
    );
    configDocument =
      read.state.pending && previous ? { ...read.state, value: previous } : read.state;
    paintConfigDocument();
    if (read.completion)
      void read.completion.then((state) => {
        if (scope !== captured || generation !== started) return;
        configDocument = state;
        paintConfigDocument();
      });
  }
  function paintAlert() {
    const custom =
      releaseFeatures.projectAuthoring && config?.value
        ? config.value.config === null
          ? "openspec-create-config"
          : "openspec-update-config"
        : undefined;
    const extra = skillGuidance(availableSkills?.skills ?? null, custom);
    const check = skillsCheck?.value;
    const noSkills = availableSkills?.location === "none";
    const missing = availableSkills ? missingWorkflowSkills(availableSkills) : [];
    const outOfSync =
      noSkills || missing.length > 0 || (!!check && (check.global || check.projectFiles > 0));
    const locations = check
      ? [
          check.projectFiles
            ? `${check.projectFiles} project ${check.projectFiles === 1 ? "file" : "files"}`
            : "",
          check.global ? "OpenSpec skills kept for this machine" : "",
        ]
          .filter(Boolean)
          .join(" and ")
      : "";
    const guidance = [
      noSkills
        ? "No OpenSpec skills found. OpenSpec update cannot install skills when no tools or skills are configured."
        : "",
      missing.length ? `Missing OpenSpec skills: ${missing.join(", ")}.` : "",
      outOfSync && locations
        ? `Skills are out of sync with the workflows or CLI version. Sync updates ${locations}.`
        : "",
      syncIssue,
      extra,
    ]
      .filter(Boolean)
      .join("\n");
    alert.update(
      guidance
        ? {
            tone: "warning",
            title: outOfSync ? "Skills out of sync" : "Missing skills",
            body: guidance,
            ...(outOfSync || syncIssue
              ? {
                  action: {
                    label: "Sync",
                    onClick: () => {
                      void syncSkills();
                    },
                  },
                }
              : {}),
          }
        : null,
    );
    const button = notices.querySelector("button");
    if (button) button.disabled = syncing;
  }
  function paintActions() {
    const configActionId = config?.value?.config === null ? "create config" : "update config";
    paintAlert();
    if (!configAction || !specsAction) return;
    const captured = actionState;
    for (const [control, action, hint] of [
      [
        configAction,
        configActionId,
        configActionId === "create config"
          ? "Create project planning config"
          : "Update project planning config",
      ],
      [specsAction, "generate specs", "Generate specs from implemented behaviour"],
    ] as const) {
      const label = action[0]!.toUpperCase() + action.slice(1);
      control.update({
        label,
        variant: "secondary",
        identity: `${captured?.identity}:${action}`,
        disabled:
          !scope ||
          !captured ||
          captured.pending(action) ||
          (control === configAction && (!config?.value || config.pending || !!config.error)),
        tooltip: hint,
        activate: () => captured?.run(action, "current"),
        items: [
          { id: "chat", label: "New chat" },
          { id: "worktree", label: "New worktree" },
        ],
        select: (id) => {
          if (id === "chat" || id === "worktree") captured?.run(action, id);
        },
      });
      const target = control === configAction ? configActionRoot : specsActionRoot;
      target.querySelector("button")!.setAttribute("aria-label", label);
    }
  }
  function readConfig(retry = false) {
    if (!releaseFeatures.projectAuthoring || !scope) return;
    const captured = scope;
    const started = generation;
    const read = resources.retained(
      captured,
      "project-config",
      "",
      () => client.projectConfig(captured),
      retry,
    );
    config = read.state;
    paintActions();
    if (read.completion)
      void read.completion.then((state) => {
        if (scope !== captured || generation !== started) return;
        config = state;
        paintActions();
      });
  }
  const files = new Map<
    string,
    {
      state: ReadState<string> | null;
    }
  >();
  function readSpec(id: string, retry = false) {
    if (!scope) return;
    const entry = files.get(id);
    if (!entry) return;
    const captured = scope;
    const started = generation;
    const read = resources.retained(captured, "spec", id, () => client.spec(captured, id), retry);
    entry.state = read.state;
    paintDocuments();
    if (read.completion)
      void read.completion.then((state) => {
        if (scope !== captured || generation !== started || files.get(id) !== entry) return;
        entry.state = state;
        paintDocuments();
      });
  }
  function paintDocuments() {
    documentPanel.update(
      (specs?.value ?? [...files.keys()]).map((id) => {
        const state = files.get(id)?.state;
        return {
          key: id,
          label: id,
          text: state?.value ?? "",
          format: "markdown",
          hasContent: state?.value !== null && !!state,
          status: state?.pending ? "Loading document…" : null,
        };
      }),
      "specs",
    );
  }
  function paintSpecs() {
    paintAlert();
    empty.textContent = specs?.pending ? "Loading specs…" : "No specs yet";
    empty.hidden = !!specs?.error || (!!specs?.value && specs.value.length > 0);
    const ids = new Set(specs?.value ?? (specs?.pending ? [...files.keys()] : []));
    for (const id of files.keys())
      if (!ids.has(id)) {
        files.delete(id);
      }
    for (const id of ids) {
      if (files.has(id)) continue;
      files.set(id, { state: null });
    }
    if (specCount !== ids.size) {
      specCount = ids.size;
      paintTabs();
    }
    paintDocuments();
  }
  function readSpecs(retry = false) {
    if (!scope) return;
    const captured = scope;
    const started = generation;
    const read = resources.retained(
      captured,
      "project-specs",
      "",
      () => client.specs(captured),
      retry,
    );
    specs = read.state;
    paintSpecs();
    if (read.completion)
      void read.completion.then((state) => {
        if (scope !== captured || generation !== started) return;
        specs = state;
        paintSpecs();
      });
  }
  function clear() {
    generation++;
    scopeGeneration++;
    checkGeneration++;
    skillsCheck = null;
    syncing = false;
    syncIssue = null;
    documentPanel.reset();
    configPanel.reset();
    files.clear();
    specs = null;
    config = null;
    configDocument = null;
    activeTab = "config";
    paintTabs();
    paintSelected();
  }
  return {
    update(
      next: Scope | null,
      planningRoot: string,
      skills: Skills | null,
      skillsError: string | null,
      show: boolean,
      actions: NonNullable<typeof actionState>,
    ) {
      layout.shell.hidden = !show;
      const replaced = scope !== next;
      if (replaced) {
        clear();
        scope = next;
      }
      title.textContent = show ? (next?.directory.split("/").filter(Boolean).at(-1) ?? "") : "";
      values.get("Planning root")!.update({ value: planningRoot });
      actionState = actions;
      availableSkills = skills;
      if (show && (!visible || replaced)) {
        readSpecs();
        readSkillsCheck();
        readConfig();
        if (activeTab === "config") readConfigDocument();
        for (const id of documentPanel.expanded()) readSpec(id);
      }
      visible = show;
      paintActions();
    },
    refresh() {
      syncIssue = null;
      generation++;
      specs = null;
      config = null;
      checkGeneration++;
      skillsCheck = null;
      for (const entry of files.values()) entry.state = null;
      if (visible) {
        readSpecs();
        readSkillsCheck();
        readConfig();
        if (activeTab === "config" || configDocument) readConfigDocument();
        for (const id of documentPanel.expanded()) readSpec(id);
      }
    },
    skillsChanged() {
      if (!scope) return;
      syncIssue = null;
      resources.invalidateRetained(scope, "skills-check");
      checkGeneration++;
      skillsCheck = null;
      if (visible) readSkillsCheck();
      else paintAlert();
    },
    dispose() {
      clear();
      back.dispose();
      tabs.dispose();
      alert.dispose();
      refresh.dispose();
      configAction?.dispose();
      specsAction?.dispose();
      for (const field of values.values()) field.dispose();
      layout.shell.remove();
    },
  };
}
