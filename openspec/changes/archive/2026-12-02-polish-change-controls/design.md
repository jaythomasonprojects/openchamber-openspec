# Design

## Context

See `proposal.md` for motivation and approved scope. This is a small change across retained panel
controls, their stylesheet and workflow dispatch, not a new presentation layer.

`mountPrimaryAction` builds both surfaces from the same retained compact More-before-primary
controls. The shared destination policy offers worktrees only for Apply. `preparePrompt` checks
eligibility and stage/context before dispatch.

Labels reuses an SDK input class on a non-focusable composite around the actual input. In the
installed SDK, `dist/ui/style.js` applies a hover background image to
`.oc-sdk-input:hover:not(:focus)`. The composite cannot itself receive focus, so that selector can
remain true when its child has focus, including sticky touch hover. The panel regression tests
confirmed this cause of the first-activation difference.

## Goals / Non-Goals

**Goals:** Keep retained DOM, native control metrics, one destination policy and shared document-tab
alignment. Correct the composite's interpretation of focus with the smallest local style change.

**Non-Goals:** SDK forks or upgrades, a custom label selector or menu system, new host calls,
project-authoring destination changes, launch recovery refactors, polling or service changes.

## Decisions

### Keep the label fix in composite styling

Confirm the hover-image diagnosis through the existing panel browser fixture, with first focus
before any label interaction. Scope an override to the Labels composite while focus is within it so
its hover image cannot mask the normal SDK field background. Keep theme tokens and the existing
focus outline; preserve suggestion-local hover and all editing events.

The upstream cause is a native-input `:focus` selector applied by the SDK to an extension-owned
non-focusable composite. Adapt that composite locally rather than modifying SDK files or simulating
focus with new state. Avoid a remount, delayed repaint or a hard-coded background, which would hide
the symptom while risking caret loss or theme drift. If the reproduction disproves the CSS
diagnosis, identify the actual rule before changing behaviour.

### Share destination eligibility, not a new action framework

Add one small per-change destination definition in `src/panel/workflow.ts`: current and chat for
every workflow, plus worktree for Apply. Use it in `primary-action.ts` for split-menu contents, More
entries, selection validation and destination-aware tooltips. Use the same eligibility check in the
existing per-change `preparePrompt` guard in `controller.ts`.

Keep `Destination`, the shared session-launch path and project-level callers intact. Changing the
shared worktree launcher would accidentally constrain project authoring. Keep all workflow sets and
prompts intact: removing workflows or adding submenus would change more than necessary.

### Share compact controls across cards and detail

Render More before the stage-default primary split button in DOM order on both surfaces. Reuse the
retained compact renderer in detail and the existing right-aligned detail action area; keep the card
row right-aligned in `panel/index.html`. Remove the separate-button rendering options once neither
caller needs them. Retain both SDK handles across ordinary updates. Prefer actual DOM order to
`row-reverse` or CSS order, so focus order agrees with what users see.

Keep detail's delete and refresh controls in their existing footer utility area, including their
callbacks, disabled/loading states and refresh time. Only workflow presentation changes. More groups
the remaining workflows in stage order: Explore; Update then Explore; Verify then Update; or Verify
for Planning, Ready, In progress and Complete respectively. Use the shared destination policy for
each group without altering prompts or launch guards.

Keep More as one plain SDK menu trigger labelled `More`, without an arrow, divider or second
control. Retain the primary split button's arrow and the existing menu behaviour.

### Share the document-start alignment, not a new scroll system

Project's tab handler saves and restores `layout.content.scrollTop` in `tabScroll`. A restored zero
brings the properties back above the toolbar, unlike Change's document-start alignment. This is
extension-owned behaviour, not an SDK or sticky-CSS defect.

Move Change's existing alignment calculation into a small operation returned by
`mountDocumentLayout` in `src/panel/layout.ts`. Both views call it after rendering a newly selected
tab. Change keeps its existing first-selection guard, so initial entry still shows properties.
Project removes `tabScroll` and calls the shared operation on each actual tab change.

The operation aligns the tab panel below the sticky toolbar using the existing scroll container and
measured rectangles. Keep native sticky positioning and the existing short/loading panel minimum
height. No new observers, animation frames, controllers, cached geometry or configuration. Unchanged
selections, ordinary updates, refreshes and same-context reopening do not call the alignment
operation. Keep scoped lazy reads, mounted document panels and keyboard focus.

### Verify only at the agreed seam

Extend `test/panel.test.mjs` using its existing fake SDK host. Pin first-focus computed background
and background image while hover remains over the composite, before and after selecting/creating a
label, and through theme changes. Exercise the existing editing and focus-retention coverage. For
layout, assert right alignment and DOM/tab order at desktop and narrow widths in both themes.

Update exact menu expectations across all stages and both surfaces. Check detail's single primary
split button, More disclosure, visual/tab order, footer utilities and retained focus at desktop and
320px widths in both themes. Route secondary detail workflows through More in existing tests.
Preserve keyboard dismissal, current-chat composition, new-chat submission and pending/stale guards.
Retarget tests whose worktree launch uses Verify or another removed destination to Apply where they
exercise common launch behaviour, rather than keeping obsolete paths or dropping that coverage.

At the same panel seam, replace Project's whole-page per-tab restoration assertions with
document-start alignment. Reproduce Config → Specs → Config before any manual scrolling and after
reading farther down. Cover keyboard/touch selection, short/empty/loading content, repeat visits,
retained reads/panels and focus, and ordinary refresh/theme/reopen scroll retention. Reuse Change's
existing tab-layout cases to protect its first-entry and subsequent-selection behaviour.

Run focused tests in Chromium, Firefox and WebKit with `OPENSPEC_TEST_BROWSER`. Finish with a
development-host visual review of all four requested fixes, including touch-style first activation.
Ask before any live check creates sessions or worktrees. No new helpers or test files are needed.

## Risks / Trade-offs

- Removing familiar worktree options is intentional. Existing worktrees remain available through the
  host; current/new-chat workflows operate in the selected project or worktree.
- Sticky hover and hidden-view computed styles vary across browsers. Inspect visible retained views
  and report browser evidence or unavailable coverage, rather than claiming the screenshot symptom
  is reproduced from source inspection alone.
- Active changes also touch panel presentation. Keep this change scoped to these controls and
  reconcile overlapping edits during implementation, without altering other changes' plans.
- Project tab switches return to the document start rather than a separate deep reading position.
  This matches Change; ordinary updates and same-context reopening retain the current view position.

## Migration Plan

No persisted-data migration or CLI compatibility handling is required. Build the tracked panel
bundle after implementation and update/re-enable the extension for the local development-host check.
This change is not a release plan: reserve the full check suite for a release or an explicit
request. Roll back, if needed, with a normal follow-up commit restoring these local UI changes.
