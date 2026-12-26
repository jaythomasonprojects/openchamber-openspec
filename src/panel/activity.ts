import type { GuestSessionRecord, GuestSessionsSnapshot, HostClient } from "@openchamber/sdk";
import { mountButton } from "@openchamber/sdk/ui";
import type { Scope } from "./client.js";
import { inspectChatDestination } from "./worktree.js";
import { tooltip } from "./tooltips.js";
import { addButtonIcon, updateIcon } from "./button-icon.js";
import { currentTrackedSession, matchesTrackingItem } from "./tracked-change.js";

export type Activity = {
  sessionId: string;
  title: string;
  state: "failed" | "waiting" | "running";
};
export function activityState(session: GuestSessionRecord): Activity["state"] | null {
  if (session.activity === "idle" && session.outcome === "failed") return "failed";
  if (session.activity === "waiting-question" || session.activity === "waiting-permission")
    return "waiting";
  if (session.activity === "running" || session.activity === "retrying") return "running";
  return null;
}

export function observeActivity(host: HostClient, changed: () => void) {
  let scope: Scope | null = null;
  let generation = 0;
  let sessions: GuestSessionRecord[] = [];
  let snapshot: GuestSessionsSnapshot | null = null;
  let off: (() => void) | null = null;
  return {
    setScope(next: Scope | null) {
      if (scope === next) return;
      scope = next;
      const started = ++generation;
      off?.();
      off = null;
      sessions = [];
      snapshot = null;
      if (!next) return;
      void (async () => {
        const project = await inspectChatDestination(host, next.directory);
        if (generation !== started) return;
        let updates = 0;
        const accept = (value: GuestSessionsSnapshot) => {
          if (generation !== started) return;
          snapshot = value.projectId === project.id ? value : null;
          sessions =
            snapshot?.state === "ready"
              ? snapshot.sessions.filter((item) => item.projectId === project.id)
              : [];
          changed();
        };
        const unsubscribe = await host.onSessions(project.id, (snapshot) => {
          updates++;
          accept(snapshot);
        });
        if (generation !== started) {
          unsubscribe();
          return;
        }
        off = unsubscribe;
        const observed = updates;
        const initial = await host.listSessions(project.id);
        if (updates === observed) accept(initial);
      })().catch(() => {
        if (generation === started) {
          sessions = [];
          snapshot = null;
          changed();
        }
      });
    },
    trackingContext(sessionId: string | null) {
      if (!scope || !snapshot || !sessionId) return null;
      const captured = { ...scope, projectId: snapshot.projectId, sessionId };
      const session = currentTrackedSession(captured, snapshot);
      return session ? { scope: captured, session } : null;
    },
    forChange(change: string): Activity | null {
      if (!scope) return null;
      const captured = scope;
      const candidates = sessions.filter(
        (session) =>
          activityState(session) &&
          session.items.some((item) => matchesTrackingItem(captured, item, change)),
      );
      const priority = { failed: 0, waiting: 1, running: 2 };
      candidates.sort(
        (a, b) =>
          priority[activityState(a)!] - priority[activityState(b)!] ||
          b.updatedAt - a.updatedAt ||
          a.id.localeCompare(b.id),
      );
      const session = candidates[0];
      return session
        ? { sessionId: session.id, title: session.title, state: activityState(session)! }
        : null;
    },
    dispose() {
      generation++;
      off?.();
      sessions = [];
    },
  };
}

export function mountActivity(
  root: HTMLElement,
  open: (id: string) => void,
  { trackSlot = false } = {},
) {
  const target = document.createElement("span");
  target.className = "session-activity";
  root.append(target);
  let item: Activity | null = null;
  let track: (() => void) | undefined;
  const handle = mountButton(target, {
    label: "",
    variant: "outline",
    size: "sm",
    disabled: true,
    onClick: () => {
      if (item) open(item.sessionId);
      else track?.();
    },
  });
  const icon = addButtonIcon(target, trackSlot ? "link" : "idle");
  const button = target.querySelector("button")!;
  const labels = { failed: "Failed", waiting: "Waiting", running: "Running" };
  return {
    update(next: Activity | null, onTrack?: () => void) {
      const iconChanged = next?.state !== item?.state;
      item = next;
      track = onTrack;
      target.hidden = !next && !trackSlot;
      handle.update({ disabled: !next && !track });
      target.dataset.state = next?.state ?? "idle";
      // Replacing the SVG can shrink the slot long enough for WebKit to clamp List panning.
      if (iconChanged) updateIcon(icon, next?.state ?? (trackSlot ? "link" : "idle"));
      const label = next
        ? `${labels[next.state]}: ${next.title}`
        : trackSlot
          ? "Track in this chat"
          : "No current session activity";
      button.setAttribute("aria-label", label);
      tooltip(button, label, "action");
    },
    dispose() {
      handle.dispose();
      target.remove();
    },
  };
}
