# Spec Delta

## MODIFIED Requirements

### Requirement: Detail toolbar retains space below navigation

The viewer SHALL reserve at least 8 CSS pixels beneath the detail toolbar's tabs, inside the shared
Change scroller immediately before document/task content.

#### Scenario: Apply the detail toolbar retains space below navigation constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The toolbar SHALL follow Goal/Labels, stick at the scroller top and use an opaque panel background.
The gap SHALL remain when the toolbar wraps at narrow widths. Tabs SHALL remain reachable without
content showing through them.

The document/tasks panel SHALL reserve at least the scroller's content height minus the sticky
toolbar, using the SDK tab height (28px desktop / 36px coarse-pointer at the reference scale) and
existing 8px toolbar gap. The tab-switch target SHALL be reachable for loading and short files
without a JavaScript re-scroll on load. Ordinary-render scroll/focus retention and reset on change
replacement SHALL remain unchanged.

#### Scenario: Scroll a long specification

- **WHEN** a user opens a long specification and scrolls the detail content
- **THEN** document content starts at least 8 CSS pixels below the toolbar controls
- **AND** content does not show through the sticky toolbar

#### Scenario: Wrap controls at sidebar width

- **WHEN** the detail toolbar wraps at a 320px viewport width
- **THEN** the space below the last toolbar row remains at least 8 CSS pixels
- **AND** every tab remains reachable without horizontal page overflow

### Requirement: Board surface fills the viewport without limiting content

The viewer SHALL present a continuous themed page background over the full viewport height when the
board is visible. Short boards SHALL have no horizontal colour seam beneath their content. Long
boards SHALL scroll between the fixed top and bottom bars without clipping changes or controls.

#### Scenario: Show a short board

- **WHEN** the board content is shorter than the viewport in either light or dark theme
- **THEN** the themed page surface extends to the bottom of the viewport without a colour seam
- **AND** opening a modal dialog dims the full viewport consistently

#### Scenario: Show a long board

- **WHEN** the board content is taller than the space between its bars
- **THEN** the user can scroll that content to its final changes while both bars stay visible
- **AND** the page background remains continuous throughout the board

#### Scenario: Resize or change theme

- **WHEN** the user resizes the viewport or changes the host theme with the board visible
- **THEN** the background continues to fill the viewport in the current theme without a colour seam

## ADDED Requirements

### Requirement: Cards omit completed artefact and empty task summaries

Board cards SHALL show `N of M artefacts` only while artefacts are incomplete.

#### Scenario: Apply the cards omit completed artefact and empty task summaries constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Once complete, that line SHALL be omitted. Task progress SHALL appear only for a positive task
total, without `No tasks yet` fallback text. Cards, Work Status and the Change Tasks tab SHALL use
the SDK progress caption's default `0.75rem` for both task text and percentage, without per-surface
font-size overrides.

The card artefact caption SHALL reuse that SDK progress-label size through its existing class,
without a custom caption font-size rule. Goal/stale text, SDK task progress and the Tasks tab label
SHALL keep their existing sizes.

#### Scenario: Completed planning with tasks

- **WHEN** all artefacts are complete and the change has tasks
- **THEN** its card shows the task progress but no artefact-count line

#### Scenario: Completed planning without tasks

- **WHEN** all artefacts are complete and the change has no tasks
- **THEN** its card shows neither progress caption

## REMOVED Requirements

### Requirement: Detail footer controls have equal vertical spacing

**Reason**: Every view now has a bottom bar, and `viewer-layout` defines one spacing rule for all of
them. **Migration**: See `Bottom bar controls have equal vertical spacing` in `viewer-layout`; the
detail footer keeps the same 12px gaps and separator.
