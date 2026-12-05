import type { GuestSessionsSnapshot } from "@openchamber/sdk";
import type { BoardScope } from "./client.js";

/**
 * Changes the session already links in this scope, with the identity checks Work Status uses.
 * `null` means the exact directory's session metadata is not authoritative yet.
 */
export function linkedChanges(
  scope: BoardScope,
  snapshot: GuestSessionsSnapshot | null,
): Set<string> | null {
  if (!scope.sessionId) return new Set();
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
  const linked = new Set<string>();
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
      item.id === data.change
    )
      linked.add(data.change);
  }
  return linked;
}

type Progress = { id: string; completedTasks: number; totalTasks: number };

function progressRank({ completedTasks, totalTasks }: Progress) {
  if (!totalTasks) return 2;
  if (!completedTasks) return 1;
  return completedTasks < totalTasks ? 0 : 3;
}

/**
 * Active changes the session does not link: partly done, then not started, then taskless, then
 * complete, each in listing order. The query is a trimmed, case-insensitive name substring.
 */
export function attachCandidates(
  changes: Progress[],
  linked: ReadonlySet<string>,
  query: string,
): string[] {
  const needle = query.trim().toLocaleLowerCase();
  return changes
    .filter(({ id }) => !linked.has(id) && id.toLocaleLowerCase().includes(needle))
    .sort((left, right) => progressRank(left) - progressRank(right))
    .map(({ id }) => id);
}
