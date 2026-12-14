# Design

## Context

See `proposal.md` for motivation and the 1.6.0 scope. Work Status follows the current chat, not
every chat in a checkout. Its retained implementation is disabled and requires implementation and
visible acceptance before release inclusion.

- `tracked-change.ts` returns the current chat's first qualifying item, with a worktree-name
  fallback. `contextKey` and `status-cache.ts` already include chat identity.
- `status-controller.ts` owns current-chat context, session subscriptions, completion-triggered
  reads, scoped board handoff and keyed progress-ring rows.
- `board-view.ts` builds List rows and `primary-action.ts` owns primary/destination controls and
  More. `controller.ts` owns guarded prompt composition and workflow launches.
- `activity.ts` observes project sessions for main-board activity. Its multi-session urgency remains
  appropriate there; Work Status needs only its current chat's activity.
- `client.summaries` accepts listing entries but sends no selection to `/summaries`. The service
  validates metadata across the active tree and runs `status --all` before client-side filtering.
  That path cannot meet the tracked-only summary-read contract.
- The pinned SDK's `API.md`, Actions and Workspace lists, documents `sessionLink` for the current
  existing session and authoritative directory coverage with extension-owned `items`. It does not
  expose a public unlink method. Workspace `links` are external threads, not these change items.

## Goals / Non-Goals

**Goals:** Keep session links authoritative, reuse the List row and per-change workflow behaviour,
and retain current-chat isolation across display, reads, navigation and mutations.

**Non-Goals:** A general workflow framework, another tracking database, a hidden-changes list,
arbitrary-session selection, cross-chat/worktree aggregation, upstream implementation or unapproved
host/SDK upgrades. The separate `refine-session-status-button` change is not part of this work.

## Decisions

### Project every explicit link from the current chat

Keep `sessionId` in `BoardScope`, `contextKey`, display-cache identity and navigation handoffs.
Inspect all items from the exact current session, admitting only this installation's active-change
items with matching directory, root, planning target and `item.id === data.change`. Exclude
project/bulk references. Intersect with the fresh listing and deduplicate in listing order.

Require ready exact-directory coverage before inferring links or empty success, even when the
aggregate project topology is in error. Remove worktree-name inference: it cannot distinguish a real
link from a coincidental name or support explicit Untrack.

Changing chat invalidates rows, read generations and captured actions, even within the same
checkout. Other chats do not contribute membership, Work Status activity or completion reads.
Preserve main-board multi-session scope and failed-before-waiting-before-running urgency.

This reuses the current chat-scoped lifetime instead of introducing the retained design's
checkout-wide resolver, completion baseline and cache migration.

### Track through the supported current-session link operation

Reuse `changeItem` and its installation-aware `PANEL_ID`, with destination directory, root, planning
target, change and active collection. Obtain authoritative current-session metadata and check the
captured project/chat/context and active change before calling `host.sessionLink`. An existing exact
link is a no-op, not another membership entry.

Do not compose, attach an unsent chip, send a prompt, open a session or create a worktree. This lets
an idle chat be linked before work and a busy unlinked chat be adopted without restarting its work.
Subsequent ordinary chat activity follows the persisted item through existing host snapshots.

Observe authoritative membership after dispatch. Report failures in the relevant context. After an
uncertain outcome, inspect the original project's session snapshot for the original exact item; do
not automatically repeat the mutation or reinterpret replacement-chat state as success.

Keep context-generation guards before and after asynchronous work. The documented operation targets
the host's current session, not an explicit session ID; extension-side checks are not an atomic
compare-and-set across every possible host navigation race. Do not claim otherwise.

### Resolve supported unlinking before implementing Untrack

**Blocking dependency:** The pinned public SDK exposes no operation that removes the current chat's
extension-owned change item. A supported upstream contract must be identified before implementing
Untrack or declaring this change complete.

The contract must remove exactly this installation's matching item from the current existing chat,
preserve other items and other chats, and work without sending, changing the composer or
interrupting busy work. Record the actual supported interface and its host/SDK version, permission
and consumer implications for approval before any dependency or manifest upgrade.

Do not invent a method name, write host-private storage, call internal browser HTTP, clear unrelated
items or substitute a saved hide list. A private service route cannot grant access that the SDK does
not expose. If no supported contract is available, stop the dependent work and report the blocker;
do not silently omit Untrack or present a fake-host-only method as implementation evidence.

Once supported, Untrack uses the same captured context and authoritative membership checks as Track.
Its success removes only the current chat's matching item. Authoritative link removal removes the
Work Status row; another chat can remain linked and continue contributing main-board activity.

### Share row presentation and per-change workflow behaviour, not the entire board

Extract the smallest shared List-style row presentation needed by `board-view.ts` and
`status-controller.ts`. Keep main List labels and activity/session-opening/Track controls. Work
Status omits labels and uses a passive current-chat glyph without a button-sized hit target or tab
stop. Reuse the clickable name, native action strip, full primary caption, destination menu and
More. Remove the progress ring and separate row Open control.

Extend `primary-action.ts` with an explicit non-workflow Untrack callback and availability. Do not
encode Untrack as a `WorkflowIntent` or add launch destinations for it. More exists when secondary
workflows or Untrack are available, with Untrack separated after the normal workflow groups.

Share only the context-bound per-change compose/launch path needed by both controllers. Reuse
`actionPrompt`, `changeItem`, workflow availability/destination rules, worktree inspection and
partial/uncertain launch handling. Current-chat workflows remain unsent; explicit New chat and
Apply's New worktree retain their normal creation and navigation behaviour.

Keep membership, selection and read scheduling in their respective controllers. Do not mount the
board's toolbar, stage sections, filters or independent board loading in Work Status, and do not
build a generic workflow framework to share a few actions.

### Add selected summaries to the existing private service request

Add an optional `changeIds` selection to the existing `/summaries` request and client call. Validate
the supplied names with existing change-name and request bounds. Omission preserves the board's
existing all-change batch path; an explicit empty selection means no summaries, never all changes.
Malformed input must fail rather than broaden the request.

For a selection, reuse `changeState` and `summaryFor` for only those named changes, with existing
root/planning/path checks and per-change error reporting. Do not validate every change's metadata,
run `status --all` and filter afterwards, or read task/document contents. This reuses the existing
`status --change` command and response fields rather than requiring a new CLI command or flag.
Preserve the existing summary response shape and root/planning validation.

Work Status supplies only deduplicated linked IDs present in its active listing, obtains their
planning summaries for `deriveChange`, and merges exact task counts from the listing. Reuse the
normal skill/profile read for available workflows. A pending or failed summary cannot become an
invented stage, successful profile or enabled workflow.

The selected path is a private protocol extension bundled with its client and service. Rebuild both
installable bundles. It does not itself add an extension permission or public CLI requirement.

### Retain current-chat refresh boundaries, stale display and scoped navigation

Use the current-chat subscription for activity and the existing current-chat completed-turn trigger
for refreshed listing counts and tracked summaries. Membership changes, context replacement,
explicit Refresh and coverage recovery also schedule reads. Preserve no overlapping reads and at
most one queued refresh. Other-chat completions, activity-only updates, visibility and polling do
not read change data or reload the main board.

Invalidate removed membership immediately, and recheck current links after awaits so late summary
results or cache restores cannot restore an untracked row. Retain subscription-generation and
read-versus-newer-snapshot guards.

Keep the existing bounded, full-current-chat display cache rather than migrating it to checkout
scope or storing workflow authority. Counts remain `Last known` during pending/failed reads. Current
session coverage, active listing and workflow reads authorise actions, never cached counts.
Unsupported device storage remains optional without an instance-storage fallback.

The row name uses the existing installation-aware consume-once board handoff. Preserve `BoardScope`,
expiry, cancellation and chat-switch invalidation. Header New change still opens the board's
creation dialogue; Open board still reveals this installation's rail. Neither introduces an
automatic create, cross-chat navigation target or main-board refresh.

Reuse native List action-strip layout, local overflow and keyboard reveal without shrinking
interactive targets. Keep host gutters, header metrics, theme/tooltip preferences, accessible exact
counts, mounted control identity and status-frame auto-height reporting.

## Risks / Trade-offs

- Untrack lacks a public upstream operation: treat it as a dependency gate, not a reason to invent
  local tracking state or claim the complete feature is ready.
- Current-session mutations can race navigation: keep exact pre/post checks and honest
  reconciliation without claiming atomic guarantees the host contract does not provide.
- Full workflow rows need more data than counts-only rows: select linked summaries in the service,
  retain read scheduling and prohibit unlinked summary/document prefetch.
- Shared presentation could change the main List or separate visual refinement: retain its labels,
  activity behaviour and geometry except the explicit Track/Untrack changes, and keep its
  controller.
- Multiple linked changes show the same chat activity: describe session activity accessibly without
  claiming that every linked change is being worked on or completed.
- Removing the focused row via Untrack can lose focus: use existing visible-equivalent focus
  handling without dispatching another action.

## Migration Plan

Use existing fake-host panel tests for link membership, Track/Untrack, ordinary-chat activity,
List-style rows, workflow parity and context isolation. Use the existing service tests for selected
summary reads and unchanged unselected board behaviour. Keep tests with their implementation slices,
and do not add a new test file or helper.

No manual-list or cache migration is needed. Persisted session links remain authoritative; the
current-session display-cache identity remains intact. Record any approved upstream dependency
change separately before relying on it.

During the reviewed 1.6.0 implementation, restore the Work Status release flag and manifest
contribution together, rebuild the panel/status/service bundles and update the README.
Install/update and disable/enable the extension in the loopback development host, then verify the
agreed behaviour. Ask before any check creates real sessions or worktrees, and observe the existing
SDK stream passively during inspection.

Run applicable focused checks during development, then the full release checks and
Chromium/Firefox/WebKit verification before release inclusion. Report unavailable coverage
explicitly. Rolling back the extension presentation and release selection does not undo intentional
user link/unlink operations; do not restore removed links or mutate session history as rollback.
