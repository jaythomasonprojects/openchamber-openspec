# Design

## Context

See `proposal.md` for motivation and the delta specs for the presentation contract.

`src/panel/board-view.ts` retains one card renderer for active and archived changes.
`panel/index.html` owns the responsive grid and card geometry. Cards are overview surfaces; opening
a change provides its complete metadata.

`mountAreaBadges` is shared with read-only detail metadata. `mountPrimaryAction` is shared with
detail, which requests default-last ordering. These consumers need their existing presentation. The
installed SDK 2.7.3 supplies badges, buttons, progress and flat menus with separators. It has no
card layout, measured badge-overflow primitive or nested menu entries.

## Goals / Non-Goals

**Goals:** keep layout in shared CSS and narrowly scoped presentation options on the existing
helpers; retain mounted controls and dispatch through existing workflow intents.

**Non-goals:** no new card framework, density preference, height synchronisation, masonry packing,
label-reveal interface, custom submenu system, service changes or detail redesign.

## Decisions

### Use CSS for card geometry

Keep the existing responsive grid, with cards aligned to the start of each row rather than
stretched. Each card takes its natural content height. Keep its flex-column layout and footer
containing the artefact caption, task progress and active workflow controls. The footer stays at the
card's bottom; normal gaps do not grow to match a neighbour's height. Keep stale/unavailable text
visible in that footer when needed. Retain the card padding and one shared spacing rule.

Use a nested title-text element for the two-line clamp rather than applying it to the flex-aligned
title button. Keep full button text for its accessible name. Title and goal clamps are maximums, not
reserved heights. Hide an absent goal without retaining its row or gap; empty labels follow the same
rule. The title row still accommodates the native activity-button slot so activity changes preserve
its geometry. Scope these rules to cards, not the shared detail title row.

Grid rows remain content-sized, with whitespace below shorter cards rather than inside them.
Archived cards use the same structure, omitting actions. Preserve conditional progress and SDK
caption sizing. CSS alignment avoids pixel-height constants, JavaScript height measurement and a
separate packing system.

### Add compact label presentation to the existing badge helper

Keep the helper's default wrapping mode for detail and request compact mode from the board. Mount
ordinary SDK neutral badges, including a passive `+N` count, using their native typography and
radii. The count exposes accessible text identifying the hidden labels but has no focus target,
button semantics or action. Only the compact row's non-wrapping layout and overflow calculation are
extension-owned.

Measure actual badge widths and the counter. Retain the longest leading sequence that fits with the
counter, counting every remaining label as hidden. Do not reorder labels or clip badge text. If the
first label cannot fit, show only `+N`. Compute an all-fit result without reserving an unnecessary
counter.

Use a component-owned `ResizeObserver` and coalesced measurement after metadata and host typography
updates and font readiness. Ignore zero-width hidden rows until revealed. Retain handles when the
labels are unchanged; detach the observer and dispose handles when the card is removed. Presentation
measurement does not schedule board reads or document prefetch.

CSS clipping alone cannot produce an accurate hidden-item count. A fixed badge-count limit would
waste space or overflow with different label lengths, so width measurement remains necessary.
Opening the change already provides the full label list. A second label view on the board adds
interaction, focus handling and lifecycle work without helping its overview role.

### Add compact workflow presentation without changing dispatch

Add a board presentation option to `mountPrimaryAction`; retain the existing full presentation and
default-last ordering used by detail. Reuse `mountWorkflowButton` for the first workflow in the
existing stage mapping, including its primary arrow destinations.

Mount one SDK small secondary `More` menu. Derive its flat entries from the remaining workflows and
the existing `current`, `chat` and `worktree` destinations, separated by workflow. Selection calls
the existing action callback with the corresponding `WorkflowIntent`; prompts, session creation,
partial-outcome handling and attachment identity stay in the controller.

Capture the opening identity and reject stale selections using the same context/stage and pending
guards as the existing split menu. Opening, dismissal and ordinary rendering remain side-effect
free. The SDK supplies keyboard handling, dismissal, theme and touch sizing.

This is composition around the SDK's flat-menu contract, not an upstream workaround. Nested menus
would require custom behaviour; a single generic Run control would hide the useful stage default.

## Risks / Trade-offs

- Clamped goals and titles reveal less on the board: preserve full accessible title names and full
  values in detail; continue searching the model's complete name, goal and labels.
- Progress and actions need not share a row-wide baseline: top-aligned cards keep each footer at its
  own bottom without padding sparse cards to the worst case.
- Hidden labels require opening the change: detail retains the full list, and search still uses
  every recorded label.
- Host fonts and retained hidden sections affect badge measurements: remeasure on typography,
  container and visibility changes and keep measurement local to the badge component.
- Secondary workflows take an extra menu choice: retain every destination and the direct stage
  default, with no nested navigation.
- Shared helpers could change detail accidentally: preserve their default modes and cover existing
  detail behaviour at the agreed panel seam.

## Verification and Deployment

Use only the existing fake-host panel suite for automated layout and interaction coverage. Keep
tests in `test/panel.test.mjs`, extending its fixture in place only where needed. No service, model,
new test helper or real CLI seam is needed.

Build and typecheck the candidate, update/reinstall it in the loopback development host, disable and
enable the extension, and confirm Enabled. Present the visual result for review before running
automated tests. Do not create real sessions or worktrees without separate permission.

After visual approval, obtain expected-failure and passing evidence for each focused regression
slice, using only this change's own behaviour for the baseline comparison and preserving unrelated
work. Run the affected panel cases in Chromium, Firefox and WebKit, recording unavailable coverage.
Reserve the full check for release or an explicit request.

Ship the rebuilt tracked `panel/main.js` with the source. There is no data migration. Rollback
consists of restoring this change's panel source, CSS and bundle together through an ordinary
reviewed change; metadata and server state are unaffected.
