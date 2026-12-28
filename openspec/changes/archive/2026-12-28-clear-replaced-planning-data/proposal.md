# Proposal

## Why

When Refresh resolves a different planning target, the Board can still show cards and an open Change from the old target if the replacement lists the same ID. While summaries are pending or after they fail, the old labels can be edited and sent to the replacement.

## What Changes

- Return to Board and clear the previous planning target's data before showing the replacement.
- Keep same-target Refresh behavior, including retained detail and normal summary error handling.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `shared-planning`: Retire previous-target cards and detail on Refresh even when the replacement lists the same IDs.

## Impact

The Board controller and its existing fake SDK browser tests. No SDK, CLI, manifest or protocol changes.
