# Design

## Context

See `proposal.md` for motivation. `src/panel/label-filter.ts` mounts an SDK badge in an
`aria-hidden` wrapper inside the retained Labels button. `panel/index.html` positions that wrapper
at fixed `-4px` top/right offsets. The SDK supports `tone: "primary"`; its theme supplies the tint
and readable text colour.

The dimensions vary with count digits, unary dots and host typography, so corner centring needs a
dimension-relative decision rather than another tuned fixed offset.

## Goals / Non-Goals

**Goals:** centre the badge visually without changing trigger geometry, semantics or neighbouring
layout.

**Non-Goals:** new badge markup primitives, a solid custom colour, filtering changes, observers or
toolbar padding for the badge.

## Decisions

### Anchor the badge centre, not its outer edge

Keep the trigger positioned and its badge wrapper absolutely positioned. Use the top-right corner as
the anchor, with a half-width/half-height translation. Make the wrapper hug the badge so line-box
leading does not distort its centre. Replace the fixed offsets rather than adding more spacing. Keep
pointer events disabled and the existing hidden state authoritative.

Absolute positioning keeps dimensions out of normal flow. Relative translation follows native badge
dimensions for both counts and dots without measuring them in JavaScript.

### Use the existing primary badge tone

Set the SDK badge tone to primary, including subsequent updates. Do not override SDK badge
typography, radius or tint, and do not copy host colour values. The upstream SDK already provides
the needed primitive, so no upgrade or compatibility workaround is justified.

### Verify geometry and semantics through the panel seam

Extend existing filter-description and narrow-layout tests in `test/panel.test.mjs`. Check the badge
centre against the trigger corner, stable neighbouring bounds, applied theme tone, and unchanged
count/condition accessibility for one label, multiple labels, unary dots and clear. No new helper,
browser-test file or service test is needed.

## Risks / Trade-offs

- A correctly centred badge projects farther than the old offset: verify neighbouring icons and
  clipping at compact width without adding layout padding to disguise a failure.
- SDK primary is a semantic tinted badge, not a forced solid brand swatch: retain theme consistency
  and check both light and dark appearance.
- Toolbar layout changes can expose clipping ancestors: inspect the combined native-menu layout with
  `simplify-responsive-toolbar` at the existing panel seam.

## Migration Plan

No state migration or additional capability. Implement within the existing trigger so it remains
independent of toolbar placement. Rollback restores the previous local offsets and neutral tone.
Perform visible acceptance on the development host as documented in `AGENTS.md`; do not restart the
installed host merely to inspect this badge.
