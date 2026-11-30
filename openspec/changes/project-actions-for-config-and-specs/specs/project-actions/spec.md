# Spec Delta

## Purpose

Let users maintain project planning guidance and document implemented behaviour through
project-scoped agent workflows, without requiring a change or direct extension authoring.

## ADDED Requirements

### Requirement: Defer authoring entry points for 1.3.0

For 1.3.0, Project SHALL NOT mount Create config, Update config or Generate specs controls or their
destination menus. The workflow requirements below remain deferred while the release feature
constant is false. Read-only Config and Specs tabs SHALL remain available without those controls.

#### Scenario: Inspect Project without authoring entry points

- **WHEN** Project is opened in 1.3.0
- **THEN** Config and Specs can be inspected read-only
- **AND** no authoring action or destination menu is reachable by pointer, keyboard or screen reader

### Requirement: Project Config is a scoped read-only document

Project SHALL show Config first and initially selected, before Specs.

#### Scenario: Apply the project Config is a scoped read-only document constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL render the single effective planning-root `config.yaml`, or `config.yml` only when the
primary is absent, using the shared single-document panel and source renderer. Missing config SHALL
show `No config yet`.

The scoped document read SHALL use directory/root/planning checks, reject escaped, dangling or
non-regular candidates, enforce the existing document byte limit and recheck planning identity. It
SHALL expose no arbitrary filename, mutation or added manifest permission. The presence route SHALL
remain unchanged. Document decoding SHALL check filename/content consistency and scope.

Reads SHALL be lazy on Config display, retained per context and refreshed explicitly. Tab changes
SHALL retain mounted panels and each tab's scroll. A context change SHALL discard the document; late
completions SHALL not update another context. Document failures SHALL use native toasts and SHALL
NOT change config action permission derived from the separate presence read.

#### Scenario: Read an existing config

- **WHEN** the user opens Config with both config filenames present
- **THEN** it shows only `config.yaml` as read-only source, and reopening reuses that read
- **AND** Refresh permits a fresh scoped read without losing the panel shell

#### Scenario: Missing config

- **WHEN** neither config filename exists
- **THEN** Config shows `No config yet`, without an error or write

### Requirement: Project authoring uses the shared workflow controls

The project page SHALL show a config action followed by `Generate specs` at the right of its bottom
bar, using the shared workflow split controls and their `New chat` and `New worktree` menu items.

#### Scenario: Apply the project authoring uses the shared workflow controls constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

When authoring is enabled after review, these active controls SHALL occupy the deferred authoring
slot in the prerequisite board change. No inert placeholder SHALL be mounted while authoring is
hidden. Opening or dismissing a menu SHALL have no workflow effect.

Visible action labels, tooltips and matching accessible names SHALL use sentence case. Display
`Create config`, `Update config` and `Generate specs` separately from the lowercase action
identifiers used by callbacks and prompt requirements below. Commands, file names, prompt text and
protocol values SHALL not be recased.

The shared Project/Board scroller SHALL have zero top padding, leaving the header's 16px bottom
padding as the sole header-to-content gap.

#### Scenario: Use project actions without changes

- **WHEN** the project has no active changes and the user opens its project page
- **THEN** both project workflows are available independently of change selection or stage
- **AND** neither control has the placeholder coming-later tooltip

#### Scenario: Dismiss a destination menu

- **WHEN** the user opens either action's arrow with the keyboard and dismisses the menu
- **THEN** no prompt, session, worktree or file write occurs and focus remains usable

### Requirement: Config presence chooses the visible action

The config action SHALL read `Create config` when neither effective config filename exists, and
`Update config` when `config.yaml`, or its `config.yml` fallback, exists. Presence SHALL load only
when the project page opens and remain retained until Refresh or context replacement. A pending or
failed presence read SHALL disable only config authoring. A native toast SHALL report failure and
the existing Project Refresh SHALL permit another read, without a local error panel.

#### Scenario: Select the effective config

- **WHEN** the project page opens with no config, only `config.yml`, or both filenames
- **THEN** it shows `Create config`, `Update config`, or `Update config` respectively
- **AND** `config.yaml` takes precedence when both exist

#### Scenario: Read failure and refresh

- **WHEN** config inspection fails while specs data remains available
- **THEN** a native toast reports the error without disabling `Generate specs`
- **AND** reopening reuses the result, while explicit Refresh permits a fresh inspection

### Requirement: Config prompts use the available config skills

Config prompts SHALL select `openspec-create-config` for absent config and `openspec-update-config`
for an existing config. They SHALL require a fresh effective-config check, preservation of unrelated
settings, evidence-led planning guidance and the selected skill's policy agreement and checks. An
explicit planning rethink SHALL use create-config; an unclear update lesson SHALL be clarified
rather than invented.

#### Scenario: Create a planning brief

- **WHEN** the user launches `create config`
- **THEN** the prompt requests create-config with repository evidence and agreement on new policy
- **AND** if a config has appeared, the agent preserves it and reassesses the appropriate skill

#### Scenario: Update an existing planning lesson

- **WHEN** the user launches `update config`
- **THEN** the prompt requests update-config, asks for the intended lesson if context lacks one and
  routes an explicit rethink to create-config
- **AND** a config removed since rendering is handled through create-config after fresh inspection

### Requirement: Baseline specs come from implemented evidence

The `generate specs` prompt SHALL request read-only OpenSpec exploration of code, tests, docs and
existing capabilities, followed by a separate baseline-authoring phase. Requirements and scenarios
SHALL describe implemented behaviour supported by evidence. The prompt SHALL preserve existing specs
and user edits, surface conflicts for a decision, and exclude speculative features and in-flight
change proposals as proof of implementation.

#### Scenario: Document a project with no baseline specs

- **WHEN** the user launches `generate specs` for an implemented project with no specs
- **THEN** the prompt requests evidence-backed capabilities and testable scenarios, and concrete
  proposed baseline spec paths for agreement before authoring
- **AND** the workflow can author baseline specs after that agreement without implementing code

#### Scenario: Preserve an established baseline

- **WHEN** existing specs disagree with implementation or already cover a capability
- **THEN** the prompt requires the agent to preserve them, report the conflict or gap and agree the
  smallest scoped edits rather than replace the spec tree

### Requirement: Spec generation uses an honest custom authoring prompt

The specs workflow SHALL identify its custom baseline-authoring instructions rather than invoke an
unavailable skill. It SHALL use `openspec-explore` only for read-only discovery, explicitly leave
explore mode before agreed baseline writes, then run strict spec validation and report evidence,
changed files, validation results and unresolved gaps. It SHALL install no skill, create no feature
change and implement no application code.

#### Scenario: Complete the authoring handoff

- **WHEN** exploration establishes concrete baseline edits and the user agrees to those edits
- **THEN** the prompt directs the agent to leave exploration, write only the agreed baseline specs
  and run `openspec validate --specs --strict --no-interactive`
- **AND** validation failures remain reported gaps rather than fabricated passing results

### Requirement: Default project actions prepare unsent drafts

Activating either main action SHALL replace the current composer's text with an editable, unsent
project prompt, including in a fresh chat without a session ID. Prompts SHALL resolve the running
session's OpenSpec context rather than embed originating directory or planning-root paths.
Preparation SHALL create no session or worktree and SHALL write no config or spec files.

#### Scenario: Prepare in the current chat

- **WHEN** the user activates either main project action with an existing composer draft
- **THEN** that draft is replaced with the project workflow prompt and no send request occurs
- **AND** feedback describes prompt preparation, not completed authoring

### Requirement: Project launches have project-scoped identity

Project workflows SHALL carry a distinct project scope including the originating directory, root,
planning target and workflow. They SHALL launch without a selected change and SHALL NOT masquerade
as a change attachment or contribute to change session-activity indicators. A project workflow
reference SHALL reopen the matching project page only in its matching context.

#### Scenario: Launch alongside a similarly named change

- **WHEN** a change has the same name as a project workflow's worktree slug
- **THEN** the project reference remains distinguishable and does not open change detail or mark
  that change as running

### Requirement: Destination choices submit the first prompt

`New chat` SHALL create one session in the originating selected project or worktree, without
creating a worktree. `New worktree` SHALL create one worktree and session in the owning registered
project, named `project-config` for either config action or `project-specs` for generation, using
host-owned base and setup defaults. Each SHALL submit the ordinary project prompt as its first
message and open the session only after confirmed submission in the still-current context.

#### Scenario: Start in the selected worktree

- **WHEN** the user chooses `New chat` from an existing project worktree
- **THEN** the first prompt is submitted in a new session in that selected worktree, not the main
  checkout, and the original composer draft remains unchanged

#### Scenario: Delegate project worktree setup

- **WHEN** the user chooses `New worktree` for config authoring or spec generation
- **THEN** the host receives `project-config` or `project-specs` with its default base and setup
- **AND** the extension runs no Git, planning copy, link creation or alternate setup

### Requirement: Launches reject stale intent and preserve partial outcomes

Project actions SHALL reject stale context or session intent before dispatch, suppress repeated
pending launches and discard late feedback or navigation after replacement. Creation and submission
outcomes SHALL be distinguished, known retained resources reported and uncertain outcomes labelled
as uncertain. Creation SHALL NOT retry automatically; a new attempt requires fresh intent and
host-backed inspection of sessions and worktrees.

#### Scenario: Late or repeated launch

- **WHEN** a project launch is pending and the user repeats it or switches context
- **THEN** no duplicate is dispatched and late completion does not replace the new context or draft

#### Scenario: Retained worktree or unsent session

- **WHEN** bootstrap fails, sending lacks a model, the response is lost or a name collision exists
- **THEN** feedback identifies known resources or uncertainty without blind retry, cleanup or silent
  reuse

### Requirement: Agent authoring remains separate from the extension

Project actions SHALL dispatch prompts rather than directly author config or spec files or use
one-off model generation. Missing required skills SHALL appear only in the Project shared top alert,
distinguishing custom config skills from core profile/update guidance, not beside properties or
footer controls. The prompt SHALL ask the agent to report an unavailable skill rather than install
or invent one. Completion events SHALL NOT trigger polling or automatic project or board reloads.

#### Scenario: Skill unavailable or agent finishes

- **WHEN** a required skill is missing or a launched agent finishes authoring
- **THEN** the panel reports missing skills without silently substituting another workflow
- **AND** the user uses explicit Refresh to see filesystem changes
