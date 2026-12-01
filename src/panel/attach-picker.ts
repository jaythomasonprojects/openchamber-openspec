import type { HostClient } from "@openchamber/sdk";
import { mountButton, mountList, mountSearchField, navigationKey } from "@openchamber/sdk/ui";
import { createClient, ServiceRequestError, type BoardScope, type Listing } from "./client.js";
import { inspectChatDestination } from "./worktree.js";
import { attachCandidates, linkedChanges } from "./attach-candidates.js";
import { changeItem } from "./prompts.js";
import { createNotifier } from "./presentation.js";

type State =
  | { kind: "loading" }
  | { kind: "ready"; scope: BoardScope; listing: Listing; linked: ReadonlySet<string> }
  | { kind: "empty"; message: string }
  | { kind: "error"; message: string };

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
    status.textContent =
      state.kind === "loading" ? "Loading changes…" : state.kind === "ready" ? "" : state.message;
    status.hidden = ready;
    retryRoot.hidden = state.kind !== "error";
    searchRoot.hidden = !ready || (total <= 1 && query === "");
    listRoot.hidden = !ready;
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
    if (!directory) {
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

  function context(nextDirectory: string | null, nextSession: string | null) {
    if (directory === nextDirectory && sessionId === nextSession && epoch) return;
    directory = nextDirectory;
    sessionId = nextSession;
    query = "";
    search.update({ value: "" });
    void load();
  }
  const offReady = host.onReady((value) => context(value.directory, value.session?.id ?? null));
  const offDirectory = host.onDirectory((value) => context(value, sessionId));
  const offSession = host.onSession((value) => context(directory, value?.id ?? null));
  render();
  return () => {
    disposed = true;
    epoch++;
    offReady();
    offDirectory();
    offSession();
    document.removeEventListener("keydown", onKey);
    retry.dispose();
    search.dispose();
    choices.dispose();
  };
}
