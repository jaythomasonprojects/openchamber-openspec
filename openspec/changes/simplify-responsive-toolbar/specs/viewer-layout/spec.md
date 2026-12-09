# Spec Delta

## MODIFIED Requirements

### Requirement: The board top bar shows identity, counts and the search row

The board heading SHALL show project identity and change/task counts. Below it, Search and the
available Labels trigger SHALL remain directly accessible. At comfortable widths, Board/List and
paired Collapse/Expand controls SHALL join that search row. At constrained widths, a vertical
three-dot overflow trigger SHALL replace those two groups with a native list menu. Board/List SHALL
NOT occupy the heading's top-right corner.

#### Scenario: Open the board

- **WHEN** the board loads for a project with changes
- **THEN** project identity and counts occupy the heading without presentation controls
- **AND** the search row contains Search, the available Labels trigger and the controls appropriate
  to its available width
- **AND** the filter is not mounted as a disconnected placeholder when filtering is unavailable
- **AND** settings, help, refresh, `Archive all` and `New change` appear only in the bottom bar

#### Scenario: Keep an unfinished filter hidden

- **WHEN** Board filtering is disabled
- **THEN** no Labels filter trigger or filter dropdown is mounted in the DOM or accessibility tree
- **AND** Search, Board/List and both section actions remain usable through the current arrangement

#### Scenario: Select a presentation by keyboard

- **WHEN** the user activates Board or List through the visible controls or compact menu
- **THEN** exactly one current presentation is conveyed accessibly
- **AND** the existing presentation selection and device-local persistence behaviour apply
- **AND** Search is not replaced or cleared
- **AND** Collapse/Expand remain momentary actions rather than presentation choices

#### Scenario: Fit the toolbar on a phone

- **WHEN** the panel is 311px, 320px, 360px or 640px wide at reference text scale
- **THEN** Search, the available Labels trigger and overflow trigger remain directly reachable
  without horizontal overflow
- **AND** Board/List and Collapse/Expand are offered by the compact menu rather than a stranded
  additional toolbar row
- **AND** coarse-pointer targets remain at least 44×44px
- **AND** compact Search says `Search` with accessible name `Search changes`
- **AND** long project identity truncates with ellipsis without displacing toolbar controls
- **AND** counts, full accessible identity and all footer actions remain available

#### Scenario: Filter state and icon meanings

- **WHEN** filtering is available and two labels are selected
- **THEN** its directly accessible icon trigger shows a compact `2` badge, without a visible label
- **AND** its tooltip and accessible description convey the active label count
- **AND** all icon controls retain accessible names and preference-aware tooltips
- **AND** placement does not alter filtering choices, matching, retained state or operation counts

#### Scenario: Enlarged interface text

- **WHEN** enlarged text cannot fit the reference inline layout
- **THEN** controls retain reachability without horizontal page overflow or smaller targets
- **AND** exceptional wrapping is allowed rather than clipping
- **AND** resizing or typography changes do not select a different presentation

#### Scenario: Comfortable desktop toolbar

- **WHEN** the frame has sufficient width for the complete toolbar at the host text scale
- **THEN** Search, Labels when available, Board/List and paired Collapse/Expand share the search row
- **AND** the compact overflow trigger is absent from keyboard navigation and the accessibility tree

## ADDED Requirements

### Requirement: Compact toolbar overflow is a native action list

The compact toolbar SHALL use the same native list-menu treatment as workflow overflow, with a
vertical three-dot trigger named `View and section options`. Its rows SHALL be Board, List, a
separator, Collapse all and Expand all. The current view SHALL use the text marker `(current)`. The
filter SHALL stay outside this menu. Rows SHALL NOT contain embedded controls or submenus.

#### Scenario: Open the compact menu

- **WHEN** the user opens toolbar overflow with List selected
- **THEN** the native list shows `Board`, `List (current)`, a separator, `Collapse all` and
  `Expand all`
- **AND** opening or dismissing it performs no action and changes no saved state
- **AND** the trigger uses the same vertical three-dot icon as secondary-workflow overflow

#### Scenario: Use native menu interaction

- **WHEN** the user navigates by keyboard, selects an action or dismisses with Escape
- **THEN** the native menu's focus, selection and dismissal behaviour is retained
- **AND** no custom icon rows, checkbox rows or filter picker are inserted into it

### Requirement: Toolbar layout changes retain editing state and visible focus

Changing toolbar arrangement SHALL retain Search text, caret and focus when applicable, the filter
selection and editing state, presentation choice and section state. If a focused control becomes
hidden, focus SHALL move to a visible equivalent without activating it. An obsolete open overflow
menu SHALL close. Layout changes SHALL NOT cause data reads, preference writes or workflow dispatch.

#### Scenario: Cross a layout boundary with a control focused

- **WHEN** resizing hides a focused Board/List or section button
- **THEN** focus moves to the visible overflow trigger without selecting a view or changing sections
- **WHEN** resizing hides the focused overflow trigger
- **THEN** focus moves to the visible corresponding control or current presentation choice

#### Scenario: Resize while filtering

- **WHEN** the filter picker is open and the toolbar changes arrangement
- **THEN** its retained trigger remains visible and its picker stays within the frame
- **AND** applied labels, query, input caret and existing nested-menu dismissal behaviour are
  retained
- **AND** no additional board reads or preference operations occur

#### Scenario: Resize an open overflow menu

- **WHEN** the expanded toolbar replaces an open compact menu
- **THEN** the menu closes and focus has a visible destination
- **AND** no stale hidden menu item dispatches a view or section action
