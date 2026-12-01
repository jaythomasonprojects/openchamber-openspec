# Spec Delta

## ADDED Requirements

### Requirement: Board cards use bounded title and goal previews

Active and archived cards SHALL show at most two title lines and three goal lines, truncating longer
content with an ellipsis without changing stored values. Short content SHALL use its natural height.
Absent goals SHALL occupy no row or placeholder space. The title control SHALL retain the full
change name as its accessible name and open detail, where the complete name and goal remain
available.

#### Scenario: Compare long and short previews

- **WHEN** cards with short and long titles and goals appear in the same row
- **THEN** short previews use less space than previews reaching their line limits
- **AND** no title exceeds two visible lines and no goal exceeds three visible lines
- **AND** the title row accommodates its native activity-button slot when applicable
- **AND** the full change names remain the title controls' accessible names

#### Scenario: Show a missing goal

- **WHEN** a change has no recorded goal
- **THEN** its card omits the goal row and its spacing without displaying fallback text
- **AND** opening the change does not invent or save a goal

#### Scenario: Open a clipped preview

- **WHEN** the user activates a card whose name or goal is visually truncated
- **THEN** the corresponding detail view exposes the complete recorded values
- **AND** card truncation has not altered metadata or workflow prompts

### Requirement: Board cards share a bottom-aligned footer

Cards SHALL use one structure: title, optional goal, optional labels, then a bottom-aligned footer
containing applicable progress and actions. Cards SHALL size naturally, with their top edges aligned
within each grid row rather than stretching to equal heights. Absent goals or labels SHALL reserve
no row or gap. Content gaps SHALL remain consistent. SDK controls SHALL retain their default sizes,
theme and touch sizing.

#### Scenario: Align sparse and busy cards

- **WHEN** a row contains one card with only an incomplete artefact count and another with labels,
  incomplete artefacts and tasks
- **THEN** their top edges align and each footer retains the same bottom padding within its own card
- **AND** the sparse card is shorter rather than padded to match the busy card's height
- **AND** content spacing above the footer does not expand to distribute spare height
- **AND** both applicable progress summaries remain visible on the busy card

#### Scenario: Omit inapplicable progress and actions

- **WHEN** a change has complete artefacts and no tasks
- **THEN** its card shows neither progress summary nor placeholder progress text
- **AND** an active card keeps its workflow controls at the bottom
- **AND** an archived card reserves no empty workflow-button row

#### Scenario: Omit absent content rows

- **WHEN** a card has no recorded goal or labels
- **THEN** its title is followed directly by its applicable footer content with normal spacing
- **AND** it reserves no empty goal or label area

#### Scenario: Preserve retained interaction and narrow layouts

- **WHEN** activity, theme or ordinary retained-data updates occur, or the panel is resized to 320px
- **THEN** retained card controls keep their identity and focus when still applicable
- **AND** controls remain reachable without horizontal page overflow
- **AND** native touch heights and larger-text wrapping are not replaced by clipped controls
