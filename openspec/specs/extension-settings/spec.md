# extension-settings Specification

## Purpose

Give users one small dialog for the extension's own preferences, OpenSpec telemetry, and the
installed OpenSpec version with a way to update it.

## Requirements

### Requirement: Settings opens from the board's bottom bar

The board's bottom bar SHALL show a gear icon button with the accessible name and tooltip `Settings`
as its first control.

#### Scenario: Apply the settings opens from the board's bottom bar constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Activating it SHALL open a modal dialog titled `Settings` with the sections `Tooltips`,
`OpenSpec telemetry` and `About`, a right-aligned ghost `Close` control (accessible name
`Close settings`), and Escape to close.

When the current project is confirmed to have no OpenSpec root, an area without a Project heading
SHALL precede preferences with a native SDK `Set up OpenSpec` button. It SHALL close Settings and
open the existing setup confirmation. The section SHALL be absent for a configured project, a broken
planning root or no selected project, using the board's existing discriminator without another
discovery read.

#### Scenario: Open and close settings

- **WHEN** the user activates the gear and then presses Escape
- **THEN** the dialog opens and then closes, leaving the board unchanged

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

`Tooltips` SHALL be a switch, on by default, with the text
`Show hints on hover. Saved in this extension.` Turning it off SHALL stop the panel showing tooltips
on its controls while keeping their accessible names. The choice SHALL be saved in extension storage
and apply to every project.

#### Scenario: Turn tooltips off

- **WHEN** the user turns tooltips off and hovers over refresh
- **THEN** no tooltip appears, and refresh keeps its accessible name `Refresh`
- **AND** tooltips stay off after the panel reloads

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
