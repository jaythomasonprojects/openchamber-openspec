# Design

## Context

See proposal.md for the two touch commits and the keyboard branch supplying safe-area handling.
`panel/index.html` only raises metadata/tab dimensions on coarse pointers. SDK 2.7.3's small
controls scale from compact rem dimensions; split arrows and icon controls can remain below 44px.
The narrow footer's unconditional single-row spec conflicts with larger touch targets.

This cross-cutting stylesheet/layout change needs an explicit boundary with keyboard metrics and the
deferred status surface.

## Goals / Non-Goals

**Goal:** adapt contributor sizing and safe-area spacing within the existing visible panel.

**Non-goals:** an SDK fork, smaller text to force one row, new controls, Work Status styling, attach
UI, profile editing or a general responsive-layout rewrite.

## Decisions

- Adapt only `panel/index.html` and corresponding visible-panel tests from `v2/touch-targets`. Keep
  minima under `(pointer: coarse)`. Override SDK component sizes with appropriately scoped local
  selectors, not a change to the SDK package or an unconditional fixed height.
- Preserve joined split-button borders while allowing each side a usable target. Reserve search
  clear-button space and adjust disclosure padding/tab-panel reserved height to the enlarged
  controls. Keep existing font scaling, tab scrolling and mounted component ownership.
- Reconcile viewer-layout's bottom-bar and group-gap contracts: fine pointers retain compact
  reference geometry; touch footers wrap when needed. Remove only tests that mandate the superseded
  touch sizes or unconditional one-row fit, retaining their desktop, focus and action-order checks.
- Extend the keyboard change's single device-layout integration to publish `--oc-inset-bottom`. It
  is the non-negative host bottom inset while reported keyboard height is zero and zero while the
  keyboard is open. Pad `.view-footer` below its ordinary 12px spacing. No new subscription,
  safe-area storage or independent keyboard calculation is needed.
- Reuse the donor's visible-target sweep within `test/panel.test.mjs`. Measure effective visible
  area through non-scrolling clipping ancestors, stopping at a scroller whose content can be
  reached. The deliberately collapsed Add label input is not a visible target. Exercise menus, tabs
  and disclosures as well as initial surfaces.
- Do not port `panel/status.html` changes. Work Status stays disabled, and its accepted 36px
  retained-source geometry remains untouched for the 1.6.0 reassessment.

## Risks / Trade-offs

- More wrapping and larger targets reduce content space. Check 320px/390px widths, 14px/16px/20px
  text and document ends with the existing panel seam and live review.
- The host may already reserve a bottom safe area, particularly in the Android native drawer. The
  optional SDK report has no "already padded" flag. Preserve the documented potential cosmetic extra
  gap; do not invent a host-platform heuristic or claim pixel-identical device behaviour.
- Resizing controls must not break the first-touch label editor or cause a new focus policy. Keep
  metadata focus tests and all stateful shell behaviour.

## Migration Plan

Integrate after keyboard metrics, reuse its module and rebuild the main panel. There are no
service/protocol, dependency or capability changes. Reversion removes the local CSS/device inset
extension and rebuilds; it has no data migration. Use focused existing panel checks during the
slice; final browser, native and live-host acceptance is shared with the other 1.4.0 changes.
