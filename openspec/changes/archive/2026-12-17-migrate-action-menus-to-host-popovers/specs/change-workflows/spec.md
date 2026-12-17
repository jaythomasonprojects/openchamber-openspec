# Spec Delta

## MODIFIED Requirements

### Requirement: Choose a workflow destination from its arrow

Workflow destination arrows and per-change More in Board Card, Compact and List and in Change SHALL
use the pinned SDK dropdown when the host reports desktop and the existing host popover on phone,
tablet or unknown form factor.

The stage-default primary arrow SHALL open `Run <display label> in` with New chat, then New worktree
for Apply only. Tooltips SHALL describe current-chat preparation and only offered destinations. More
SHALL preserve existing labels and list remaining workflows in stage order, current chat then new
chat in separated groups, with no submenus or worktree entries. These choices SHALL be the same on
both surfaces. Opening or dismissing SHALL NOT compose, create or send. Unavailable or pending
launches SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates the main-panel primary workflow or a secondary current-chat entry
- **THEN** that workflow replaces the composer draft without creating a session or worktree
- **AND** the prompt remains editable and unsent

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens a main-panel workflow destination or More menu with the keyboard on either
  surface and dismisses without selecting
- **THEN** the menu offers native controls for keyboard navigation, selection and dismissal
- **AND** focus returns to its trigger and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** a retained main-panel menu belongs to a removed change or replaced context or stage
- **THEN** selecting an entry does not dispatch the obsolete action

#### Scenario: Choose a secondary launch destination

- **WHEN** an In progress change uses the default sets and its More menu is opened in any Board
  presentation or in Change, on either surface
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

#### Scenario: Select from a host popover on a phone

- **WHEN** a phone user opens a main-panel workflow menu
- **THEN** the host presents a native bottom sheet
- **AND** selecting an offered destination closes that opening and the existing owner dispatches the
  selected action at most once
- **AND** current-chat composition remains unsent
- **AND** explicit New chat and Apply's New worktree preserve existing launch and uncertain-outcome
  safeguards

## ADDED Requirements

### Requirement: Workflow menu selections retain owner authority

A menu selection SHALL act at most once through its live owner if the captured opening, trigger,
view, reported form factor, workflow context and stage still apply and the choice is still offered
and enabled. Desktop dropdown selections SHALL reach the owner directly. Host popovers SHALL retain
the existing selection relay; child data SHALL NOT independently authorise composition or launch.

#### Scenario: Chat or planning context changes while a menu is open

- **WHEN** the project, chat, directory, OpenSpec root, planning target or installation changes
  before dispatch
- **THEN** the old menu's selection cannot compose, create, send or navigate in the replacement
  context
- **AND** a late response does not reopen or redispatch that selection

#### Scenario: Choice becomes unavailable

- **WHEN** a change is removed, archived, unavailable, changes stage, loses an offered workflow or
  begins a pending launch before selection dispatch
- **THEN** the old selection does not act
- **AND** cached menu choices are not treated as current availability

#### Scenario: Duplicate, unknown or replacement selection

- **WHEN** a selection repeats, names an unoffered choice, arrives after dismissal or belongs to a
  replaced opening
- **THEN** it performs no workflow operation
- **AND** another live opening and its captured actions remain unaffected

#### Scenario: Select a desktop workflow action

- **WHEN** a user selects an enabled destination or More item in a valid desktop Board or Change
  dropdown
- **THEN** the live owner accepts it once using the same action and guards as the host popover
- **AND** no host popover frame or selection relay is used

#### Scenario: Child loading is presentation only

- **WHEN** the host loads or rethemes a workflow popover
- **THEN** it renders only the captured menu presentation
- **AND** it does not independently load the board, infer a workflow target, prepare a prompt,
  create a session or submit a message
