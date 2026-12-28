# Proposal

## Why

Work Status intentionally puts More before the labelled primary action today. This proposal lets Jay review the opposite order independently: put the direct workflow first and alternate destinations second.

## What Changes

- In a Work Status row, put the stage's labelled primary action before More in the visual, DOM and keyboard order. Apply is one example; the order holds for other primary workflows.
- Keep the 6 px gap, 44 × 44 px minimum touch targets and controls reachable in a narrow row with a long name.
- Leave Board and Change order unchanged. This proposal does not approve applying the order change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Put the labelled primary workflow before More in Work Status only.

## Impact

The combined Work Status action strip and its narrow-layout and keyboard tests. Workflows and destinations remain the same. Source: [OpenSpec UI polish](openchamber://session/ses_d7ecdaad1ffe1IMG4L5GGM1eg8).
