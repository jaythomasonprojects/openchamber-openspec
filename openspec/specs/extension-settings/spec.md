# extension-settings Specification

## Purpose

Give users one small dialog for the extension's own preferences, OpenSpec telemetry, and the
installed OpenSpec version with a way to update it.

## Requirements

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

#### Scenario: Toggle same-row optional workflows without moving the rows

- **WHEN** New change and Continue change share a row and the user checks or unchecks them at a
  fixed viewport and text scale
- **THEN** their labels and neighbouring controls retain layout positions across
  unchecked/unchecked, unchecked/checked, checked/unchecked and checked/checked combinations when
  compared at the same focus state
- **AND** this holds with either control focused and with neither focused
- **AND** checkbox state, native SDK internal square/label alignment, label wrapping, keyboard
  operation, visible focus and the disabled core workflows remain intact

### Requirement: Apply saves the profile and updates skills

`Apply` SHALL compare the draft against the actual saved effective set and be enabled only for a
difference while idle. It SHALL save core plus selected optionals as core or custom, then run
`openspec update` only with a usable root. Feedback SHALL distinguish a saved profile from verified
installed skills; a fresh skills read SHALL precede installation success. No initialisation fallback
SHALL run.

#### Scenario: Keep Apply stable while saving

- **WHEN** the user activates enabled Apply and the save is pending
- **THEN** the button keeps its label, accessible name and width while the busy indicator replaces
  its idle icon
- **AND** it is disabled and reports its busy state until the existing save/reconciliation flow
  settles
- **AND** settled feedback and eligibility still follow the actual saved profile and verified skill
  outcome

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

### Requirement: Settings opens from the board's bottom bar

The board's bottom bar SHALL show a gear icon button with the accessible name and tooltip `Settings`
as its first control.

#### Scenario: Apply the settings opens from the board's bottom bar constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Activating it SHALL open a modal dialog titled `Settings` with exactly two heading levels: the
Settings root and the peer sections `Extension`, `OpenSpec` and `About`. Extension SHALL contain
Tooltips. OpenSpec SHALL contain OpenSpec telemetry and a labelled Workflows group with Apply,
without another heading level. About SHALL identify both the CLI and extension and retain the CLI
update notice. The dialog SHALL retain its right-aligned ghost `Close` control (accessible name
`Close settings`) and Escape dismissal.

When the current project is confirmed to have no OpenSpec root, an area without a Project heading
SHALL precede preferences with a native SDK `Set up OpenSpec` button. It SHALL close Settings and
open the existing setup confirmation. The section SHALL be absent for any existing root, a broken
planning root or no selected project, using the board's existing discriminator without another
discovery read. Missing skills SHALL NOT make setup available.

#### Scenario: Open and close settings

- **WHEN** the user activates the gear and then presses Escape
- **THEN** the dialog opens and then closes, leaving the board unchanged

#### Scenario: Distinguish Settings ownership

- **WHEN** the user opens Settings
- **THEN** Extension, OpenSpec and About are peer sections beneath Settings
- **AND** Workflows is a labelled control group within OpenSpec, not another heading tier
- **AND** About covers both CLI and extension information

### Requirement: Settings uses native switches and stacked fields

The title, body and footer SHALL share the New change dialog's spacing.

#### Scenario: Apply the settings uses native switches and stacked fields constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Preferences SHALL use SDK switches with their own labels and descriptions. About SHALL use stacked
SDK fields with the same default control sizes, padding, radius and text sizes as New change.
Operational errors and save confirmations SHALL use host-native toasts, not field-level warnings.

Each About field's label row SHALL place its label at the left and a standard small ghost GitHub
icon button at the right. There SHALL be no property grid, shared label column or compacted field
metrics. GitHub actions SHALL keep their accessible names and host-safe URL opening.

#### Scenario: Show a property helper

- **WHEN** Settings shows telemetry guidance
- **THEN** the SDK switch description includes the environment-variable caveat

### Requirement: Tooltips can be turned off

`Tooltips` SHALL be a switch, on by default, with the text `Show hints on hover.` Turning it off
SHALL suppress visible hints in Board, Change and Work Status while keeping their controls'
accessible names. The choice SHALL be saved in extension storage and apply to every project.

#### Scenario: Turn tooltips off

- **WHEN** the user turns tooltips off while Board, Change or Work Status is mounted and hovers over
  Refresh or focuses an action with a hint
- **THEN** no tooltip appears, and Refresh keeps its accessible name `Refresh`
- **AND** any open hint is dismissed and tooltips stay off after the surface reloads

### Requirement: The telemetry switch sets OpenSpec's own setting

`OpenSpec telemetry` SHALL be a switch showing OpenSpec's global `telemetry.enabled` setting, on
when unset, with concise anonymous-usage guidance and the OPENSPEC_TELEMETRY/DO_NOT_TRACK caveat.
Changing the switch SHALL write that setting. The extension SHALL NOT change telemetry any other
way.

#### Scenario: Turn telemetry off

- **WHEN** the user turns the switch off
- **THEN** OpenSpec's global `telemetry.enabled` becomes false and the switch shows off

#### Scenario: Write fails

- **WHEN** writing the setting fails
- **THEN** the switch returns to its previous position and a host-native toast shows the error

### Requirement: About identifies the CLI and extension

`About` SHALL show disabled SDK fields labelled `OpenSpec CLI` and `OpenChamber OpenSpec extension`,
using the extension manifest version for the latter. GitHub icon buttons SHALL sit at the right of
each label row and open through the host. Version data SHALL be read when the dialog opens.

#### Scenario: Inspect installed versions

- **WHEN** the user opens About
- **THEN** both stacked version fields appear with GitHub buttons in their label rows

### Requirement: About shows exact update commands as inline code

When an update is available with a command, the About banner SHALL show that exact command as
selectable inline code for every installation method. There SHALL be no copy-command button. The
extension SHALL NOT execute an update or expose an install mutation.

#### Scenario: Standalone install with an update

- **WHEN** OpenSpec reports a newer release and the update command `openspec install`
- **THEN** the section shows that exact command as inline code, without copy or install buttons

#### Scenario: npm install with an update

- **WHEN** OpenSpec reports the update command `npm install -g @fission-ai/openspec@latest`
- **THEN** the section shows that exact command as inline code, without copy or install buttons

### Requirement: About places its optional alert before version fields

An optional native update or check-error alert SHALL appear directly below the About heading, before
fields, and disappear without empty space when clear.

#### Scenario: Version check fails

- **WHEN** OpenSpec cannot reach its registry
- **THEN** the section shows the installed version and that the update check failed

### Requirement: Settings sizes to content within a bounded viewport

Settings SHALL size to its content with a maximum outer width of 520 CSS pixels, not a forced 520px
width. It SHALL keep at least 16px on either side when the frame permits, fit the available width,
and retain keyboard-aware height and internal scrolling. This sizing SHALL apply only to Settings;
other dialogues SHALL keep their existing sizing.

#### Scenario: Comfortable frame

- **WHEN** Settings opens in a frame at least 720px wide
- **THEN** its width follows its contents without exceeding 520px
- **AND** increasing frame width does not make the dialog grow without bound

#### Scenario: Narrow frame or enlarged text

- **WHEN** Settings opens at 311px or 390px frame width, or the host increases text size
- **THEN** its content fits the available width within the side gutters without horizontal overflow
- **AND** content and Close remain reachable through existing vertical scrolling above the keyboard

#### Scenario: Other dialogues

- **WHEN** New change, Delete or Archive opens after the Settings sizing change
- **THEN** its width and existing interaction remain unchanged

### Requirement: Bounded Settings preserves native section layout

Settings SHALL retain native control metrics, its existing heading hierarchy and section spacing.
Workflow columns SHALL follow the available width and host text size. About version fields SHALL
remain stacked rather than becoming a side-by-side property grid.

#### Scenario: Larger host typography

- **WHEN** Settings shows its workflows with a 20px root font and sufficient frame width
- **THEN** the bounded content area can accommodate two workflow columns
- **AND** narrower space reduces column count rather than truncating labels or shrinking controls

#### Scenario: Inspect About

- **WHEN** Settings uses its maximum permitted width
- **THEN** CLI and extension fields remain stacked with their existing label-row GitHub buttons
- **AND** opening, closing or resizing Settings writes no preferences and changes no update checks

### Requirement: Action hints describe the control under the pointer or focus

An action with a tooltip SHALL have one useful hint and an accessible name independent of that
hint. Showing a hint SHALL NOT consume keyboard activation or the first tap. A control with a
custom tooltip SHALL NOT also have a native title tooltip.

#### Scenario: Distinguish Board workflow controls

- **WHEN** a user hovers over or focuses Apply and then its destination arrow in any Board presentation
- **THEN** Apply's hint describes preparing an unsent draft in the current chat
- **AND** the arrow's hint describes choosing a launch destination and mentions only destinations
  that it offers

#### Scenario: Inspect Change controls

- **WHEN** a user checks Change header actions, the primary workflow and its destination arrow or More
- **THEN** each control offers at most one hint that describes its own action without changing its
  accessible name, keyboard behaviour or menu selection

#### Scenario: Inspect Work Status at different widths

- **WHEN** a Work Status change name is clipped and the user hovers over or focuses it
- **THEN** the hint shows the full name and the accessible name stays complete at every width
- **WHEN** the name fits, including after a resize
- **THEN** no full-name hint is shown

#### Scenario: Activate a control on touch

- **WHEN** a user taps a Board, Change or Work Status action with hints enabled
- **THEN** the first tap performs its normal action or opens its normal menu
