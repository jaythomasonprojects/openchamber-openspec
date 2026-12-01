# Spec Delta

## MODIFIED Requirements

### Requirement: The project page shows its properties

The project page SHALL show the project name in its fixed top bar, then `Planning root`, `Skills` and
`Workflows` in stacked disabled SDK text fields, using the same default field presentation as New change,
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

### Requirement: The Project top alert names missing workflows

`Skills` SHALL show `Project`, `Global`, `Project and global` or `Not found`, according to where
OpenSpec skills are found for the selected project and for the OpenChamber server account.
`Workflows` SHALL show the OpenSpec profile name and its workflows, such as
`core profile: propose, explore, apply, update, sync, archive`, or
`OpenSpec profile unavailable; showing default actions` when the CLI cannot report one. When a skill
for a workflow the board offers is missing, the shared optional top alert SHALL name it, not the
property or footer buttons. The page SHALL offer no control to change skills or workflows.

#### Scenario: Core profile installed globally

- **WHEN** the profile is `core`, its skills exist for the server account and
  `openspec-verify-change` does not
- **THEN** `Skills` shows `Global`, `Workflows` names the core profile and the top alert is hidden

#### Scenario: No skills found

- **WHEN** no OpenSpec skills exist in either location
- **THEN** the property shows `Not found` and the top alert names every missing board skill
