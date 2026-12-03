# Proposal

## Why

Phone controls, particularly split-button arrows, are cramped, and footers can overlap the iOS home
indicator. Address
[issue #10](https://github.com/jaythomasonprojects/openchamber-openspec/issues/10) as an iterative
mobile fix, not a redesign.

## What Changes

- Target 1.4.0. Use Daniel's 44 CSS pixel minimum touch targets for visible interactive controls on
  coarse pointers, including split arrows, icons, tabs, menus and document disclosures.
- Preserve fine-pointer sizing and larger user text scaling. Let narrow touch footers wrap rather
  than shrink, overlap or clip controls.
- Keep bottom controls clear of the host-reported bottom safe area while the keyboard is closed;
  avoid adding that space again above an open keyboard.
- Reuse the device metric integration from `fix-mobile-dialog-keyboard-overlap`. This change owns
  safe-area footer spacing, while that change owns keyboard overlap and dialogue positioning.
- Limit work to the visible board, Change, Project and their dialogues. Keep Work Status and the
  attach picker disabled/deferred; the fork's status stylesheet changes do not belong to 1.4.0.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: touch hit areas, narrow-footer wrapping and safe-area spacing.

## Impact

Reuse Daniel's `v2/touch-targets` branch in `deinspanjer/openchamber-openspec-v2`, implementation
`c1c033ea9ac961039a00cd49a3559c11b634e8a7` and visible-area test correction
`48b3bdcda9b6c9ff12d648680d01c1c66bae5410`. Safe-area integration comes from the separately reviewed
`v2/keyboard-insets` branch. These are fork commits, not open mobile PRs.

The footer's unconditional one-row contract and equal bottom spacing need explicit touch/inset
exceptions. Keep all desktop geometry promises. Use existing panel tests and local stylesheet
overrides rather than an SDK patch or new test infrastructure. Larger hit areas use more vertical
space; retained scrolling must leave all controls and document content reachable.

The fork records possible duplicate Android safe-area padding already supplied by the host. Do not
claim that a guest can identify every host padding mode, or introduce platform heuristics to do so.
Record device observations separately and keep that cosmetic host-integration limitation visible.
