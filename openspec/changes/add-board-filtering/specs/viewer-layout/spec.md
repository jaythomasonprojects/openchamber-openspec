# Spec Delta

## MODIFIED Requirements

### Requirement: The board top bar shows identity, counts and the search row

The board's top bar SHALL show the project name control at the left and the active change and task
counts at the right. Below them, a search row SHALL hold the search field, filling the remaining
width, followed by icon buttons with accessible names and tooltips `Collapse all` and `Expand all`.
`Labels` SHALL follow only when Board filtering is available. The top bar SHALL contain no other
controls. An absent-root setup alert MAY precede these rows and SHALL direct the user to Settings.

#### Scenario: Open the board

- **WHEN** the board loads for a project with changes
- **THEN** the top bar shows the project name, the counts, and the search row with search,
  `Collapse all` and `Expand all`
- **AND** Labels appears only when Board filtering is available
- **AND** settings, help, refresh, `Archive all` and `New change` appear only in the bottom bar

#### Scenario: Keep an unfinished filter hidden

- **WHEN** Board filtering is disabled
- **THEN** no Labels filter trigger or filter dropdown is mounted in the DOM or accessibility tree
- **AND** search and both collapse controls remain usable

### Requirement: Search shows matching sections without changing saved state

Search SHALL match cards by name, goal and labels. While search has non-whitespace text or an active
label filter applies, each section with matching cards SHALL show expanded and each section without
matches SHALL show collapsed with a count of zero. Matches SHALL satisfy both search and the label
condition. Clearing both restrictions SHALL restore every section to its saved state. Neither search
nor label filtering SHALL change the saved state.

#### Scenario: Search reaches a collapsed section

- **WHEN** Archived is collapsed and the user types part of an archived change's name
- **THEN** Archived shows expanded with the matching card
- **AND** clearing search collapses Archived again if no label filter remains active

#### Scenario: A label filter reaches a collapsed section

- **WHEN** Archived is saved as collapsed and the user selects a label recorded by an archived card
- **THEN** Archived expands with matching cards and its matching count
- **AND** sections without combined search/label matches show collapsed with a count of zero
- **AND** clearing the label filter restores saved state if Board search is empty

#### Scenario: Clear one restriction while another remains

- **WHEN** search and a label filter are both active and the user clears only one
- **THEN** sections continue using the remaining restriction
- **AND** no collapse preference is saved by either restriction
