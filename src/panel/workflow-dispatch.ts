import { HostRequestError, type AttachIssueRequest, type HostClient } from "@openchamber/sdk";
import type { DerivedChange } from "../model.js";
import type { Scope, createClient } from "./client.js";
import type { Notify } from "./presentation.js";
import { actionPrompt } from "./prompts.js";
import { currentTrackedSession, matchesTrackingItem, trackingItem } from "./tracked-change.js";
import { inspectChatDestination, inspectWorktreeDestination } from "./worktree.js";
import type { Destination, Workflow } from "./workflow.js";

export async function prepareChangePrompt(
  host: HostClient,
  notify: Notify,
  change: DerivedChange,
  workflow: Workflow,
  current: () => boolean,
) {
  try {
    await host.compose({ text: actionPrompt(change, workflow), mode: "replace" });
  } catch (caught) {
    if (current())
      await notify(
        "error",
        caught instanceof HostRequestError
          ? caught.message
          : "The workflow prompt could not be prepared.",
      );
    return false;
  }
  if (!current()) return false;
  void notify("success", "Workflow prompt prepared in the open composer.");
  return true;
}

export async function startWorkflow(
  host: HostClient,
  client: ReturnType<typeof createClient>,
  notify: Notify,
  scope: Scope,
  launch: {
    workflow: string;
    change?: string;
    name: string;
    item: AttachIssueRequest;
    text: string;
    destination: Destination;
  },
  current: (dispatched?: boolean) => boolean,
  completion?: {
    wait: () => Promise<void> | undefined;
    canNavigate: () => boolean;
  },
) {
  const { workflow, change, name, item, text, destination } = launch;
  let dispatched = false;
  let knownSession: string | null = null;
  try {
    const project =
      destination === "worktree"
        ? await inspectWorktreeDestination(host, scope.directory, name)
        : await inspectChatDestination(host, scope.directory);
    if (!current()) return;
    const listing = await client.list(scope.directory, scope.root, scope.planning);
    if (!current()) return;
    if (change && !listing.changes.some(({ id }) => id === change))
      throw new Error("This change is no longer available. Refresh before starting a workflow.");
    dispatched = true;
    const result = await host.startSession({
      ...item,
      projectId: project.id,
      ...(destination === "worktree"
        ? { worktree: { kind: "new" as const, name } }
        : scope.directory !== project.directory
          ? { worktree: { kind: "existing" as const, directory: scope.directory } }
          : {}),
      navigation: "preserve",
      text,
    });
    knownSession = result.sessionId;
    const resource = result.worktree
      ? ` Worktree ${result.worktree.name} at ${result.worktree.directory} is retained.`
      : "";
    if (
      destination === "worktree" &&
      result.sessionId &&
      (!result.directory ||
        !result.worktree ||
        result.worktree.name !== name ||
        result.worktree.directory !== result.directory)
    ) {
      if (completion) await completion.wait();
      if (current(true))
        await notify(
          "error",
          `Session ${result.sessionId} was returned with an unexpected worktree result.${resource} Inspect it before another attempt.`,
        );
      return;
    }
    let linkIssue =
      result.sessionId && result.linked === false
        ? " Its workflow reference could not be saved."
        : "";
    if (destination === "worktree" && result.sessionId && result.directory && change) {
      try {
        const target = await client.list(result.directory);
        if (!target.changes.some(({ id }) => id === change))
          throw new Error("The change is not active in the new worktree.");
        const sessionId = result.sessionId;
        const targetScope = {
          directory: target.directory,
          root: target.root,
          planning: target.planning,
          projectId: project.id,
          sessionId,
        };
        const link = trackingItem(targetScope, change);
        if (link.url !== item.url) {
          // The host saves the launch item before returning the new checkout's identity.
          let failure: unknown;
          try {
            await host.sessionLink({ ...link, sessionId });
          } catch (caught) {
            failure = caught;
          }
          const readSession = async () =>
            currentTrackedSession(targetScope, await host.listSessions(project.id));
          const session = await readSession();
          if (!session?.items.some((entry) => matchesTrackingItem(targetScope, entry, change)))
            throw failure ?? new Error("Could not confirm the new worktree's tracking link.");
          const hasLaunchLink = (record: NonNullable<typeof session>) =>
            record.items.some((entry) => matchesTrackingItem(scope, entry, change));
          if (hasLaunchLink(session)) {
            try {
              await host.sessionUnlink({ url: item.url, sessionId });
            } catch (caught) {
              const confirmed = await readSession();
              if (!confirmed || hasLaunchLink(confirmed)) throw caught;
            }
          }
          linkIssue = "";
        }
      } catch (caught) {
        linkIssue = ` Could not finish tracking in the new worktree. ${caught instanceof Error ? caught.message : "Inspect its session links."}`;
      }
    }
    if (completion) await completion.wait();
    if (!current(true)) return;
    if (!result.sessionId || result.sent !== "sent") {
      await notify(
        "error",
        result.sessionId
          ? `Session ${result.sessionId} exists, but ${workflow} submission was not confirmed (${result.sent}).${resource}${linkIssue} Inspect it before another attempt.`
          : `${workflow} creation failed (${"failure" in result ? result.failure : "unknown"}).${resource} Inspect worktrees and sessions before another attempt.`,
      );
      return;
    }
    const navigationIssue =
      completion && !completion.canNavigate()
        ? " Work Status could not check the change listing, so the session was not opened. Open it from the session list."
        : "";
    // The host already confirms ordinary successful change launches.
    if (linkIssue || navigationIssue || !change) {
      await notify(
        linkIssue || navigationIssue ? "info" : "success",
        `${workflow} submitted in session ${result.sessionId}.${linkIssue}${navigationIssue}`,
      );
      if (navigationIssue) return;
      if (completion) await completion.wait();
    }
    if (completion ? completion.canNavigate() : current()) await host.openSession(result.sessionId);
  } catch (caught) {
    if (dispatched && completion) await completion.wait();
    if (!current(dispatched)) return;
    const refused =
      !knownSession &&
      caught instanceof HostRequestError &&
      ["NOT_GRANTED", "DISABLED", "NO_DIRECTORY"].includes(caught.code);
    await notify(
      "error",
      knownSession
        ? `${workflow} session ${knownSession} exists, but it could not be opened. Inspect that session; submission will not be repeated.`
        : refused
          ? `${workflow} launch refused: ${caught.message}`
          : dispatched
            ? `${workflow} launch outcome is uncertain. A worktree, session or sent prompt may already exist. Inspect worktrees and sessions before another attempt; this launch will not be retried automatically. ${caught instanceof Error ? caught.message : ""}`
            : caught instanceof Error
              ? caught.message
              : "Worktree inspection failed. No creation was requested.",
    );
  }
}
