# cli-execution Specification

## Purpose

Run the installed OpenSpec command across operating systems without confusing command-shim launch
failures with a missing installation or changing the meaning of user-supplied arguments.

## Requirements

### Requirement: Launch the installed command across platforms

The service SHALL launch OpenSpec from its process environment on Windows, macOS and Linux,
including npm command shims and standalone executables. It SHALL NOT require a particular npm prefix
or installation directory.

#### Scenario: Windows npm installation

- **WHEN** the service environment resolves OpenSpec to an installed npm command shim on Windows
- **THEN** the service executes the requested operation rather than reporting the shim unavailable

#### Scenario: Standalone installation

- **WHEN** the service environment resolves OpenSpec to a standalone executable
- **THEN** the service executes that executable without requiring an npm package layout

#### Scenario: Existing POSIX installation

- **WHEN** a supported OpenSpec command is available on macOS or Linux
- **THEN** the same service operation continues to execute in the selected project

### Requirement: Preserve arguments and project context

For supported launchers, the service SHALL preserve each argument's value and boundary and use the
requested project directory as the working directory. Spaces, quotes, Unicode, line breaks and shell
metacharacters SHALL remain data. Unrecognised Windows wrappers SHALL retain existing execution
handling; arguments that cannot be transported securely SHALL be rejected without weakening
injection protection.

#### Scenario: Goal text contains special characters

- **WHEN** a change is created through a supported launcher with a goal containing spaces, quotes,
  Unicode and an ampersand
- **THEN** OpenSpec receives the complete goal as one argument
- **AND** no additional command is executed from the goal text

#### Scenario: Project path contains spaces

- **WHEN** an operation targets a project directory whose path contains spaces
- **THEN** OpenSpec runs in that project without treating the path as command text

#### Scenario: Goal contains line breaks

- **WHEN** a change is created through a recognised standard npm Node wrapper, standalone executable
  or supported POSIX launcher with internal LF or CRLF line breaks in its goal
- **THEN** OpenSpec receives the goal as one argument with its internal line breaks intact
- **AND** shell metacharacters within that goal do not execute additional commands

#### Scenario: Unrecognised Windows wrapper

- **WHEN** the selected Windows wrapper is unfamiliar or customised
- **THEN** the service retains its existing execution handling rather than bypassing wrapper logic
- **AND** CR/LF arguments that require unsafe command-shell transport are rejected before launch

### Requirement: Retain bounded execution and meaningful failures

CLI execution SHALL retain the service's existing deadlines, output limits and structured failure
handling. A missing command SHALL remain distinguishable from a launched command that fails. Timeout
or excessive output SHALL terminate execution and settle the request without leaving test-owned CLI
processes running.

#### Scenario: Command is missing

- **WHEN** the requested OpenSpec command cannot be resolved or launched
- **THEN** the service reports that the CLI is unavailable

#### Scenario: Launched command fails

- **WHEN** OpenSpec starts but exits with a failure diagnostic
- **THEN** the service reports an operation failure rather than a missing installation

#### Scenario: Command exceeds a bound

- **WHEN** a command exceeds its deadline or permitted output
- **THEN** the service returns the corresponding bounded-execution failure
- **AND** the launched CLI is terminated and the service remains responsive

### Requirement: Explain unsupported launcher failures safely

When an unsupported launcher prevents creation, the extension SHALL explain the limitation, provide
actionable alternatives and a way to report it with non-sensitive diagnostics. It SHALL NOT expose
Goal content, secrets or environment dumps, or automatically retry creation. A proven pre-launch
rejection SHALL remain distinct from an uncertain mutation outcome.

#### Scenario: Unsupported multiline transport

- **WHEN** creation is rejected because the selected launcher cannot securely transport line breaks
- **THEN** the error explains that the CLI was not started for that attempt
- **AND** offers supported-launcher or deliberate single-line alternatives and reporting guidance
- **AND** diagnostic details exclude user content, content hashes, identifiers, arguments, paths,
  environment values, raw wrapper text, raw stderr and secrets
- **AND** creation is not automatically retried

#### Scenario: Creation outcome is uncertain

- **WHEN** creation was launched or its outcome cannot be established
- **THEN** the extension retains uncertain-outcome reconciliation
- **AND** does not claim that creation was rolled back or safe to repeat
