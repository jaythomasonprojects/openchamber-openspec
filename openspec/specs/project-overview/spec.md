# project-overview Specification

## Purpose

Give each project a page, opened from its name on the board and laid out like the change view, that
shows where its planning lives, how OpenSpec is set up for it, and the project's specs.

## Requirements

### Requirement: The project name opens the project page

When an OpenSpec root is resolved, the board SHALL show plain project-title text and a separate
trailing chevron button with the tooltip `Project and specs` and pointer and keyboard activation.

#### Scenario: Apply the the project name opens the project page constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Only the caret SHALL be a button. Activation SHALL open the project page. The project page's back
control SHALL return to the board with its search text and section collapse state unchanged. Project
and Change SHALL use the same header and icon-only back button pattern. Without a resolved root, the
project name SHALL be plain text with no caret.

#### Scenario: Open and leave the project page

- **WHEN** the user searches the board, activates the project-title caret, then activates back
- **THEN** the project page opens and back returns to the board with the same search text and
  collapsed sections

#### Scenario: No OpenSpec root

- **WHEN** the selected project has no OpenSpec root
- **THEN** the project name is not a control

### Requirement: The project page shows its properties

The project page SHALL show the project name in its fixed top bar, then `Planning root` and `Skills`
in stacked disabled SDK text fields, using the same default field presentation as New change,
followed by tabs. Properties and documents SHALL share one scroller beneath the fixed title.

#### Scenario: Apply the the project page shows its properties constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

No property grid or shared label column SHALL remain. Optional helper details SHALL wrap beneath the
value; failed reads SHALL use host-native toasts. `Planning root` SHALL use the board's latest
listing. Version information SHALL appear only in Settings.

Project SHALL reuse Change's SDK artefact tab strip and shared keyed document-panel renderer, not a
bespoke Project disclosure style. Config SHALL be first and initially selected, followed by Specs
with its count, with no invented Proposal, Design or Tasks tabs. Config SHALL show the single
effective planning-root config as a source document or `No config yet` when absent. Documents SHALL
retain lazy scoped reads and mounted focus/scroll through ordinary updates and reopening.

Properties SHALL precede the tab toolbar in the shared scroller, using the document-view spacing
defined in `viewer-layout`. A visible warning SHALL be separated from Planning root by 16 CSS
pixels; a hidden warning SHALL leave no empty space. Config/Specs tabs SHALL stick to the scroller's
top after the properties scroll away. The project title and footer SHALL stay fixed. Moving the
properties SHALL NOT trigger additional reads or change their disabled presentation.

#### Scenario: Open the project page

- **WHEN** the user opens the project page for a project whose root is `/work/app/openspec`
- **THEN** the page shows `Planning root` as `/work/app/openspec`, the skills property and Config
  before Specs, without a version property

#### Scenario: Read a long document and return to a tab

- **WHEN** the user scrolls a long project document, switches between Config and Specs, then returns
  to the first tab
- **THEN** properties can scroll out of view while tabs remain available below the fixed title
- **AND** selecting either tab, including returning to the initial Config tab, starts the selected
  document beneath tabs pinned flush to the scroller top instead of restoring a saved page offset
- **AND** each tab retains its scoped reads and mounted document panels
- **AND** the final document content is reachable above the fixed footer

#### Scenario: Toggle missing-skills guidance

- **WHEN** Project shows missing-skills guidance above Planning root
- **THEN** the warning and first field have a 16px gap
- **AND** when guidance is absent, Planning root starts at the normal first scrolling-row position
- **AND** changing the warning does not remount the property fields or add document reads

#### Scenario: Select a tab without scrolling the initial view

- **WHEN** the user opens Project and switches Config to Specs and back without scrolling first
- **THEN** initial entry shows the project properties
- **AND** each tab switch pins the tabs at the scroller top and starts the selected document below
  them
- **AND** the rule applies to pointer, touch and keyboard selection, including short or loading
  content

#### Scenario: Preserve scroll without a tab switch

- **WHEN** the user scrolls the selected Project document, changes theme, refreshes or reopens
  Project in the same context without selecting another tab
- **THEN** ordinary updates preserve the current view's scroll and mounted focus
- **AND** a tab switch alone does not cause extra document reads

### Requirement: The project page defers authoring controls

The project page SHALL mount neither inert authoring placeholders nor active authoring controls
while the shared Project authoring release flag is false, including in 1.3.0. The board's
project-name chevron and read-only Config/Specs tabs SHALL remain available. The authoring-only
config-presence read SHALL not run while those controls are hidden.

#### Scenario: Inspect Project with authoring hidden

- **WHEN** the user opens Project with the Project authoring release flag false
- **THEN** read-only documents remain available without an authoring button or menu
- **AND** opening or refreshing Project issues no config-presence read

### Requirement: The Project top alert names missing workflows

`Skills` SHALL show `Project`, `Global`, `Project and global` or `Not found`, according to where
OpenSpec skills are found for the selected project and for the OpenChamber server account. When any
skill the board's workflows use is missing, the shared optional top alert SHALL name it, not the
property or footer buttons. The page SHALL offer no control to change skills.

#### Scenario: Core profile installed globally

- **WHEN** OpenSpec skills exist for the server account but `openspec-verify-change` does not
- **THEN** the property shows `Global` and the top alert names `openspec-verify-change`

#### Scenario: No skills found

- **WHEN** no OpenSpec skills exist in either location
- **THEN** the property shows `Not found` and the top alert names every missing board skill

### Requirement: Project page reads load on open and are kept until refresh

The project page SHALL read its specs data when first opened in a context, and reuse those reads
when reopened in the same context. `Skills` SHALL use the skills read made with the board load.
Refresh on the project page or the board SHALL discard them. A context change SHALL discard them and
close the project page. Each read that fails or returns unexpected output SHALL report a host-native
error toast without hiding other properties. The existing Refresh control SHALL permit another read.

#### Scenario: Reopen the project page

- **WHEN** the user opens the project page, returns to the board and opens it again
- **THEN** the page shows the same data without new reads

#### Scenario: Specs listing fails

- **WHEN** the specs listing fails and the other reads succeed
- **THEN** a native toast reports the error, Refresh permits recovery, and other properties still
  show
