import type { GuestSessionsSnapshot, HostClient } from "@openchamber/sdk";
import { mountButton, mountProgress } from "@openchamber/sdk/ui";
import { changeProgress, deriveChange, type DerivedChange } from "../model.js";
import type { Skills } from "../contracts.js";
import {
  createClient,
  ServiceRequestError,
  type BoardAction,
  type BoardScope,
  type Listing,
} from "./client.js";
import { inspectChatDestination } from "./worktree.js";
import {
  changeTracking,
  contextKey,
  currentTrackedSession,
  trackedChangeIds,
  trackingItem,
} from "./tracked-change.js";
import { createStatusCache, type DisplayRow } from "./status-cache.js";
import { activityState } from "./activity.js";
import { tooltip, setTooltips } from "./tooltips.js";
import { createIcon } from "./button-icon.js";
import { createNotifier, mountIconButton } from "./presentation.js";
import { PANEL_ID } from "./panel-id.js";
import { mountActionMenus } from "./action-menus.js";
import { mountPrimaryAction } from "./primary-action.js";
import { prepareChangePrompt, startWorkflow } from "./workflow-dispatch.js";
import { actionPrompt } from "./prompts.js";
import {
  availableWorkflows,
  stageWorkflows,
  workflowDestinations,
  type Destination,
  type Workflow,
  type WorkflowIntent,
} from "./workflow.js";

type Row = DisplayRow & { live: boolean; change?: DerivedChange; unavailable?: boolean };

function listedTrackedChanges(active: Set<string>, links: Set<string>) {
  return [...active].filter((id) => links.has(id));
}

function lostScope(failure: unknown) {
  return (
    failure instanceof ServiceRequestError &&
    ["ROOT_CHANGED", "PLANNING_CHANGED", "NO_OPENSPEC_ROOT"].includes(failure.code)
  );
}

export function mountStatusController(host: HostClient, root: HTMLElement) {
  const client = createClient(host);
  const notify = createNotifier(host);
  const menus = mountActionMenus(host, notify);
  const cache = createStatusCache(host);
  let directory: string | null = null;
  let sessionId: string | null = null;
  let scope: BoardScope | null = null;
  // A confirmed missing root is distinct from a context that has not returned a listing.
  let listing: Listing | null | undefined;
  let snapshot: GuestSessionsSnapshot | null = null;
  let snapshotVersion = 0;
  let offSessions: (() => void) | undefined;
  let project: { id: string } | null = null;
  let device = false;
  let sessionLinks = false;
  let skills: Skills | null = null;
  let epoch = 0;
  let disposed = false;
  let reading: { settled: Promise<void>; finish: () => void } | undefined;
  let scopeConfirmed = false;
  let queued = false;
  let scheduled: ReturnType<typeof setTimeout> | undefined;
  let turnStarted = false;
  let ready = false;
  let waitingCoverage = false;
  let coveredLinks: Set<string> | null = null;
  let error = "";
  let selected: string[] = [];
  let rows: Row[] = [];
  const pending = new Set<string>();
  const mounted = new Map<string, ReturnType<typeof mountRow>>();
  const utilities = document.createElement("footer");
  utilities.className = "status-utilities";
  const icon = (
    parent: HTMLElement,
    label: string,
    name: Parameters<typeof mountIconButton>[1],
    click: () => void,
  ) => {
    const target = document.createElement("span");
    target.className = "status-icon";
    parent.append(target);
    const handle = mountIconButton(target, name, label, click, "xs");
    const node = target.querySelector("button")!;
    tooltip(node, label, "action");
    return { handle, node };
  };
  const create = icon(
    utilities,
    "New change",
    "create",
    () => void openBoard({ action: "create" }),
  );
  const board = icon(utilities, "Open board", "board", () => void openBoard());
  const refresh = icon(utilities, "Refresh", "refresh", () => {
    void readTooltips();
    queueRead();
  });
  const empty = document.createElement("p");
  empty.setAttribute("role", "status");
  empty.className = "status-message";
  const content = document.createElement("div");
  content.className = "status-rows";
  root.append(empty, content, utilities);

  function current(captured: BoardScope, generation = epoch) {
    return !disposed && epoch === generation && scope === captured;
  }
  function activeRow(id: string) {
    return (
      ready &&
      listing?.changes.some((entry) => entry.id === id) &&
      rows.some((row) => row.id === id && row.live)
    );
  }
  function metadataFailed() {
    return (
      (snapshot?.coverage.find((entry) => entry.directory === directory)?.state ??
        snapshot?.state) === "error"
    );
  }
  function reportMetadata() {
    const failed = metadataFailed();
    const message = failed
      ? "Session metadata could not be read. Refresh to try again."
      : "Waiting for session metadata. Refresh when coverage is ready.";
    if (error !== message) notify(failed ? "error" : "info", message);
    error = message;
  }
  async function readTooltips() {
    const generation = epoch;
    try {
      const value = await host.storage.get("settings:tooltips");
      if (!disposed && generation === epoch) setTooltips(value !== false);
    } catch {
      /* The default preference does not block progress reads. */
    }
  }
  async function openBoard(action?: BoardAction) {
    const captured = scope;
    const generation = epoch;
    const requestId = `status-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let attempted = false;
    let cancelling = false;
    const valid = () =>
      !disposed &&
      epoch === generation &&
      (!action ||
        (!!captured &&
          current(captured, generation) &&
          ready &&
          (action.action === "create" || !!activeRow(action.change))));
    const cancel = async () => {
      if (!attempted || !captured || cancelling) return;
      cancelling = true;
      await client.cancelBoardRequest(captured, requestId).catch(() => {});
    };
    try {
      if (!directory || !valid()) return;
      if (action) {
        if (!captured) return;
        attempted = true;
        await client.setBoardRequest(captured, requestId, action);
        if (!valid()) {
          await cancel();
          return;
        }
      }
      await host.openSurface(`plugin:${PANEL_ID}`);
    } catch (caught) {
      await cancel();
      if (valid())
        notify("error", caught instanceof Error ? caught.message : "Could not open board.");
    }
  }
  async function runRow(change: DerivedChange, intent: WorkflowIntent) {
    const captured = scope;
    if (!captured) return;
    const generation = epoch;
    const [workflow, destination] = intent.split(":") as [Workflow, Destination];
    const currentAction = (dispatched = false) =>
      current(captured, generation) &&
      (dispatched ||
        (!!activeRow(change.id) &&
          rows.some((row) => row.id === change.id && row.change?.stage === change.stage) &&
          !!skills &&
          stageWorkflows(change.stage, availableWorkflows(skills)).includes(workflow) &&
          workflowDestinations(workflow).includes(destination)));
    const key = JSON.stringify([generation, change.id]);
    if (pending.has(key) || !currentAction()) return;
    pending.add(key);
    render();
    try {
      if (destination === "current") {
        if (!(await prepareChangePrompt(host, notify, change, workflow, currentAction))) return;
        if (!captured.sessionId || !sessionLinks) {
          void notify("info", "The draft is ready, but tracking is unavailable in this chat.");
          return;
        }
        await changeTracking(
          host,
          client,
          notify,
          { ...captured, sessionId: captured.sessionId },
          change.id,
          true,
          currentAction,
          () => sessionLinks && !!currentTrackedSession(captured, snapshot),
        );
        return;
      }
      await startWorkflow(
        host,
        client,
        notify,
        captured,
        {
          change: change.id,
          workflow,
          destination,
          name: workflow === "apply" ? change.id : `${change.id}-${workflow}`,
          item: {
            ...trackingItem(captured, change.id),
            title: `${workflow[0]!.toUpperCase()}${workflow.slice(1)} ${change.id}`,
          },
          text: actionPrompt(change, workflow),
        },
        currentAction,
        {
          wait: () => (current(captured, generation) ? reading?.settled : undefined),
          canNavigate: () => current(captured, generation) && scopeConfirmed,
        },
      );
    } finally {
      pending.delete(key);
      if (!disposed) render();
    }
  }

  async function untrack(id: string) {
    const captured = scope;
    const generation = epoch;
    if (!captured?.sessionId || !sessionLinks || !activeRow(id) || !selected.includes(id)) return;
    const key = JSON.stringify([generation, id]);
    if (pending.has(key)) return;
    board.node.focus({ preventScroll: true });
    pending.add(key);
    render();
    try {
      await changeTracking(
        host,
        client,
        notify,
        { ...captured, sessionId: captured.sessionId },
        id,
        false,
        () => current(captured, generation),
        () => sessionLinks && !!activeRow(id) && !!currentTrackedSession(captured, snapshot),
      );
    } finally {
      pending.delete(key);
      if (!disposed) render();
    }
  }

  function mountRow(id: string) {
    const element = document.createElement("article");
    element.dataset.change = id;
    const line = document.createElement("div");
    line.className = "status-row";
    const activity = document.createElement("span");
    activity.className = "status-activity";
    activity.setAttribute("role", "img");
    const title = document.createElement("span");
    title.className = "status-title";
    const open = mountButton(title, {
      label: id,
      size: "xs",
      variant: "ghost",
      onClick: () => void openBoard({ action: "change", change: id }),
    });
    const name = title.querySelector("button")!;
    name.classList.add("status-name");
    const lastKnown = document.createElement("span");
    lastKnown.className = "status-stale";
    lastKnown.textContent = "Last known";
    lastKnown.hidden = true;
    const actions = document.createElement("span");
    actions.className = "status-actions";
    const workflow = mountPrimaryAction(actions, menus, { combined: true });
    const track = document.createElement("div");
    track.className = "status-progress";
    const progress = mountProgress(track, { value: 0 });
    line.append(activity, title, lastKnown, actions);
    element.append(line, track);
    let glyph = "";
    return {
      element,
      reconcileLayout: workflow.reconcileLayout,
      update(row: Row) {
        const live = ready && row.live;
        // Preserve keyboard focus during a same-scope read; openBoard still requires a live row.
        const retainFocus = !live && !!reading && scope !== null && document.activeElement === name;
        element.dataset.stale = String(!live);
        open.update({ disabled: !live && !retainFocus });
        if (retainFocus) name.setAttribute("aria-disabled", "true");
        else name.removeAttribute("aria-disabled");
        lastKnown.hidden = live || !!reading;
        const captured = scope;
        const session = captured && currentTrackedSession(captured, snapshot);
        const state = session
          ? (activityState(session) ?? (session.activity === "idle" ? "idle" : "unknown"))
          : "unknown";
        const label =
          state === "unknown"
            ? "Session activity unavailable"
            : state[0]!.toUpperCase() + state.slice(1);
        if (glyph !== state) {
          glyph = state;
          activity.dataset.state = state;
          activity.replaceChildren(createIcon(state === "unknown" ? "idle" : state));
        }
        activity.setAttribute("aria-label", label);
        tooltip(activity, label);
        const metric = changeProgress(row.change ?? row);
        track.hidden = !metric.label;
        progress.update({ value: metric.value, tone: metric.artifacts ? "primary" : undefined });
        const bar = track.querySelector<HTMLElement>('[role="progressbar"]')!;
        const counts =
          row.unavailable && !metric.label
            ? "Progress unavailable"
            : `${live ? "" : "Last known: "}${metric.label ?? "No tasks"}`;
        bar.setAttribute("aria-label", counts);
        tooltip(bar, counts);
        name.setAttribute(
          "aria-description",
          row.unavailable ? `${counts}. Workflow data unavailable.` : counts,
        );
        tooltip(name, id, "clipped");
        const change = row.change;
        actions.hidden = !change;
        if (change)
          workflow.update({
            id,
            context: JSON.stringify([epoch, scope, selected]),
            stage: change.stage,
            available: skills ? availableWorkflows(skills) : new Set(),
            disabled: !live || !!row.unavailable,
            pending: pending.has(JSON.stringify([epoch, id])),
            action: (intent) => void runRow(change, intent),
            untrack: sessionLinks && selected.includes(id) ? () => void untrack(id) : undefined,
          });
        workflow.reconcileLayout();
      },
      dispose() {
        open.dispose();
        workflow.dispose();
        progress.dispose();
        element.remove();
      },
    };
  }
  function render() {
    root.hidden = !directory;
    if (rows.length) {
      empty.hidden = true;
    } else if (!reading || error) {
      empty.textContent = error ? "Tracking unavailable" : "Nothing tracked";
      empty.classList.toggle("status-message-muted", !error);
      empty.hidden = !error && !ready;
    }
    create.handle.update({ disabled: !scope || !ready });
    board.handle.update({ disabled: !directory });
    refresh.handle.update({ disabled: !directory, loading: !!reading });
    for (const [id, item] of mounted)
      if (!rows.some((row) => row.id === id)) {
        if (item.element.contains(document.activeElement)) board.node.focus();
        item.dispose();
        mounted.delete(id);
      }
    rows.forEach((row, index) => {
      let item = mounted.get(row.id);
      if (!item) {
        item = mountRow(row.id);
        mounted.set(row.id, item);
      }
      if (content.children[index] !== item.element)
        content.insertBefore(item.element, content.children[index] ?? null);
      item.update(row);
    });
  }
  function queueRead() {
    if (disposed || !directory) return;
    if (reading) {
      queued = true;
      return;
    }
    if (scheduled !== undefined) return;
    scheduled = setTimeout(() => {
      scheduled = undefined;
      void read();
    }, 0);
  }
  async function read() {
    if (!directory || disposed) return;
    const generation = epoch;
    const capturedDirectory = directory;
    const valid = () => !disposed && epoch === generation;
    let finish!: () => void;
    const settled = new Promise<void>((resolve) => {
      finish = resolve;
    });
    reading = { settled, finish };
    scopeConfirmed = false;
    error = "";
    ready = false;
    rows = rows.map((row) => ({ ...row, live: false }));
    render();
    try {
      const next = await client.list(capturedDirectory);
      if (!valid()) return;
      const active = new Set(next.changes.map((item) => item.id));
      const previousListing = listing;
      listing = next;
      if (
        previousListing === null ||
        (previousListing &&
          (previousListing.directory !== next.directory ||
            previousListing.root !== next.root ||
            previousListing.planning !== next.planning))
      ) {
        empty.hidden = true;
        scope = null;
        finish();
        rows = [];
        selected = [];
        waitingCoverage = false;
        coveredLinks = null;
      }
      rows = rows.filter((row) => active.has(row.id));
      selected = selected.filter((id) => active.has(id));
      render();
      if (!project) {
        const owner = await inspectChatDestination(host, capturedDirectory);
        if (!valid()) return;
        project = owner;
      }
      if (!offSessions) {
        const off = await host.onSessions(project.id, (value) => {
          if (!valid() || value.projectId !== project?.id) return;
          snapshot = value;
          snapshotVersion++;
          if (scope) {
            const links = trackedChangeIds(scope, snapshot);
            if (links === null) {
              waitingCoverage = true;
              ready = false;
              rows = rows.map((row) => ({ ...row, live: false }));
              reportMetadata();
            } else {
              const active = new Set((listing?.changes ?? []).map((item) => item.id));
              const names = listedTrackedChanges(active, links);
              const previous = coveredLinks;
              const addedMissingLink =
                previous !== null && [...links].some((id) => !active.has(id) && !previous.has(id));
              coveredLinks = links;
              if (waitingCoverage || addedMissingLink || names.join("\0") !== selected.join("\0")) {
                waitingCoverage = false;
                rows = rows.filter((row) => names.includes(row.id));
                queueRead();
              }
            }
          }
          render();
        });
        if (!valid()) {
          off();
          return;
        }
        offSessions = off;
      }
      if (!snapshot || waitingCoverage || metadataFailed()) {
        const version = snapshotVersion;
        const value = await host.listSessions(project.id);
        if (!valid()) return;
        if (version === snapshotVersion) snapshot = value;
      }
      const identity: BoardScope = {
        directory: next.directory,
        root: next.root,
        planning: next.planning,
        projectId: project.id,
        sessionId,
      };
      if (!scope || contextKey(scope) !== contextKey(identity)) {
        scope = identity;
        rows = [];
        selected = [];
        coveredLinks = null;
      }
      const captured = scope;
      scopeConfirmed = true;
      const links = trackedChangeIds(captured, snapshot);
      waitingCoverage = links === null;
      if (links === null) {
        reportMetadata();
        return;
      }
      // The first covered snapshot can include a link created after the listing was read.
      if (coveredLinks === null && [...links].some((id) => !active.has(id))) queueRead();
      coveredLinks = links;
      const names = listedTrackedChanges(active, links);
      selected = names;
      rows = rows.filter((row) => selected.includes(row.id));
      const restored = await cache.restore(captured, device);
      if (!current(captured, generation)) return;
      const matches = () => {
        const latest = trackedChangeIds(captured, snapshot);
        return (
          latest !== null && listedTrackedChanges(active, latest).join("\0") === names.join("\0")
        );
      };
      if (!matches()) {
        queued = true;
        return;
      }
      const entries = next.changes.filter(({ id }) => selected.includes(id));
      if (entries.length) {
        const [summaries, profile] = await Promise.allSettled([
          client.summaries(captured, entries, { selected: true }),
          client.skills(captured),
        ]);
        if (!current(captured, generation)) return;
        if (summaries.status === "rejected" && lostScope(summaries.reason)) throw summaries.reason;
        if (profile.status === "rejected" && lostScope(profile.reason)) throw profile.reason;
        if (!matches()) {
          queued = true;
          return;
        }
        if (summaries.status === "rejected") {
          if (!rows.length && restored)
            rows = restored
              .filter((row) => names.includes(row.id))
              .map((row) => ({ ...row, live: false, unavailable: true }));
          throw summaries.reason;
        }
        skills = profile.status === "fulfilled" ? profile.value : null;
        if (!skills)
          void notify(
            "error",
            "Work Status could not read workflow skills. Use Refresh to try again.",
          );
        rows = summaries.value.map((item) => {
          const entry = entries.find(({ id }) => id === item.id)!;
          if ("summary" in item)
            return {
              ...entry,
              change: deriveChange(item.summary),
              live: true,
              unavailable: !skills,
            };
          const previous = rows.find(({ id }) => id === item.id);
          return { ...entry, change: previous?.change, live: false, unavailable: true };
        });
      } else {
        rows = [];
      }
      ready = true;
      error = "";
      cache.set(
        captured,
        rows.map(({ id, completedTasks, totalTasks }) => ({ id, completedTasks, totalTasks })),
        device,
      );
    } catch (caught) {
      if (valid()) {
        if (lostScope(caught)) scope = null;
        if (
          caught instanceof ServiceRequestError &&
          caught.code === "NO_OPENSPEC_ROOT" &&
          caught.openspec === "absent"
        ) {
          listing = null;
          rows = [];
          selected = [];
          waitingCoverage = false;
          coveredLinks = null;
          ready = true;
        } else {
          error = caught instanceof Error ? caught.message : "Could not read OpenSpec progress.";
          notify("error", `${error} Use Refresh to try again.`);
          ready = false;
          rows = rows.map((row) => ({ ...row, live: false }));
        }
      }
    } finally {
      reading = undefined;
      finish();
      if (valid()) render();
      if (queued) {
        queued = false;
        queueRead();
      }
    }
  }
  function context(nextDirectory: string | null, nextSession: string | null) {
    if (directory === nextDirectory && sessionId === nextSession) return;
    epoch++;
    reading?.finish();
    directory = nextDirectory;
    sessionId = nextSession;
    scope = null;
    listing = undefined;
    project = null;
    snapshot = null;
    skills = null;
    offSessions?.();
    offSessions = undefined;
    rows = [];
    selected = [];
    ready = false;
    waitingCoverage = false;
    coveredLinks = null;
    error = "";
    turnStarted = false;
    empty.hidden = true;
    render();
    void readTooltips();
    queueRead();
  }
  const offReady = host.onReady((value) => {
    device = value.features?.deviceStorage === true;
    sessionLinks = value.features?.sessionLinks === true;
    context(value.directory, value.session?.id ?? null);
    render();
  });
  const offDirectory = host.onDirectory((value) => context(value, sessionId));
  const offSession = host.onSession((value) => context(directory, value?.id ?? null));
  const offLifecycle = host.onSessionLifecycle((event) => {
    if (event.sessionId !== sessionId) return;
    const complete = turnStarted && event.phase === "completed";
    turnStarted = event.phase === "started";
    if (complete) queueRead();
  });
  const offEvents = host.onServiceEvent((event) => {
    if (event.topic === "settings-changed") void readTooltips();
  });
  const reconcileLayout = () => mounted.forEach((item) => item.reconcileLayout());
  window.addEventListener("resize", reconcileLayout);
  render();
  return () => {
    disposed = true;
    epoch++;
    reading?.finish();
    clearTimeout(scheduled);
    offReady();
    offDirectory();
    offSession();
    offLifecycle();
    offEvents();
    offSessions?.();
    menus.dispose();
    window.removeEventListener("resize", reconcileLayout);
    create.handle.dispose();
    board.handle.dispose();
    refresh.handle.dispose();
    mounted.forEach((item) => item.dispose());
  };
}
