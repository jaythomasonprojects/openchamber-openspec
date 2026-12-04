# project-overview Specification

## Purpose

Give each project a page, opened from its name on the board and laid out like the change view, that
shows where its planning lives, how OpenSpec is set up for it, and the project's specs.

## Requirements

### Requirement: Sync updates the project's skills

Activating `Sync` SHALL run `openspec update` in the project, disable Sync while pending, and report
the outcome with a host-native toast. It SHALL freshly read installed skills before claiming success
and re-read Project's sync check without reloading the board listing. A zero exit status or empty
dry run alone SHALL NOT prove success. Failure or missing skills SHALL keep guidance. A lost
response SHALL be reconciled by re-reading, never by running Sync again.

#### Scenario: Sync after a profile change

- **WHEN** the user activates Sync and fresh installed-skills and sync-check reads confirm the
  expected skills are installed and up to date
- **THEN** the skills alert disappears and a success toast appears
- **AND** the board's offered workflows follow the re-read skills

#### Scenario: Sync exits successfully but skills remain missing

- **WHEN** update exits successfully but a fresh installed-skills read still finds expected skills
  missing
- **THEN** feedback reports that the skills were not fully installed and the alert remains with Sync
- **AND** if no tools or skills are configured, feedback explains that update cannot install them
- **AND** no success claim or initialisation fallback occurs, even if the dry run is empty

#### Scenario: Post-Sync verification fails

- **WHEN** update exits successfully but a fresh installed-skills read fails
- **THEN** feedback reports the unverified outcome without claiming success or retrying the mutation

#### Scenario: Sync fails

- **WHEN** `openspec update` fails
- **THEN** an error toast shows the CLI's message and the alert keeps offering Sync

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

The project page SHALL show the project name in its fixed top bar, then `Planning root` in a
disabled SDK text field, using the same default field presentation as New change, followed by tabs.
Properties and documents SHALL share one scroller beneath the fixed title.

#### Scenario: Apply the the project page shows its properties constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

No property grid or shared label column SHALL remain. Optional helper details SHALL wrap beneath the
value; failed reads SHALL use host-native toasts. `Planning root` SHALL use the board's latest
listing. Version information and the workflow profile SHALL appear only in Settings. Project SHALL
show no skill-location or workflow property.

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
- **THEN** the page shows `Planning root` as `/work/app/openspec`, then Config before Specs
- **AND** no version, skills or workflows property appears

#### Scenario: Read a long document and return to a tab

- **WHEN** the user scrolls a long project document, switches between Config and Specs, then returns
  to the first tab
- **THEN** properties can scroll out of view while tabs remain available below the fixed title
- **AND** selecting either tab, including returning to the initial Config tab, starts the selected
  document beneath tabs pinned flush to the scroller top instead of restoring a saved page offset
- **AND** each tab retains its scoped reads and mounted document panels
- **AND** the final document content is reachable above the fixed footer

#### Scenario: Toggle missing-skills guidance

- **WHEN** Project shows its skills alert above Planning root
- **THEN** the alert and first field have a 16px gap
- **AND** when the alert is absent, Planning root starts at the normal first scrolling-row position
- **AND** changing the alert does not remount the property field or add document reads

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

Project's shared optional top alert SHALL report missing or out-of-date OpenSpec skills for a usable
root and offer `Sync`, including when zero or only some expected skills are installed. It SHALL use
the actual saved effective profile, not Settings' core-inclusive draft, and the CLI update check. An
empty dry run SHALL NOT hide missing-skills guidance. With no missing skills or update changes, the
skills alert SHALL be absent.

#### Scenario: Core profile installed globally

- **WHEN** the profile is core, its skills are installed for the account and match the installed CLI
  version, and `openspec-verify-change` is not installed
- **THEN** Project shows no skills alert

#### Scenario: Profile changed outside the panel

- **WHEN** the user adds Verify with `openspec config profile` and opens Project
- **THEN** the alert reports that skills are out of sync with the workflows and offers Sync
- **AND** it says whether Sync changes files in this project, skills kept for the machine, or both

#### Scenario: Project keeps its own skills

- **WHEN** the project keeps OpenSpec skills in the repository and they differ from the profile
- **THEN** the alert states how many project files Sync changes

#### Scenario: No skills found

- **WHEN** the project has a usable OpenSpec root but no OpenSpec skills exist for it or the account
- **THEN** the alert reports missing skills and offers Sync, even if the dry run reports no changes
- **AND** it does not direct the user to Settings setup or initialise the existing root

#### Scenario: Only some expected skills are installed

- **WHEN** the actual saved profile includes Verify but its skill is missing and other expected
  skills are installed
- **THEN** the alert reports the missing skill and offers Sync even if the dry run is empty

#### Scenario: Update cannot install unconfigured skills

- **WHEN** Sync cannot install the missing skills because no tools or skills are configured
- **THEN** the alert keeps missing-skills guidance and Sync available and explains the limitation
- **AND** the panel does not offer existing-root setup or run initialisation as a fallback

### Requirement: Project page reads load on open and are kept until refresh

The project page SHALL read its specs data and run the CLI's dry-run update check when first opened
in a context, and reuse those reads when reopened in the same context. The skills alert SHALL also
use the skills read made with the board load. Refresh on the project page or the board SHALL discard
them. A context change SHALL discard them and close the project page. Apply in Settings, setup and
Sync SHALL discard the skills read and dry-run check. Each read that fails or returns unexpected
output SHALL report a host-native error toast without hiding other properties. The existing Refresh
control SHALL permit another read.

#### Scenario: Reopen the project page

- **WHEN** the user opens the project page, returns to the board and opens it again
- **THEN** the page shows the same data and skills alert without new reads

#### Scenario: Specs listing fails

- **WHEN** the specs listing fails and the other reads succeed
- **THEN** a native toast reports the error, Refresh permits recovery, and other properties still
  show

#### Scenario: Skills check fails

- **WHEN** the dry-run check fails or returns unexpected output
- **THEN** a native toast reports the error, Planning root and documents still show, and Refresh
  permits a new check
