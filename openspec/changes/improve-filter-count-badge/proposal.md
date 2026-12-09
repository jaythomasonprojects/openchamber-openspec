# Proposal

## Why

The neutral filter count projects only slightly beyond the trigger and is difficult to distinguish.
I want its centre aligned with the corner and its colour taken from the SDK's primary badge tone,
without adding layout space.

## What Changes

- Centre the badge on the Labels button's top-right corner, independent of badge dimensions.
- Use the SDK primary badge tone instead of custom colours or the neutral tone.
- Keep the badge out of normal layout, with no padding, margins or neighbour offsets added for it.
- Preserve selected-label counts, unary-condition dots, hidden inactive state and accessible
  condition descriptions.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `board-filtering`: specify the corner badge's native tone, geometry and non-interactive behaviour.

## Impact

The retained filter trigger and its local CSS, plus existing fake-SDK panel tests. No matching,
picker, loading, storage, SDK version or service change. Coordinates visually with
`simplify-responsive-toolbar` but does not depend on a new filter renderer. The `1.5.0` label is
release intent only.
