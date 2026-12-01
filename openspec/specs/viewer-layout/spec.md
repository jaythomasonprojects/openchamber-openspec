# viewer-layout Specification

## Purpose

Give every viewer screen the same fixed top and bottom bars, so identity sits at the top, utilities
sit at the bottom left and actions sit at the bottom right wherever the user is.

## Requirements

### Requirement: Hide the unfinished filter in 1.3.0

For 1.3.0, the Board SHALL NOT mount the Filter button or an associated entry point. Search,
Collapse all and Expand all SHALL remain available. Working filtering belongs to the separate
`add-board-filtering` change and is not required to complete this redesign.

#### Scenario: Inspect release navigation

- **WHEN** the Board is opened in 1.3.0
- **THEN** no Filter control is present in the DOM or accessibility tree
- **AND** search and both collapse controls remain usable

### Requirement: UI actions use sentence case without changing identifiers

Every extension-owned button/menu label, tooltip and matching accessible name SHALL use sentence
case in its source display string, without CSS case transformation. Workflow and Project action
identifiers SHALL remain separate from their capitalised display labels. Commands, prompts,
protocol/storage values, change names, label values, file/spec names and rendered code SHALL retain
their original spelling. Literal data choices SHALL not be rewritten as UI prose.

#### Scenario: Display a workflow without recasing its command

- **WHEN** a workflow action is displayed and activated
- **THEN** its label and matching accessible name use sentence case
- **AND** its lowercase dispatch identifier and prompt text remain unchanged

### Requirement: Every view has fixed top and bottom bars

The board, change view and project page SHALL each show a top bar and a bottom bar that stay visible
while the content between them scrolls.

#### Scenario: Apply the every view has fixed top and bottom bars constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The bars SHALL fill the viewport width, and the content SHALL scroll without horizontal page
overflow. Opening a modal dialog SHALL dim the bars with the rest of the viewport.

In Change, the order SHALL be title row, Goal, Labels, artefact tabs, then document/tasks content.
In Project, the order SHALL be title row, optional notices, Planning root, Skills, artefact tabs,
then document content. In both document views, only the title row and footer SHALL remain outside
the shared scroller. Each toolbar SHALL follow the properties and stick to the scroller's top once
reached, with an opaque panel background. The tablist SHALL be outside the document/tasks region
carrying `role="tabpanel"` and its controlled id. Tabs and that panel SHALL retain their reciprocal
ARIA links, keyboard focus and ordinary-render scroll retention.

Board, Change and Project SHALL use one 16px gap from the fixed header's content edge to the first
scrolling row, supplied by header bottom padding alone. Scroller top padding and the Change body top
margin SHALL be zero. Sticky tabs SHALL use `top: 0` without a gap above them; properties-to-tabs
spacing SHALL be 16px. Horizontal/bottom padding and fixed footer behaviour SHALL remain unchanged.

#### Scenario: Scroll a long board

- **WHEN** the board's content is taller than the viewport and the user scrolls it
- **THEN** the top bar and bottom bar stay in place and every card and section stays reachable

#### Scenario: Scroll a long document

- **WHEN** the user scrolls a long document in the change view
- **THEN** the change name and bottom bar stay fixed, and the artefact tabs stick above file content
  once their toolbar reaches the scroller top

#### Scenario: Long uncapped metadata on a phone

- **WHEN** a 360×640 Change view shows a goal of several hundred characters
- **THEN** the full Goal/Labels scroll with document/task content in the existing content region
- **AND** the title and footer stay visible, and every document remains reachable
- **AND** artefact tabs follow Labels in the scroller and become sticky when reached
- **AND** no inner goal-height cap is introduced

#### Scenario: Scroll a long project document

- **WHEN** the user scrolls a long Config document or an expanded project spec
- **THEN** Project's properties scroll away while the project title and footer remain visible
- **AND** Config/Specs tabs stick flush to the scroller's top once reached
- **AND** the document's final content remains reachable

#### Scenario: Switch tabs after scrolling

- **WHEN** the user switches artefact tabs after scrolling beyond the properties in either view
- **THEN** the selected content remains reachable beneath the sticky toolbar, including short or
  loading documents
- **AND** switching tabs in either document view aligns the selected document immediately beneath
  tabs pinned flush to the scroller top, including returning to the initial tab
- **AND** a saved whole-page tab offset does not bring properties back above the toolbar
- **AND** theme changes and ordinary updates preserve mounted focus and scroll

#### Scenario: Enter a document view before choosing another tab

- **WHEN** the user first enters Project or Change in a context
- **THEN** properties are visible above the tabs
- **AND** selecting another tab and returning to the initial tab uses the same pinned document-start
  position in both views, including short, empty or loading content
- **AND** the tablist and controlled panel keep their accessibility links and keyboard focus

### Requirement: Bottom bars put utilities left and actions right

Each bottom bar SHALL place utility controls at its left end and action controls at its right end.

#### Scenario: Apply the bottom bars put utilities left and actions right constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The board SHALL show settings, help and refresh at the left, and `Archive all` then `New change` at
the right. The change view SHALL show delete, refresh, then a small muted absolute refresh date/time
at the left, and its workflow buttons at the right with the stage default last. The project page
SHALL show refresh at the left; its right-side authoring controls SHALL remain absent while their
release constant is false.

At Board/Change panel widths up to 640 CSS pixels, the refresh time SHALL be hidden, restoring above
that width without a read. Use the SDK compact horizontal button metrics and 4px group gaps to keep
the widest three-workflow set alongside utilities on one row at 360px at the reference text scale.
Keep native touch heights, labels, keyboard focus and all arrow-menu destinations. Larger user text
scales or smaller widths SHALL retain wrapping rather than clipping controls.

#### Scenario: Narrow Change footer

- **WHEN** the Change view is 360 CSS pixels wide with Ready's three workflow buttons
- **THEN** its timestamp is hidden and utilities and actions fit one row at the reference text scale
- **WHEN** the panel grows beyond 640 CSS pixels
- **THEN** the retained refresh time is visible again without another read

#### Scenario: Compare the board and change view

- **WHEN** the user opens a change from the board
- **THEN** refresh stays at the bottom left and the bottom right switches from `Archive all` and
  `New change` to the change's workflow buttons

#### Scenario: Open the project page

- **WHEN** the user opens the project page
- **THEN** its bottom bar shows refresh at the left and no authoring controls while they are
  deferred

### Requirement: Bottom bar controls have equal vertical spacing

Every bottom bar SHALL leave 12 CSS pixels between its top edge and the top of its control row, and
12 CSS pixels between the bottom of its control row and its bottom edge. A one-pixel separator SHALL
remain visible immediately above the bar without adding height to it.

#### Scenario: Show one control row

- **WHEN** a bottom bar shows its controls in one row
- **THEN** the controls have equal 12px gaps to the bar's top and bottom edges
- **AND** the separator remains visible above the bar

#### Scenario: Wrap controls at narrow widths

- **WHEN** the bottom bar's controls wrap onto multiple rows at a narrow viewport width
- **THEN** the first row has a 12px gap above it and the last row has a 12px gap below it
- **AND** all controls remain reachable without horizontal page overflow

### Requirement: The board top bar shows identity, counts and the search row

The board's top bar SHALL show the project name control at the left and the active change and task
counts at the right. Below them, a search row SHALL hold the search field, filling the remaining
width, followed by icon buttons with accessible names and tooltips `Collapse all` and `Expand all`.
The hidden Filter control SHALL not be mounted in 1.3.0. The top bar SHALL contain no other
controls. An absent-root setup alert MAY precede these rows and SHALL direct the user to Settings.

#### Scenario: Open the board

- **WHEN** the board loads for a project with changes
- **THEN** the top bar shows the project name, the counts, and the search row with search,
  `Collapse all` and `Expand all`, with no Filter control
- **AND** settings, help, refresh, `Archive all` and `New change` appear only in the bottom bar

### Requirement: Archive all drops its label at phone widths

When the viewport is narrower than 480 CSS pixels, `Archive all` SHALL show only its icon, keeping
its accessible name and tooltip. Other labelled bar controls SHALL keep their labels.

#### Scenario: Open the board on a phone

- **WHEN** the board is shown in a viewport 390 CSS pixels wide
- **THEN** `Archive all` shows only its archive icon and keeps the accessible name `Archive all`
- **AND** `New change` keeps its label

### Requirement: Stage sections collapse and expand

Each board section heading SHALL be a disclosure control that collapses or expands its section and
reports its state to assistive technology. A collapsed section SHALL keep its heading and count.
`Collapse all` SHALL collapse every section and `Expand all` SHALL expand every section, Archived
included. Without saved state, Planning, Ready, In progress and Complete SHALL start expanded and
Archived SHALL start collapsed.

#### Scenario: Collapse a section

- **WHEN** the user activates the In progress heading
- **THEN** its cards hide, its heading and count stay visible, and the heading reports collapsed

#### Scenario: Collapse and expand everything

- **WHEN** the user activates `Collapse all` and then `Expand all`
- **THEN** every section collapses, then every section, Archived included, expands

### Requirement: Persistent warnings use banners and transient feedback uses toasts

Alerts SHALL share one SDK banner treatment.

#### Scenario: Apply the persistent warnings use banners and transient feedback uses toasts constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Warnings SHALL prefix their title with a warning icon; errors SHALL prefix it with a stop icon and
use the semantic error background. Commands SHALL appear as inline code nodes. All alert colours
SHALL come from theme tokens. Card goals SHALL use the same text size as artefact counts, with the
shared small set of SDK-aligned text sizes.

Banners SHALL be reserved for missing project setup, missing skills, outdated OpenSpec versions and
failed version checks. Missing-skills guidance SHALL appear only in Project, not the Board. Board's
project caret and the header back buttons SHALL use the same helper, ghost variant and muted
semantic colour. Board listing, summary, archived, task, document and Change refresh failures SHALL
use host-native error toasts, not per-view error panels or field warnings. Save confirmations and
uncertain-save feedback SHALL use the same channel. Existing Refresh controls SHALL remain available
after content is hidden or unavailable. A successful change summary or archived-list read SHALL
update the footer's context-scoped refresh time; failed reads and ordinary renders SHALL NOT advance
it. Board SHALL use that same muted absolute-time element, advancing only after its primary listing
and summary batch complete without failures. Context replacement SHALL clear it; failed or partial
reads, metadata writes and ordinary renders SHALL NOT advance it. No polling or timer is required.

#### Scenario: Recover a failed read

- **WHEN** a board or change read fails and its retry succeeds
- **THEN** a native toast reports the failure and Refresh can recover without an error-panel gap

### Requirement: Collapse state is saved per project

The viewer SHALL save each section's collapse state in extension storage per project and OpenSpec
root whenever the user changes it, and restore it when the viewer enters that project's context,
including after reopening the panel or returning from another project. Refresh SHALL keep the
current state without reading storage again. Long project paths SHALL be supported. A failure to
read or save SHALL leave the board usable with the defaults or the current state.

#### Scenario: Refresh keeps collapse state

- **WHEN** the user collapses Planning and then activates refresh
- **THEN** Planning stays collapsed after the board reloads

#### Scenario: Project with a long path

- **WHEN** the project's directory and root paths together exceed 128 characters and the user
  collapses Ready, then reopens the panel
- **THEN** Ready is still collapsed

#### Scenario: Return to a project

- **WHEN** the user collapses Ready in project A, opens project B, then returns to project A
- **THEN** project B shows its own saved or default state, and project A shows Ready collapsed

### Requirement: Search shows matching sections without changing saved state

Search SHALL match cards by name, goal and labels. While the search field has text, each section
with at least one matching card SHALL show expanded, and each section without matches SHALL show
collapsed with a count of zero. Clearing the search SHALL restore every section to its saved state.
Search SHALL NOT change the saved state.

#### Scenario: Search reaches a collapsed section

- **WHEN** Archived is collapsed and the user types part of an archived change's name
- **THEN** Archived shows expanded with the matching card
- **AND** clearing the search collapses Archived again

### Requirement: Field rows use compact shared spacing

Change, Project, Settings and New change SHALL use 8 CSS pixel gaps within field groups and 16 CSS
pixel gaps between sections, including visible warnings and following fields. Hidden warnings SHALL
leave no extra gap. Document properties SHALL retain 16 CSS pixels before the artefact toolbar. SDK
field internals SHALL remain unchanged.

#### Scenario: Compare property groups

- **WHEN** Change shows Goal and Labels and Project shows Planning root and Skills
- **THEN** both pairs have an 8px field gap and a 16px gap before their artefact toolbar
- **AND** SDK spacing inside each field remains unchanged

#### Scenario: Compare dialogue field groups

- **WHEN** Settings shows its preferences and About version fields, and New change shows name and
  goal
- **THEN** consecutive rows within each field group have an 8px gap
- **AND** headings, groups and footer sections remain separated by 16px
- **AND** SDK label/input spacing and descriptions remain unchanged

#### Scenario: Show and hide a warning above fields

- **WHEN** Project or Settings About shows a warning above a field group
- **THEN** the warning and field group have a 16px gap
- **AND** hiding the warning removes its layout space without doubling the remaining section gap

#### Scenario: Retain spacing through ordinary updates

- **WHEN** these field groups receive theme or data updates, or their view is reopened
- **THEN** the 8px field gaps and 16px section gaps remain
- **AND** ordinary updates retain mounted controls and keyboard focus

### Requirement: Artefact tabs retain visible edges and focus feedback

Change and Project artefact tabs SHALL show complete selected borders and visible keyboard focus
feedback without clipping their corners. Tab tracks SHALL retain standard padding and horizontal
scrolling, with every tab reachable at narrow widths and larger user text scales.

#### Scenario: Inspect the first selected tab

- **WHEN** the first artefact tab is selected in either document view
- **THEN** its border and corner treatment are visible on all sides

#### Scenario: Navigate an overflowing tab strip

- **WHEN** keyboard navigation selects tabs in a strip wider than the available space
- **THEN** selected tabs remain reachable with visible focus feedback
- **AND** the strip scrolls horizontally without horizontal page overflow

### Requirement: Workflow groups share consistent gaps

Workflow groups on cards and in the Change footer SHALL have 6 CSS pixels between groups. Footers at
widths up to 640 CSS pixels SHALL use 4px between groups. Each split button SHALL remain joined to
its own dropdown. Existing action ordering, keyboard access, touch heights and wrapping SHALL remain
intact.

#### Scenario: Compare card and Change workflows

- **WHEN** a card and a Change footer wider than 640px show multiple workflow groups
- **THEN** each has 6px between workflow groups and no gap inside a split button

#### Scenario: Fit the narrow footer

- **WHEN** a 360px Change view shows Ready's three workflow groups at the reference text scale
- **THEN** groups have 4px gaps and fit beside utilities on one row
- **AND** larger text scales or smaller widths wrap controls rather than clipping them
