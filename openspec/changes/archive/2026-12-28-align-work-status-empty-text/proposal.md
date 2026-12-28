# Proposal

## Why

The “Nothing tracked” text starts to the left of body text in neighbouring Work Status sections, making the empty state look disconnected from the surrounding sections.

## What Changes

- Align the empty message's left edge to neighbouring native status body text on desktop and at narrow touch widths.
- Keep the message, its visibility rules and the layout of tracked rows and footer controls.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Align normal empty-state text to the host's status body inset.

## Impact

Scoped Work Status styling. Alignment can be accepted only against real neighbouring sections. Source: [OpenSpec UI polish](openchamber://session/ses_d7ecdaad1ffe1IMG4L5GGM1eg8).
