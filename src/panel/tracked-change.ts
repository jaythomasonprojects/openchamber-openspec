import type { GuestSessionsSnapshot } from "@openchamber/sdk";
import type { BoardScope } from "./client.js";

export function contextKey(scope: BoardScope): string {
  return JSON.stringify([
    scope.projectId,
    scope.directory,
    scope.root,
    scope.planning,
    scope.sessionId,
  ]);
}

export function inferredTracking(
  scope: BoardScope,
  snapshot: GuestSessionsSnapshot | null,
  active: Set<string>,
): string[] | null {
  if (!scope.sessionId) return [];
  // Project state also includes worktree discovery; ready directory coverage authorises this read.
  if (
    !snapshot ||
    snapshot.projectId !== scope.projectId ||
    snapshot.coverage.find((item) => item.directory === scope.directory)?.state !== "ready"
  )
    return null;
  const session = snapshot.sessions.find(
    (item) =>
      item.id === scope.sessionId &&
      item.projectId === scope.projectId &&
      item.directory === scope.directory,
  );
  for (const item of session?.items ?? []) {
    const data = item.data;
    if (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      data.directory === scope.directory &&
      data.root === scope.root &&
      data.planning === scope.planning &&
      data.collection === "active" &&
      typeof data.change === "string" &&
      item.id === data.change &&
      active.has(data.change)
    )
      return [data.change];
  }
  const name = session?.worktree?.name;
  return name && active.has(name) ? [name] : [];
}
