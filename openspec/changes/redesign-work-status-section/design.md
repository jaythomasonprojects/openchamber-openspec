# Design

## Layout A presentation boundary

The foundation uses Layout A's stacked SDK metadata/About/Project fields at New change defaults,
without the property grid. Label-row actions, the footer and the shared document panel stay in the
main panel. Work Status retains its compact layout and native SDK controls. Operational failures use
host-native toasts rather than a top error paragraph or row-level error/retry panel. Keep stale
progress explicitly marked and Open disabled, with the existing header Refresh for recovery. No new
polling or timer is introduced. Manual approval precedes each round's automated verification; the
later approved Chromium/Firefox and CLI checks are recorded in tasks.md.

## Approved native presentation refinement

Round five uses the same pinned WorkStatusPrimitives vertical references: desktop header minimum
24px with a 2px bottom gap, and 26px name-row minimum; coarse-pointer header minimum 36px with a 6px
bottom gap and 44px row minimum. Express them in the SDK's 14px-reference rem convention. Controls
use the compact icon treatment below rather than text-button hit heights. Retain host gutters and
auto-height. Section padding accounts for the host's existing inset as described below.

Sources are pinned `WorkStatusPrimitives.tsx`'s `h-6`, `mb-0.5`, `h-[1.625rem]`, `min-h-9`, `mb-1.5`
and `min-h-11`; text sizing remains round four's 13px / 19.5px desktop reference and rounded 1.45em
coarse-pointer line. This is source-based sizing, not new browser proof.

Round four matches pinned OpenChamber 2.7.3's WorkStatusPrimitives desktop text/icon reference: 13px
text and icons, with a 19.5px text line box. Express the text as `13/14rem` in the guest because the
SDK root receives the host's 14px markdown reference; coarse-pointer text follows the host-scaled
root, with the host touch row's 16px icons and rounded 1.45em text line. Remove per-part 0.8/0.85rem
reductions and let SDK buttons inherit the status text size. The SDK default progress caption and
3px SDK progress bar appear below each name only when its task total is positive, adding their
natural height instead of a collapsible strip. Hide the entire retained progress root for 0-of-0
rows; a subsequent scoped count update reveals it without remounting the row or adding a read.

Round 7b uses pinned `WorkStatusContextSection.tsx:479–490`: an inline-flex, shrink-0 wrapper, 13px
glyph, `p-0.5` (2px each side) and `pointer-coarse:p-2` (8px). With no border, text-button padding
or empty label slot, the desktop hit box is 17×17px and coarse-pointer box 29×29px. The same host's
Subagents opener uses `size-6` (24px) with a 13px glyph, not the Context sources' 17px box. Use the
compact Context sources treatment consistently for every Work Status control, with the host's
`gap-1` (4px) between header controls. Keep SDK focus and native button semantics. The header group
and each row's Open box end at the progress value/bar's right edge, vertically centred within
retained row minima. These are source-derived dimensions, not browser acceptance.

Sources: pinned OpenChamber 2.7.3 `WorkStatusPrimitives.tsx` and `useHostTypography.ts`. Inspection
found the 6px desktop SDK gutter inside otherwise correct host bounds; coarse pointers reserved no
gutter. The dimensions above are upstream source references, not fresh browser acceptance.

Use `html:root { scrollbar-gutter: auto; }` only on the status surface. Actual pinned 2.7.3 desktop
inspection found a 6px SDK stable gutter inside correct host bounds; mobile overlay scrollbars
reserve none. Preserve host 4px margins and auto-height reporting. Remove the redundant inline
session instruction. Manual tracking and workflow controls are removed; the top bar retains a
tracked count, New change, Open board and Refresh.

Round eight measures pinned `WorkStatusContextSection.tsx` using `WorkStatusRow` inside the shared
`TouchCard`. `WorkStatusPrimitives.tsx:201–206` supplies `px-1` (4px) on desktop and `px-2.5` (10px)
on touch, without vertical row padding for these single-line rows. `TouchCard` supplies `py-0.5`
(2px) on touch. `WorkStatusExtensionSection.tsx:78` wraps the iframe with `mx-1` (4px) inside that
same touch card. Keep that host-owned tint, vertical padding and margin, with no duplicate card. The
guest root therefore has zero padding on desktop and only 6px horizontal padding on touch, in SDK
reference units, yielding the same total 4px/10px inset. Delete the guest's 4px vertical root
padding, article top margin and 17px/20px progress offsets. Header text, activity and progress share
one left edge; the header control group, row Open, percentage and bar share one right edge. Existing
header/row minima, taskless-progress rule and auto-height remain. Source-derived sizing only; no new
browser acceptance is claimed.

## Context

Round nine removes the status caption's `12/14rem` override: cards and the Change Tasks tab already
use the SDK's `0.75rem`, which supplies task text and percentage consistently. Keep the existing
thin bar and taskless rule. The name row uses the pinned `WorkStatusRow` gap directly: `gap-2` (8px)
on desktop and `gap-3` (12px) on touch, including label-to-value spacing. Use the row's gap property
rather than button margins, preserving common outer edges and ellipsis.

See proposal.md and specs/session-change-section/spec.md. The section uses existing attached change
identity, project ownership, session subscriptions, scoped listing and the board request mailbox.
The host's Subagents list is the row reference; workflows belong in the main panel.

The restructure supplies shared activity icons, SDK progress, tooltip preferences and the main-panel
Change view. Preserve its board refresh policy. Round-specific manual review remains distinct from
the subsequently authorised automated tests.

## Goals / Non-Goals

- Keep section refresh scheduling separate from the board controller.
- Reuse the board's activity/progress presentation and scoped navigation checks.
- Use the SDK bridge for every host and service interaction.
- Keep workflows, task lists and manual tracking outside the section; creation opens the board's
  existing dialogue without owning a second creation form.

## Decisions

### Supported SDK and host

Pin `@openchamber/sdk` to `2.7.3` and declare `openchamber.engines.openchamber: ">=2.7.3"`. Pin the
development host to `@openchamber/web@2.7.3`. This is a deliberately matched supported pair, not a
claim that 2.7.3 first introduced every operation.

The published `@openchamber/sdk@2.7.3` archive was inspected without installing into the shared
checkout:

- `DOCUMENTATION.md`, release/build notes: SDK and app versions are released together.
- `API.md`, Work Status sections: object-form entry, `requiresProject`, `surface: "status"`,
  `setHeight` and the 24–480px host frame bounds; frames unmount when hidden or folded.
- `API.md`, Extension storage: device scope is allowed only after `features.deviceStorage`.
- `API.md`, Full-screen pages: `openSurface` is not a full-screen page opener.
- `GUEST_SERVICES.md`, Calling OpenChamber: `createServiceHost().emit` requires no added grant,
  reaches open frames through `onServiceEvent`, and does not replay events.
- `dist/ui/style.js`: `xs` and `sm` buttons become 36px on coarse pointers at the default scale.
- `dist/manifest.js`, `requestedGuestCapabilities`: status entries add no capability.

Retain the restructure's capability list, including `model`; its added model grant causes the
combined update's re-approval. Do not add `files`, `conversation`, `sessionControl`, session-event
contributions or a new executable. `apiVersion` stays 1. Keep OpenSpec 2.0 as the CLI floor and
document the requirement rather than emulate unsupported hosts.

Alternative: use installed SDK 1.24.2. Rejected because it has neither the section contribution nor
frame sizing and device-cache options. Do not install dependencies until the lead coordinates the
shared checkout's package and lockfile changes.

### Entry and mounted DOM

Add `src/status.ts`, `panel/status.html` and generated `panel/status.js`. Declare
`contributes.statusSection` with `entry: "panel/status.html"`, `title: "OpenSpec"`, `height: 160`,
`requiresProject: true`. Add `panel.mobile: true` so the rail board opened from the phone's section
is supported too; the status section itself needs no mobile opt-in.

Apply every ready theme before revealing the root. A `ResizeObserver` on the content root sends the
rounded content height only when changed. Let the host clamp at 480px and the frame scroll after
that. Do not use a viewport-height root, which would create a sizing feedback loop.

Mount the tracked-count/New change/Open board/Refresh header and keyed list once. Each name row
contains a non-interactive session-activity glyph, an ellipsised name and a compact ghost Open icon
button using the same measured treatment as the header. Reuse the running/waiting/failed state
mapper and icons; idle and unknown remain neutral. Activity comes from the same exact-directory
session snapshot as automatic tracking, without another subscription.

Use `mountProgress`, as board cards do, for task text, percentage, the 100% check and completion
colours. Keep the thin 3px bar. Place compact metadata below the name row at the root's shared left
edge, hiding task text, percentage and bar together when there are no tasks. Cached captions
explicitly say `Last known`, and cached rows cannot navigate.

Delete disclosure/expanded state, stage dots, detail strips, clipped goals, split workflow controls,
in-flow menus, prompt dispatch, Track/Untrack and the picker. The section owns no composer calls.
Preserve keyed DOM, focus and handle disposal.

### Tracking identity and storage

Use a full identity `{ projectId, directory, root, planning, sessionId }`, with the registered
project owning the selected checkout. Reuse the restructure's project/worktree ownership lookup and
attached-item discriminator. Match item scope to the same checkout/root/planning identity; do not
accept a coincidentally matching item id from another planning context.

For automatic tracking, inspect the shown session in the project session snapshot. Wait for ready
coverage; select its first valid matching change item, else exact worktree name, and intersect with
active names. Exact-directory coverage is authoritative even when aggregate topology is in error;
snapshot project and session/item identity checks remain strict.

`src/panel/tracked-change.ts` retains context identity and inference only. Delete manual storage
hashing, saved-list decoding, reads/writes and empty-list precedence. Existing `tracking:` keys are
not migrated or deleted, but are ignored. The separate metadata-only `improve-change-tracking`
placeholder records the later design work; this round adds no replacement manual mechanism.

### Listing-only progress

Read counts from the existing scoped `/changes` operation. It establishes root/planning identity and
active names; the Open mailbox validates the named target again. Do not fetch tasks or planning
status just to display progress.

Remove `/section/summary`, `SectionSummary`, its decoder/client/adapter projection and the
workflow-only `syncPrompt`/`validatePrompt` builders. The board's `/summaries` and workflow paths
are unchanged. Rebuild panel, status and service installable bundles together for the
private-protocol removal.

### Read lifecycle, errors and cache

Use `src/panel/status-controller.ts` to own scope generations, session subscription, read scheduling
and keyed rows; keep `src/status.ts` as the host/theme/disposal entry. Coalesce mount-time context
signals in one queued read. While a read is pending, retain at most one queued refresh; context
replacement invalidates its results immediately. Pair a shown session's `started` and `completed`
lifecycle events so initial idle and other sessions do not cause extra reads. Session snapshots
trigger reads only when resolved inferred tracking changes.

Each read obtains a listing and resolves automatic tracking. Keep complete old counts labelled stale
while reads are pending or fail, and report failures through the persistent shared notifier. Scope
replacement clears actionable rows. Filter restored data to the current automatic names, and recheck
inference after awaiting device-cache restoration before enabling Open.

Add `src/panel/status-cache.ts`. Cache `{ identity, rows: [{ id, completedTasks, totalTasks }] }`
for at most 50 session contexts. Use an insertion-ordered memory cache and one bounded
device-storage value under `work-status:rows`; trim oldest snapshots to fit the SDK value limit.
Only call device storage after `features.deviceStorage === true`. Unsupported or failed device
storage leaves the memory cache and live reads working; no instance fallback or PR-build cache
migration. On session/context replacement, restore only after a listing establishes an exact
identity match; a directory match alone cannot establish that the planning target is unchanged. An
ordinary refresh in an established scope can keep its display while the listing is pending. Cached
rows disable Open until a fresh listing and automatic inference succeed. Extra stage fields in older
display snapshots are ignored.

### Scoped rail requests without polling

Use the existing service as a short-lived request mailbox. Add:

- `POST /board-request`: set
  `{ projectId, sessionId, directory, expectedRoot, expectedPlanning, requestId }` plus
  `{ action: "change", change }` or `{ action: "create" }`.
- `POST /board-request/claim`: consume the latest unexpired request matching that complete scope.
- `POST /board-request/cancel`: remove only the matching `requestId`, never a newer request.

Validate strings, the discriminated action and scoped context in the service; change selection also
validates the active target. Hold at most 32 requests, one latest request per identity, expiring
after 30 seconds, with lazy expiry on set/claim, no timer or polling. All handlers use the existing
authenticated/bounded request architecture. Claim checks root and planning again. Store the mailbox
with the service instance, not the per-request adapter. Service restart may lose it; report failure
rather than replay navigation.

The shared scope still accepts a string or null session id; automatic rows need a real session. Trim
expired entries before setting; reject a new identity if 32 live entries already exist, rather than
silently evicting another pending request. Superseding a request in its existing scope is allowed.
If callback delivery fails, return a scoped handoff error without setting or emitting again; the
retained request remains bounded by its expiry and can be cancelled by id.

Create the callback client in `src/service.ts` with `createServiceHost({ env: process.env })`. After
setting a request, emit topic `board-request` with its scope and request id through an injected
notifier in the service options. An event is a wake-up hint, never authorisation to select or write.
Register `onServiceEvent` synchronously in the board controller; a matching rail frame claims after
scope resolution, both on initial mount and on an event. Page frames do not claim. If an event
arrives during the initial load, defer claim until that load settles.

The section sets first, then calls `host.openSurface("plugin:openspec-board")`: opening the rail can
unmount a phone's section, so opening first could prevent it from posting the request. A failed
opener cancels its request where the frame remains alive and reports the error. Expiry and
consume-once prevent later replay. Do not automatically retry setting a request after a lost reply.
Claims reject session/context replacement and older request generations.

Use the board's loaded active selection when available; if it is absent or stale, report that
Refresh is required rather than reloading the board listing. A newly mounted board uses its normal
initial load. The `create` action opens the board's existing scaffold dialogue after the same scoped
claim, without creating anything until the user submits it. New change requires a fresh ready scope;
plain Open board only needs a directory and calls `openSurface` without a mailbox action.

Alternative: polling a focus endpoint. Rejected because navigation is an explicit event and the SDK
already has service events. Direct cross-frame DOM access and full-screen page opening are
unsupported. Mailbox claiming is first-consumer-wins among matching rail frames; the SDK provides no
originating browser-window id, so this is not a promise of window-specific routing when the same
session is simultaneously open on several clients.

### Tooltip preference across frames

Reuse the restructure's `settings:tooltips` key and tooltip helper. Read it when the section mounts
and on explicit/context refresh. After the board saves that preference, emit `settings-changed`;
open section frames reread only this preference, not the listing or summaries. Apply changes to
mounted handles while preserving accessible names and focus.

The browser cannot call the service's callback client directly. Add authenticated
`POST /settings/notify`, accepting `{ directory, key: "tooltips" }`, to emit the notification. It
carries no setting value: receivers reread extension storage. This global preference does not
require an OpenSpec root. A failed notification does not undo or misreport the successful saved
preference; report the synchronisation failure without retrying, and a later section mount or
explicit refresh reads the saved value.

## Shared-file ownership

During concurrent foundation work, this change owns only its planning directory. Implementation
starts after the lead consolidates shared APIs. Desired integration contracts are specified above;
module names may follow the landed foundation without changing the observable requirements.

Future touches:

- New `src/status.ts`, `src/panel/status-controller.ts`, `tracked-change.ts`, `status-cache.ts`,
  `panel/status.html`, generated `panel/status.js`.
- Shared `src/panel/controller.ts`, `client.ts`, `workflow.ts`, `prompts.ts`, change-item/project
  identity and tooltip modules, `button-icon.ts`, and the settings write handler.
- `src/contracts.ts`, `src/service.ts`, `src/service/http.ts`, `src/service/openspec.ts`.
- `package.json`, lockfile, README, AGENTS.md build guidance and `dev-host/Dockerfile`.
- Existing `test/panel.test.mjs`, `test/service.test.mjs`, `test/contracts.test.mjs`,
  `test/integration.test.mjs`; generated `panel/main.js` and `service/main.js`.

No project-page action handlers are owned here. Keep the board's destination menus intact.

## Test seams

The user approved only existing panel, service, contracts and integration seams. Round-seven
assertion changes and test execution wait for explicit manual approval; no new test/helper file is
needed.

After approval, use the fake SDK host for automatic tracking/coverage, absence of manual-storage
access, activity updates, cached counts, frame sizing and rail handoff races. Service/contracts
assertions must reflect the removed summary projection and retained scaffold action, retaining
mailbox bounds and scope checks. The real-service integration keeps its existing fake host. No new
CLI output shape or model test is introduced.

## Risks / Trade-offs

- [Host floor excludes older installations] → Document the matched 2.7.3 floor and verify the
  manifest and Docker pin together; do not silently omit the section.
- [SDK upgrade affects existing controls] → Run affected board tests as well as section tests and
  cover all three browsers in the lead's final verification.
- [Mailbox delivery or claim fails] → Report it, expire/cancel stale requests and require fresh user
  intent rather than retrying or refreshing the board.
- [Legacy manual selections differ] → Ignore old manual keys without deleting user data. Automatic
  tracking remains limited to the existing item/worktree inference until the later tracking change.

## Migration and verification

The section is a new capability, so no unpublished PR state is migrated. Add `build:status` and
include the entry in aggregate build/test, version staging, clean and HTML formatting paths.
Document section usage and the host floor in the same slice as packaging.

The lead owns final `npm run check`, Chromium/Firefox/WebKit evidence and live-host verification.
Use `dev-host/`, update/reinstall the extension, Disable then Enable and confirm Enabled. Verify
fresh and existing installs, the combined model re-approval, rail handoffs and the 320px section.
Report unavailable coverage explicitly. Stop every host started for verification before final
completion; persistent LAN service is not a completion condition. No commit, archive, tag or push is
part of this change's implementation tasks.
