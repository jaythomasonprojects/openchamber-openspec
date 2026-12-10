# Spec Delta

## MODIFIED Requirements

### Requirement: The board top bar shows identity, counts and the search row

The board heading SHALL show project identity, change/task counts and an exclusive icon-only
Board/List button group at its right at all widths. Below it, search SHALL fill remaining space
before the icon-only label filter when available and paired momentary Collapse/Expand icon buttons.
The top bar SHALL contain no unrelated controls.

#### Scenario: Open the board

- **WHEN** the board loads for a project with changes
- **THEN** project identity and the Board/List group share the heading, with counts below at compact
  widths
- **AND** search is followed by the available label-filter trigger, then `Collapse all` and
  `Expand all`
- **AND** the filter is not mounted as a disconnected placeholder when filtering is unavailable
- **AND** settings, help, refresh, `Archive all` and `New change` appear only in the bottom bar

#### Scenario: Keep an unfinished filter hidden

- **WHEN** Board filtering is disabled
- **THEN** no Labels filter trigger or filter dropdown is mounted in the DOM or accessibility tree
- **AND** search and both collapse controls remain usable

#### Scenario: Select a presentation by keyboard

- **WHEN** the user focuses the presentation controls and activates Board or List
- **THEN** the selected presentation is conveyed accessibly and exactly one choice is selected
- **AND** the control retains focus without replacing the search field
- **AND** only Board/List has exclusive pressed state; Collapse/Expand remain momentary actions

#### Scenario: Fit the toolbar on a phone

- **WHEN** the panel is 320px, 360px or 640px wide at reference text scale
- **THEN** search, the available filter and Collapse/Expand remain inline without horizontal
  overflow
- **AND** coarse-pointer targets remain at least 44×44px
- **AND** compact search says `Search` with accessible name `Search changes`
- **AND** long project identity truncates with ellipsis before displacing Board/List
- **AND** counts, full accessible identity and all footer actions remain available

#### Scenario: Filter state and icon meanings

- **WHEN** filtering is available and two labels are selected
- **THEN** its native icon trigger shows a compact `2` badge, without a visible text label
- **AND** its tooltip and accessible description convey the active label count
- **AND** all icon controls retain accessible names and preference-aware tooltips
- **AND** placement does not alter filtering choices, matching, retained state or operation counts

#### Scenario: Enlarged interface text

- **WHEN** enlarged text cannot fit the reference inline layout
- **THEN** groups may wrap to retain reachability without horizontal page overflow or smaller
  targets
- **AND** resizing or changing typography does not select a different Board/List presentation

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
