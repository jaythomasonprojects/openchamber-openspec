import { GUEST_STORAGE_VALUE_BYTES, type HostClient, type JsonValue } from "@openchamber/sdk";
import { decodeListingEntry } from "../contracts.js";
import type { BoardScope } from "./client.js";
import { contextKey } from "./tracked-change.js";

export type DisplayRow = { id: string; completedTasks: number; totalTasks: number };
type Snapshot = { identity: BoardScope; rows: DisplayRow[] };

export function createStatusCache(host: HostClient) {
  const memory = new Map<string, Snapshot>();
  let loaded: Promise<void> | undefined;
  let writing = Promise.resolve();
  const remember = (snapshot: Snapshot) => {
    const key = contextKey(snapshot.identity);
    memory.delete(key);
    memory.set(key, snapshot);
    if (memory.size > 50) memory.delete(memory.keys().next().value!);
  };
  async function load(device: boolean) {
    if (!device) return;
    return (loaded ??= host.storage
      .get("work-status:rows", { scope: "device" })
      .then((value) => {
        if (!Array.isArray(value)) return;
        const recent = [...memory.values()];
        for (const entry of value.slice(-50)) {
          try {
            const snapshot = entry as unknown as Snapshot;
            const identity = snapshot.identity;
            if (
              !identity ||
              !["projectId", "directory", "root", "planning"].every(
                (key) => typeof identity[key as keyof BoardScope] === "string",
              ) ||
              (identity.sessionId !== null && typeof identity.sessionId !== "string") ||
              !Array.isArray(snapshot.rows)
            )
              continue;
            const rows = snapshot.rows.map((row) => decodeListingEntry(row));
            remember({ identity, rows });
          } catch {
            /* Optional display snapshots never authorise actions. */
          }
        }
        recent.forEach(remember);
      })
      .catch(() => {}));
  }
  return {
    get(scope: BoardScope) {
      return memory.get(contextKey(scope))?.rows;
    },
    async restore(scope: BoardScope, device: boolean) {
      await load(device);
      return memory.get(contextKey(scope))?.rows;
    },
    set(identity: BoardScope, rows: DisplayRow[], device: boolean) {
      remember({ identity, rows });
      if (!device) return;
      writing = writing
        .then(async () => {
          await load(true);
          const entries = [...memory.values()];
          while (
            entries.length &&
            new TextEncoder().encode(JSON.stringify(entries)).length > GUEST_STORAGE_VALUE_BYTES
          )
            entries.shift();
          await host.storage.set("work-status:rows", entries as unknown as JsonValue, {
            scope: "device",
          });
        })
        .catch(() => {});
    },
  };
}
