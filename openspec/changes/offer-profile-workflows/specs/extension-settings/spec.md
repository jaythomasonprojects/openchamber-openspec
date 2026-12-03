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

When the current project is confirmed to have no OpenSpec root, an area without a Project heading
SHALL precede preferences with a native SDK `Set up OpenSpec` button. It SHALL close Settings and
open the existing setup confirmation. The section SHALL be absent for any existing root, a broken
planning root or no selected project, using the board's existing discriminator without another
discovery read. Missing skills SHALL NOT make setup available.

#### Scenario: Open and close settings

- **WHEN** the user activates the gear and then presses Escape
- **THEN** the dialog opens and then closes, leaving the board unchanged

## ADDED Requirements

### Requirement: Workflows shows the OpenSpec profile as checkboxes

`Workflows` SHALL show
`Choose the OpenSpec workflows your agents get. Applies to every project on this OpenChamber server.`
and one native SDK checkbox per OpenSpec workflow, labelled with the CLI's names in its order. Each
label SHALL show the workflow's description as a tooltip. Settings SHALL read the server account's
profile when opened and show the six core workflows checked and disabled plus the saved optional
selection. Opening or closing Settings SHALL NOT write configuration.

#### Scenario: Core profile

- **WHEN** the profile is core and the user opens Settings
- **THEN** `Propose change`, `Explore ideas`, `Apply tasks`, `Update change`, `Sync specs` and
  `Archive change` are checked and disabled
- **AND** `New change`, `Continue change`, `Fast-forward`, `Bulk archive`, `Verify change` and
  `Onboard` are unchecked

#### Scenario: Hover a workflow

- **WHEN** tooltips are on and the user hovers `Fast-forward`
- **THEN** a tooltip describes the workflow, and no description text shows beneath the checkbox

#### Scenario: Profile read fails

- **WHEN** the profile cannot be read
- **THEN** a host-native toast reports the error and the checkboxes and Apply are disabled

### Requirement: The six core workflows stay selected

The six core workflows SHALL remain checked and disabled regardless of the optional selection.
Optional workflows SHALL be selectable while the profile is available and no Apply is pending.

#### Scenario: Change optional archive selection

- **WHEN** the user checks or unchecks `Bulk archive`
- **THEN** `Sync specs` and `Archive change` remain checked and disabled

#### Scenario: External custom profile omits core workflows

- **WHEN** the saved custom profile contains only `Fast-forward` and the user opens Settings
- **THEN** the six core workflows are checked and disabled, Fast-forward is checked, and the other
  optional workflows are unchecked
- **AND** Apply is enabled because the displayed draft differs from the actual saved effective set
- **AND** opening or closing Settings writes nothing, and the board still uses the saved custom
  profile-or-installed rule, including its existing stage fallbacks and dispatch guards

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

`Apply` SHALL compare the draft against the actual saved effective set and be enabled only for a
difference while idle. It SHALL save core plus selected optionals as core or custom, then run
`openspec update` only with a usable root. Feedback SHALL distinguish a saved profile from verified
installed skills; a fresh skills read SHALL precede installation success. No initialisation fallback
SHALL run.

#### Scenario: Save only the core workflows

- **WHEN** the draft contains exactly the six core workflows and the user activates Apply
- **THEN** the saved profile is core
- **AND** saving any selected optional workflows with core uses a custom profile

#### Scenario: Add Verify

- **WHEN** a core user checks `Verify change` and activates Apply in a project with OpenSpec
- **THEN** the profile becomes custom with Verify added and the project's skills are updated
- **AND** a fresh profile and installed-skills read verifies the result before a success toast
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

#### Scenario: Update exits successfully without installing missing skills

- **WHEN** the profile is saved but no tools or skills are configured and `openspec update` exits
  successfully without installing the expected skills
- **THEN** a fresh installed-skills read establishes that they are still missing
- **AND** a host-native toast distinguishes the saved workflows from the unfulfilled installation
  and explains that update cannot install skills with no tools or skills configured
- **AND** Project retains missing-skills guidance with Sync, even if the dry run reports no changes
- **AND** the panel neither reports installation success nor runs initialisation

#### Scenario: Post-update verification fails

- **WHEN** the profile is saved and update exits successfully but the fresh skills read fails
- **THEN** feedback reports the saved profile and unverified installation separately, without a
  skills-success claim or an automatic retry

#### Scenario: Apply outcome unknown

- **WHEN** the Apply response is lost after dispatch
- **THEN** the panel re-reads the profile and skills and does not dispatch Apply again
