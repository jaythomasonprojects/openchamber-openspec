# Design

## Context

See proposal.md for the regression. SDK 2.7.3 reports global device insets, not the portion still
applicable inside its sandboxed iframe. OpenChamber 2.7.3 and 2.8.2 mount panels inside
`MobileWorkspaceDrawer` with `oc-bottom-safe-surface`; their Android `mobile.css` rule already pads
that drawer by the bottom inset. iOS does not use that Android rule and still needs the extension
reservation.

## Goals / Non-Goals

Keep the workaround within the existing device-layout owner. Do not change the SDK, inspect the
cross-origin parent, add settings, alter touch sizing or replace keyboard-resize calculations. Other
surfaces are outside the evidenced Android drawer behaviour and retain their existing handling.

## Decisions

- Identify Android from the browser's `navigator.userAgent` Android token and combine it with a
  host-reported phone/tablet form factor and `panel` surface. The user explicitly chose this
  platform workaround over waiting for upstream SDK support. Neither a coarse pointer alone nor an
  Android browser desktop context establishes that the host drawer reserves space.
- Pass the host surface into `mountDevice.update` and a reserved-inset boolean into the existing
  pure `deviceLayout` calculation. Only the closed-keyboard bottom inset changes; leave keyboard
  overlap and closed-frame history intact.
- Keep the footer's ordinary 12px-plus-applicable-inset CSS. Removing safe-area padding globally
  would reopen the iOS home-indicator problem in #10.
- Extend `test/panel.test.mjs` at its existing pure-layout and fake-SDK-host seams. Use Android/iOS
  user agents and host-sized iframe bounds to assert footer geometry, scope, keyboard updates and
  mounted state retention.

## Risks / Trade-offs

- Host padding changes or a masked Android user agent can invalidate the workaround. Keep the
  condition narrow and document the upstream dependency beside it; do not infer padding from screen
  sizes or add a fallback heuristic.
- Emulation cannot establish native-device correctness. The user will verify with the next RC before
  archive; unavailable device coverage stays explicit.

## Migration Plan

Rebuild the tracked panel bundle. No data migration, new permissions or dependency upgrade is
required. Include the fix in the next planned RC, not a standalone release. Reverting the
device-layout change and rebuilding restores the existing padding behaviour.
