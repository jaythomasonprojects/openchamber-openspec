# Proposal

## Why

The primary workflow button and its destination arrow currently share one hint, although they do different things. Work Status also repeats the full change name as a tooltip when it already fits.

## What Changes

- Review Board, Change and Work Status separately for one useful hint per action. Make current-chat preparation and the destination arrow distinct.
- Show the full Work Status name as a hint only while it is clipped.
- Honour Tooltips Off across all three surfaces, preserve accessible names and keyboard and first-tap behaviour, and use one tooltip mechanism per control.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `extension-settings`: Specify the tooltip preference and hint rules across Board, Change and Work Status.

## Impact

Existing SDK buttons and menu triggers, extension tooltip handling, and status name measurement. No action ordering, routing or SDK upgrade. Source: [OpenSpec UI polish](openchamber://session/ses_d7ecdaad1ffe1IMG4L5GGM1eg8).
