# Proposal

## Why

Once Work Status has dispatched a New chat or New worktree launch, a concurrent Refresh temporarily disables the originating row. The result can then be dropped, losing navigation to a submitted session or an actionable warning about a partial launch.

## What Changes

- Preserve a dispatched result while the existing Work Status read determines whether its originating scope survived.
- Keep the existing pre-dispatch freshness checks. Report actionable outcomes and allow successful navigation only in the surviving originating context.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: Preserve Work Status launch outcomes across Refresh while rejecting late navigation or feedback into replacement contexts.

## Impact

Work Status launch handling, the shared workflow dispatcher and existing fake SDK browser tests. No SDK, CLI, manifest or protocol changes.
