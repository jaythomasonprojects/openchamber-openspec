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
cards SHALL show only the stage-default workflow as a primary split button and a secondary `More`
menu for the remaining workflows. Detail SHALL retain its full workflow-button set and existing
ordering, with the stage default styled primary and the others secondary. Stage headings and badges
SHALL use Planning, Ready, In progress and Complete. Refresh on every view SHALL be an icon-only
control named `Refresh`. Standard artefact labels SHALL remain Proposal, Specs, Design and Tasks;
custom artefact identifiers SHALL remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views a change in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** the card exposes secondary workflows through `More` rather than separate split buttons
- **AND** `propose`, `explore`, `apply`, `update`, `verify` and `archive` call `openspec-propose`,
  `openspec-explore`, `openspec-apply-change`, `openspec-update-change`, `openspec-verify-change`
  and `openspec-archive-change` respectively

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** refresh shows only its icon and has the accessible name and tooltip `Refresh`

### Requirement: Choose a workflow destination from its arrow

The card's primary workflow button and every workflow button in detail SHALL have an arrow opening a
menu named `Run <display label> in` with `New chat` and `New worktree`. The button's tooltip SHALL
say that it adds the prompt to the current chat and that the arrow runs it in a new chat or
worktree.

On cards, `More` SHALL open one flat menu containing each remaining stage workflow's destinations,
in stage workflow order. Each group SHALL contain `<Workflow> in current chat`,
`<Workflow> in new chat` and `<Workflow> in new worktree`, with separators between workflow groups
and no nested submenus.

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
- **THEN** its entries are `Verify in current chat`, `Verify in new chat`, `Verify in new worktree`,
  a separator, `Update in current chat`, `Update in new chat` and `Update in new worktree`
- **AND** choosing a new-chat or new-worktree entry uses the existing launch semantics and guards
  for that workflow and destination

#### Scenario: Keep detail controls unchanged

- **WHEN** the user opens an In progress change from its compact card
- **THEN** detail retains its separate Apply, Verify and Update split buttons in its existing order
- **AND** every arrow retains `New chat` and `New worktree`
