# Proposal

## Why

The Board already guides users quietly when `openspec/` is absent. When OpenSpec is present but unusable, reopening the Board or retrying the read can produce a toast instead of leaving the setup problem visible where the user needs it.

## What Changes

- Keep the absent-folder alert and Settings setup offer.
- Put the specific reason a present OpenSpec setup cannot be used in the Board's inline alert. Do not repeat that error in a toast or offer to initialise the existing path.
- Check Board and Work Status independently for the reported toast. Preserve feedback for unrelated read failures.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `project-setup`: Distinguish absent setup from an unusable existing setup in the Board alert and Settings.
- `viewer-layout`: Treat an unusable setup as an inline setup error while retaining the delivery channel for other read failures.

## Impact

Board listing-error presentation, Settings availability and existing panel fixtures. No setup command, permission or CLI change. Source: [Application UI issues](openchamber://session/ses_d692dc8c6ffeYxyDdeHmuQL3F2).
