import type { GuestSessionRecord, HostClient } from "@openchamber/sdk";
import { mountButton } from "@openchamber/sdk/ui";
import type { Scope } from "./client.js";
import { inspectChatDestination } from "./worktree.js";
import { tooltip } from "./tooltips.js";
import { addButtonIcon, createIcon } from "./button-icon.js";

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
  let off: (() => void) | null = null;
  return {
    setScope(next: Scope | null) {
      if (scope === next) return;
      scope = next;
      const started = ++generation;
      off?.();
      off = null;
      sessions = [];
      if (!next) return;
      void (async () => {
        const project = await inspectChatDestination(host, next.directory);
        if (generation !== started) return;
        let updates = 0;
        const accept = (snapshot: Awaited<ReturnType<HostClient["listSessions"]>>) => {
          if (generation !== started) return;
          sessions =
            snapshot.state === "ready"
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
          changed();
        }
      });
    },
    forChange(change: string): Activity | null {
      if (!scope) return null;
      const captured = scope;
      const candidates = sessions.filter(
        (session) =>
          activityState(session) &&
          session.items.some((item) => {
            const data = item.data;
            return (
              data &&
              typeof data === "object" &&
              !Array.isArray(data) &&
              data.kind !== "project" &&
              data.directory === captured.directory &&
              data.root === captured.root &&
              data.planning === captured.planning &&
              data.change === change &&
              data.collection === "active"
            );
          }),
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
  { passive = false } = {},
) {
  const target = document.createElement("span");
  target.className = "session-activity";
  root.append(target);
  let item: Activity | null = null;
  const handle = mountButton(target, {
    label: "",
    variant: "ghost",
    size: "sm",
    onClick: () => {
      if (item) open(item.sessionId);
    },
  });
  addButtonIcon(target, "running");
  const button = target.querySelector("button")!;
  const idle = document.createElement("span");
  idle.className = "activity-idle";
  idle.setAttribute("role", "img");
  idle.setAttribute("aria-label", "No current session activity");
  idle.append(createIcon("idle"));
  idle.hidden = true;
  if (passive) target.append(idle);
  const labels = { failed: "Failed", waiting: "Waiting", running: "Running" };
  return {
    update(next: Activity | null) {
      const replaced = next?.state !== item?.state;
      item = next;
      target.hidden = !next && !passive;
      button.hidden = !next;
      idle.hidden = !!next;
      target.dataset.state = next?.state ?? "idle";
      if (!next) return;
      if (replaced) {
        target.querySelector("button > svg")?.remove();
        addButtonIcon(target, next.state);
      }
      const label = `${labels[next.state]}: ${next.title}`;
      button.setAttribute("aria-label", label);
      tooltip(button, label);
      target.dataset.state = next.state;
    },
    dispose() {
      handle.dispose();
      target.remove();
    },
  };
}
