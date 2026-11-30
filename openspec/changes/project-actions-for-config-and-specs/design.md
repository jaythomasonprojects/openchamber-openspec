# Design

## 1.3.0 release scope

Gate mounting of the config/spec authoring split controls with `SHOW_PROJECT_AUTHORING_ACTIONS` in
`src/panel/release-features.ts`. False creates no buttons, menus or accessible/keyboard entry
points. Keep the workflow code and read-only document tabs. Tests requiring those entry points are
explicitly skipped with the constant as their reason; document/service/contract coverage runs.
Re-enabling requires explicit user approval, restoration of the entry-point-dependent tests and
adaptation of the hidden-release assertions, not just a constant change. The same flag gates
`/project/config` presence reads. Only the separate read-only `/project/config/document` and Specs
reads remain on Project open/Refresh while authoring is hidden.

Read-only Project presentation acceptance belongs to the foundation. This change's open authoring
review, re-enable verification and explicit user acceptance are consolidated in tasks.md and do not
block either redesign.

## Shared Project presentation

Use the foundation's shared SDK banner only for missing skills. Operational read failures use
host-native toasts and the existing Refresh control, with no local error panel or scoped retry
button. Planning root and Skills use disabled stacked SDK fields at New change's defaults, sharing
the foundation's Layout A rather than a property grid or custom metrics. Header icons retain the
shared ghost/small SDK helper and muted colour. Project action semantics are unchanged. Project and
Change share the SDK artefact tab strip and one keyed document-panel renderer; Project has Config
first, initially selected, then Specs with its count. Its scoped retained reads remain lazy on
expansion and survive ordinary reopen/refresh without replacing the view shell. Keep the separate
Board title caret and shared Project/Change back. Scope and destination guards are unchanged.
Split-button edge styles target only triggers, not menu items. No new component framework or runtime
dependency. The recorded read-only verification remains valid evidence for that release scope, not
acceptance of enabled authoring.

## Context

See proposal.md for motivation and specs/project-actions/spec.md for behaviour.

The board restructure supplies the project view, shared split control, prompt builders and
generalised destination launcher. Authoring remains a deferred extension of that foundation. Neither
an inert placeholder nor active authoring controls are mounted in 1.3.0; read-only document tests
remain active independently.

The inspected implementation already has scoped service reads in `src/service/openspec.ts`, private
decoding in `src/contracts.ts`, retention in `src/panel/resources.ts`, and guarded SDK launches in
`src/panel/controller.ts` with `src/panel/worktree.ts` inspection. The combined release's SDK 2.7.3
`API.md` confirms first-message sending, explicit existing-worktree routing, host-owned setup and
retained partial outcomes. No SDK or manifest change is needed.

## Goals / Non-Goals

**Goals:** Extend the existing project view and launcher rather than make another workflow UI. Keep
project and change identities separate, including restoration and activity matching.

**Non-Goals:** Direct file authoring, a spec-generation service, one-off model generation,
additional permission grants, skill installation, automatic reloads or new test infrastructure.

## Decisions

### Small project presence read, not another config subsystem

Add POST `/project/config` through the existing client, contracts, HTTP and adapter seams. Request
fields are `directory`, `expectedRoot` and `expectedPlanning`; the response is
`{ root, planning, config: "config.yaml" | "config.yml" | null }`. Decode only those fields,
including context equality. No change name is required.

The adapter uses its existing `context` checks and canonical `planningRoot`. Inspect
`<planningRoot>/config.yaml`, falling back to `config.yml` only on `ENOENT`. An existing candidate
must resolve to a regular file inside that planning boundary. A dangling link, directory, escaped
target or permission failure is an error, not absence. A valid primary file wins without reading the
fallback. The presence endpoint needs no YAML parsing or content.

For the read-only Config tab, add POST `/project/config/document` with the same scoped request. Keep
`/project/config`'s response unchanged. The document response adds `content: string | null`, paired
with the selected filename. Reuse the adapter's candidate selection and the existing 240,000-byte
document reader inside the planning root, then recheck planning identity. No arbitrary filename,
write, parser, installation or CLI-output dependency is introduced. Add private contract decoding
and client context equality checks.

Retain the document separately from action presence so a display error does not change workflow
permissions. Read only when Config is displayed or an already loaded Config is explicitly refreshed.
Render YAML as text in shared single-document mode, with `No config yet` for absence. Keep panels
mounted and per-tab scroll, and ignore completions from replaced scope/generation. Readonly content
retained during refresh is display-only, never write authority.

Retain this result as a project read under directory/root/planning and a project-specific kind, not
a dummy change. With authoring enabled, first project-page opening loads it alongside the board's
other project reads. Reopening reuses it; Refresh and context replacement discard it. With authoring
hidden, this read is not issued and cannot generate an operational toast. Pending or failed state
disables the config split control, not specs generation.

Alternative: always label `Update config` and let the prompt discover absence. Rejected because the
visible create/update choice is useful and costs only one small metadata read, with no board
prefetch or extra filesystem permission.

### Reuse the shared footer and skill discovery

Project callers keep `create config`, `update config` and `generate specs` as action identifiers,
but derive sentence-case display labels for the shared split control and main accessible name. The
shared control uses that display label in its Run menu name. Destination ids, prompt builders,
pending keys, skill names and session data retain their original values.

Mount two existing workflow controls in the project footer's right slot: config, then specs, both
secondary, with normal SDK sizing and responsive wrapping. Main activation means current chat. Menu
items remain `New chat` and `New worktree`. Use tooltips `Create project planning config`,
`Update project planning config` and `Generate specs from implemented behaviour`, respecting the
foundation's tooltip setting. No placeholder tooltip remains.

Extend the foundation's existing `/project/skills` scan to recognise `openspec-create-config` and
`openspec-update-config` in the same project/global locations. Preserve the board's core workflow
skill discovery, with warnings only in Project. The Project top alert names selected missing custom
config skills and missing `openspec-explore`; footer controls contain no skill warnings. Custom
skills are not supplied by core profile/update commands. Keep launches available, with prompts
requiring an honest unavailable-skill report rather than installation or a fabricated fallback.

### Config skill mapping honours each skill's actual remit

Keep builders in the foundation's `src/panel/prompts.ts`, called from the controller. The prompt
starts with a fresh `openspec list --json` root check, effective-config discovery and project
guidance, in the running session's context. It includes no originating absolute paths.

- Missing config: explicitly load `openspec-create-config`, inspect repository evidence, agree new
  planning policy and follow its write/check procedure.
- Existing config: explicitly load `openspec-update-config`. Ask for the intended planning lesson if
  conversation and repository evidence cannot establish it. A generic button click is not evidence
  for a new policy.
- If the user wants to rethink planning rather than capture one lesson, load
  `openspec-create-config`, whose remit includes rethinking an existing config.
- Reassess after fresh inspection: a config added or removed since the panel read changes the
  applicable branch. Preserve unrelated YAML and user edits, including the `.yml` fallback.
- Ask for the skill if unavailable. Report changed files, shared-contract checks, diff and
  verification limits. Make no application changes, feature scaffolds or commits.

The full installed skills and their shared contract were read during planning. A second custom
config-authoring algorithm would duplicate those maintained workflows.

### Baseline generation is a custom prompt with a real authoring phase

No installed skill authors a whole project's baseline. `openspec-propose` would create feature
change requirements, while `openspec-explore` is read-only apart from confirmed change artefacts.
That upstream skill boundary is why generation needs a custom prompt, not a guessed skill name or a
claim that explore itself can author root specs.

The ordinary generation prompt requests this sequence:

1. Resolve the session's project with `openspec list --json`; stop on a missing or unresolved root.
   Read effective config and agent guidance. Discover baseline capabilities with
   `openspec list --specs --json`, inspect relevant complete specs with
   `openspec show <id> --type spec`, and read in-flight changes as context, not implementation
   evidence. Follow any CLI-resolved store scope consistently.
2. Load `openspec-explore` for read-only discovery of implemented public behaviour using code, tests
   and docs. Distinguish evidence from assumptions, planned features and spec/code conflicts. Reuse
   existing capability boundaries. Exclude unsupported behaviour rather than invent requirements.
3. Finish exploration with a concise evidence/gaps account and concrete proposed
   `openspec/specs/<capability>/spec.md` edits under the resolved planning home. Preserve existing
   requirements and user edits. Ask for confirmation of those named baseline edits and any
   conflicting policy; a generation launch does not bypass explore's write-scope contract.
4. Explicitly leave explore mode. After agreement, author only those baseline specs with useful
   Purpose sections, normative requirements and WHEN/THEN scenarios using the installed OpenSpec
   format. Existing specs receive the smallest agreed additions or corrections; no blanket
   replacement, feature-change scaffold, application code or config edit.
5. Run `openspec validate --specs --strict --no-interactive` in the resolved scope. Correct
   generated formatting defects within agreement, report unrelated baseline failures separately, and
   request a decision for behavioural conflicts. Summarise files, evidence, validation results and
   unresolved gaps. Leave changes uncommitted.

This is a complete generation workflow with discovery and authoring boundaries, not an explore-only
prompt. It introduces no external skill dependency. The prompt is the single maintained source for
this procedure; tests pin its behavioural commitments rather than the entire prose.

### Explicit project launch identity

Extend the foundation launcher's target union with a project variant rather than construct a
`DerivedChange`. Project data is
`{ kind: "project", directory, root, planning, workflow: "config" | "specs" }`. Build a bounded item
ID `project:<workflow>:<scope-hash>` using the foundation's scope-hash utility over
directory/root/planning. Full data equality, not hash equality alone, identifies the scope. Check
attachment size against the SDK's 16,000-character JSON bound before dispatch; report an over-bound
item rather than allow the host to drop its scope.

Use `providerId: "openspec-board"`, workflow titles and the existing docs URL. Project items restore
the matching project view, never change detail; the change activity matcher excludes
`kind: "project"`. No current-chat `host.attach` call pretends the project is an issue or change.
Current chat uses `host.compose({ text, mode: "replace" })`; project identity travels with
new-session snapshots, not a fabricated change attachment.

`New chat` reuses the launcher's routing to the selected directory. If explicit `projectId` routing
is needed from a registered worktree, use `worktree: { kind: "existing", directory }` so the SDK
does not silently select the main checkout. `New worktree` uses the owning registered project and
`{ kind: "new", name: "project-config" }` or `project-specs`, omitting `baseBranch` and leaving
setup to the host.

Use the existing `navigation: "preserve"` request, then open only after `sent: "sent"` and a
still-current scope, session and view. Extend guarded pending keys with target kind and workflow.
Reuse existing collision inspection and partial-result handling; do not add a second launcher,
automatic retry or new filesystem mutation. Prompts always discover the destination session's
planning, including when host setup does not share uncommitted source-checkout planning.

## Risks / Trade-offs

- [Config skills are custom rather than CLI core] The existing scan warns and prompts report
  unavailable skills. No installation or generic authoring fallback is added.
- [Baseline/code disagreement] Generation preserves the baseline and asks for an explicit decision.
  It cannot prove intended behaviour from code alone.
- [Extra agent agreement] Spec authoring deliberately follows read-only discovery and concrete
  file-scope agreement; first-message execution does not mean unattended completion.
- [Deterministic worktree name occupied] Existing host-backed inspection reports the collision. No
  suffix guessing, reuse, cleanup or retry is added.
- [Retained presence becomes stale] The executing prompt rechecks config. Only explicit Refresh
  updates the panel; retained reads do not authorise authoring or mutation recovery.
- [Shared planning edited by an agent] Existing planning-boundary checks apply to the read.
  Authoring occurs under the agent's own scoped checks, not an extension filesystem write.

## Migration Plan

Use the integrated board foundation. After explicit re-enable approval, restore the authoring tests
and adapt the hidden-release assertions and read-only integration cases to exercise active actions,
while retaining Config/Specs regression coverage. Extend existing tests only, rebuild affected
tracked bundles after protocol changes and keep README guidance aligned with the enabled feature.

The open tasks require current full checks, three-browser and CLI-floor evidence, authorised
development-host checks and the user's explicit acceptance. Historical authoring passes do not close
those tasks. Rollback hides the authoring entry points and rebuilds the affected bundles; no
persisted config/spec migration is needed.
