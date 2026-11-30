# Proposal

## Why

People need a compact view of the OpenSpec changes their current chat works on without opening the
board or reading a task list. Work Status shows session activity and task progress, with one way to
open the full Change view when work is needed.

## What Changes

Completion covers the compact section described here and the user's explicit acceptance of its
matching candidate. Config/spec authoring (`project-actions-for-config-and-specs`), Board filtering
(`add-board-filtering`) and later tracking enhancements (`improve-change-tracking`) are separate
changes, not completion dependencies. tasks.md records the user's explicit confirmation that
verification, deployment and installation are complete, and their authorisation to archive.
Superseded feedback rounds were not marked accepted by consolidation.

- Use a non-expandable list modelled on the host's Subagents section. Each row has session activity
  at the left, the change name and a compact ghost `Open` icon button at the right.
- Show compact muted task-completion text below the name, percentage at the right and a thin
  progress bar below only when the change has at least one task. Taskless rows show only activity,
  name and Open. Use the shared SDK progress treatment and default caption size, including its check
  at 100%. Match the host name-row gap: 8px desktop and 12px touch before Open.
- Keep the tracked-count summary, New change, Open board and Refresh. Header and row icon controls
  use the host Context sources' 13px glyph and 2px padding, sharing the progress value's right edge.
  Delete row disclosures, detail strips, stage dots, workflow buttons/menus, goals and manual
  Track/Untrack controls.
- Resolve one change automatically from the session's scoped item, then its exact worktree name.
  Keep exact-directory ready coverage authoritative even if aggregate topology is in error. Filter
  every result through the fresh active listing.
- Remove manual saved-list reads/writes and precedence. Leave old storage keys untouched but
  ignored. Later tracking design is deferred to the metadata-only `improve-change-tracking`
  placeholder.
- Read on initial/context loads, explicit refresh and the shown session's finished turns. Read only
  task counts from the scoped listing, without task contents, per-change planning summaries or
  board-wide summaries. Keep last known counts as display-only stale rows.
- Open the existing rail board through the SDK. Use the scoped mailbox for change selection and
  opening the existing New change dialogue. Do not open a full-screen page or refresh the board on
  agent events.
- Remove the workflow-only summary projection and sync/validate prompt builders. Main-panel
  workflows, creation and stage-collapse controls remain on the board.
- Keep SDK keyboard/focus behaviour, accessible names and theme colours at desktop and 320px touch
  widths. Match Context sources' total body inset (4px desktop, 10px touch), accounting for the host
  iframe's existing margin. Align header, activity, progress and control-group edges without per-row
  progress offsets. Apply the extension's tooltips preference to the section.
- **BREAKING (host floor):** Pin SDK 2.7.3 and require OpenChamber `>=2.7.3`, a matching published
  host/SDK pair with status frames, sizing, service events and native touch controls.

## Capabilities

### New Capabilities

- `session-change-section`: automatic session tracking, compact activity/progress rows,
  context-bound reads and board navigation.

### Modified Capabilities

None. The board's existing loading and workflow contracts remain intact.

## Consumer impact

The host floor is documented rather than emulated on older hosts. SDK 2.7.3 documents section
contributions and service events without a new capability. Retain the restructure's `prompt`,
`sessions`, `model` and implicit `service` grants; the `model` addition already requires existing
users to approve again. This change adds no file, conversation or session-control grant.

Keep the restructure's OpenSpec 2.0 floor. The section uses existing `list --json` and planning
identity from scoped listing output; no configured-profile detection, additional executable,
validation prompt or validation service is introduced.

## Impact

Build on `restructure-board-layout-and-project-page` for attached change identity, session activity
icons, progress presentation, tooltip preferences and scoped board navigation.
`project-actions-for-config-and-specs` shares those foundations but is not a dependency of the
section. `v2` and the unmerged section branch are references only.

Manual tracking and workflow-only contracts are removed; the board request bridge supports only
change selection and the restored scaffold handoff. No new runtime dependency or manifest permission
is needed. Existing tests were adapted after manual approval; their recorded automated results do
not substitute for acceptance of a later rebuilt bundle.
