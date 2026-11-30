# Tasks

## Scope and completion

This change covers the implemented Board, Change, Settings and read-only Project redesign.
`add-board-filtering` owns the unfinished Filter feature. `project-actions-for-config-and-specs`
owns config/spec authoring and its re-enable verification. Neither feature is a completion
dependency of this redesign.

Implementation and verification are complete. The user explicitly confirmed that the redesign is
verified, deployed and installed, and requested completion and archiving. Task 3.1 records that
confirmation; this archive pass does not claim a new deployment or test run. Superseded review
rounds remain retired rather than individually accepted.

## 1. Recorded implementation

- [x] 1.1 Provide the isolated Docker development host, matched host/SDK pins and loopback/LAN
      safeguards. The recorded Compose, authentication and unsafe-bind checks support the original
      host task; setup and shutdown instructions are in AGENTS.md.
- [x] 1.2 Implement shared fixed bars, inner scrolling, sentence-case controls, responsive footers,
      retained search and saved stage-collapse state. Existing panel coverage verifies placement,
      scrolling, search/collapse restoration, storage failures and hidden Filter entry points.
- [x] 1.3 Implement the Archived section and read-only archived documents. Existing service,
      contracts and panel coverage verifies listing isolation, containment, excluded active counts
      and absence of editing, deletion and workflow controls.
- [x] 1.4 Implement per-stage workflow split controls, current-chat drafts and guarded new-chat and
      worktree destinations. Existing fake-host panel coverage verifies prompts, attachments,
      routing, collision and partial outcomes, keyboard dismissal and stale-context rejection.
- [x] 1.5 Implement canonical Goal/Labels editing, Small Model generation and live session icons.
      Existing service/contracts/panel coverage verifies metadata preservation, reconciliation,
      retained drafts/caret/chip focus, activity precedence and updates without board reloads.
- [x] 1.6 Implement the Project caret, stacked properties, shared read-only Config/Specs panels and
      Settings-only setup. Existing panel/service/integration coverage verifies lazy retained reads,
      planning-context replacement, absent-root recovery and `init --tools opencode` safeguards.
      Setup's exact command was verified with CLI 2.0 and 2.1 in isolated projects and homes.
- [x] 1.7 Implement Settings tooltips, telemetry and About, shared banners/toasts and usage
      guidance. Existing tests verify preference propagation, failed/unknown telemetry writes, exact
      update command display without installation, native fields and context guards.
- [x] 1.8 Complete the recorded presentation and regression corrections: uncapped Goal, sticky tabs
      after Labels, initial Goal visibility, fallback Tasks retention, empty Labels re-entry,
      retained chip focus and contained archived-document margins. Existing panel and integration
      regressions include the recorded RED-then-GREEN cases.

## 2. Recorded combined verification

- [x] 2.1 Rebuild all three installable bundles and complete the recorded static, Chromium, Firefox,
      Docker WebKit and CLI-floor checks. See Consolidated verification below for candidate evidence
      and limits. These results establish automated coverage, not current user acceptance.

## 3. Current-candidate acceptance

- [x] 3.1 Deploy the matching candidate following AGENTS.md and obtain the user's explicit
      confirmation of the redesign. Record the candidate identity, reviewed criteria and any gaps: -
      Board, Change and Project fixed bars, single 16px header gap, retained focus/scroll and
      sentence-case actions, without recasing literal names, labels, files, commands or prompts. -
      Change title/Copy/activity/stage order, uncapped Goal and spare focused row, tap/keyboard
      Labels editing, suggestions, Escape re-entry and retained chip Remove focus. - Goal → Labels →
      sticky tabs → document/tasks order; first-entry Goal visibility and
      loaded/loading/short/archived document reachability at desktop, 390px and 360×640. - Stable
      active/idle card titles, incomplete-only artefact captions, taskless progress omission and
      SDK-default progress captions shared with Tasks and Work Status. - Native stacked fields,
      label-row wands/GitHub controls, Settings switches/About/Close, Project skills-only guidance,
      read-only Config before counted Specs and Refresh recovery. - Board/Change timestamps hidden
      up to 640px and restored above it; all stage workflows and destination menus reachable with
      native touch heights and keyboard focus. - Absent-root alert and Settings-only setup;
      confirmation names OpenCode skills and possible account-wide installation. Inspecting the
      confirmation does not authorise setup in a live project. Preserve broken-root refusal and
      original-context reconciliation.

## Consolidated verification

Current acceptance: the user confirmed that verification, deployment and installation are complete
and authorised archiving both redesigns. No installed version/hash was separately supplied, and no
deployment, browser, model or session checks were repeated for this confirmation.

These are retained records from implementation, not tests rerun by the checklist consolidation. The
detailed feedback-round history is available in this file at commit `f074592`.

- Latest recorded default Chromium checks, locally and in Docker: 278 passed with 17 deliberate
  Project-authoring skips, plus static gates and all three bundle builds.
- Locked Playwright 1.63.0 Noble Docker image with isolated HOME and OpenSpec 2.1.0: WebKit panel
  181 passed with 17 authoring skips, integration 2/2 and document 6/6. CLI 2.0 WebKit integration
  passed 2/2. This resolves the earlier local `libevent-2.1.so.7` launch blocker.
- WebKit exposed collapsed archived-document margins hiding the heading behind sticky tabs. The
  existing regression failed before `display: flow-root` and passed afterwards; all three WebKit
  suites passed with the fix. Goal remained uncapped.
- Latest recorded affected Firefox checks passed 5/5. The preceding full Firefox panel passed 179
  with 17 authoring skips; sequential integration and document suites passed 2/2 and 6/6.
- CLI 2.0 service passed 70/70; the preceding service/contracts/integration matrix passed 81/81.
  Setup checks with CLI 2.0 and 2.1 isolated inherited home/data/agent locations and found no writes
  outside their disposable destinations.
- All three changes passed strict validation. Recorded builds reproduced the installable bundles.
  Historical runtime and full dependency audits reported no vulnerabilities at their checkpoints.
- Historical development-host evidence covers fresh/update installation, model re-approval,
  Disable/Enable, settings, archives, metadata edits, read-only Project views, session activity,
  planning replacement and guarded workflow destinations. Six fixture sessions exercised change,
  config and specs launches. These checks do not accept later rebuilt candidates.
- Real Small Model Goal/Labels generation passed with two wand requests, persisted canonical values
  and restored fixture metadata. Physical-phone behaviour was not separately established; narrow
  touch checks used coarse-pointer emulation. Failed/retrying session states were covered by
  deterministic tests rather than manufactured live.
- The ordinary fresh rootless path worked; the exact reported native-host closure was not
  reproduced. Retained Project/Change rootless recovery has RED-then-GREEN panel/integration
  evidence. Earlier snapshot availability limits conclusions about older feedback rounds.
- Owned verification hosts were stopped and disposable resources cleaned up after the recorded
  checks. Repeating session/worktree creation requires fresh user authorisation.

## Superseded review gates

The current acceptance task consolidates former manual tasks 11.1 through 23.4 and 25.3, retaining
their applicable review criteria. Property-grid/top-aligned-column criteria and frozen-candidate
instructions are superseded by the stacked SDK fields and current specs. Their removal is not
acceptance of those historical candidates.

Former task 24.2, finishing and reviewing Filter before enabling it, belongs to
`add-board-filtering`. Read-only Project presentation is reviewed here; config/spec authoring and
restoration of its skipped coverage remain in `project-actions-for-config-and-specs`.

## Workflow follow-up

- Archive with task 3.1 explicitly confirmed by the user.
- Keep Filter and Project authoring disabled until their own changes satisfy their review gates.
