import type { HostClient } from "@openchamber/sdk";

export type CollapseState = Record<string, boolean>;
export const collapseDefaults = (): CollapseState => ({
  planning: false,
  ready: false,
  progress: false,
  complete: false,
  archived: true,
});

export function identityHash(value: string) {
  let hash = 0xcbf29ce484222325n;
  for (const byte of new TextEncoder().encode(value))
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
  return hash.toString(16).padStart(16, "0");
}

function storageKey(projectId: string, root: string) {
  return `collapse:${identityHash(`${projectId}\0${root}`)}`;
}

export function createCollapse(host: HostClient, changed: () => void) {
  let generation = 0;
  let identity: { projectId: string; root: string } | null = null;
  let state = collapseDefaults();
  return {
    get state() {
      return state;
    },
    async enter(projectId: string, root: string) {
      const started = ++generation;
      identity = { projectId, root };
      state = collapseDefaults();
      try {
        const stored = await host.storage.get(storageKey(projectId, root));
        if (started !== generation) return;
        if (
          stored &&
          typeof stored === "object" &&
          !Array.isArray(stored) &&
          stored.projectId === projectId &&
          stored.root === root &&
          stored.sections &&
          typeof stored.sections === "object" &&
          !Array.isArray(stored.sections)
        ) {
          for (const key of Object.keys(state)) {
            const value = stored.sections[key];
            if (typeof value === "boolean") state[key] = value;
          }
        }
      } catch {
        /* Storage is advisory; defaults remain usable. */
      }
    },
    toggle(section?: string, collapsed?: boolean) {
      if (section) state = { ...state, [section]: !state[section] };
      else state = Object.fromEntries(Object.keys(state).map((key) => [key, !!collapsed]));
      changed();
      if (identity) {
        const { projectId, root } = identity;
        void host.storage
          .set(storageKey(projectId, root), { projectId, root, sections: state })
          .catch(() => {});
      }
    },
    reset() {
      generation++;
      identity = null;
      state = collapseDefaults();
    },
  };
}
