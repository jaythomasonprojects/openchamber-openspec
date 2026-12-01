# Proposal

## Why

The board offers one fixed action set to every user. OpenSpec decides which workflows a user has
through their global profile (`openspec config profile`), and `openspec update` installs only those
skills. So:

- A user on the default `core` profile sees `Verify` on every In progress and Complete change, and
  the Project page warns that `openspec-verify-change` is missing. `core` never installs it.
- A user who configured `ff` or `continue` cannot reach them from the board.

## What Changes

- The board reads the user's OpenSpec profile together with its existing skills read, on the same
  loads.
- A workflow is offered when the profile configures it or its skill is installed. Planning can also
  offer `Fast-forward` (`ff`) and `Continue`; `Propose` stays the Planning default when offered.
- Until the profile is read, or when the CLI cannot report it, the board offers today's fixed sets.
  A stage that would offer nothing keeps today's set for that stage.
- The Project page shows a `Workflows` property naming the profile and its workflows, and its
  missing-skills alert names only skills for workflows the board offers.
- `ff` and `continue` prompts work on the existing change and do not implement code.

Users control the set through OpenSpec's own profile. The board adds no setting of its own.

## Capabilities

### Modified Capabilities

- `change-workflows`: action sets follow the profile; `ff` and `continue` prompts.
- `project-overview`: `Workflows` property; the alert follows the offered workflows.

## Impact

- CLI: `openspec config list --json`. Profiles arrived in OpenSpec 1.2.0. When the command fails or
  reports no profile, the board keeps today's actions.
- No manifest or permission change. The skills reply gains a `profile` field.
