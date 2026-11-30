# Proposal

## Why

The project page needs useful actions for maintaining its planning brief and documenting implemented
behaviour. These authoring workflows need their own review and verification, independently of the
read-only Project view and layout redesign.

## What Changes

For 1.3.0, authoring entry points are deferred: Create config, Update config and Generate specs are
not mounted while `SHOW_PROJECT_AUTHORING_ACTIONS` in `src/panel/release-features.ts` is false.
Their workflow implementation remains for later review. Read-only Config and Specs remain useful for
inspecting planning guidance and requirements independently of authoring.

This change retains ownership of authoring, its config/spec skill prompts, destination launches and
re-enable verification. The foundation and Work Status redesign can be accepted independently while
authoring remains hidden. Read-only Project presentation acceptance is consolidated in the
foundation; authoring review and the user's explicit acceptance remain open here.

- Replace the project page's inert action with right-aligned `Create config` or `Update config`,
  followed by `Generate specs`, using the shared workflow split button. These display labels do not
  change lowercase action identifiers, dispatch values or prompt text.
- Prepare unsent prompts in the current chat by default. `New chat` and `New worktree` submit the
  workflow as the new session's first message.
- Choose the config workflow from one scoped existence read, including the `config.yml` fallback.
  Use `openspec-create-config` for missing config and `openspec-update-config` for an existing
  planning lesson, with create-config handling an explicit rethink.
- Add a first, read-only Config tab, using a separate bounded scoped document read and the shared
  document panel. Prefer `config.yaml`, then `config.yml` only when absent, retain reads by context,
  reread on Refresh and show the normal empty state when neither exists.
- Generate baseline specs through an evidence-led custom agent prompt: explore implemented
  behaviour, preserve existing specs, agree concrete edits, then author and validate them. There is
  no installed project-wide baseline-spec skill to invoke.
- Keep project workflow identities separate from change identities, including session links and
  worktree naming.

## Capabilities

### New Capabilities

- `project-actions`: Project-scoped config and baseline-spec authoring workflows and their chat or
  worktree destinations.

### Modified Capabilities

None. The prerequisite's `project-overview` defers authoring controls while retaining read-only
documents. This capability describes the workflows retained behind that release gate. Other
project-page requirements remain in force; entry-point-dependent tests stay skipped until authoring
is enabled after review.

## Impact

- Uses `restructure-board-layout-and-project-page`'s implemented project view, shared workflow
  control, destination launcher and project read lifecycle. This is a one-way foundation dependency,
  not a requirement to finish authoring before accepting either redesign.
- Extends existing panel/controller, prompt, client, resource, service and private-contract seams.
  Tests extend existing panel, contracts, service and integration files only.
- No added manifest grants, SDK upgrade, external dependency, skill installation or upstream skill
  edits. Missing config skills are reported, not replaced with invented skill names.
- Uses the board change's OpenSpec 2.0 floor. Config presence uses filesystem metadata and existing
  context checks, not a new CLI output dependency. Authoring prompts use established `list --specs`,
  `show --type spec` and `validate --specs --strict --no-interactive` commands; document the floor
  rather than adding a compatibility fallback.
- The extension dispatches prompts; agents author files. Launch feedback does not claim authoring
  has completed, and results appear only after explicit Refresh.
