# Design

## Context

See `proposal.md` for motivation and the 1.5.0 target.

`src/panel/board-view.ts` owns keyed card entries, section disclosure, search presentation and
native workflow handles. `src/panel/controller.ts` already receives host-ready reports and supplies
retained board state. The list does not need another read path or a second controller.

`src/panel/status-controller.ts` separately owns keyed Work Status rows. Their input is only change
identity, task counts, live/stale state and observed activity; adding board metadata would require
work the selected row design does not need. `src/release-features.json` disables Work Status and the
manifest omits its contribution.

The installed SDK's `API.md`, Extension storage, and `DOCUMENTATION.md`, host-ready contract,
describe optional `ready.device` and feature-gated device storage. The form factor identifies the
host's mobile shell, not the extension iframe's width or a guaranteed physical-device detector.
`dist/ui/list.d.ts` and its implementation offer selectable rows without independent control slots,
and replace row DOM during updates. The SDK has linear progress, not a circular progress control.

## Goals / Non-Goals

**Goals:** Add a presentation choice over existing board state; keep session and workflow actions
native; share only the small progress/activity visual that both surfaces actually use.

**Non-Goals:** Hardware detection, viewport-driven view switching, a configurable row framework,
another listing/cache/subscription, new tracking semantics, synchronised preferences, polling,
custom tooltip UI, or enabling Work Status.

## Decisions

### Choose a default once and retain an explicit device-local choice

On the controller's first ready report, initialise presentation from `device.formFactor`: phone and
tablet use List, desktop or a missing report use Board. Later ready reports, project changes,
resizes and keyboard changes do not recompute it.

When `features.deviceStorage` is supported, read one extension-wide preference, proposed key
`presentation:changes`, using `{ scope: "device" }`. Accept only `board` or `list`. Restore it
without blocking board reads. A small selection-generation guard prevents a late read from
overwriting a user click. Save explicit changes through the same storage scope; retain the mounted
selection if saving fails. Keep write ordering straightforward so the latest selection is the one
saved. Do not save inferred defaults or fall back to instance storage.

The SDK scopes preferences by browser profile, runtime and installation. A phone choice therefore
does not change desktop behaviour, but another browser or address alias need not share it. A device
preference applies to both rail and page presentations on subsequent mounting; there is no new live
cross-frame preference synchronisation.

Alternatives: iframe-width defaults misclassify narrow desktop rails; coarse pointers also occur on
desktop hardware; user-agent parsing duplicates upstream knowledge. Instance storage would make
phones and desktops overwrite each other. Device storage is already present, so none is necessary.

### Change presentation without duplicating board machinery

Use native icon-only Board/List buttons joined in one exclusive group at the heading's right, at all
widths. Retain accessible names, tooltips and exactly one `aria-pressed` choice. Project identity
truncates before displacing this group; compact counts occupy the following heading line. The SDK's
tabs rebuild their children on updates and expose document-tab semantics, so retained native buttons
with a small semantic wrapper are the simpler fit.

Keep search, the icon-only label-filter position and paired momentary Collapse/Expand actions in one
row at reference scale down to 320px, retaining native 44px coarse-pointer targets. Use native
outline buttons joined by their adjoining corners, not a custom control skin. Only Board/List has
pressed state. Search uses `Search` below the 640px breakpoint and `Search changes` above it,
retaining `Search changes` as its accessible name. Native inputs scroll typed text internally.
Enlarged text can wrap action groups when necessary for reachability, not shrink targets or clip
controls.

The list branch provides `.board-label-filter` between search and `.heading-actions`, unmounted as a
control while filtering is unavailable. The filtering branch owns the real filter component and its
state. Combined integration mounts its native icon trigger/count badge here, keeping matching,
choices, count and focus semantics and no-extra-operation guarantees unchanged. Do not ship the
prototype's disconnected filter button, duplicate filtering logic or add a panel/service protocol.
The combined viewer-layout delta must retain this heading placement and admit the real filter; the
lead reconciles the overlapping toolbar replacement rather than dropping either feature.

Keep keyed entries and their existing title, badge and workflow handles. Prefer a presentation class
and a one-column stage layout over separately mounted card/list trees. List layout hides the goal
and separate artefact/task progress blocks. At the reference text scale, indicator, name, optional
labels and actions share one line; the name fills remaining space and truncates with ellipsis. Board
layout retains its existing visual and native progress. The same search still matches goals even
though list previews omit them.

Retain stale/unavailable status messages and their existing disabled-action eligibility in both
presentations. Compact layout must not conceal a failed summary behind a normal-looking indicator.

Use the approved 640 CSS pixel panel-width breakpoint. Above it, retain the bounded label track,
existing label measurement and progressive passive `+N` overflow; do not replace them with a fixed
label count. At or below it, hide the entire label group and More. Labels never move below the name.
This changes layout, never the selected presentation. Roomy desktop keeps More and its accepted
appearance. Preserve stage/profile-aware primary actions, including Apply and its native
split-destination control on phones.

Use the existing native small ghost session button with a local icon-only List adaptation, not its
text-label padding: a 32-reference-unit horizontal slot on fine pointers, retaining the native
44×44px coarse minimum and a matching passive slot. Keep the 28-reference-unit indicator canvas and
user font scaling. At or below 640px, use equal 6-unit horizontal card padding and 4-unit gaps,
including archived rows; above it retain the existing 12px padding and 8px gaps. At 14px root scale
the title inset is 55px on coarse phones and 53px on fine desktop, and the phone trailing
action/text gutter is 7px including the border. Do not alter primary targets, row heights or panel
gutters.

Single-line rows are the reference-scale target, including phone layouts. Preserve the existing
320px/enlarged-text no-overflow and action-reachability guarantees: allow exceptional action-group
wrapping only when required by enlarged text or action content, never a routine second row for
labels. Do not copy the prototype's removal of the 20rem fallback without retaining those
guarantees. Keep native targets and truncate the name before sacrificing direct primary
destinations.

Preserve focused shared handles during theme/data updates and ordinary layout changes. When a
presentation switch hides a focused presentation-specific control, move focus to its visible
equivalent or the change name. Do not use re-rendering as an accidental focus reset.

Alternatives: a standalone list controller duplicates stage, filtering, staleness and dispatch
rules; stuffing workflows into the SDK list widget requires unsupported nested controls and loses
retained DOM. Ordinary elements plus existing SDK controls are the smaller fit.

### Share one indicator, not a row framework

Use a small panel-local indicator helper for the static SVG, progress accessibility and centre
activity glyph. Follow the existing shared icon helper's style ownership pattern rather than adding
a dependency or stylesheet framework. Keep the neutral task arc and track, but remove the separate
activity/status outline. Only the centre glyph carries activity colour through the native success,
warning and error tokens: green play, yellow pause or red filled square stop. Idle and unknown have
an empty centre, not a neutral status ring. There is no rotation or pulse animation.

Task proportion and activity are separate inputs. Use `activity.ts`'s existing classification,
representative session and urgency ordering; do not create another observer or reinterpret idle as
failed. With tasks, expose completed and total counts independently of activity. Without tasks, omit
the arc, progressbar and task percentage while retaining the neutral empty task track, accessible
`No tasks` and activity state; an idle taskless row has an empty centre. The track is task
structure, not a separate activity outline. Archived rows are static and neutral, with no session
action.

On the board, mount the active indicator in a native small ghost session button and preserve its
session-opening callback. Without a qualifying session, use a non-actionable indicator rather than a
fake disabled navigation button. The change name continues to open Change. Reuse `tooltips.ts`;
counts and state remain accessible when hints are disabled. Native title hints are not dependable on
touch, so full counts remain available in Change without inventing a tap popover.

Keep surface-specific layout and controller ownership. Work Status can share the indicator and
compact row treatment without adopting board metadata, workflow state or callbacks. A single general
row component with many surface flags is not required.

The circular indicator is a deliberate, small custom visual because the SDK offers no equivalent,
not a workaround for broken upstream behaviour. The user approved implementation of the compact v2
rows and `/tmp/opencode/list-heading-icons-review.html` with `approve-implement`, saying "I think
that will do for now." Task 2.4 verifies actual-host conformance to that approved direction before
Work Status reuse, rather than requesting the same design decision again. A mismatch needs
correction or a genuine new decision. Prototype screenshots and emulation are not physical-device
acceptance.

The postlanding current-source spacing prototype based on `93789c2` is approved for implementation,
with the user's requested square-stop substitution instead of the alert triangle. This supersedes
the earlier taskless-hidden-track and 50px session-slot decisions. The shared icon mapping owns the
filled square; Work Status inherits that glyph and track without changing its row layout. Board
cards also use the shared failed-session square, retaining their native muted button colour. Generic
warning banners use a separate outlined warning triangle, not the failed-activity mapping.

### Restyle retained Work Status without taking on tracking

After task 2.4 records approval and verifies the implemented list candidate, replace the retained
Work Status linear-progress mount with the same arc-and-coloured-glyph indicator and compact
single-line treatment, keeping the existing activity source, Open callback, keyed rows and
listing-only counts. It remains informational at the left; Open is the existing navigation action at
the right. Do not add a session-opening button to this surface or import the board's
indicator-button inset into Work Status's host-owned gutters.

Keep the stale-count rules: cached counts never authorise Open, and pending/failed reads show a
small visible `Last known` annotation rather than losing that disclosure with the old caption. Keep
host gutters, native small right-side buttons, touch row minimums and automatic frame height. Avoid
a second outer wrapper over the host's touch surface.

`improve-change-tracking` owns any future membership, scope and background-completion changes. It
must preserve this presentation if applied later, but this change does not edit its plan or
implement it. The release flag and manifest contribution remain disabled/absent.

### Verify at the agreed panel seam

Extend `test/panel.test.mjs` through its fake SDK host only. The existing fixture supplies device
reports, deferred ready, device-storage failure, sessions, request counts, viewports and the
retained status frame. Extend its existing storage-deferral handling, which covers legacy tracking
writes, to hold the new preference read when needed. Add no test file, helper or real-CLI
integration seam.

Pin behaviours rather than SVG path strings: selected view, saved scope, no extra reads, retained
controls, accessible progress, activity semantics, correct destinations, overflow and touch
geometry. Register the iframe resize listener before changing viewport size, as AGENTS.md requires.
Compare computed theme colours with visible views, revealing retained views before inspection.

Run the new retained-status presentation cases directly through the fixture's existing `?status`
frame without a release-flag skip. Amend relevant old presentation assertions, but do not treat
disabled tracking tests as evidence of accepted tracking. No release contribution needs enabling to
exercise the retained bundle in this harness.

Each functional task first demonstrates its agreed failing regression and then implements the
behaviour. During subsequent visual feedback rounds, rebuild and deploy for manual review before
rerunning automated checks. Pin the approved breakpoint, inset reduction and native target
preservation, not incidental SVG pixels or exact label counts from mock-up screenshots.

## Risks / Trade-offs

- Two meanings in one small indicator can become visually busy: separate the neutral task arc from
  the coloured, shaped centre glyph without another outline, then review the implemented candidate.
- Narrow lists omit labels and secondary shortcuts: retain both in Change and preserve the primary
  destination arrow. Card view remains an explicit alternative.
- Single-line compactness can conflict with enlarged text or long actions: preserve the exceptional
  action-wrap fallback and native targets, not second-row labels or clipping.
- Async preference restoration can briefly show the inferred default: do not block board loading,
  and never let a late result replace an explicit selection.
- Hidden presentation controls can lose focus: retain common handles and redirect focus only when
  its target becomes unavailable.
- A disabled section can hide presentation regressions: run its new presentation cases through the
  existing fake frame and inspect a disposable enabled development installation separately.

## Migration Plan

No change data, link data or collapse-state migration is required. The optional preference is new;
unknown values use the default rather than being rewritten. No CLI or host-version floor changes are
proposed.

Rebuild the tracked panel and status bundles and update/restart the extension in the loopback-only
development host according to AGENTS.md. Use a disposable copy with Work Status explicitly enabled
only for its retained live-host presentation check; keep the release checkout's flag and manifest
unchanged. This does not accept or release the separate tracking redesign. Ask before any check
creates real sessions or worktrees.

Before release, run `npm run check` and the existing browser-verification suites in Chromium,
Firefox and WebKit. Record unavailable coverage explicitly. Update the concise Board tour in
README.md without presenting Work Status as available.

Rollback restores the prior code and generated bundles. The unused device-local presentation
preference can remain; no user changes or session links need removal.
