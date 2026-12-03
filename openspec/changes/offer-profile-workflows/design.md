# Design

## Context

See proposal.md for motivation and PR #14's status. Current code that shapes the approach:

- `skills()` in `src/service/openspec.ts` scans project and account skill folders on each board
  load; PR #14 adds `profile: { name, workflows } | null` to that `/project/skills` reply from
  `openspec config list --json`, plus the panel's `availableWorkflows`/`stageWorkflows` rule.
- Settings already writes OpenSpec's global config: the telemetry route runs
  `openspec config set telemetry.enabled` and reads `config list`. `http.ts`'s checked runner marks
  `new change`, `init` and `config set` as mutations for uncertain-outcome handling.
- Project's top alert is `mountAlert` over the SDK banner, which accepts an `action` button.
  `skillGuidance` builds today's missing-skills text, plus the flag-hidden custom config skill note.
- `.field-group` is a one-column grid; `.card-grid` already flows cards into
  `repeat(auto-fill, minmax(min(100%, 260px), 1fr))`. Dialogs are capped at 440px.
- Tooltips are `title` attributes set by `tooltip()`; the Tooltips preference removes them.
- OpenSpec behaviour observed with disposable homes: CLI 2.0 keeps skills in the project only and
  fails `openspec update` outside a project; 2.1+ installs skills for the account by default and
  refreshes them from a project's `openspec update`; 2.3 stops a project with its own skills from
  touching the account's. `update --dry-run --json` exists from 2.0. With no tools configured,
  `update` installs nothing and its dry run reports no changes. Neither a zero exit status nor an
  empty dry run proves that expected skills are installed.

## Goals / Non-Goals

**Goals:** adopt PR #14's availability rule unchanged; let users add optional workflows to the core
six and update skills from the panel using OpenSpec's own commands; distinguish saved configuration
from verified installation; one compact field layout rule.

**Non-goals:** a Sync button in Settings, choosing project or account skill location, editing
`openspec/config.yaml`, installing or upgrading the CLI, a confirmation dialog for Apply,
initialising an existing root to repair skills, backups or rollback of skill updates, CLI-internal
preflight, new release flags, Work Status, or polling.

## Decisions

- **One change.** It supersedes the removed `explore-skill-management` idea. Both halves target
  1.4.0 and touch the same specs; separate changes would add PR #14's Project `Workflows` property
  and missing-skills wording in one and remove them in the other. The PR's same-path planning files
  resolve against this plan; its checked tasks are not local evidence.
- **Profile read.** Keep PR #14's `/project/skills` profile for the board, including core meaning
  `CORE_WORKFLOWS` and the null fallback when the CLI rejects the read. Settings reads the profile
  when it opens by extending the reply of its existing telemetry/config read, which already runs
  `config list`, so opening Settings adds no process. Setup visibility uses only the board's
  confirmed absent-root state, never a missing-skills result.
- **Profile write.** A new private `/settings/workflows` route runs
  `openspec config set workflows '<JSON array>'` then `openspec config set profile <core|custom>`,
  core when the set equals OpenSpec's core six. Rejected: the interactive `config profile` picker
  (needs a TTY) and editing `config.json` directly (the CLI owns its path and format).
- **Settings draft is not the saved profile.** Display the six core workflows checked and disabled
  plus the saved optional selection. Compare that draft with the actual saved effective workflow
  set, not a core-normalised copy: an external custom profile missing core enables Apply even
  without a checkbox edit. Opening and closing Settings writes nothing. The board keeps using the
  actual profile-or-installed union, stage fallback and dispatch guards until a write changes it.
- **Apply runs `openspec update` in the current project.** It covers every supported CLI: on 2.0 the
  project holds the skills, on 2.1+ a project using account skills refreshes them too. Rejected:
  running it from the home folder, which fails on 2.0 and without account skills. On 2.3 a project
  with its own skills leaves account skills untouched; other projects then show the sync alert.
  Without a usable root, the route saves the profile only. The reply reports `saved` and the update
  result separately. After update, a fresh installed-skills read must confirm the expected workflows
  before claiming they were installed; missing skills or a failed verification are not success. The
  panel can report "saved, but skills were not updated" without undoing the profile.
- **Mutation tracking.** Add `update` without `--dry-run` to the checked runner's mutation list. A
  timeout after dispatch is an uncertain outcome: the panel re-reads profile and skills and never
  repeats Apply, Sync or setup. A view re-open or Refresh replaces reads, not the captured scope's
  pending write: its completion must still invalidate pre-write observations. A failed profile save
  retains the submitted selection when the fresh effective profile does not match it, and keeps the
  CLI's error message. Profile reads, telemetry writes and workflow writes keep independent pending
  state; an earlier read or a closed and reopened view cannot settle a later mutation.
  Reconciliation must settle before deciding whether to retain a failed submitted selection.
- **Sync check.** A new private `/project/skills-check` route runs
  `openspec update --dry-run --json` in the project. Decode only `changes[].path`, `notes[].code`
  and `failures[].message`. Out of sync when `changes` is non-empty or a note has code
  `global-skills`; non-empty `failures` or malformed used fields fail the read. Unknown note codes
  are ignored. The dry run cannot name account skills it would add, so its update summary states
  locations and project file counts; missing skill names come from installed-skills discovery. The
  check runs when Project opens, with its other lazy reads, rather than on every board load: only
  Project shows it.
- **Alert precedence.** In a usable root, zero installed OpenSpec skills or a partially missing
  expected set offers Sync regardless of an empty dry run; otherwise the dry run decides whether
  skills need updating. Compare missing workflows with the actual effective profile, not Settings'
  core-inclusive draft. The flag-hidden custom config skill note keeps its text and joins the same
  alert. `skillGuidance`'s fixed core-skills text and PR #14's `workflowsText`/`Workflows` field are
  dropped.
- **Sync** posts to a private `/project/sync` route that runs `openspec update` in the project. A
  fresh installed-skills read verifies the result before a success outcome. If no tools or skills
  are configured and update installs nothing, explain that limitation and retain missing-skills
  guidance with Sync available. Never fall back to `init`; no CLI-internal preflight is needed.
- **Re-read after writes.** Apply and Sync re-read `/project/skills` for the current context and
  discard Project's dry-run result without reloading the board listing. Initial absent-root setup
  still loads the new board and its skills. Retain AGENTS.md's board-load constraint, with no
  polling or additional listing revalidation.
- **Use the listed project root.** Skill discovery scans that root without another CLI process;
  update and its dry run execute there. Discovery includes every selectable workflow's skill, so a
  profile containing only Onboard or Sync is not mistaken for an unconfigured installation.
- **Setup only for an absent root.** Keep the existing absent-root confirmation and service refusal
  checks, including broken links and context changes. `init --tools opencode` is not a missing-skill
  repair path. A selected folder below an existing root must not create another scaffold. Post-setup
  missing-skills guidance points to Project Sync and its installation limitation, without changing
  the saved profile.
- **Workflow picker.** SDK `mountCheckbox` per workflow, in the CLI picker's order and names.
  Tooltip text comes from the CLI picker's descriptions, except Fast-forward ("Create all of a
  change's planning artefacts in one go") and Continue ("Create a change's next planning artefact"),
  whose CLI text does not match what the board's prompts do. Core workflows stay checked and
  disabled independently of Archive; optional checkboxes stay selectable. Apply compares sets, not
  order, against the actual saved effective set.
- **Columns.** `.field-group` takes `repeat(auto-fit, minmax(min(100%, 260px), 1fr))` with
  `align-items: start`, matching `.card-grid`. The picker uses its own grid with a rem-based minimum
  sized to its longest label, so larger text reduces columns instead of truncating. Check that the
  Goal field's auto-sizing still measures correctly at column width.

## Risks / Trade-offs

- [Apply changes account configuration, and Apply and Sync can change skills used by other projects]
  → the section text says so; Apply itself is the confirmation, as agreed.
- [Update cannot install skills when no tools or skills are configured] → report the limitation
  after a fresh installed-skills read, keep missing-skills guidance and never initialise an existing
  root as a fallback.
- [Descriptions are hover-only, so phones and Tooltips-off users lose them] → accepted when choosing
  tooltips; labels are the CLI's own names.
- [The dry-run JSON is not a documented contract] → decode only used fields and fail fast; checked
  on 2.0.0 and 2.1.0, recheck on 2.3.0 and the 2.0 floor during acceptance.
- [`openspec update` can be slow] → the existing request deadline applies; a late reply is treated
  as an uncertain outcome.
- [Real CLI tests could alter the developer's profile] → service and integration tests use
  disposable `HOME`/`XDG_CONFIG_HOME`, as PR #14 does.

## Migration Plan

Integrate PR #14 first, then layer the settings, sync and layout work. Rebuild panel, status and
service bundles together because private replies change. No manifest, permission, dependency or
user-data migration. Profiles and skills users change remain OpenSpec configuration that the CLI
manages; the extension does not back up or roll back those writes.
