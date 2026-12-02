# Spec Delta

## MODIFIED Requirements

### Requirement: The project page shows its properties

The project page SHALL show the project name in its fixed top bar, then Planning root, Skills and
Workflows in stacked disabled SDK text fields, using the same default field presentation as New
change, followed by tabs. Properties and documents SHALL share one scroller beneath the fixed title.

#### Scenario: Apply the the project page shows its properties constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

No property grid or shared label column SHALL remain. Optional helper details SHALL wrap beneath the
value; failed reads SHALL use host-native toasts. Planning root SHALL use the board's latest
listing. Version information SHALL appear only in Settings.

Project SHALL reuse Change's SDK artefact tab strip and shared keyed document-panel renderer, not a
bespoke Project disclosure style. Config SHALL be first and initially selected, followed by Specs
with its count, with no invented Proposal, Design or Tasks tabs. Config SHALL show the single
effective planning-root config as a source document or No config yet when absent. Documents SHALL
retain lazy scoped reads and mounted focus/scroll through ordinary updates and reopening.

Properties SHALL precede the tab toolbar in the shared scroller, using the document-view spacing
defined in viewer-layout. A visible warning SHALL be separated from Planning root by 16 CSS pixels;
a hidden warning SHALL leave no empty space. Config/Specs tabs SHALL stick to the scroller's top
after the properties scroll away. The project title and footer SHALL stay fixed. The additional
property SHALL NOT trigger document reads or remount other property fields.

#### Scenario: Open the project page

- **WHEN** Project is opened for a root at `/work/app/openspec`
- **THEN** Planning root shows that path, followed by Skills and Workflows, then Config and Specs
- **AND** no version property or profile-editing control appears

#### Scenario: Read a long document and return to a tab

- **WHEN** the user scrolls a long Project document, switches tabs and returns
- **THEN** properties can scroll away while tabs remain below the fixed title
- **AND** each switch, including returning to initial Config, starts content beneath tabs pinned
  flush to the scroller top instead of restoring a page offset
- **AND** scoped reads and mounted panels remain retained, and the final content stays reachable

#### Scenario: Toggle missing-skills guidance

- **WHEN** Project shows missing-skills guidance above Planning root
- **THEN** the warning and first field have a 16px gap
- **AND** hiding guidance restores normal spacing without remounting fields or reading documents

#### Scenario: Select a tab without scrolling the initial view

- **WHEN** the user enters Project and switches Config to Specs and back without scrolling first
- **THEN** initial entry shows properties, and each tab switch pins content beneath the toolbar
- **AND** pointer, touch and keyboard selection share that behaviour for short or loading content

#### Scenario: Preserve scroll without a tab switch

- **WHEN** the user scrolls a Project document, changes theme, refreshes or reopens the same context
  without selecting another tab
- **THEN** ordinary updates preserve scroll and mounted focus
- **AND** tab selection alone causes no extra document reads

### Requirement: The Project top alert names missing workflows

Skills SHALL report Project, Global, Project and global or Not found from installed-skill discovery.
Workflows SHALL identify the profile and its configured workflows, or explain that the profile is
unavailable and default actions are shown. The optional top alert SHALL name missing skills only for
offered workflows. Project SHALL have no controls to edit profiles or synchronise skills.

#### Scenario: Core profile installed globally

- **WHEN** the profile is core, its skills exist globally and Verify's skill does not
- **THEN** Skills shows Global, Workflows names core and its workflows, and the alert is absent

#### Scenario: No skills found

- **WHEN** no OpenSpec skills exist in either supported location
- **THEN** Skills shows Not found and the alert names missing skills for every offered workflow

#### Scenario: Profile unavailable

- **WHEN** the CLI cannot report a profile
- **THEN** Workflows shows `OpenSpec profile unavailable; showing default actions`
- **AND** missing-skills guidance follows the default offered actions
