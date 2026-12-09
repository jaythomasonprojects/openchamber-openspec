# Spec Delta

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
order. Where visible, `More` SHALL be a single icon-only vertical three-dot button without a
disclosure arrow or internal separator. Its accessible name SHALL remain `More`, with a
preference-aware tooltip. Detail's footer SHALL preserve its existing delete and refresh controls
separately from workflow controls. Stage headings and badges SHALL use Planning, Ready, In progress
and Complete. Refresh on every view SHALL be icon-only, named `Refresh`. Standard artefact labels
SHALL remain Proposal, Specs, Design and Tasks; custom artefact identifiers SHALL remain supported.

#### Scenario: Match actions across board and detail

- **WHEN** a user views a change in each of the four stages and opens its detail
- **THEN** both surfaces offer the same workflows for that stage
- **AND** secondary workflows use More rather than separate split buttons
- **AND** Propose, Fast-forward, Continue, Explore, Apply, Update, Verify and Archive request their
  corresponding named OpenSpec skills

#### Scenario: Match secondary-before-primary placement

- **WHEN** a user views an active card or detail with the default action sets
- **THEN** the vertical-ellipsis More trigger precedes the primary split button at the row's right
  edge
- **AND** tab order follows that visual order without horizontal page overflow
- **AND** primary is Propose for Planning, Apply for Ready and In progress, and Archive for Complete
- **AND** More lists Explore for Planning, Update then Explore for Ready, Verify then Update for In
  progress, and Verify for Complete

#### Scenario: Disclose More without splitting it

- **WHEN** a user activates More by pointer, touch or keyboard
- **THEN** one focusable vertical three-dot button named `More` opens the secondary-workflow menu
- **AND** it has no visible More text, disclosure arrow or divider
- **AND** the primary split button keeps its existing arrow and divider

#### Scenario: Refresh is an icon

- **WHEN** the user views the board, a change or the project page
- **THEN** Refresh shows only its icon and keeps its accessible name and tooltip

#### Scenario: Retain native targets and disclosure guards

- **WHEN** the compact icon trigger is used with a coarse pointer, or its change is pending or
  replaced
- **THEN** its visible target remains at least 44×44px where interactive
- **AND** the existing disabled, captured-menu, context and workflow-availability guards still apply
- **AND** opening or dismissing More neither composes nor launches a workflow
