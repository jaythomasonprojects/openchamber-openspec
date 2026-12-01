# Spec Delta

## MODIFIED Requirements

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
- **AND** each view retains its existing per-tab scroll behaviour
- **AND** theme changes and ordinary updates preserve mounted focus and scroll

## ADDED Requirements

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
