# Proposal

## Why

New change requires a goal even though OpenSpec supports name-only scaffolds. Allowing users to
defer the goal removes unnecessary friction without losing the existing ways to establish it later.

Source: https://github.com/jaythomasonprojects/openchamber-openspec/issues/7

## What Changes

- Keep the Goal field and allow empty or whitespace-only input.
- Create a name-only scaffold when no goal is entered.
- Preserve entered goals, trimming surrounding whitespace as before.
- Retain existing goal editing, generation and Propose discovery behaviour.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: allow scaffold creation with an optional goal.

## Impact

Changes are limited to creation validation and CLI argument construction across the panel and
service boundary, existing tests, and generated bundles.

No new dependencies, permissions, workflow modes or CLI flags are required. The existing
change-metadata-editing contract already supports missing goals and does not need a delta.

Installed OpenSpec 2.1.0 documents name-only creation. The documented 2.0 floor still needs runtime
proof in the integrated release gate; no compatibility fallback or minimum-version change is
proposed without that evidence.
