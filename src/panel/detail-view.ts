import { mountBadge, mountButton, mountTabs } from "@openchamber/sdk/ui";
import type { HostDevice } from "@openchamber/sdk";
import { documentKey, type Task } from "../contracts.js";
import type { DerivedChange } from "../model.js";
import type { ReadState } from "./resources.js";
import { mountDocumentPanel } from "./document-panel.js";
import { mountTasksView } from "./tasks-view.js";
import { stageLabel, type Workflow } from "./workflow.js";
import { mountPrimaryAction, type PrimaryIntent } from "./primary-action.js";
import { addButtonIcon } from "./button-icon.js";
import { documentFormat } from "./document-renderer.js";
import { mountDocumentLayout } from "./layout.js";
import { tooltip } from "./tooltips.js";
import { mountActivity, type Activity } from "./activity.js";
import { mountMetadata, type MetadataState } from "./metadata-view.js";
import { mountBackButton, mountRefreshTime, type Notify } from "./presentation.js";
import type { ActionMenus } from "./action-menus.js";

export type DetailState = {
  actionContext: string;
  formFactor: HostDevice["formFactor"] | null;
  change: DerivedChange;
  selectedArtifact: string;
  activeView: "document" | "tasks";
  files: Map<string, ReadState<string>>;
  tasks: ReadState<Task[]> | null;
  unavailable: boolean;
  loading: boolean;
  refreshedAt: number | null;
  refreshError: string | null;
  pending?: boolean;
  archived?: boolean;
  available?: ReadonlySet<Workflow> | null;
  activity?: Activity | null;
  openSession?: (id: string) => void;
  metadata: MetadataState;
  primaryAction: (intent: PrimaryIntent) => void;
  untrack?: () => void;
};

const tones = {
  planning: "neutral",
  ready: "info",
  progress: "primary",
  complete: "success",
} as const;
const artifactLabels: Record<string, string> = {
  proposal: "Proposal",
  specs: "Specs",
  design: "Design",
  tasks: "Tasks",
};
const readiness = {
  done: "Written",
  ready: "Ready to write",
  blocked: "Blocked",
  skipped: "Skipped",
} as const;
const tabId = (id: string) => `artifact:${id}`;
const fallbackId = "tasks:fallback";

export function taskArtifact(change: DerivedChange): string | null {
  return change.artifacts.some((artifact) => artifact.id === "tasks") ? "tasks" : null;
}

export function mountDetailView(
  root: HTMLElement,
  menus: ActionMenus,
  callbacks: {
    notify: Notify;
    close: () => void;
    copyName: () => void;
    selectArtifact: (artifact: string) => void;
    selectTasks: () => void;
    action: (intent: PrimaryIntent) => void;
    delete: () => void;
    refresh: () => void;
    openUrl: (url: string) => void;
  },
) {
  const layout = mountDocumentLayout(root, "detail");
  const { shell, header } = layout;
  shell.hidden = true;
  header.classList.add("detail-header");
  const content = layout.content;
  content.classList.add("detail-content");
  const titleRow = document.createElement("div");
  titleRow.className = "detail-title-row";
  const backRoot = document.createElement("span");
  const back = mountBackButton(backRoot, callbacks.close);
  tooltip(backRoot.querySelector("button")!, "Back to changes", "action");
  const title = document.createElement("h1");
  title.id = "change-detail-title";
  shell.setAttribute("aria-labelledby", title.id);
  const titleGroup = document.createElement("div");
  titleGroup.className = "detail-title-group";
  const nameGroup = document.createElement("div");
  nameGroup.className = "detail-name-group title-name-row";
  const copyRoot = document.createElement("span");
  copyRoot.className = "detail-copy";
  const copy = mountButton(copyRoot, {
    label: "",
    variant: "ghost",
    size: "sm",
    onClick: callbacks.copyName,
  });
  const copyButton = copyRoot.querySelector("button")!;
  copyButton.setAttribute("aria-label", "Copy change name");
  tooltip(copyButton, "Copy change name", "action");
  addButtonIcon(copyRoot, "copy");
  nameGroup.append(title, copyRoot);
  titleGroup.append(nameGroup);
  titleRow.append(backRoot, titleGroup);
  const headingActions = document.createElement("div");
  headingActions.className = "detail-heading-actions";
  const refreshRoot = document.createElement("span");
  refreshRoot.className = "refresh-control";
  const refresh = mountButton(refreshRoot, {
    label: "",
    variant: "ghost",
    size: "sm",
    onClick: callbacks.refresh,
  });
  addButtonIcon(refreshRoot, "refresh");
  refreshRoot.querySelector("button")!.setAttribute("aria-label", "Refresh");
  tooltip(refreshRoot.querySelector("button")!, "Refresh", "action");
  const deleteRoot = document.createElement("span");
  deleteRoot.className = "detail-delete";
  const deleteAction = mountButton(deleteRoot, {
    label: "",
    variant: "destructive",
    size: "sm",
    onClick: callbacks.delete,
  });
  const deleteButton = deleteRoot.querySelector("button")!;
  deleteButton.setAttribute("aria-label", "Delete change");
  tooltip(deleteButton, "Delete change", "action");
  addButtonIcon(deleteRoot, "delete");
  headingActions.append(deleteRoot, refreshRoot);
  const refreshTime = mountRefreshTime(headingActions);
  const metadataRoot = layout.properties;
  metadataRoot.classList.add("detail-metadata");
  const metadata = mountMetadata(metadataRoot, callbacks.notify);
  const stage = document.createElement("div");
  stage.className = "stage-label";
  const stageBadge = mountBadge(stage, { label: "Planning", tone: "neutral" });
  let openSession: (id: string) => void = () => {};
  const activity = mountActivity(nameGroup, (id) => openSession(id));
  titleRow.append(stage);
  const tabs = document.createElement("nav");
  tabs.className = "artifact-tabs";
  tabs.setAttribute("aria-label", "Planning artefacts");
  const toolbar = layout.toolbar;
  toolbar.classList.add("detail-toolbar");
  toolbar.append(tabs);
  header.append(titleRow);
  const panel = layout.panel;
  panel.id = "change-detail-panel";
  const readinessNote = document.createElement("p");
  readinessNote.className = "readiness-note";
  const documents = document.createElement("section");
  const documentPanel = mountDocumentPanel(documents, callbacks);
  const tasks = document.createElement("section");
  const tasksView = mountTasksView(tasks);
  panel.append(readinessNote, documents, tasks);
  const footer = layout.actions;
  layout.footer.classList.add("detail-footer");
  const actionRoot = document.createElement("span");
  const action = mountPrimaryAction(actionRoot, menus);
  footer.append(actionRoot);
  layout.utilities.append(headingActions);
  let currentOwner: string | null = null;
  let tabSignature = "";
  const tabControl = mountTabs(tabs, {
    items: [],
    activeId: "",
    trackBackground: true,
    onChange: (id) => {
      if (id === fallbackId || (id === tabId("tasks") && currentOwner === "tasks"))
        callbacks.selectTasks();
      else if (id.startsWith("artifact:")) callbacks.selectArtifact(id.slice("artifact:".length));
    },
  });
  tabs.querySelector("[role=tablist]")?.setAttribute("aria-label", "Planning artefacts");
  let changeId = "";
  let scrollSelection = "";
  function reset() {
    metadata.update(null);
    tasksView.reset();
    tabControl.update({ items: [], activeId: "" });
    tabSignature = "";
    documentPanel.reset();
    scrollSelection = "";
    content.scrollTop = 0;
  }
  return {
    update(state: DetailState | null) {
      shell.hidden = !state;
      if (!state) {
        action.reconcileLayout();
        reset();
        changeId = "";
        return;
      }
      if (changeId !== state.change.id) {
        reset();
        changeId = state.change.id;
      }
      title.textContent = state.change.id;
      openSession = state.openSession ?? (() => {});
      activity.update(state.archived ? null : (state.activity ?? null));
      metadata.update(state.metadata);
      stageBadge.update({
        label: state.archived ? "Archived" : stageLabel(state.change.stage),
        tone: tones[state.change.stage],
      });
      refresh.update({ loading: state.loading });
      refreshTime.update(state.refreshedAt);
      actionRoot.hidden = !!state.archived;
      if (!state.archived)
        action.update({
          id: state.change.id,
          context: state.actionContext,
          formFactor: state.formFactor,
          stage: state.change.stage,
          disabled: state.unavailable,
          pending: state.pending,
          action: state.primaryAction,
          untrack: state.untrack,
          available: state.available,
        });
      else action.reconcileLayout();
      deleteRoot.hidden = !!state.archived;
      deleteAction.update({ disabled: state.unavailable });
      currentOwner = state.archived ? null : taskArtifact(state.change);
      const items = state.change.artifacts.map((item) => ({
        id: tabId(item.id),
        label: artifactLabels[item.id] ?? item.id,
        count:
          item.id === "specs"
            ? (state.change.documents ?? []).filter((document) => document.artifactId === item.id)
                .length
            : item.id === currentOwner
              ? state.change.totalTasks
              : undefined,
      }));
      if (!currentOwner && !state.archived)
        items.push({ id: fallbackId, label: "Tasks", count: state.change.totalTasks });
      const activeId =
        state.activeView === "tasks"
          ? currentOwner
            ? tabId(currentOwner)
            : fallbackId
          : tabId(state.selectedArtifact);
      const signature = JSON.stringify([items, activeId]);
      if (signature !== tabSignature) {
        const focused = tabs.contains(document.activeElement);
        tabControl.update({ items, activeId });
        tabSignature = signature;
        tabs.querySelectorAll<HTMLElement>("[role=tab]").forEach((tab, index) => {
          tab.id = `change-detail-tab-${index}`;
          tab.setAttribute("aria-controls", panel.id);
        });
        if (focused) tabs.querySelector<HTMLElement>('[role=tab][aria-selected="true"]')?.focus();
      }
      tabs.querySelectorAll<HTMLElement>("[role=tab]").forEach((tab, index) => {
        const artifact = state.change.artifacts[index];
        if (!artifact) return;
        const label = `${items[index].label} · ${readiness[artifact.status]}${items[index].count === undefined ? "" : ` ${items[index].count}`}`;
        if (tab.getAttribute("aria-label") !== label) tab.setAttribute("aria-label", label);
      });
      panel.setAttribute(
        "aria-labelledby",
        tabs.querySelector('[role=tab][aria-selected="true"]')?.id ?? "",
      );
      const selected = state.change.artifacts.find(
        (item) =>
          item.id === (state.activeView === "tasks" ? currentOwner : state.selectedArtifact),
      );
      const unresolved =
        selected?.requires.filter((id) => {
          const prerequisite = state.change.artifacts.find((item) => item.id === id);
          return (
            prerequisite && prerequisite.status !== "done" && prerequisite.status !== "skipped"
          );
        }) ?? [];
      const readinessMessage =
        selected?.status === "ready"
          ? "Ready to write this artefact. Continue planning in chat."
          : selected?.status === "blocked"
            ? unresolved.length
              ? `Blocked until ${unresolved.join(", ")} is written or skipped.`
              : "Blocked by planning prerequisites; their details are not available."
            : selected?.status === "skipped"
              ? "This artefact was skipped."
              : "";
      documents.hidden = !!state.refreshError || (!state.archived && state.activeView === "tasks");
      tasks.hidden = !!state.refreshError || !!state.archived || state.activeView !== "tasks";
      if (state.activeView === "tasks" && !state.refreshError)
        tasksView.update(state.tasks, !state.unavailable, readinessMessage);
      const available = (state.change.documents ?? []).filter(
        (item) => item.artifactId === state.selectedArtifact,
      );
      readinessNote.textContent =
        state.activeView === "document" && !state.unavailable && !available.length
          ? readinessMessage ||
            (state.selectedArtifact
              ? "This artefact has no available documents yet."
              : "This change has no available planning documents.")
          : "";
      readinessNote.hidden = !!state.refreshError || !readinessNote.textContent;
      const multi = state.selectedArtifact === "specs" || available.length > 1;
      documentPanel.update(
        available.map((descriptor) => {
          const key = documentKey(descriptor.artifactId, descriptor.selector);
          const current = state.files.get(key);
          return {
            key,
            label: descriptor.label,
            text: current?.value ?? "",
            format: documentFormat(descriptor.selector),
            hasContent: current?.value !== null && !!current,
            status:
              !state.unavailable && !current?.error && current?.value == null
                ? "Loading document…"
                : null,
          };
        }),
        state.selectedArtifact,
        multi,
      );
      const nextScrollSelection = `${state.activeView}:${state.selectedArtifact}`;
      if (
        scrollSelection !== nextScrollSelection &&
        (state.selectedArtifact || (scrollSelection && state.activeView === "tasks"))
      ) {
        // Later tab selections start at the file, keeping its sticky controls in view.
        if (scrollSelection) layout.alignDocument();
        else content.scrollTop = 0;
        scrollSelection = nextScrollSelection;
      }
    },
    dispose() {
      reset();
      back.dispose();
      copy.dispose();
      refresh.dispose();
      deleteAction.dispose();
      stageBadge.dispose();
      activity.dispose();
      metadata.dispose();
      action.dispose();
      tabControl.dispose();
      tasksView.dispose();
      shell.remove();
    },
  };
}
