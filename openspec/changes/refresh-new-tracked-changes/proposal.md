# Proposal

## Why

If Work Status is already mounted when the Board creates a change, Track in this chat can save the correct link but leave Work Status empty until a manual Refresh. The current membership check only looks for links whose changes are already in the section's listing.

## What Changes

- Reconcile Work Status once when a covered current-chat snapshot newly adds an exact link missing from the section's listing.
- Continue to require the refreshed active listing before showing a row or reading its workflow summary.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Treat a newly observed exact link outside the cached listing as a reason to reconcile that listing.

## Impact

Work Status snapshot handling, shared tracking identity matching and existing fake SDK browser tests. No Board reload, SDK, CLI, manifest or protocol changes.
