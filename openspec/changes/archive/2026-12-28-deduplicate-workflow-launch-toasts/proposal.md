# Proposal

## Why

Archive all has an extension success toast in addition to the OpenChamber success Jay observed. Other launch and link actions can have different host feedback, so that fix should not be applied to them by assumption.

## What Changes

- On a fully successful Archive all launch, keep OpenChamber's single success toast. Preserve distinct submission, link, refusal and uncertain-outcome feedback.
- Audit ordinary New chat and New worktree individually on the pinned host and SDK. Retain useful feedback the host does not cover.
- Verify the existing host-only Track success. Keep Untrack's confirmation if the host remains silent.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: Define who confirms Archive all and how to avoid duplicate feedback for ordinary workflow launches.
- `session-activity`: Keep one useful confirmation for each Track or Untrack result.

## Impact

Launch-result notifications and the existing fake-host browser tests. Actual SDK requests, submitted prompts, persisted links and visible feedback require a separate 2.9.0 development-host check. Source: [Application UI issues](openchamber://session/ses_d692dc8c6ffeYxyDdeHmuQL3F2) supersedes the earlier Archive all polish draft.
