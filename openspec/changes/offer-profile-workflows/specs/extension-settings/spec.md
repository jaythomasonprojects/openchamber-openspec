# Spec Delta

## MODIFIED Requirements

### Requirement: Settings opens from the board's bottom bar

The board's bottom bar SHALL show a gear icon button with the accessible name and tooltip `Settings`
as its first control.

#### Scenario: Apply the settings opens from the board's bottom bar constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Activating it SHALL open a modal dialog titled `Settings` with the sections `Tooltips`,
`OpenSpec telemetry`, `Workflows` and `About`, a right-aligned ghost `Close` control (accessible
name `Close settings`), and Escape to close.

When the current project is confirmed to have no OpenSpec root, or has a usable root but no OpenSpec
skills are found for it, an area without a Project heading SHALL precede preferences with a native
SDK `Set up OpenSpec` button. It SHALL close Settings and open the existing setup confirmation. The
section SHALL be absent for a project with a root and OpenSpec skills, a broken planning root or no
selected project, using the board's existing discriminator and skills read without another discovery
read.

#### Scenario: Open and close settings

- **WHEN** the user activates the gear and then presses Escape
- **THEN** the dialog opens and then closes, leaving the board unchanged

#### Scenario: Cloned project without skills

- **WHEN** the selected project has a usable OpenSpec root and no OpenSpec skills are found
- **THEN** Settings shows `Set up OpenSpec` before its preferences

## ADDED Requirements

### Requirement: Workflows shows the OpenSpec profile as checkboxes

`Workflows` SHALL show
`Choose the OpenSpec workflows your agents get. Applies to every project on this OpenChamber server.`
and one native SDK checkbox per OpenSpec workflow, labelled with the CLI's names in its order. Each
label SHALL show the workflow's description as a tooltip. Checked state SHALL be the server
account's profile, read when Settings opens; core SHALL check OpenSpec's core set.

#### Scenario: Core profile

- **WHEN** the profile is core and the user opens Settings
- **THEN** `Propose change`, `Explore ideas`, `Apply tasks`, `Update change`, `Sync specs` and
  `Archive change` are checked
- **AND** `New change`, `Continue change`, `Fast-forward`, `Bulk archive`, `Verify change` and
  `Onboard` are unchecked

#### Scenario: Hover a workflow

- **WHEN** tooltips are on and the user hovers `Fast-forward`
- **THEN** a tooltip describes the workflow, and no description text shows beneath the checkbox

#### Scenario: Profile read fails

- **WHEN** the profile cannot be read
- **THEN** a host-native toast reports the error and the checkboxes and Apply are disabled

### Requirement: Sync specs follows Archive

While `Archive change` or `Bulk archive` is checked, `Sync specs` SHALL be checked and disabled,
with the tooltip `Required by Archive`, because OpenSpec adds it to such a profile.

#### Scenario: Uncheck Archive

- **WHEN** the user unchecks `Archive change` and `Bulk archive` is unchecked
- **THEN** `Sync specs` becomes enabled and keeps its checked state

### Requirement: Workflow checkboxes flow into columns

The checkboxes SHALL fill as many equal columns as fit the section's width without truncating a
label, in row order, and use one column when only one fits. `Apply` SHALL sit on its own row beneath
them.

#### Scenario: Settings at its default width

- **WHEN** Settings opens at its full dialog width with the default text size
- **THEN** the workflows use more than one column and Apply sits beneath the last row

#### Scenario: Narrow or enlarged text

- **WHEN** the dialog is narrow or the user's text size is larger
- **THEN** fewer columns are used, labels stay whole and no horizontal overflow appears

### Requirement: Apply saves the profile and updates skills

`Apply` SHALL be enabled only when the checked workflows differ from the saved profile and no Apply
is pending. It SHALL save them as the profile, core when they equal OpenSpec's core set and custom
otherwise, then run `openspec update` in the current project when it has a usable root. On success
it SHALL report a host-native toast and re-read the profile and skills.

#### Scenario: Add Verify

- **WHEN** a core user checks `Verify change` and activates Apply in a project with OpenSpec
- **THEN** the profile becomes custom with Verify added and the project's skills are updated
- **AND** Verify is offered on In progress and Complete changes without a board reload

#### Scenario: Apply without an OpenSpec project

- **WHEN** the selected project has no OpenSpec root and the user applies a change
- **THEN** the profile is saved without running `openspec update`
- **AND** a later `Set up OpenSpec` installs the saved workflows

#### Scenario: Saving the profile fails

- **WHEN** the profile cannot be saved
- **THEN** a host-native toast reports the error, the checked workflows stay unapplied and Apply is
  enabled again

#### Scenario: Updating skills fails

- **WHEN** the profile is saved but `openspec update` fails
- **THEN** a host-native toast reports that the workflows were saved but skills were not updated,
  with the CLI's message
- **AND** Project's skills alert reports the difference until it is resolved

#### Scenario: Apply outcome unknown

- **WHEN** the Apply response is lost after dispatch
- **THEN** the panel re-reads the profile and skills and does not dispatch Apply again
