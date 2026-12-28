import {
  HostRequestError,
  type GuestSessionRecord,
  type GuestSessionsSnapshot,
  type HostClient,
} from "@openchamber/sdk";
import type { BoardScope, Scope, createClient } from "./client.js";
import { identityHash } from "./collapse.js";
import { PANEL_ID } from "./panel-id.js";
import type { Notify } from "./presentation.js";

export function contextKey(scope: BoardScope): string {
  return JSON.stringify([
    scope.projectId,
    scope.directory,
    scope.root,
    scope.planning,
    scope.sessionId,
  ]);
}

export function trackingItem(scope: Scope, change: string) {
  const id = identityHash(
    JSON.stringify([PANEL_ID, scope.directory, scope.root, scope.planning, change]),
  );
  return {
    providerId: PANEL_ID,
    id: `change:v1:${id}`,
    title: change,
    url: `https://openspec.dev/docs/quickstart#openchamber-change-v1-${id}`,
    data: {
      directory: scope.directory,
      root: scope.root,
      planning: scope.planning,
      change,
      collection: "active",
    },
  };
}

export function matchesTrackingItem(
  scope: Scope,
  item: GuestSessionRecord["items"][number],
  change: string,
): boolean {
  const data = item.data;
  return (
    !!data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    data.kind !== "project" &&
    data.directory === scope.directory &&
    data.root === scope.root &&
    data.planning === scope.planning &&
    data.collection === "active" &&
    data.change === change &&
    item.id === trackingItem(scope, change).id
  );
}

export function currentTrackedSession(
  scope: BoardScope,
  snapshot: GuestSessionsSnapshot | null,
): GuestSessionRecord | null {
  if (!covered(scope, snapshot)) return null;
  return (
    snapshot.sessions.find(
      (item) =>
        item.id === scope.sessionId &&
        item.projectId === scope.projectId &&
        item.directory === scope.directory &&
        !item.archivedAt,
    ) ?? null
  );
}

// Aggregate project state also includes worktree discovery.
function covered(
  scope: BoardScope,
  snapshot: GuestSessionsSnapshot | null,
): snapshot is GuestSessionsSnapshot {
  return (
    snapshot !== null &&
    snapshot.projectId === scope.projectId &&
    snapshot.coverage.find((item) => item.directory === scope.directory)?.state === "ready"
  );
}

export function trackedChangeIds(
  scope: BoardScope,
  snapshot: GuestSessionsSnapshot | null,
): Set<string> | null {
  const ids = new Set<string>();
  if (!scope.sessionId) return ids;
  if (!covered(scope, snapshot)) return null;
  const session = currentTrackedSession(scope, snapshot);
  for (const item of session?.items ?? []) {
    const data = item.data;
    if (!data || typeof data !== "object" || Array.isArray(data)) continue;
    const change = data.change;
    if (typeof change === "string" && !ids.has(change) && matchesTrackingItem(scope, item, change))
      ids.add(change);
  }
  return ids;
}

export async function changeTracking(
  host: HostClient,
  client: ReturnType<typeof createClient>,
  notify: Notify,
  scope: BoardScope & { sessionId: string },
  change: string,
  link: boolean,
  current: () => boolean,
  canDispatch: () => boolean,
) {
  const action = link ? "track" : "untrack";
  const uncertain = `Could not confirm ${action} for this chat. Inspect its links before trying again.`;
  const item = trackingItem(scope, change);
  const membership = async () => {
    const session = currentTrackedSession(scope, await host.listSessions(scope.projectId));
    return session
      ? session.items.some((entry) => matchesTrackingItem(scope, entry, change))
      : null;
  };
  let dispatched = false;
  let rejected: HostRequestError | undefined;
  try {
    const listing = await client.list(scope.directory, scope.root, scope.planning);
    if (!current()) return;
    if (!listing.changes.some(({ id }) => id === change))
      throw new Error("This change is no longer available. Refresh before changing tracking.");
    const before = await membership();
    if (!current() || !canDispatch()) return;
    if (before === null) throw new Error("Current chat link coverage is unavailable.");
    if (before === link) return;
    dispatched = true;
    try {
      if (link) await host.sessionLink({ ...item, sessionId: scope.sessionId });
      else await host.sessionUnlink({ url: item.url, sessionId: scope.sessionId });
    } catch (error) {
      if (
        error instanceof HostRequestError &&
        ["NOT_GRANTED", "NOT_FOUND", "UNSUPPORTED", "DISABLED", "NO_SESSION"].includes(error.code)
      )
        rejected = error;
    }
    const confirmed = await membership();
    if (!current()) return;
    if (confirmed !== link) void notify("error", rejected?.message ?? uncertain);
    // The host already confirms sessionLink; sessionUnlink has no host success toast.
    else if (!link) void notify("success", "Change untracked from this chat.");
  } catch (caught) {
    if (current())
      void notify(
        "error",
        dispatched
          ? (rejected?.message ?? uncertain)
          : caught instanceof Error
            ? caught.message
            : `Could not ${action} this change.`,
      );
  }
}
