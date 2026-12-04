# Spec Delta

## ADDED Requirements

### Requirement: Offer configured and installed workflows

The board SHALL read the server account's OpenSpec profile with installed skills on existing board
loads. A workflow SHALL be available when configured by that profile or when its skill is installed.
Core SHALL mean OpenSpec's core workflow set, regardless of a stored custom workflow list.

#### Scenario: Core without Verify

- **WHEN** the profile is core and Verify's skill is not installed
- **THEN** In progress offers Apply and Update, and Complete offers Archive without More
- **AND** Project does not warn that Verify is missing

#### Scenario: Installed skill outside the profile

- **WHEN** the profile is core and Verify's skill is installed
- **THEN** Verify remains available on In progress and Complete changes

### Requirement: Select the first available stage candidate

Stage candidates SHALL be ordered: Planning Propose, Fast-forward, Continue, Explore; Ready Apply,
Update, Explore; In progress Apply, Verify, Update; Complete Archive, Verify. The first available
candidate SHALL be primary. Cards, detail, secondary menus and dispatch guards SHALL use the same
availability rule.

#### Scenario: Custom Planning profile

- **WHEN** the custom profile provides Fast-forward and Continue but Propose is not configured or
  installed
- **THEN** Fast-forward is primary and Continue is available through More
- **AND** both surfaces offer matching actions and destinations

#### Scenario: Availability changes before dispatch

- **WHEN** a retained action is no longer available when selected
- **THEN** it does not compose a prompt or create a session

### Requirement: Retain default actions when profile selection is unavailable

Until the profile is read, when the CLI rejects its read or reports no profile, or when no candidate
is available for a stage, that stage SHALL retain its default actions. A timeout, missing CLI or
malformed used profile output SHALL remain an error reported through existing read feedback. Refresh
SHALL obtain current profile and skill data without polling.

#### Scenario: CLI cannot report a profile

- **WHEN** the profile command is rejected or successfully reports no profile
- **THEN** the fixed default actions remain available

#### Scenario: No available action for a stage

- **WHEN** a custom profile provides only Fast-forward and no Ready skill is installed
- **THEN** Ready still offers its default Apply, Update and Explore set

#### Scenario: Malformed profile or operational failure

- **WHEN** the profile read times out, cannot start its CLI or returns malformed used data
- **THEN** the skills read reports an error rather than presenting that result as a valid profile

### Requirement: Fast-forward and Continue plan an existing change

Fast-forward SHALL request invocation of `openspec-ff-change` to complete the existing change's
remaining planning artefacts. Continue SHALL request `openspec-continue-change` to create only the
next ready artefact and stop. Both SHALL include the recorded goal when present, prohibit creating
another change and prohibit implementation.

#### Scenario: Finish an existing scaffold

- **WHEN** the user activates Fast-forward for a Planning change
- **THEN** the prompt directs the agent to start from that change's status rather than create it
  again or ask what to build
- **AND** current-chat preparation remains editable and unsent

#### Scenario: Continue one artefact

- **WHEN** the user activates Continue
- **THEN** the prompt requests only the next ready planning artefact and no application code

## MODIFIED Requirements

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL offer available stage candidates from "Select the first available stage
candidate". Default sets, primary first, SHALL remain: Planning `Propose`, `Explore`; Ready `Apply`,
`Update`, `Explore`; In progress `Apply`, `Verify`, `Update`; Complete `Archive`, `Verify`.

#### Scenario: Apply the use OpenSpec workflow vocabulary consistently constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Display labels SHALL not change lowercase workflow identifiers, skills or prompt text. Fast-forward
SHALL display as `Fast-forward` for the `ff` workflow. Active cards and detail SHALL show only the
stage-default workflow as a primary split button and one secondary `More` menu for remaining
workflows. More SHALL be absent when there are no secondary workflows. Both surfaces' workflow
controls SHALL be right-aligned, with `More` before the primary split button in visual and keyboard
order. `More` SHALL be a single plain-text button without a disclosure arrow or internal separator.
Its accessible name SHALL remain `More`. Detail's footer SHALL preserve its existing delete and
refresh controls separately from workflow controls. Stage headings and badges SHALL use Planning,
Ready, In progress and Complete. Refresh on every view SHALL be icon-only, named `Refresh`. Standard
artefact labels SHALL remain Proposal, Specs, Design and Tasks; custom artefact identifiers SHALL
remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views a change in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** secondary workflows use More rather than separate split buttons
- **AND** Propose, Fast-forward, Continue, Explore, Apply, Update, Verify and Archive request their
  corresponding named OpenSpec skills

#### Scenario: Match secondary-before-primary placement

- **WHEN** a user views an active card or detail with the default action sets
- **THEN** More precedes the primary split button at the workflow row's right edge
- **AND** tab order follows that visual order without horizontal page overflow
- **AND** primary is Propose for Planning, Apply for Ready and In progress, and Archive for Complete
- **AND** More lists Explore for Planning, Update then Explore for Ready, Verify then Update for In
  progress, and Verify for Complete

#### Scenario: Disclose More without splitting it

- **WHEN** a user activates More by pointer, touch or keyboard
- **THEN** one focusable plain-text More button opens the secondary-workflow menu
- **AND** it has no disclosure arrow or divider, while the primary split button keeps both

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** Refresh shows only its icon and keeps its accessible name and tooltip

### Requirement: Explore the goal from Planning and Ready changes

Every available Planning and Ready change SHALL offer Explore when included by the stage's
availability rule. Other stages SHALL NOT offer it. Its prompt SHALL name the change, include the
recorded goal when present and explicitly request `openspec-explore` to investigate the goal,
relevant code, options and trade-offs without file changes or implementation. Missing goals SHALL
NOT be invented.

#### Scenario: Explore a stated goal

- **WHEN** the user chooses Explore on a Planning or Ready change that offers it
- **THEN** an exploration prompt for that change and its stated goal is prepared
- **AND** stage, task counts and artefact counts remain unchanged

#### Scenario: State changes after rendering

- **WHEN** a change becomes In progress or Complete before its old Explore action dispatches
- **THEN** the stale action does not compose a prompt or start a session

#### Scenario: Legacy change without a goal

- **WHEN** the user explores or proposes a change with no recorded goal
- **THEN** the prompt names the change and requests clarification from existing context instead of
  inventing a goal or supplying a literal null
- **AND** only Propose asks the agent to record a missing goal once established
- **AND** Explore requests discussion without file changes

### Requirement: Choose a workflow destination from its arrow

The stage-default primary workflow button on both surfaces SHALL have an arrow opening a menu named
`Run <display label> in`. Every workflow SHALL offer New chat; only Apply SHALL also offer New
worktree, after New chat. Tooltips SHALL describe current-chat preparation and only the destinations
actually offered.

On cards and detail, More SHALL open one flat menu for the remaining workflows, in stage order. Each
group SHALL contain its current-chat entry then new-chat entry, separated from other groups. There
SHALL be no nested submenus or More new-worktree entries.

Menus SHALL use host-consistent controls with keyboard operation and dismissal. Opening or
dismissing a menu SHALL NOT compose, create or send anything. Unavailable changes and repeated
launches while pending SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates the primary workflow or a secondary current-chat entry
- **THEN** that workflow replaces the composer draft without creating a session or worktree
- **AND** the prompt remains editable and unsent

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens a workflow menu with the keyboard and dismisses it without selecting
- **THEN** focus returns to its trigger and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** a retained menu belongs to a removed change or replaced context or stage
- **THEN** selecting an entry does not dispatch the obsolete action

#### Scenario: Choose a secondary launch destination

- **WHEN** an In progress card uses the default sets and More is opened
- **THEN** Verify's current-chat and new-chat entries precede Update's entries with a separator
- **AND** new-chat entries retain existing launch semantics and guards

#### Scenario: Keep detail controls unchanged

- **WHEN** an In progress change uses the default sets and is opened from its card
- **THEN** detail shows More followed by Apply
- **AND** More offers Verify before Update, with current-chat and new-chat destinations
- **AND** Apply's arrow offers New chat then New worktree
- **AND** delete and refresh keep their existing behaviour

#### Scenario: Use the same destination policy at every stage

- **WHEN** the user opens any card or detail workflow menu
- **THEN** Propose, Fast-forward, Continue, Explore, Update, Verify and Archive have no worktree
  destination
- **AND** Apply offers New chat then New worktree in both surfaces
- **AND** all offered workflows retain current-chat preparation and new-chat launch

### Requirement: Warn about missing workflow skills

Skills that differ from the profile SHALL be reported only by Project's skills alert, defined in
`project-overview`, which offers Sync and explains when update cannot install missing skills.
Missing-skill repair SHALL NOT use Settings setup or initialise an existing root. Buttons SHALL have
no missing-skill icons, descriptions or tooltips. Change and Board SHALL show no missing-skill
notification. Existing pending and context guards SHALL remain.

#### Scenario: Verify skill missing

- **WHEN** the profile configures Verify, its skill is not installed and the user opens Project
- **THEN** Project's skills alert reports that skills are out of sync and offers Sync
- **AND** Change and workflow controls show no missing-skill notification
- **AND** activating Verify still prepares its prompt
