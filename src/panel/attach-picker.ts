import {
  isGuestAttachItem,
  isGuestLinkItem,
  type GuestItem,
  type HostClient,
} from "@openchamber/sdk";
import { mountButton, mountList, mountSearchField, navigationKey } from "@openchamber/sdk/ui";
import { isChangeName } from "../model.js";
import { createClient, ServiceRequestError, type BoardScope, type Listing } from "./client.js";
import { inspectChatDestination } from "./worktree.js";
import { attachCandidates, linkedChanges } from "./attach-candidates.js";
import { changeItem, changeLink } from "./prompts.js";
import { PANEL_ID } from "./panel-id.js";
import { createNotifier } from "./presentation.js";

type State =
  | { kind: "loading" }
  | { kind: "ready"; scope: BoardScope; listing: Listing; linked: ReadonlySet<string> }
  | { kind: "empty"; message: string }
  | { kind: "error"; message: string };

/**
 * The change an item names when the host reopens this dialog for it: the composer chip of an
 * attached change, or a claimed change link clicked in a message or in Context sources.
 */
type Named = { change: string; root?: string; planning?: string };
/** A named change bound to the chat it was clicked in. */
type Requested = Named & { key: string; directory: string; session: string | null };

// The claim matches the repository path as a prefix, so a repository subpage that happens to carry
// `?change=` reaches this dialog too; that link goes back to the browser.
const changeLinkPath = new URL(changeLink("x")).pathname;

function requestedChange(item: GuestItem | null): Named | { url: string } | null {
  if (isGuestLinkItem(item)) {
    if (item.url && new URL(item.url).pathname !== changeLinkPath) return { url: item.url };
    return isChangeName(item.identifier) ? { change: item.identifier } : null;
  }
  if (!isGuestAttachItem(item) || item.providerId !== PANEL_ID) return null;
  const data = item.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const { change, root, planning } = data;
  if (typeof change !== "string" || !isChangeName(change) || change !== item.id) return null;
  if (typeof root !== "string" || typeof planning !== "string") return { change };
  return { change, root, planning };
}

/** The composer's attach dialog: link one active change to the current chat as a chip. */
export function mountAttachPicker(host: HostClient, root: HTMLElement) {
  const client = createClient(host);
  const notify = createNotifier(host);
  let directory: string | null = null;
  let sessionId: string | null = null;
  let state: State = { kind: "loading" };
  let query = "";
  let epoch = 0;
  let disposed = false;
  let picking = false;
  // A change the host asked this dialog to show; it opens on the board once the listing is ready.
  let requested: Requested | null = null;
  let opening = false;
  let loadScheduled = false;
  // The last click that was handed off, failed or was dropped by a change of chat. The host
  // delivers an item again with every context push (`ready`, then its own `item` message), so the
  // same item is ignored until a different one arrives; a repeat click cannot be told from a replay.
  let ignoredKey: string | null = null;
  let handedBack: string | null = null;

  const status = document.createElement("p");
  status.className = "attach-status";
  status.setAttribute("role", "status");
  const retryRoot = document.createElement("div");
  retryRoot.className = "attach-retry";
  const searchRoot = document.createElement("div");
  const listRoot = document.createElement("div");
  listRoot.className = "attach-choices";
  root.append(status, retryRoot, searchRoot, listRoot);

  const retry = mountButton(retryRoot, {
    label: "Try again",
    size: "sm",
    variant: "secondary",
    onClick: () => void load(),
  });
  const search = mountSearchField(searchRoot, {
    value: "",
    placeholder: "Search changes",
    onChange: (value) => {
      query = value;
      search.update({ value });
      render();
    },
  });
  const choices = mountList(listRoot, {
    items: [],
    ariaLabel: "Active changes",
    onSelect: (id) => void pick(id),
  });
  const searchInput = searchRoot.querySelector("input")!;
  const choiceList = listRoot.querySelector<HTMLElement>('[role="listbox"]')!;
  searchInput.addEventListener("keydown", (event) => {
    const step = navigationKey(event);
    if (step !== "next" && step !== "first") return;
    // Arrow keys continue from the search field into the list.
    event.preventDefault();
    choiceList.focus();
    choiceList.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  });
  const onKey = (event: KeyboardEvent) => {
    // The search field clears its own query; this covers Escape elsewhere in the dialog.
    if (event.key !== "Escape" || event.defaultPrevented) return;
    event.preventDefault();
    if (query === "") {
      void host.close().catch(() => {});
      return;
    }
    query = "";
    search.update({ value: "" });
    render();
  };
  document.addEventListener("keydown", onKey);

  async function pick(change: string) {
    if (state.kind !== "ready" || picking) return;
    const { scope, listing, linked } = state;
    if (!listing.changes.some((entry) => entry.id === change) || linked.has(change)) return;
    const generation = epoch;
    picking = true;
    render();
    try {
      await host.attach(changeItem(scope, change));
      await host.close();
    } catch {
      if (!disposed && generation === epoch) notify("error", `Could not attach ${change}.`);
    } finally {
      picking = false;
      // Re-enable choices even if the context reloaded during the pick.
      if (!disposed) render();
    }
  }

  function render() {
    const loaded = state.kind === "ready" ? state : null;
    const ready = !!loaded;
    const changes = loaded?.listing.changes ?? [];
    const linked = loaded?.linked ?? new Set<string>();
    const total = attachCandidates(changes, linked, "").length;
    const items = attachCandidates(changes, linked, query);
    const showing = !!requested;
    // The host's dialog frame is visible while the change is handed to the board; show nothing in it.
    root.toggleAttribute("data-handoff", showing);
    status.textContent = showing
      ? `Opening ${requested!.change} on the board…`
      : state.kind === "loading"
        ? "Loading changes…"
        : state.kind === "ready"
          ? ""
          : state.message;
    status.hidden = ready && !showing;
    retryRoot.hidden = state.kind !== "error";
    searchRoot.hidden = !ready || !!showing || (total <= 1 && query === "");
    listRoot.hidden = !ready || !!showing;
    const disabled = !ready || picking;
    choices.update({
      items: items.map((id) => {
        const entry = changes.find((change) => change.id === id)!;
        return {
          id,
          title: id,
          ...(entry.totalTasks ? { meta: `${entry.completedTasks}/${entry.totalTasks}` } : {}),
          disabled,
        };
      }),
      emptyText: total ? "No matching changes." : "No untracked changes.",
    });
  }

  async function load() {
    const generation = ++epoch;
    const valid = () => !disposed && generation === epoch;
    state = { kind: "loading" };
    render();
    if (requested && directory) {
      // Opened for an attached change: hand it to the board without loading the picker.
      void openRequested();
      return;
    }
    if (!directory) {
      requested = null;
      state = { kind: "empty", message: "Open a project to attach an OpenSpec change." };
      render();
      return;
    }
    const captured = directory;
    try {
      const listing = await client.list(captured);
      if (!valid()) return;
      let scope: BoardScope = {
        directory: listing.directory,
        root: listing.root,
        planning: listing.planning,
        projectId: "",
        sessionId,
      };
      let linked: ReadonlySet<string> | null = new Set();
      if (sessionId) {
        const project = await inspectChatDestination(host, captured);
        if (!valid()) return;
        scope = { ...scope, projectId: project.id };
        linked = linkedChanges(scope, await host.listSessions(project.id));
        if (!valid()) return;
      }
      state = linked
        ? { kind: "ready", scope, listing, linked }
        : { kind: "error", message: "Session metadata is not ready yet." };
    } catch (caught) {
      if (!valid()) return;
      state =
        caught instanceof ServiceRequestError &&
        caught.code === "NO_OPENSPEC_ROOT" &&
        caught.openspec === "absent"
          ? { kind: "empty", message: "This project has no OpenSpec changes." }
          : {
              kind: "error",
              message: caught instanceof Error ? caught.message : "Could not read changes.",
            };
    }
    render();
    if (state.kind === "ready") (searchRoot.hidden ? choiceList : searchInput).focus();
  }

  // Hands the change to the board through the service's board-request mailbox, as Work Status
  // does, then opens the board's rail panel and closes this dialog. It reads only the listing: the
  // picker's session coverage is not needed, and the board's claim checks the change again, so the
  // service may skip its own check. Each skipped CLI call keeps the host's dialog up for longer.
  async function openRequested() {
    if (!requested || opening || requested.directory !== directory) return;
    const target = requested;
    const captured = target.directory;
    const capturedSession = target.session;
    const generation = epoch;
    const valid = () => !disposed && generation === epoch && requested === target;
    const fail = (message: string) => {
      if (!valid()) return;
      ignoredKey = target.key;
      requested = null;
      notify("error", message);
      void load();
    };
    opening = true;
    const requestId = `attach-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let board: BoardScope | null = null;
    try {
      const [listing, project] = await Promise.all([
        client.list(captured),
        inspectChatDestination(host, captured),
      ]);
      if (!valid()) return;
      if (
        target.root !== undefined &&
        (target.root !== listing.root || target.planning !== listing.planning)
      ) {
        fail(`${target.change} belongs to another OpenSpec root or planning target.`);
        return;
      }
      if (!listing.changes.some((entry) => entry.id === target.change)) {
        fail(`${target.change} is not an active change in this project.`);
        return;
      }
      board = {
        directory: listing.directory,
        root: listing.root,
        planning: listing.planning,
        projectId: project.id,
        sessionId: capturedSession,
      };
      await client.setBoardRequest(
        board,
        requestId,
        { action: "change", change: target.change },
        { precheck: false },
      );
      if (!valid()) {
        await client.cancelBoardRequest(board, requestId).catch(() => {});
        return;
      }
      await host.openSurface(`plugin:${PANEL_ID}`);
      // A newer item or a change of chat arrived meanwhile: withdraw this request, so the board
      // cannot claim it later, and let the newer item open next instead of being closed away.
      if (!valid()) {
        await client.cancelBoardRequest(board, requestId).catch(() => {});
        return;
      }
      await host.close();
      // A late duplicate of this item, delivered after the handoff, must not start another one.
      ignoredKey = target.key;
      if (requested === target) requested = null;
    } catch (caught) {
      if (board) await client.cancelBoardRequest(board, requestId).catch(() => {});
      fail(caught instanceof Error ? caught.message : `Could not open ${target.change}.`);
    } finally {
      opening = false;
      // An item or context that changed during this open waited for it; retry with the latest.
      // Success and failure both clear `requested`, so this only follows a newer item or load.
      if (!disposed && requested) void openRequested();
    }
  }

  function context(nextDirectory: string | null, nextSession: string | null) {
    if (directory === nextDirectory && sessionId === nextSession && epoch) return;
    // A click belongs to the chat it was made in; a change of chat drops it for the picker.
    if (requested && (requested.directory !== nextDirectory || requested.session !== nextSession)) {
      notify("error", `${requested.change} was not opened because the chat changed.`);
      ignoredKey = requested.key;
      requested = null;
    }
    directory = nextDirectory;
    sessionId = nextSession;
    query = "";
    search.update({ value: "" });
    // Work for the previous context is stale now. The SDK replays the item right after the
    // context, so decide what to load once it has.
    epoch++;
    loadScheduled = true;
    queueMicrotask(() => {
      loadScheduled = false;
      if (!disposed) void load();
    });
  }
  const offReady = host.onReady((value) => context(value.directory, value.session?.id ?? null));
  const offDirectory = host.onDirectory((value) => context(value, sessionId));
  const offSession = host.onSession((value) => context(directory, value?.id ?? null));
  // Sends a link this dialog does not handle back to the browser.
  async function handBack(url: string) {
    try {
      await host.openUrl(url);
      await host.close();
    } catch {
      if (!disposed) notify("error", "Could not open that link.");
    }
  }

  const offItem = host.onItem((item) => {
    const next = requestedChange(item);
    if (next && "url" in next) {
      if (next.url !== handedBack) {
        handedBack = next.url;
        void handBack(next.url);
      }
      return;
    }
    const key = next
      ? JSON.stringify([next.change, next.root ?? null, next.planning ?? null])
      : null;
    // The host delivers the same item with the context and again on its own: handle it once.
    if (key !== ignoredKey) ignoredKey = null;
    if (key && (key === requested?.key || key === ignoredKey)) return;
    const wasRequested = !!requested;
    requested = next && key && directory ? { ...next, key, directory, session: sessionId } : null;
    // A click with no project to open in is not carried over to a project opened later.
    if (key && !directory) ignoredKey = key;
    render();
    if (requested) {
      // A load the context just scheduled starts the handoff itself.
      if (!loadScheduled) void openRequested();
    } else if (wasRequested && !loadScheduled) void load();
  });
  render();
  return () => {
    disposed = true;
    epoch++;
    offReady();
    offDirectory();
    offSession();
    offItem();
    document.removeEventListener("keydown", onKey);
    retry.dispose();
    search.dispose();
    choices.dispose();
  };
}
