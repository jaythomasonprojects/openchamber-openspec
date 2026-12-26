# Design

## Context

`src/panel/tooltips.ts` currently stores hint text and uses DOM `title`, which gives a mouse hint
but is not reliable for keyboard focus. `src/panel/workflow-button.ts` applies the same copy to
both halves of a split control. `src/panel/status-controller.ts` sets the full-name hint
unconditionally. Board/Change and Work Status already use the shared Tooltips storage setting and
its notification. `@openchamber/sdk` 2.9.0 exposes the mounted button and menu controls, but
`mountButton` has no passive tooltip prop. Its `mountPopoverAnchor` opens on the first touch tap
*instead of* the existing action, so it is not a fit for action hints.

## Goals / Non-Goals

- Keep the SDK buttons and menus, their focus ownership and the existing preference plumbing.
- Avoid a tooltip dependency, a second preference, cross-frame overlays, or changes to action
  events and hit targets.

## Decisions

- Give the split main button and the destination arrow separate strings at their existing
  callsites. Keep the arrow's accessible name and derive optional destinations from the
  existing workflow choices. Review Board and Change independently even where a renderer is shared;
  Work Status has a combined More control rather than a destination arrow.
- Reuse the existing tooltip handling with one display path per audited control. Where the
  pinned SDK or native handling does not meet the hover/focus behaviour, use a minimal passive
  panel hint for those controls, with hover and keyboard focus visibility, and remove their
  `title`. It must not be focusable or hit-testable, and must dismiss on Escape, loss of
  pointer/focus or when Tooltips is turned off. Retain native rendering where it already
  meets the interaction; do not rebuild the panel's controls.
- Determine Work Status name clipping by measuring rendered text overflow in its existing
  ellipsis layout. Recheck on relevant width, typography and row changes using the existing
  render/layout cycle where possible; if observation is needed, scope it to retained elements
  and dispose it with them. Keep the full accessible name and progress description independent
  of hint visibility.

## Risks / Trade-offs

- A clipped frame or constrained action strip could hide a custom hint → Verify it at narrow
  widths on all three surfaces. Keep the hint inside its frame and out of hit testing.
- Focus or an ordinary row update could reopen a hint after Tooltips Off → Test changes while
  mounted and after reload, alongside accessible names and direct first-tap activation.
