# Design

## Context

See `proposal.md` for motivation and the 1.6.0 planning target. This retained design needs
reassessment before implementation or re-enabling Work Status. Tracking, controller invalidation,
navigation and cached identity currently share a chat-scoped context.

- `src/panel/tracked-change.ts` finds the open session, returns its first valid item and otherwise
  uses an exact worktree-name fallback. `contextKey` includes `sessionId`.
- `src/panel/status-controller.ts` resets the overview and its subscription on every chat switch,
  paints every row from the open session's activity and listens for that chat's completed turns.
- `src/panel/activity.ts` already defines activity classification and the board's urgency ordering.
  Its observer owns a separate subscription and is not a checkout-wide tracking resolver.
- `src/panel/status-cache.ts` holds bounded, display-only counts. The board mailbox in
  `src/contracts.ts` deliberately includes the current chat in `BoardScope`.
- `test/panel.test.mjs` explicitly expects the first link to win. Its `open-session` fake records an
  RPC but does not perform navigation.

The existing `session-change-section` contract requires one change in the shown chat. The delta
replaces that contract rather than treating its existing tests as the desired behaviour.

The SDK's `API.md`, Workspace lists and subscriptions, exposes per-project session snapshots with
exact-directory coverage, extension-owned `items`, `activity` and `outcome`. Its `links` field is
for external issues and pull requests, not OpenSpec change items. Use `items`. Live session updates
already use the declared `sessions` permission.

## Goals / Non-Goals

**Goals:** Keep one authoritative checkout projection for row membership, per-change activity and
relevant session identity. Separate its lifetime from chat-specific navigation.

**Non-Goals:** A new tracking store, host/SDK change, event service, board-wide refresh strategy or
rework of the board's link creation and activity presentation.

## Decisions

### Project existing session items into an exact checkout scope

Give the status resolver a panel-local identity containing `projectId`, `directory`, `root` and
`planning`, without `sessionId`. Preserve ready exact-directory coverage as the authority for both
links and empty success, including when aggregate project topology is in error.

Inspect every session whose `projectId` and `directory` match. Inspect every extension-owned item on
those sessions. Preserve the current item's object, directory/root/planning, active collection and
`item.id === data.change` checks; exclude project/bulk items. Collect a change-to-sessions map,
deduplicating each session per change. There is no busy-only or sidebar In work filter: an idle chat
remains linked to an active change.

Intersect these links with the fresh listing to derive rows. Follow listing order so session
snapshot reordering does not reorder rows or cause false membership changes. Changes to scoped link
identities can queue a fresh listing, including links whose change is not in the retained listing
yet. Changes outside the selected checkout cannot do so.

Remove worktree-name inference. Session directory is mandatory even if an item claims the selected
directory or several worktrees share a planning root. Shared planning does not widen checkout scope.

Alternatives: returning all items from the open session still misses other chats; project-wide
aggregation admits other worktrees; a saved list recreates the manual state this change excludes.
The smallest sufficient solution is an in-memory projection of the existing subscription.

### Keep overview and navigation identities separate

`status-controller.ts` retains rows, subscription and read generation across same-checkout chat
switches. Keep the latest chat id separately. A directory/context replacement clears scoped
projection, completion baseline and actionable rows, and invalidates late work as it does today.
Authoritative listing root/planning replacement also invalidates the old overview.

Build the existing `BoardScope` for each Open/New change request from the overview identity plus the
current chat id, including `null` where supported. Capture a chat/navigation generation as well as
checkout identity. A chat switch cancels a pending handoff but does not invalidate progress reads.
Do not remove `sessionId` from `BoardScope`, mailbox comparison or service validation.

This avoids weakening navigation isolation simply to make display state survive chat switches. No
service protocol change is needed.

### Aggregate activity from the same qualifying sessions

Reuse `activityState` and the existing failed, waiting, running ordering from `activity.ts`. Factor
the small pure urgency selection for reuse if needed; do not mount its observer or add a second
subscription. Preserve the board's existing tie-breaks when selecting a representative session. Each
status row uses only the sessions already admitted by its scoped link projection.

When no urgent state qualifies, all-known-idle sessions yield idle; unavailable activity yields
unknown. Keep the current neutral icons and accessible labels. Update keyed rows immediately on
session snapshots. Link removal drops a row only after its last qualifying session link disappears
or its change leaves the active listing.

### Refresh counts from observed linked-session completions

Use project session snapshots as the single source for background-chat activity and completion. Do
not depend on a current-chat lifecycle push being delivered for background sessions. This is an
extension-side use of the existing SDK contract, not a workaround requiring upstream changes.

Compare consecutive snapshots only when the selected directory has authoritative ready coverage. For
sessions linked to listed active changes, observe an engaged state (`running`, `retrying`,
`waiting-question` or `waiting-permission`) becoming idle. That ends the observed turn and queues a
listing read, whether the terminal outcome is completed or failed: either can leave task edits.
Classify completion separately from activity-icon priority.

The first ready snapshot establishes the baseline rather than replaying historical completed
outcomes. A repeated idle snapshot, tool/title update, chat selection, waiting transition or
unrelated session does not queue a progress read. Loading/error/unknown activity and missing records
do not prove completion. Coverage recovery already requires a fresh listing and a new baseline.
Remove the status controller's shown-chat-only progress-refresh path so one completion is not
counted through two sources.

Retain the existing no-overlap/one-queued-refresh scheduler. A completion during an in-flight read
queues a follow-up even if a previously observed row already exists. One listing supplies counts for
all rows; there are no per-change status/tasks reads and no board reload.

Retain subscription generation guards. If an explicit session read overlaps subscription updates,
accept the read only if no newer subscribed snapshot has arrived. Recheck scoped membership after
awaiting display-cache restoration before enabling actions.

### Keep cached data optional and checkout-scoped

Change the display-cache identity to the overview identity, retaining its existing limits and
device-storage failure behaviour. Ignore legacy entries carrying chat-scoped identity rather than
merging them into checkout-wide membership; no migration is needed for disposable display counts. Do
not access manual tracking keys.

Cache rows only for display and filter restores through current links and the active listing.
Maintain `Last known` and disabled Open during pending/failed reads. Same-checkout chat switches
leave the cache identity and mounted rows untouched.

Update the empty copy to `No session-linked changes in this checkout.` and remove the open-chat gate
for showing either links or a ready empty state. Retain current compact geometry, header controls,
focus retention and zero-task progress hiding.

### Test through the existing fake SDK host

Use `test/panel.test.mjs` for all added regressions, matching the seam proposed during exploration.
There is no new test file/helper or CLI-output seam. Extend its existing `open-session` handler so
the two-chat board-icon test performs host-like chat selection, not merely an RPC assertion. Keep
cross-checkout directory changes explicit in their own fixtures so unrelated tests do not acquire
invented worktree navigation.

Drive background completion through session snapshots while another chat is selected. Assert visible
rows, their activity/counts, retained DOM controls and scoped listing request counts. Replace
obsolete first-link-wins, shown-chat-only refresh, session-empty and worktree-fallback expectations
where the contract changes; retain their still-relevant coverage and stale-state checks. Tasks
define vertical slices, each with a failing regression before its behaviour change.

## Risks / Trade-offs

- A project subscription contains other worktrees' data: filter both session and item identities
  before membership, activity or completion decisions. Pin the shared-root case in the fake host.
- Separating chat and checkout lifetime could weaken handoff cancellation: preserve the existing
  mailbox scope and test a pending request across a same-checkout chat switch.
- Session snapshots are observations, not a durable turn log: use observed authoritative
  transitions, initial/recovery reads and explicit Refresh. Do not invent completion from absent
  metadata or add polling to reconstruct missed history.
- Legacy cached counts cannot supply a complete checkout overview: ignore them and obtain a fresh
  listing rather than adding a cache migration.
- Utility remains uncertain: reassess the glance view as recorded in `proposal.md` before
  implementation, without adding telemetry or a new settings toggle.

## Migration Plan

Rebuild the tracked panel/status bundles after implementation and install/update the extension in
the loopback development host. No link-data or manual-list migration, permission approval or CLI
upgrade is required. The optional display cache repopulates from live data.

Before release, run the full project checks and browser verification specified in the tasks.
Reverting the feature code and rebuilt bundles restores the prior display behaviour without changing
persisted session links. Keep the separate release feature-flag work and any decision to remove the
feature outside this implementation.
