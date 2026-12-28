# Proposal

## Why

Opening the label suggestions in Change detail pushes its artefact tabs down. The suggestions should be available without moving the content the user was reading.

## What Changes

- Anchor the suggestion list to the Change detail label input and display it over the tabs. Opening or resizing the list does not reflow the tabs.
- Keep options reachable at narrow widths and preserve keyboard selection, Escape and the existing draft/save behaviour.
- Leave the Board label filter's separate layout and interactions alone.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-metadata-editing`: Position Change detail label suggestions as an overlay within the existing editing interaction.

## Impact

Change detail layout and the existing metadata browser coverage. No metadata schema or service change. Source: [OpenSpec UI polish](openchamber://session/ses_d7ecdaad1ffe1IMG4L5GGM1eg8).
