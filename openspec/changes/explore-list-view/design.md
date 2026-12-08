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

Extend board state with the presentation and add native small icon buttons for Board and List,
grouped as a presentation choice with accessible names and `aria-pressed`. Reuse the existing
toolbar, icons/theme helpers and disposal pattern. Do not use document tabs for a presentation
choice or replace the search shell on selection.

Keep keyed entries and their existing title, badge and workflow handles. Prefer a presentation class
and a one-column stage layout over separately mounted card/list trees. List layout hides the goal
and separate artefact/task progress blocks, adds the shared indicator at the left, and places labels
and actions beside the name. Board layout retains its existing visual and native progress. The same
search still matches goals even though list previews omit them.

Retain stale/unavailable status messages and their existing disabled-action eligibility in both
presentations. Compact layout must not conceal a failed summary behind a normal-looking indicator.

Use the existing narrow-layout breakpoint of 640 CSS pixels as the initial implementation default
for labels below the name and hiding More in List. This is a layout rule, never a presentation
selection rule. It is not a user-chosen pixel value; visual review may tune it without changing the
narrow-layout contract. Preserve the primary split action, wrapping its group if needed rather than
shrinking touch targets. Existing compact badge overflow remains responsible for labels.

Preserve focused shared handles during theme/data updates and ordinary layout changes. When a
presentation switch hides a focused presentation-specific control, move focus to its visible
equivalent or the change name. Do not use re-rendering as an accidental focus reset.

Alternatives: a standalone list controller duplicates stage, filtering, staleness and dispatch
rules; stuffing workflows into the SDK list widget requires unsupported nested controls and loses
retained DOM. Ordinary elements plus existing SDK controls are the smaller fit.

### Share one indicator, not a row framework

Add a small panel-local indicator helper for the static SVG, progress accessibility and activity
outline/glyph. Follow the existing shared icon helper's style ownership pattern rather than adding a
dependency or stylesheet framework. Native theme tokens supply the neutral task arc and track, green
success, yellow warning and red error outlines. There is no rotation or pulse animation.

Task proportion and activity are separate inputs. Use `activity.ts`'s existing classification,
representative session and urgency ordering; do not create another observer or reinterpret idle as
failed. With tasks, expose completed and total counts independently of activity. Without tasks, omit
the arc and task percentage while keeping the activity marker. Archived rows are static and neutral,
with no session action.

On the board, mount the active indicator in a native small ghost session button and preserve its
session-opening callback. Without a qualifying session, use a non-actionable indicator rather than a
fake disabled navigation button. The change name continues to open Change. Reuse `tooltips.ts`;
counts and state remain accessible when hints are disabled. Native title hints are not dependable on
touch, so full counts remain available in Change without inventing a tap popover.

Keep surface-specific layout and controller ownership. Work Status can share the indicator and
compact row treatment without adopting board metadata, workflow state or callbacks. A single general
row component with many surface flags is not required.

The circular indicator is a deliberate, small custom visual because the SDK offers no equivalent,
not a workaround for broken upstream behaviour. Its colour outline, inner glyph and arc are a
provisional finish: review the actual rendered size and contrast before treating it as accepted. If
that direction fails review, stop and revise the affected plan with the user rather than silently
substituting a different progress design.

### Restyle retained Work Status without taking on tracking

Replace its separate linear-progress mount with the indicator, keeping the existing activity source,
Open callback, keyed rows and listing-only counts. It remains informational at the left; Open is the
existing navigation action at the right. Do not add a session-opening button to this surface.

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
rerunning automated checks. Keep exact indicator dimensions adjustable until visual acceptance; do
not assert mock-up pixels.

## Risks / Trade-offs

- Two meanings in one small indicator can become visually busy: preserve the separate task arc,
  outline and non-colour glyph, then require light/dark desktop/phone review before acceptance.
- Narrow lists omit secondary shortcuts: retain the full workflow set in Change and preserve the
  primary destination arrow. Card view remains an explicit alternative.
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
