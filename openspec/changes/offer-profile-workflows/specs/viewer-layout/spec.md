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
In Project, the order SHALL be title row, optional notices, Planning root, Skills, Workflows,
artefact tabs, then document content. In both document views, only the title row and footer SHALL
remain outside the shared scroller. Each toolbar SHALL follow the properties and stick to the
scroller's top once reached, with an opaque panel background. The tablist SHALL be outside the
document/tasks region carrying `role="tabpanel"` and its controlled id. Tabs and that panel SHALL
retain their reciprocal ARIA links, keyboard focus and ordinary-render scroll retention.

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
