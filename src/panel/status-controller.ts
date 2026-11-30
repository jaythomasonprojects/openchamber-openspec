import type { GuestSessionsSnapshot, HostClient } from "@openchamber/sdk";
import { mountButton, mountProgress } from "@openchamber/sdk/ui";
import {
  createClient,
  ServiceRequestError,
  type BoardAction,
  type BoardScope,
  type Listing,
} from "./client.js";
import { inspectChatDestination } from "./worktree.js";
import { contextKey, inferredTracking } from "./tracked-change.js";
import { createStatusCache, type DisplayRow } from "./status-cache.js";
import { activityState } from "./activity.js";
import { tooltip, setTooltips } from "./tooltips.js";
import { addButtonIcon, createIcon } from "./button-icon.js";
import { createNotifier } from "./presentation.js";

type Row = DisplayRow & { live: boolean };

export function mountStatusController(host: HostClient, root: HTMLElement) {
  const client = createClient(host);
  const notify = createNotifier(host);
  const cache = createStatusCache(host);
  let directory: string | null = null;
  let sessionId: string | null = null;
  let scope: BoardScope | null = null;
  let listing: Listing | null = null;
  let snapshot: GuestSessionsSnapshot | null = null;
  let offSessions: (() => void) | undefined;
  let project: { id: string } | null = null;
  let device = false;
  let epoch = 0;
  let disposed = false;
  let reading = false;
  let queued = false;
  let scheduled: ReturnType<typeof setTimeout> | undefined;
  let turnStarted = false;
  let ready = false;
  let waitingCoverage = false;
  let error = "";
  let selected: string[] = [];
  let rows: Row[] = [];
  const mounted = new Map<string, ReturnType<typeof mountRow>>();
  const top = document.createElement("header");
  top.className = "status-top";
  const summary = document.createElement("span");
  const utilities = document.createElement("span");
  utilities.className = "status-utilities";
  const icon = (
    parent: HTMLElement,
    label: string,
    name: Parameters<typeof addButtonIcon>[1],
    click: () => void,
  ) => {
    const target = document.createElement("span");
    target.className = "status-icon";
    parent.append(target);
    const handle = mountButton(target, { label: "", size: "xs", variant: "ghost", onClick: click });
    const node = target.querySelector("button")!;
    node.setAttribute("aria-label", label);
    tooltip(node, label);
    addButtonIcon(target, name);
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
  top.append(summary, utilities);
  const empty = document.createElement("p");
  empty.textContent = "No changes tracked in this session.";
  const content = document.createElement("div");
  root.append(top, empty, content);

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
      await host.openSurface("plugin:openspec-board");
    } catch (caught) {
      await cancel();
      if (valid())
        notify("error", caught instanceof Error ? caught.message : "Could not open board.");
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
    const name = document.createElement("span");
    name.className = "status-name";
    name.textContent = id;
    line.append(activity, name);
    const open = icon(line, "Open", "open", () => void openBoard({ action: "change", change: id }));
    open.node.setAttribute("aria-description", id);
    tooltip(open.node, `Open ${id}`);
    const progressRoot = document.createElement("div");
    progressRoot.className = "status-progress";
    const progress = mountProgress(progressRoot, { value: 0, label: "0 of 0 tasks complete" });
    element.append(line, progressRoot);
    return {
      element,
      update(row: Row) {
        const live = ready && row.live;
        element.dataset.stale = String(!live);
        open.handle.update({ disabled: !live });
        progressRoot.hidden = row.totalTasks === 0;
        progress.update({
          value: row.totalTasks ? Math.round((100 * row.completedTasks) / row.totalTasks) : 0,
          label: `${live ? "" : "Last known: "}${row.completedTasks} of ${row.totalTasks} tasks complete`,
        });
        const captured = scope;
        const session =
          captured &&
          snapshot?.projectId === captured.projectId &&
          snapshot.coverage.find((entry) => entry.directory === captured.directory)?.state ===
            "ready"
            ? snapshot.sessions.find(
                (entry) =>
                  entry.id === sessionId &&
                  entry.projectId === captured.projectId &&
                  entry.directory === captured.directory,
              )
            : undefined;
        const state = session
          ? (activityState(session) ?? (session.activity === "idle" ? "idle" : "unknown"))
          : "unknown";
        if (activity.dataset.state !== state) {
          activity.dataset.state = state;
          activity.replaceChildren(createIcon(state === "unknown" ? "idle" : state));
        }
        const label =
          state === "unknown"
            ? "Session activity unavailable"
            : state[0]!.toUpperCase() + state.slice(1);
        activity.setAttribute("aria-label", label);
        tooltip(activity, label);
      },
      dispose() {
        open.handle.dispose();
        progress.dispose();
        element.remove();
      },
    };
  }
  function render() {
    root.hidden = !directory;
    summary.textContent = rows.length
      ? `${rows.length} tracked`
      : error
        ? "Tracking unavailable"
        : ready
          ? "Nothing tracked"
          : "Loading tracked changes…";
    empty.hidden = !ready || !!error || !sessionId || rows.length > 0 || selected.length > 0;
    create.handle.update({ disabled: !scope || !ready });
    board.handle.update({ disabled: !directory });
    refresh.handle.update({ disabled: !directory, loading: reading });
    for (const [id, item] of mounted)
      if (!rows.some((row) => row.id === id)) {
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
    reading = true;
    error = "";
    ready = false;
    rows = rows.map((row) => ({ ...row, live: false }));
    render();
    try {
      const next = await client.list(capturedDirectory);
      if (!valid()) return;
      const active = new Set(next.changes.map((item) => item.id));
      listing = next;
      if (
        scope &&
        (scope.directory !== next.directory ||
          scope.root !== next.root ||
          scope.planning !== next.planning)
      ) {
        scope = null;
        rows = [];
        selected = [];
        waitingCoverage = false;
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
          if (!valid()) return;
          snapshot = value;
          if (scope) {
            const names = inferredTracking(
              scope,
              snapshot,
              new Set((listing?.changes ?? []).map((item) => item.id)),
            );
            if (names === null) {
              waitingCoverage = true;
              ready = false;
              rows = rows.map((row) => ({ ...row, live: false }));
              reportMetadata();
            } else if (waitingCoverage || names.join("\0") !== selected.join("\0")) {
              waitingCoverage = false;
              queueRead();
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
        const value = await host.listSessions(project.id);
        if (!valid()) return;
        snapshot = value;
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
      }
      const captured = scope;
      const names = inferredTracking(captured, snapshot, active);
      waitingCoverage = names === null;
      if (names === null) {
        reportMetadata();
        return;
      }
      selected = names.filter((name) => active.has(name));
      rows = rows.filter((row) => selected.includes(row.id));
      const restored = await cache.restore(captured, device);
      if (!current(captured, generation)) return;
      const latest = inferredTracking(captured, snapshot, active);
      if (latest === null || latest.join("\0") !== names.join("\0")) {
        queued = true;
        return;
      }
      if (!rows.length && restored) {
        rows = restored
          .filter((row) => selected.includes(row.id))
          .map((row) => ({ ...row, live: false }));
        render();
      }
      rows = selected.map((id) => ({
        ...next.changes.find((entry) => entry.id === id)!,
        live: true,
      }));
      ready = true;
      error = "";
      cache.set(
        captured,
        rows.map(({ id, completedTasks, totalTasks }) => ({ id, completedTasks, totalTasks })),
        device,
      );
    } catch (caught) {
      if (valid()) {
        if (
          caught instanceof ServiceRequestError &&
          caught.code === "NO_OPENSPEC_ROOT" &&
          caught.openspec === "absent"
        ) {
          scope = null;
          listing = null;
          rows = [];
          selected = [];
          waitingCoverage = false;
          ready = true;
        } else {
          error = caught instanceof Error ? caught.message : "Could not read OpenSpec progress.";
          notify("error", `${error} Use Refresh to try again.`);
          ready = false;
          rows = rows.map((row) => ({ ...row, live: false }));
        }
      }
    } finally {
      reading = false;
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
    directory = nextDirectory;
    sessionId = nextSession;
    scope = null;
    listing = null;
    project = null;
    snapshot = null;
    offSessions?.();
    offSessions = undefined;
    rows = [];
    selected = [];
    ready = false;
    waitingCoverage = false;
    error = "";
    turnStarted = false;
    render();
    void readTooltips();
    queueRead();
  }
  const offReady = host.onReady((value) => {
    device = value.features?.deviceStorage === true;
    context(value.directory, value.session?.id ?? null);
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
  render();
  return () => {
    disposed = true;
    epoch++;
    clearTimeout(scheduled);
    offReady();
    offDirectory();
    offSession();
    offLifecycle();
    offEvents();
    offSessions?.();
    create.handle.dispose();
    board.handle.dispose();
    refresh.handle.dispose();
    mounted.forEach((item) => item.dispose());
  };
}
