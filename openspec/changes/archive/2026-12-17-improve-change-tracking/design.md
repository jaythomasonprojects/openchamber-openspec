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
- OpenChamber 2.9.0's SDK `API.md`, Actions and Workspace lists, documents targeted `sessionLink`,
  `sessionUnlink` and exact-directory coverage. Workspace `items` identify the extension's
  references; the host verifies installation ownership when removing a persisted link.

## Goals / Non-Goals

**Goals:** Keep session links authoritative, reuse native row controls and per-change workflow
behaviour in a borderless Work Status layout, and retain current-chat isolation across display,
reads, navigation and mutations.

**Non-Goals:** A general workflow framework, another tracking database, a hidden-changes list,
arbitrary-session selection, cross-chat/worktree aggregation, upstream implementation or unapproved
host/SDK upgrades. The separate `refine-session-status-button` change, main-panel simple-menu
migration and custom Labels filter are not part of this work.

## Decisions

### Project every explicit link from the current chat

Keep `sessionId` in `BoardScope`, `contextKey`, display-cache identity and navigation handoffs.
Inspect all items from the exact current session, admitting only the new active-change format with
matching directory, root, planning target and the stable identifier derived from that scope and
change name. Exclude project/bulk references and earlier link formats. Intersect with the fresh
listing and deduplicate in listing order. Leave earlier links intact; do not migrate or unlink them.

Require ready exact-directory coverage before inferring links or empty success, even when the
aggregate project topology is in error. Remove worktree-name inference: it cannot distinguish a real
link from a coincidental name or support explicit Untrack.

Changing chat invalidates rows, read generations and captured actions, even within the same
checkout. Other chats do not contribute membership, Work Status activity or completion reads.
Preserve main-board multi-session scope and failed-before-waiting-before-running urgency.

This reuses the current chat-scoped lifetime instead of introducing the retained design's
checkout-wide resolver, completion baseline and cache migration.

### Track through the supported current-session link operation

Use a neutral chain-link icon in the inactive Board/Compact/List slot's native outline button. Its
accessible name and preference-aware tooltip are `Track in this chat`. The link denotes the chat's
relationship to the change, not activity or task completion. Keep active-session icons and
navigation unchanged and Work Status's activity slot passive.

Reuse `trackingItem` and its installation-aware `PANEL_ID`, with destination directory, root,
planning target, change and active collection. Obtain authoritative current-session metadata and
check the captured project/chat/context and active change before calling `host.sessionLink`. An
existing exact link is a no-op, not another membership entry.

Do not compose, attach an unsent chip, send a prompt, open a session or create a worktree. This lets
an idle chat be linked before work and a busy unlinked chat be adopted without restarting its work.
Subsequent ordinary chat activity follows the persisted item through existing host snapshots.

Observe authoritative membership after dispatch. Report failures in the relevant context. After an
uncertain outcome, inspect the original project's session snapshot for the original exact item; do
not automatically repeat the mutation or reinterpret replacement-chat state as success.

Keep context-generation guards before and after asynchronous work and pass the captured session ID
to the host. The host checks project membership; extension-side checks are not an atomic
compare-and-set with navigation or changes to the active listing.

### Use OpenChamber 2.9.0 for exact session link mutations

Pin the SDK and Development host to 2.9.0 and raise the extension's minimum host to 2.9.0. The
[v2.9.0 SDK contract](https://github.com/openchamber/openchamber/blob/v2.9.0/packages/sdk/API.md)
uses `features.sessionLinks`, `sessionLink({ ...item, sessionId })` and
`sessionUnlink({ url, sessionId })` under the existing grants. The host limits targeted calls to the
frame's project and unlinks only the exact URL owned by this installation in the target session.
These metadata writes do not send, change the composer or interrupt busy work. Start-session links
can carry this ownership. Links that predate ownership cannot be claimed. OpenChamber installations
below 2.9.0 cannot install this version; no new grant is required.

Use distinct stable URLs and item identifiers derived from the change and its checkout, root and
planning identity. The fresh identifier is also necessary because the host matches existing links by
identifier as well as URL when linking. Do not use the former shared quickstart URL or its
identifiers for new tracking items.

Do not invent a method name, write host-private storage, call internal browser HTTP, clear unrelated
items or substitute a saved hide list. A private service route cannot grant access that the SDK does
not expose. If no supported contract is available, stop the dependent work and report the blocker;
do not silently omit Untrack or present a fake-host-only method as implementation evidence.

Untrack uses the same captured context and authoritative membership checks as Track. Its success
removes only the current chat's matching new-format item. Authoritative link removal removes the
Work Status row; another chat can remain linked and continue contributing main-board activity.

### Reuse native controls in borderless Work Status rows

Reuse the smallest existing name/action presentation needed by `board-view.ts` and
`status-controller.ts`, not a whole List row whose progress layout differs. Keep main List labels,
counts-only accessible progress and activity/session-opening/Track controls unchanged. Work Status
has no labels, visible task counts, tracked-count caption, per-change container, border, background
or expansion toggle. Use the host's section surface once, including its touch tint.

Each Work Status row has a compact passive current-chat glyph, clickable name and title-inline
action strip with one labelled primary action and an adjacent More trigger. The primary action
prepares the current-chat draft directly; its alternate destinations go in More instead of a
separate arrow. Keep the main-panel split buttons. The glyph has no button-sized hit target or tab
stop. Put a slim native-themed progress bar immediately below the title/action line, without a
progress ring, indented detail block or separate Open control. Reuse the board's
task-versus-planning-artefact progress meaning from current listing/summary data rather than
inventing another calculation or reading documents. Expose the exact metric and counts accessibly
and in enabled tooltips; taskless changes must not invent a task percentage.

New change, Open board and Refresh belong together in the section body's footer, including the empty
state. Keep the host-owned section title and disclosure. Use the SDK's `xs` controls on desktop with
ghost styling for More and the footer icons. Keep stock hover and focus states, visible controls at
rest and existing coarse-pointer targets of at least 44×44px.

Reuse the shared action controls and explicit non-workflow Untrack callback. Work Status More is
present when there are primary destinations, secondary workflows or Untrack to offer. List the
primary workflow's New chat then Apply-only New worktree, followed by the existing secondary groups,
with Untrack separated at the end. Identify the workflow in each destination label. Untrack has no
launch destinations and is not a `WorkflowIntent`.

Share only the context-bound per-change compose/launch path needed by both controllers. Reuse
`actionPrompt`, `trackingItem`, workflow availability/destination rules, worktree inspection and
partial/uncertain launch handling. After `compose` acknowledges the editable draft, revalidate the
captured action and use the same owned mutation and original-chat readback as Track. Compose
acknowledges the queued draft; it does not make draft and link a single operation. A rejected
compose skips tracking, and a tracking failure leaves the draft intact. An exact existing link is a
no-op. Send and draft discard do not affect the link. Explicit New chat and Apply's New worktree
retain their normal creation and navigation behaviour.

The host saves the launch item before it reveals a new worktree's directory, and does not rescope
the supplied item. Read the active change in the returned checkout and link the created session to
that exact scope. After readback confirms the destination link, remove only the launch's own
origin-scoped item from that session. Report a partial result if the target cannot be resolved or
the link cannot be confirmed; do not retry the workflow or remove the origin item first. Post-launch
link finalisation targets only the returned session; origin retirement suppresses feedback and
navigation without retargeting a launch the host already accepted.

Keep membership, selection and read scheduling in their respective controllers. Do not mount the
board's toolbar, stage sections, filters or independent board loading in Work Status, and do not
build a generic workflow framework to share a few actions.

### Use host popovers for Work Status menus only

The pinned SDK's `API.md`, Anchored popovers, documents `host.openPopover`, feature advertisement,
the fresh `surface: 'popover'` frame and native phone bottom sheet. An ordinary SDK menu remains
inside the owner iframe and can be clipped by the short status section. Use host popovers for Work
Status's combined More list, retaining the existing workflow groups and Untrack semantics. This is
not a migration of main-panel menus or the custom Labels filter.

Branch the existing status entry on `ready.surface` before mounting the normal status controller:
the popover frame renders only its supplied menu content with native SDK controls and theme updates.
It must not mount another section, subscribe as another controller or independently read the board.
Use explicit trigger activation, not hover previews, and a fresh opening ID with the originating
context and allowed intents. Keep owner action authority in the existing context-bound dispatch
path; captured child data alone cannot authorise a workflow or unlink.

Use the host's geometry, focus and dismissal lifecycle and content-height reporting rather than a
custom positioned overlay or phone sheet. Preserve keyboard menu navigation, accessible menu/item
names, focus recovery and native touch targets. A selection dispatches at most once; stale opening,
chat, change, stage or installation state cancels it. Opening, dismissal and child loading perform
no workflow, link mutation or extra change-data read. Dispose owner handles when their controls
retire.

Gate opening on advertised support and report unavailable menus honestly instead of silently falling
back to a clipped dropdown. Do not assume an upstream upgrade is authorised. The approved disposable
Docker preview demonstrated themed desktop content and a mobile Work Status bottom sheet with touch
selection/dismissal, not production workflow execution or physical-phone acceptance. The host
container does not automatically render an SDK action menu; its content and keyboard behaviour
remain the extension's responsibility.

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
scope or storing workflow authority. On the first load in a context, keep restored counts out of the
visible rows while the existing scoped listing, exact link coverage, selected summaries and
skills/profile are pending. Keep the footer and refresh spinner. Publish the initial row block with
its applicable controls, current-chat activity and meaningful progress together once those reads
settle. This uses the existing read boundary; it adds no requests or placeholder progress.

If the first read fails, show restored counts only as a non-actionable `Last known` fallback for
rows still confirmed by the current links and active listing. Preserve per-row summary and profile
failure handling. During a same-context refresh, keep already displayed rows, their progress and the
footer in place while the read is pending and those rows still belong. Stale counts retain their
accessible `Last known` label; show it visibly on rows that remain stale after the read. Current
session coverage, active listing and workflow reads authorise actions, never cached counts.
Unsupported device storage remains optional without an instance-storage fallback.

The row name uses the existing installation-aware consume-once board handoff. Preserve `BoardScope`,
expiry, cancellation and chat-switch invalidation. Body-footer New change opens the board's creation
dialogue; Open board reveals this installation's rail. Neither introduces an automatic create,
cross-chat navigation target or main-board refresh.

Give the Work Status action strip enough room for the final native primary action's paint inside the
host iframe, without changing the host wrapper, insets or main-panel action geometry. Keep More
before primary. When the controls do not fit together, reuse local action-strip overflow and include
the trailing clearance in the existing keyboard reveal without shrinking targets. Keep native theme
and tooltip preferences, exact accessible progress and mounted control identity. At the 14px
reference text size, keep 6px between a row and its progress and before the footer, and 12px between
changes, scaling with host text. Measure complete contents, including empty-state spacing, so a
section that fits the host's height limit does not acquire a vertical scrollbar.

## Risks / Trade-offs

- The composer Send path in 2.9.0 records guest references without installation ownership and has no
  exact extension Send hook. A composer attachment with the same identifier can replace an owned
  link, so current-chat workflows prepare text without attaching a chip. See
  [`recordLinkedReferences.ts`](https://github.com/openchamber/openchamber/blob/v2.9.0/packages/ui/src/components/chat/composer/input/recordLinkedReferences.ts)
  and the separate
  [server link mutations](https://github.com/openchamber/openchamber/blob/v2.9.0/packages/web/server/lib/openchamber-sessions/session-linked-issues.ts).
- Current-session mutations can race navigation: keep exact pre/post checks and honest
  reconciliation without claiming atomic guarantees the host contract does not provide.
- Full workflow rows need more data than counts-only rows: select linked summaries in the service,
  retain read scheduling and prohibit unlinked summary/document prefetch.
- Shared presentation could change the main List or separate visual refinement: retain its labels,
  activity behaviour and geometry except the explicit Track/Untrack changes, and keep its
  controller.
- Host popovers load a separate frame and may open cold: keep their content small, route only
  current permitted intents and do not broaden this work into main-panel menu migration.
- Multiple linked changes show the same chat activity: describe session activity accessibly without
  claiming that every linked change is being worked on or completed.
- Removing the focused row via Untrack can lose focus: use existing visible-equivalent focus
  handling without dispatching another action.

## Migration Plan

Use existing fake-host panel tests for link membership, Track/Untrack, ordinary-chat activity,
borderless rows/progress, chain-link Track, host-popover lifecycle, workflow parity and context
isolation. Use the existing service tests for selected summary reads and unchanged unselected board
behaviour. Keep tests with their implementation slices, and do not add a new test file or helper.

No manual-list, link or cache migration is needed. New-format persisted session links remain
authoritative; the current-session display-cache identity remains intact.

During the reviewed 1.6.0 implementation, restore the Work Status release flag and manifest
contribution together, rebuild the panel/status/service bundles and update the README.
Install/update and disable/enable the extension in the loopback development host, then verify the
agreed behaviour. Ask before any check creates real sessions or worktrees, and observe the existing
SDK stream passively during inspection.

Run applicable focused checks during development, then the full release checks and
Chromium/Firefox/WebKit verification before release inclusion. Report unavailable coverage
explicitly. Rolling back the extension presentation and release selection does not undo intentional
user link/unlink operations; do not restore removed links or mutate session history as rollback.
