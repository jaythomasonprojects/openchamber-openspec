# Design

## Context

`src/panel/label-selector.ts` mounts the input, chips and suggestions in one composite, shared
with `src/panel/label-filter.ts`. In `panel/index.html`, `.metadata-suggestions` is currently a
normal grid. Change detail metadata and artefact tabs share `.view-scroll`, which scrolls inside a
fixed shell. `src/panel/metadata-view.ts` already handles draft selection, Escape and focusout.

## Goals / Non-Goals

- Change detail's geometry only. Preserve the composite's focus and save boundary.
- Avoid a portal, a new SDK popover request, or modifications to the Board filter.

## Decisions

- Scope the positioning rules to the Change detail editor. Use its label box as the containing
  block and keep choice nodes in place in the DOM. Position the list below the input with the
  existing themed surface, above the tabs, and bound its width and scrolling. An absolute overlay
  in the existing scroller is simpler than moving the choices outside the editor and recreating
  its keyboard and blur semantics.
- Compare tab positions with the input row already expanded. The chip editor is still allowed to
  gain or lose the input row itself; the number of suggestion rows cannot change tab layout.

## Risks / Trade-offs

- A large list at a narrow width or near the bottom of the scroller can clip or cover controls →
  Verify a scrollable long list in the existing detail scroller, including a focused choice near
  its end and the fixed footer. Keep touch targets and visible focus.
