import type { HostClient } from "@openchamber/sdk";

async function ready<T extends { state: "loading" | "ready" | "error" }>(
  read: () => Promise<T>,
  subscribe: (listener: (value: T) => void) => Promise<() => void>,
): Promise<T> {
  const initial = await read();
  if (initial.state === "ready") return initial;
  if (initial.state === "error")
    throw new Error(
      "Host workspace inspection failed. Inspect worktrees and sessions before trying again.",
    );
  let off: (() => void) | undefined;
  let finished = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await new Promise<T>((resolve, reject) => {
      let snapshot: T | undefined;
      const complete = () => {
        // The SDK can deliver a snapshot before returning the unsubscribe function.
        if (snapshot && off) resolve(snapshot);
      };
      timer = setTimeout(() => {
        reject(new Error("Host workspace inspection timed out. No creation was requested."));
      }, 20_000);
      void subscribe((value) => {
        if (finished || snapshot || value.state === "loading") return;
        if (value.state === "ready") {
          snapshot = value;
          complete();
        } else reject(new Error("Host workspace inspection failed."));
      }).then((unsubscribe) => {
        if (finished) unsubscribe();
        else {
          off = unsubscribe;
          complete();
        }
      }, reject);
    });
  } finally {
    finished = true;
    clearTimeout(timer);
    off?.();
  }
}

export async function inspectChatDestination(host: HostClient, directory: string) {
  const projects = await ready(
    () => host.listProjects(),
    (listener) => host.onProjects(listener),
  );
  const owners = projects.projects.filter((project) => project.directory === directory);
  if (!owners.length) {
    // A loading worktree list needs a temporary subscription, and the host limits those per frame.
    for (const project of projects.projects) {
      const trees = await ready(
        () => host.listWorktrees(project.id),
        (listener) => host.onWorktrees(project.id, listener),
      );
      if (trees.worktrees.some((tree) => tree.directory === directory)) owners.push(project);
    }
  }
  if (owners.length !== 1)
    throw new Error(
      "Cannot identify the originating registered project. No worktree was requested.",
    );
  return owners[0]!;
}

export async function inspectWorktreeDestination(
  host: HostClient,
  directory: string,
  name: string,
) {
  const project = await inspectChatDestination(host, directory);
  const [trees, sessions] = await Promise.all([
    ready(
      () => host.listWorktrees(project.id),
      (listener) => host.onWorktrees(project.id, listener),
    ),
    ready(
      () => host.listSessions(project.id),
      (listener) => host.onSessions(project.id, listener),
    ),
  ]);
  if (sessions.coverage.some((item) => item.state !== "ready"))
    throw new Error("Session inspection is incomplete. Inspect the project before trying again.");
  const collision = trees.worktrees.find((tree) => tree.name === name || tree.branch === name);
  const session = sessions.sessions.find(
    (session) => session.worktree?.name === name || session.worktree?.branch === name,
  );
  if (collision || session)
    throw new Error(
      `Worktree or session for ${name} already exists${collision ? ` at ${collision.directory}` : ` (session ${session!.id})`}. Inspect it instead of creating another worktree.`,
    );
  return project;
}
