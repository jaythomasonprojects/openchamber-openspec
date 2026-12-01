# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Activity reflects the shown session`
- TO: `### Requirement: Activity reflects linked sessions for each change`

## MODIFIED Requirements

### Requirement: Contribute a project-gated Work Status section

The extension SHALL contribute `OpenSpec` only when a project is open. It SHALL show a linked-change
overview for the selected checkout/worktree, independent of the open chat. Reopening SHALL rebuild
from current scoped data. Project, checkout, OpenSpec-root or planning-target replacement SHALL
invalidate old responses and mounted rows.

#### Scenario: Switch sessions

- **WHEN** another session opens in the same checkout while Work Status remains mounted
- **THEN** the overview retains the same linked changes and mounted rows
- **AND** changing the open chat alone does not reload progress or replace the overview

#### Scenario: Replace the checkout context

- **WHEN** the selected project, checkout, OpenSpec root or planning target changes
- **THEN** the section drops the old overview and ignores late responses for that context
- **AND** only links matching the replacement context can populate its rows

#### Scenario: No chat open

- **WHEN** a checkout is selected without an open chat
- **THEN** the section still shows that checkout's session-linked active changes

### Requirement: Track automatically with exact directory coverage

Tracking SHALL be scoped to project, exact checkout, OpenSpec root and planning target. It SHALL
collect all matching session-linked active changes in that scope, once per change, independent of
the open chat and whether linked chats are running or idle.

#### Scenario: Apply the track automatically with exact directory coverage constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The section SHALL use explicit extension-owned change links on sessions in the selected checkout. It
SHALL inspect all matching links, including several links on one session. It SHALL not infer links
from worktree names, titles or conversation text.

The snapshot project, each qualifying session's project and exact directory, and each attached
item's directory, root, planning target and change identity SHALL match the selected scope. Session
identity SHALL determine which chat owns a link, not restrict tracking to the open chat. Only
changes in the fresh active listing SHALL appear. The exact directory's coverage SHALL be ready
before inferring either links or their absence. Aggregate project topology errors SHALL not override
ready directory coverage. Missing, loading or errored directory coverage SHALL not become empty
success.

#### Scenario: Attached change

- **WHEN** an authoritatively covered session has a matching scoped item for `add-login`
- **THEN** the section shows `add-login` if it is in the fresh active listing

#### Scenario: Two linked chats

- **WHEN** two sessions in the selected checkout link to different active changes
- **THEN** the section shows one row for each change
- **AND** both remain visible after Refresh and after opening either chat from its board activity
  icon

#### Scenario: Several links on one chat

- **WHEN** one session has matching links to two active changes
- **THEN** the section shows both changes

#### Scenario: Duplicate links

- **WHEN** several qualifying sessions or repeated matching items link to the same active change
- **THEN** the section shows that change once

#### Scenario: Aggregate topology failure

- **WHEN** the aggregate sessions snapshot is in error but this exact directory's coverage is ready
- **THEN** the matching sessions and change items remain usable without weakening identity checks

#### Scenario: Unknown coverage

- **WHEN** the exact directory's session metadata is still loading or failed
- **THEN** inference stays pending or unavailable, not a saved empty list

#### Scenario: Worktree fallback

- **WHEN** a session's worktree name equals an active change but no qualifying session link exists
- **THEN** that name alone does not introduce a tracked row

#### Scenario: Another worktree shares the planning root

- **WHEN** a session belongs to another worktree of the same project, even with a shared OpenSpec
  root and planning target
- **THEN** its links and activity do not contribute to the selected checkout's overview
- **AND** an item naming the selected checkout does not override its session's different directory

#### Scenario: Incorrect link scope

- **WHEN** a session or attached item belongs to a different project, checkout, root or planning
  target, or its change identity does not match
- **THEN** that link does not contribute a row or activity

#### Scenario: Unlinked board proposals

- **WHEN** the board lists active proposals without qualifying session links
- **THEN** those proposals do not appear in Work Status

### Requirement: Remove manual tracking and workflows

The section SHALL have no Track/Untrack UI, picker, saved manual-list precedence, workflow buttons,
workflow menus, inline creation forms, row disclosures or Collapse/Expand all controls. It SHALL not
read, write or delete legacy manual-tracking storage. Existing keys SHALL remain untouched and
ignored. The board's own workflows, creation and stage-collapse controls remain outside this change.

#### Scenario: Legacy manual list

- **WHEN** a session has an old saved list different from the checkout's current qualifying links
- **THEN** the section uses automatic tracking and does not access the saved list

#### Scenario: No matching change

- **WHEN** no qualifying session link exists in the selected checkout
- **THEN** the section is empty, with no control to add a manual link

### Requirement: Activity reflects linked sessions for each change

Each row's activity SHALL combine its qualifying linked sessions using the existing priority: failed
before waiting before running, otherwise neutral idle/unknown. Running includes retries; waiting
includes questions and permissions. Idle SHALL not imply task completion or remove a row. Activity
SHALL update from the scoped live session subscription without reloading the board.

#### Scenario: Session becomes idle

- **WHEN** a linked running session becomes idle
- **THEN** its change's activity is recomputed from the remaining qualifying sessions
- **AND** the row remains while its link and active change remain

#### Scenario: Priority among linked chats

- **WHEN** one change has qualifying running, waiting and failed sessions
- **THEN** its single row shows failed activity
- **WHEN** the failed session resumes running
- **THEN** the row shows waiting activity
- **WHEN** the waiting session resumes running
- **THEN** the row shows running activity

#### Scenario: Different changes have different activity

- **WHEN** two changes are linked to different sessions with different activity
- **THEN** each row reflects only its own qualifying linked sessions
- **AND** changing the open chat does not replace either row's activity

#### Scenario: Activity without turn completion

- **WHEN** a linked session changes between running, retrying or waiting without finishing a turn
- **THEN** the row's activity updates without reloading progress

#### Scenario: Neutral activity

- **WHEN** every qualifying linked session is idle without failure
- **THEN** the row shows neutral idle activity
- **WHEN** activity is unavailable and no failed, waiting or running session takes precedence
- **THEN** the row shows the neutral unavailable indicator

### Requirement: Keep header navigation, Refresh and an honest empty state

The header SHALL show a tracked count, New change, Open board and Refresh, or an
unavailable/loading/empty state as appropriate.

#### Scenario: Apply the keep header navigation, Refresh and an honest empty state constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

With no qualifying session-linked active changes in the checkout it SHALL show `Nothing tracked` and
`No session-linked changes in this checkout.`, including when no chat is open. New change SHALL use
the scoped mailbox to open the board's existing creation dialogue, requiring a fresh ready scope.
Open board SHALL only require a directory and reveal the rail through the SDK without a mailbox
action. Neither SHALL restore manual tracking.

Extension-owned labels, tooltips and accessible names SHALL use sentence case, including
`New change`, `Open board`, `Refresh` and `Open`. Literal change names and attached label data SHALL
retain their spelling; mailbox actions, storage values and any dispatched prompts SHALL remain
unchanged.

#### Scenario: Create from the header

- **WHEN** New change is activated in a ready scope with no qualifying change link
- **THEN** the matching rail opens its existing creation dialogue without a board reload or an
  automatic create operation

#### Scenario: Project has no OpenSpec root

- **WHEN** a listing confirms that the project has no OpenSpec root
- **THEN** the section shows its normal empty state without an error toast or retained change rows
- **AND** New change is disabled without a ready scope, while Open board remains available
- **AND** broken roots and genuine read failures still report errors

### Requirement: Refresh on context and finished turns

Reads SHALL occur on mount, checkout-context replacement, explicit Refresh and observed turn
completion of relevant linked sessions. Initial signals SHALL coalesce; reads SHALL not overlap and
SHALL retain at most one queued refresh. Link-set changes and resolved pending coverage SHALL
trigger a read. Chat selection alone, unrelated sessions, activity-only updates, polling and
visibility changes SHALL not trigger progress reads.

#### Scenario: Other session finishes

- **WHEN** a session linked to an active change in the selected checkout finishes a turn while a
  different chat is open
- **THEN** the section refreshes progress from one scoped active listing
- **AND** all qualifying linked changes remain visible with their current counts

#### Scenario: Unrelated session finishes

- **WHEN** an unlinked session or a session in another checkout finishes a turn
- **THEN** this section does not read

#### Scenario: Initial idle metadata

- **WHEN** the first ready session snapshot contains idle sessions with completed outcomes
- **THEN** it establishes the initial overview without treating historical outcomes as new turn
  completions

#### Scenario: Completion burst during a read

- **WHEN** several relevant sessions finish while a progress read is pending
- **THEN** the section queues at most one follow-up read without overlapping requests

#### Scenario: Metadata is unavailable

- **WHEN** session coverage becomes loading, errored or incomplete
- **THEN** the section does not interpret missing activity as a completed turn or missing link
- **AND** ready coverage recovery refreshes the scoped overview

### Requirement: Keep display-only stale counts

While a read is pending or fails, available prior counts SHALL remain explicitly labelled
`Last known` and non-actionable.

#### Scenario: Apply the keep display-only stale counts constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The optional display cache SHALL retain at most 50 checkout-context snapshots in memory and
supported device storage. Its identity SHALL include project, checkout, OpenSpec root and planning
target, independent of the open chat. Cached data SHALL never enable Open or cross those boundaries.

Restored rows SHALL be filtered to the current qualifying links and active listing. Unsupported or
failed device storage SHALL not prevent live reads, and SHALL not cause an instance-storage
fallback. Legacy session-scoped display entries SHALL not determine checkout-wide membership.

#### Scenario: Failed listing

- **WHEN** a refresh fails after progress was shown
- **THEN** a persistent native error toast reports the failure, last-known progress remains marked
  stale, Open is disabled and Refresh remains available

#### Scenario: Chat switch during a pending read

- **WHEN** another chat opens in the same checkout while a listing or display-cache read is pending
- **THEN** it does not clear or replace the overview with session-specific cached rows

### Requirement: Open the main-panel Change view through the SDK

Open SHALL reveal the existing rail panel and select the requested active change only within a
matching project, current chat, checkout, root and planning target. The row's linked chats SHALL not
replace the current chat as the navigation destination.

#### Scenario: Apply the open the main-panel Change view through the SDK constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL use the SDK and the scoped consume-once mailbox, without a new permission, browser HTTP or
cross-frame DOM access.

Already loaded matching boards SHALL not reload their listing; a newly opened board SHALL use its
normal initial load. A stale or unavailable target SHALL require Refresh rather than force a
board-wide read. Full-screen extension pages SHALL not be opened by this action.

Requests SHALL be bounded, latest-wins per scope, consumed once, cancellable by id and expiring.
Failed or lost replies SHALL not cause automatic retries. The scaffold handoff SHALL use the same
scoped consume-once path; board creation itself is unchanged.

#### Scenario: Open a tracked change

- **WHEN** Open is activated on a live row and the matching board is already loaded
- **THEN** its Change view opens without another board listing
- **AND** the action works even when the change is linked to a chat other than the open one

#### Scenario: Context differs

- **WHEN** the board cannot match the originating scope
- **THEN** it keeps its current selection and reports the failure

#### Scenario: Chat switches during navigation

- **WHEN** the current chat changes while an Open or New change request is pending
- **THEN** that navigation request is invalidated without clearing the checkout overview
