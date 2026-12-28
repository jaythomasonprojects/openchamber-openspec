# Proposal

## Why

From a worktree, Work Status and workflow launches can fail to identify the originating project when many registered projects are still loading their worktree lists. In [#21](https://github.com/jaythomasonprojects/openchamber-openspec/issues/21), discovery tried to open 105 subscriptions in a frame with a limit of 32.

## What Changes

- Inspect worktree ownership one project at a time when the checkout does not match a registered project root.
- Require a unique owner and refuse to launch when ownership is ambiguous or a necessary worktree read fails or times out.
- Keep the exact-root path, destination collision checks, and live Work Status tracking.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: Resolve the originating project for launches and Work Status in large workspaces without exhausting the host's subscription capacity.

## Impact

Shared project discovery in both panel bundles and the existing fake SDK host tests. Warm discovery may take longer when it has to check many projects. No host, SDK, CLI, manifest or service protocol changes.
