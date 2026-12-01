# Spec Delta

## MODIFIED Requirements

### Requirement: Use OpenSpec workflow vocabulary consistently

Cards and detail SHALL offer these workflow sets, listing the stage default first here: Planning
`Propose`, `Explore`; Ready `Apply`, `Update`, `Explore`; In progress `Apply`, `Verify`, `Update`;
Complete `Archive`, `Verify`.

#### Scenario: Apply the use OpenSpec workflow vocabulary consistently constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

These display labels SHALL not change lowercase workflow identifiers, skills or prompt text. Active
cards and detail SHALL show only the stage-default workflow as a primary split button and one
secondary `More` menu for the remaining workflows. Both surfaces' workflow controls SHALL be
right-aligned, with `More` before the primary split button in visual and keyboard order. `More`
SHALL be a single plain-text button without a disclosure arrow or internal separator. Its accessible
name SHALL remain `More`. Detail's footer SHALL preserve its existing delete and refresh controls
separately from the workflow controls. Stage headings and badges SHALL use Planning, Ready, In
progress and Complete. Refresh on every view SHALL be an icon-only control named `Refresh`. Standard
artefact labels SHALL remain Proposal, Specs, Design and Tasks; custom artefact identifiers SHALL
remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views a change in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** both surfaces expose secondary workflows through `More` rather than separate split buttons
- **AND** `propose`, `explore`, `apply`, `update`, `verify` and `archive` call `openspec-propose`,
  `openspec-explore`, `openspec-apply-change`, `openspec-update-change`, `openspec-verify-change`
  and `openspec-archive-change` respectively

#### Scenario: Match secondary-before-primary placement

- **WHEN** a user views an active card or detail on desktop or at a narrow width
- **THEN** `More` precedes the stage-default primary split button at the workflow row's right edge
- **AND** tab order follows that visual order and controls fit without horizontal overflow
- **AND** the primary workflow is Propose for Planning, Apply for Ready and In progress, and Archive
  for Complete
- **AND** More lists Explore for Planning, Update then Explore for Ready, Verify then Update for In
  progress, and Verify for Complete

#### Scenario: Disclose More without splitting it

- **WHEN** a user activates `More` by pointer, touch or keyboard
- **THEN** the secondary-workflow menu opens from one focusable plain-text button named `More`
- **AND** More has no disclosure arrow or internal divider, while the primary split button retains
  its arrow and divider

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** refresh shows only its icon and has the accessible name and tooltip `Refresh`

### Requirement: Choose a workflow destination from its arrow

The stage-default primary workflow button on both surfaces SHALL have an arrow opening a menu named
`Run <display label> in`. Every workflow SHALL offer `New chat`; only Apply SHALL also offer
`New worktree`, after `New chat`. Each button's tooltip SHALL describe current-chat preparation and
only the destinations its arrow actually offers.

On cards and detail, `More` SHALL open one flat menu containing each remaining stage workflow's
destinations, in stage workflow order. Each group SHALL contain `<Workflow> in current chat`
followed by `<Workflow> in new chat`, with separators between workflow groups and no nested
submenus. Since Apply is always a stage default when available, `More` SHALL have no new-worktree
entries.

Menus SHALL use host-consistent controls with keyboard operation and dismissal. Opening or
dismissing a menu SHALL NOT compose, create or send anything. Unavailable changes, and repeated
launches while one is pending, SHALL be disabled.

#### Scenario: Choose the current chat

- **WHEN** the user activates the primary workflow button itself or chooses a secondary workflow's
  current-chat entry from `More`
- **THEN** that workflow prompt replaces the current composer draft without creating a session or
  worktree
- **AND** the prompt remains editable and unsent

#### Scenario: Dismiss or use the keyboard

- **WHEN** the user opens either an arrow menu or `More` with the keyboard and dismisses it without
  choosing an entry
- **THEN** focus returns to its trigger and no workflow request occurs

#### Scenario: Reject stale selection

- **WHEN** an open arrow or `More` menu belongs to a removed change or a context or stage that has
  since been replaced
- **THEN** choosing an entry does not dispatch the obsolete action

#### Scenario: Choose a secondary launch destination

- **WHEN** an In progress card's `More` menu is opened
- **THEN** its entries are `Verify in current chat`, `Verify in new chat`, a separator,
  `Update in current chat` and `Update in new chat`
- **AND** choosing a new-chat entry uses the existing launch semantics and guards

#### Scenario: Keep detail controls unchanged

- **WHEN** the user opens an In progress change from its compact card
- **THEN** detail shows More followed by the primary Apply split button
- **AND** More offers Verify's current-chat and new-chat entries before Update's entries
- **AND** Apply's arrow offers `New chat` then `New worktree`
- **AND** the footer retains its existing delete and refresh controls with their existing behaviour

#### Scenario: Use the same destination policy at every stage

- **WHEN** the user opens any card or detail workflow menu
- **THEN** Propose, Explore, Update, Verify and Archive have no new-worktree destination
- **AND** Apply offers `New chat` then `New worktree` in both surfaces
- **AND** every existing stage workflow retains current-chat preparation and new-chat launch

### Requirement: Delegate worktree creation to the host

`New worktree` for a per-change workflow SHALL be available only for Apply and SHALL request one new
worktree and session through the host, using host defaults for the base and setup actions.

#### Scenario: Apply the delegate worktree creation to the host constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Apply SHALL name the worktree and branch after the change. The request SHALL target the originating
registered project, including from one of its worktrees. The extension SHALL NOT run Git, create
links, copy planning or bypass setup hooks. The host SHALL receive the workflow prompt with the
session request for automatic first-message sending, and the extension SHALL open the resulting
session in a still-current originating context.

#### Scenario: Create from a project or its worktree

- **WHEN** the user chooses `New worktree` for `apply` on `add-login` from a registered project or
  its worktree
- **THEN** the host is asked once for a new worktree named `add-login` in that project with its
  normal defaults and setup actions
- **AND** the resulting session opens with the sent Apply prompt for `add-login`

#### Scenario: Permission or project failure

- **WHEN** permission is denied or the originating registered project cannot be resolved
- **THEN** the extension reports the failure without dispatching creation against another directory
  or changing the current draft
