# Tasks

## WebKit Docker verification

The locked Playwright 1.63.0 Noble image ran a checkout copy with an isolated HOME and OpenSpec
2.1.0. WebKit panel passed 181 tests with 17 deliberate authoring skips; integration passed 2/2 and
document passed 6/6. CLI 2.0 WebKit integration also passed 2/2. Docker and local default Chromium
full checks each passed 278 tests with 17 skips, all static gates and bundle builds. Affected
Firefox regressions passed 5/5.

WebKit first exposed a real archived-document layout defect: collapsed document margins added scroll
range that hid the heading behind sticky tabs at maximum scroll. The existing test failed before
`display: flow-root` contained those margins and passed afterwards, without changing tests or
capping Goal. All three WebKit suites passed again with the fix.

This completes automated task 10.3. It does not complete matching-bundle deployment, individual
manual reviews or deferred authoring/Filter work. The earlier local library blocker below is
historical; no host dependency installation was needed.

## 1.3.0 OpenCode setup

This supersedes the earlier no-tool setup criterion in task 7.3. Keep the existing path/context
checks, confirmation, final context check and uncertain-write reconciliation.

- [x] 25.1 Change only the setup tools argument to `opencode` and its confirmation copy. Check the
      exact command against CLI 2.0 and 2.1 in disposable projects/homes and record all written
      files.
- [x] 25.2 Verify installed skills and unchanged refusal/reconciliation safeguards through the
      existing service/panel tests, then include the rebuilt service and panel in the final matrix.
- [ ] 25.3 Deploy the matching candidate and lead-check the updated confirmation, including its
      account-wide installation caveat. This validation does not run setup against a live project.

## 1.3.0 release scope and validation

Round eleven was deployed and lead-checked before validation was authorised. The release is an
incremental 1.3.0 step, not the complete redesign. Filter is not mounted while `SHOW_BOARD_FILTER`
is false in `src/panel/release-features.ts`; historical implementation checks below do not mark the
deferred filter feature ready for release.

- [x] 24.1 Verify the hidden Filter entry point and retained search/collapse controls in the release
      candidate. Record the full Chromium check, sequential Firefox suites and CLI-floor evidence.
- [ ] 24.2 Finish and review Filter before enabling `SHOW_BOARD_FILTER`; this remains outside 1.3.0.
- [x] 24.3 Verify first Change entry keeps Goal visible before selecting a real artefact, plus
      loaded/unloaded tab-switch alignment and fallback Tasks retention after explicit Refresh.
      Record RED-then-GREEN evidence for the initial-entry and fallback-Tasks fixes.
- [x] 24.4 Pin empty Labels re-entry after Escape with RED-then-GREEN evidence. Retain native focus,
      canonical values, suggestion/chip handling and no-write cancellation in the existing suite.
- [x] 24.5 Pin absent-root recovery from retained Project/Change views with RED-then-GREEN coverage,
      clear the obsolete planning context and verify the board alert and Settings setup action.
      Cover initial rootless loading and recovery through the real local/shared integration seam.

The reviewed RC passed the full check with 276 tests and 17 explicit authoring skips; Firefox panel
passed 179 tests with 17 skips. The earlier sequential Firefox integration and document runs passed
2/2 and 6/6. CLI 2.0 service passed 70/70; the preceding service/contracts/integration matrix passed
81/81. Setup's exact command passed with CLI 2.0 and 2.1 in disposable projects/homes; their skill
locations differ and the confirmation discloses possible account-wide installation. Both setup tests
isolate inherited home/data/agent directories; the outside-destination probe found no new files or
directories after the fix. All three affected changes passed strict validation.

The rebuilt candidate still needs deployment and lead review, including setup confirmation. The
earlier local WebKit launch failed before app execution because `libevent-2.1.so.7` was missing; the
Docker verification above resolves that automated gap. Historical manual gates below are not fresh
acceptance of these rebuilt bundles.

The later lead approval and explicitly authorised validation supersede the build-only restrictions
of earlier feedback rounds. Completed automated gates below are supported by the existing panel,
service, contracts and integration suites. Manual review items remain unchecked where there is no
individual sign-off; a passing automated test is not substituted for that sign-off.

Precommit verification passed 277 tests with 17 authoring skips, plus lint, formatting, typecheck
and all bundle builds. The four affected panel tests passed in Chromium and Firefox; the expanded
real local/shared integration tests passed 2/2 in Chromium, Firefox and on CLI 2.0. The rootless
Project case failed before context invalidation and passed afterwards; the same GREEN covers Change
and initial rootless loading. The ordinary fresh rootless path was already working; the exact
reported native-host closure was not reproduced. Before-round-7b and before-round-8 snapshots both
lacked the invalidation, so the round-8 setup move did not introduce that retained-view defect. The
requested earlier pre-feedback snapshot was unavailable, limiting conclusions about older rounds.

## Round-eleven sentence-case gate

- [ ] 23.1 Manually review all extension-owned action labels, menus, tooltips and accessible names
      across Board, Change, Project, Settings, dialogs and Work Status. Check Apply/Verify/Update/
      Explore/Propose/Archive, utilities, In progress, confirmations and the phone Archive all icon.
- [ ] 23.2 Confirm names, chips/suggestions, filenames, code, commands, prompts and protocol/storage
      identifiers retain their exact spelling, with lowercase action ids separate from display text.
      Existing sentence-case controls and label-data choices need no recasing.
- [x] 23.3 After approval, adapt existing accessible-name/copy assertions and run agreed
      regressions.
- [ ] 23.4 Manually review the shared single 16px Project/Board gap and switching from mid-scroll to
      loading/short Change files. Confirm the CSS panel minimum keeps sticky tabs reachable, without
      post-load re-scrolling, focus loss, footer changes or loss of the uncapped Goal.

## Round-ten spacing and artefact-caption gate

- [ ] 22.1 Manually review Board/Change at 390px and desktop: one 16px header-to-content gap,
      unchanged native row heights, Labels-to-tabs spacing, sticky tabs flush at top 0, fixed footer
      and uncapped long-goal reachability.
- [ ] 22.2 Compare only the card artefact caption adopting the SDK progress-label class/default: no
      custom caption size, with goal/stale text, SDK progress and Tasks tab label unchanged. Confirm
      prior keyboard/focus and tab-order behaviour remains.
- [x] 22.3 After approval, adapt existing assertions and run agreed regressions.

## Round-nine order correction gate

- [ ] 21.1 Manually review title → Goal → Labels → tabs → file/task order at 360×640 with an
      uncapped long goal and one shared scroller. Confirm fixed title/footer, sticky opaque tabs
      while reading, unchanged chip-focus retention and no extra horizontal toolbar inset.
- [x] 21.2 After approval, cover tablist outside tabpanel, reciprocal ARIA links, selected tab
      focus, first-view Goal position, later-tab file start and ordinary-render scroll retention in
      the existing suite.

## Round-nine review regression gate

- [x] 20.1 After approval, add targeted coverage in the existing suite for a several-hundred-
      character Goal at 360×640, unfocused/focused and archived: full content remains scrollable,
      title/footer stay visible, tabs follow Labels and stick above files, and every document is
      reachable. Cover metadata remaining available after a document refresh failure. Do not
      introduce a goal cap.
- [x] 20.2 After approval, add targeted chip-focus coverage: Tab to Remove before editing, deliver
      ordinary activity/metadata updates with unchanged labels/state, and retain the same focused
      button. Keep add/remove, label changes and real disabled-state transitions working.
- [ ] 20.3 Manually review the uncapped Goal and retained-chip-focus fixes in the matching rebuilt
      candidate. The authorised automated checks do not substitute for this manual sign-off.

## Round-nine final feedback review gate

- [ ] 19.1 Manually review the heading-free Settings setup button, still shown only for the existing
      absent-root condition, with the current OpenCode-skills confirmation and unchanged safeguards.
- [ ] 19.2 Manually review cards with incomplete/complete artefacts and positive/zero tasks: omit
      complete artefact counts, taskless progress and `No tasks yet`. Compare card, Work Status and
      Tasks-tab text/percentages at the SDK caption default with no custom text size.
- [ ] 19.3 Manually review tap-to-reveal Labels with existing/no chips, keyboard Tab, Escape then
      typing, empty blur and saves. Confirm caret, label/chip geometry, remove/suggestion/create
      controls, read-only/pending states and focus restoration. No extra plus button is introduced.
- [x] 19.4 After approval, adapt existing assertions and run agreed regressions.

## Round-eight setup placement and narrow footer gate

- [ ] 18.1 Manually review the absent-root board's shared native top alert and Settings-only Project
      setup button. Confirm no setup affordance for configured/broken roots or no project, and that
      Settings closes before the current setup confirmation, with retained context guards, recovery
      and refresh.
- [ ] 18.2 Manually review Board/Change footer times hidden up to 640px and restored above it
      without new reads. Check every stage at 360px, including all three workflow buttons, native
      touch heights, keyboard focus and destination menus. Check narrow desktop panels as well as
      touch.
- [x] 18.3 After approval, adapt existing assertions and run agreed regressions.

## Round-7b stable card-title review gate

- [ ] 17.1 Manually compare active and idle cards: title and native small activity button centred,
      button flush with the percentage/progress content edge, identical wrapping and card height
      across activity changes, including long titles and coarse pointers. Confirm invisible slots
      cannot receive focus and accessible session navigation is retained.
- [x] 17.2 After approval, adapt affected existing assertions and run agreed regressions.

## Round-seven title and archived-card review gate

- [ ] 16.1 Manually review title/Copy/activity ordering with the stage badge fixed at the far right
      through activity changes, plus one task caption and no empty artefact line on archives.
- [x] 16.2 After approval, adapt affected existing panel assertions and run regressions.

## Round-six Layout A review gate

- [ ] 15.1 Manually inspect New change-default stacked Goal/Labels fields, label-row wands, native
      Settings switches, disabled About/Project fields, label-row GitHub buttons and ghost Close.
      Confirm natural Goal content, focus-only spare row, chips/Add label/suggestions, archived
      read-only state and unchanged save/reconciliation behaviour.
- [x] 15.2 After approval, adapt affected assertions and run tests or validation.

Earlier manual review gates below retain their unchecked state; Layout A replaces their
property-grid presentation criteria.

## Round-five manual review gate

- [ ] 14.1 Manually inspect default stacked SDK metadata fields and label-row actions, Goal
      content/focus sizing and Labels rows, Project-only skills guidance, Board/Change refresh
      times, consistent caret/back colour and Project Config before Specs with retained
      document/scroll.
- [x] 14.2 After approval, adapt affected assertions and run tests or validation, including the
      scoped read-only config document protocol and safe paths.

## Round-four manual review gate

- [ ] 13.1 Manually inspect the candidate's standard SDK label-row buttons and stacked fields,
      two-row Labels field and naturally sized Goal with a spare visual row on focus. Chip behaviour
      and save protections remain unchanged.
- [x] 13.2 After approval, adapt affected assertions and run tests or validation.

## Round-three manual review gate

- [ ] 12.1 Manually inspect the candidate: default stacked SDK fields, unbroken label words, native
      toast feedback with skills/version-only banners, focused Goal growth and spare row, Labels
      input padding, delete/refresh/absolute-time footer, and Project's counted Specs tab with the
      shared Change document panel.
- [x] 12.2 After approval, adapt affected assertions and run tests or validation. Preserve
      Enter/Escape/blur, caret/focus, original-context uncertain-write reconciliation, read-only
      archives and Project retained-read guards.

Seams agreed with the user: panel behaviour through the fake SDK host in `test/panel.test.mjs`,
extended for each new SDK call; service behaviour in `test/service.test.mjs`, with the real CLI only
for new CLI output on disposable roots or homes; protocol shapes in `test/contracts.test.mjs`. No
new test files or helpers. Build the bundle a test reads first:
`npm run build:panel && node --test --test-name-pattern='<pattern>' test/panel.test.mjs`,
`npm run build:service && node --test --test-name-pattern='<pattern>' test/service.test.mjs`, and
`node --test test/contracts.test.mjs`. Run only the focused tests until group 9. Build controls with
SDK components and default variants, as design.md's Host-native controls describes; add custom CSS
only for layout, wrapping and joining a workflow button to its arrow.

## 1. Docker development host

- [x] 1.1 Copy `dev-host/` from `v2`, pin OpenSpec 2.0.0, add `compose.lan.yaml` from design.md, and
      add `dev-host/workspace/` to `.gitignore`. Add a Development host section to AGENTS.md (start,
      install `/extension`, rebuild, LAN mode with a password, stop) and point Live-host checks at
      it. Verify: `docker compose config` publishes only `127.0.0.1`; LAN mode without
      `DEV_HOST_UI_PASSWORD` fails before starting; LAN mode with a password starts, and a request
      to the host's LAN address is refused without the password and succeeds with it; OpenChamber
      started on `0.0.0.0` without a password or the override refuses to serve.

## 2. Shared bars and the search row

- [x] 2.1 Build the layout shell from design.md and mount the board and change view in it. At the
      fake-host seam, pin that both bars stay in place while a long board and a long document scroll
      and that board scroll position survives Refresh; update the existing
      `presentation page fills short boards and preserves long board and detail scrolling` test for
      inner scrolling. Verify the focused panel tests pass.
- [x] 2.2 Move board controls: project name and counts in the top bar; search, `collapse all` and
      `expand all` in the search row; Filter is not mounted while its release flag is false.
      Settings, help and icon-only refresh at the bottom left; `archive all` then `new change` at
      the bottom right. At the panel seam, pin placement, absence of Filter, that help keeps its
      quickstart behaviour, and icon-only `archive all` at 390px with its accessible name. Verify
      the focused panel tests pass.
- [x] 2.3 Move change view refresh and a red, icon-only delete to the bottom left. At the panel
      seam, pin placement, the `Delete change` accessible name, that delete still opens its
      confirmation, and the 12px spacing on every bottom bar (generalising the existing footer
      test). Verify the focused panel tests pass.

## 3. Collapsible sections and saved state

- [x] 3.1 Make each stage heading a disclosure control with `aria-expanded`, add `collapse all` and
      `expand all`, and save state in `host.storage` under the hashed key from design.md, read once
      on context entry. Extend the fake host with storage. At the panel seam, pin toggling, both
      buttons including Archived, the defaults, that Refresh keeps state without a storage read,
      restore after switching projects and back, a key within 128 characters for a project whose
      paths exceed 128 characters, ignoring a stored value for a different project or root, and that
      a storage failure leaves the board usable. Verify the focused panel tests pass.
- [x] 3.2 Match search on name, goal and labels, and show sections with matches expanded without
      changing saved state. At the panel seam, pin a label match, a collapsed section opening for a
      match, and its return to collapsed when search clears. Verify the focused panel tests pass.

## 4. Archived changes

- [x] 4.1 Add the archived listing read (`list --archived` plus archived `.openspec.yaml`) and its
      contract shape. At the service seam with the real CLI, pin decoding of an archived change with
      a goal and labels, and `BAD_CLI_OUTPUT` for malformed output; in the contracts tests, pin the
      shape. Verify the focused service and contracts tests pass.
- [x] 4.2 Run it in parallel with each board load and render the Archived section after Complete
      with read-only cards, excluded from counts and `archive all`, with its own error and retry. At
      the panel seam, pin the default collapsed state and count, read-only cards, the excluded
      counts, and that active sections load when the archived read fails. Verify the focused panel
      tests pass.
- [x] 4.3 Add the archived document routes from design.md and open archived cards in a read-only
      change view (documents only, `tasks.md` as a document, refresh only in the bottom bar). At the
      service seam, pin listing and reading an archived document and rejecting a name absent from
      the listing; at the panel seam, pin the read-only view with no wand, editing, delete, session
      icon or workflow buttons. Verify the focused service and panel tests pass.

## 5. Workflow buttons and destinations

- [x] 5.1 Replace `primary-action.ts` with the split workflow button and the per-stage workflow
      sets, stage default first on cards and last in the change view. Add the Update prompt and
      Explore for Ready. At the panel seam, pin each stage's buttons and styles, each workflow's
      skill name in its prompt, and that the button itself composes without creating a session.
      Verify the focused panel tests pass.
- [x] 5.2 Add `New chat` and generalise `New worktree` to every workflow with `<change>-<workflow>`
      names (Apply keeps `<change>`). Extend the fake host for `startSession` without a worktree. At
      the panel seam, pin one session per launch with the prompt as first message, the worktree
      names for Apply and Verify, keyboard dismissal, rejection of a stale selection, and no retry
      after an uncertain outcome. Verify the focused panel tests pass.
- [x] 5.3 Attach the change item to the composer for current-chat prompts. Extend the fake host for
      `attach`. At the panel seam, pin that composing attaches one item for the change. Verify the
      focused panel tests pass.

## 6. Skills, session icons and metadata

- [x] 6.1 Add `/project/skills` from design.md and run it with each board load. At the service seam,
      use a disposable project, `HOME` and `XDG_CONFIG_HOME` to pin `project`, `global`, `both`,
      `none` and a missing `openspec-verify-change`. At the panel seam, pin shared top-alert
      guidance without per-button warnings, and that `verify` still composes. Verify the focused
      service and panel tests pass.
- [x] 6.2 Add session icons from design.md on cards and in the change view. Extend the fake host's
      session snapshots with `activity`, `outcome` and `items`. At the panel seam, pin running,
      waiting, failed and idle, the precedence rule, the tooltip and accessible name, opening the
      session, and an update without a board reload. Verify the focused panel tests pass.
- [x] 6.3 Add the `/metadata` route from design.md and its contract shape. At the service seam, pin
      writing `goal` and `affected_areas` while preserving other keys and comments, rejecting an
      archived or unlisted change, and rejecting invalid labels. Verify the focused service and
      contracts tests pass.
- [x] 6.4 Make `Goal` and `Labels` editable properties with wands, declare the `model` capability,
      and extend the fake host for `generate`. At the panel seam, pin the stable wrapping goal edit
      (Enter, blur, Escape), chip add, remove and create with suggestions from active and archived
      labels, generated goal and labels saved without review, the `NO_MODEL` message, and a rejected
      malformed generation. Verify the focused panel tests pass.

## 7. Project page and setup

- [x] 7.1 Add `/project/version` and `/specs` and `/spec` from design.md with their contract shapes.
      At the service seam with the real CLI, pin the version string, ascending spec IDs, reading a
      listed spec and rejecting an unlisted one, and `BAD_CLI_OUTPUT` for malformed output. Verify
      the focused service and contracts tests pass.
- [x] 7.2 Add a separate project-title chevron button and the project page: `Planning root` from the
      listing, `Skills` location with top-alert guidance, Config then Specs using the shared
      document renderer, with specs read on first expand. Authoring controls remain behind their
      release flag. Retain reads per design.md. At the panel seam, pin the properties,
      `No specs yet`, a spec read on expand and reused, a failed spec read with retry, no new reads
      on reopen, fresh reads after Refresh, the page closing on a context change, back keeping
      search and collapse state, that the project-name chevron still navigates, and that hidden
      authoring controls and their config-presence read are absent. Verify the focused panel tests
      pass.
- [x] 7.3 Give `runOpenSpec` the option to omit `--json`, add the `openspec` detail to
      `NO_OPENSPEC_ROOT`, and add `/setup`. At the service seam with the real CLI, pin that the
      option omits the flag within the existing bounds, that setup creates `openspec/` and installs
      OpenCode skills through the CLI, and that setup is refused when `openspec` exists, including a
      dangling link. Verify the focused service tests pass.
- [x] 7.4 Offer `Set up OpenSpec` for `absent`, with the confirmation dialog, reload on success,
      reconciliation of an unknown outcome without a second dispatch, and the missing-skills notice.
      At the panel seam, pin each of these. Verify the focused panel tests pass.

## 8. Settings

- [x] 8.1 Add the settings dialog and the tooltips switch, routing every panel tooltip through one
      helper and saving `settings:tooltips`. At the panel seam, pin opening and Escape, that no
      tooltip shows with the switch off while accessible names stay, and that the choice survives a
      reload. Verify the focused panel tests pass.
- [x] 8.2 Add `/settings/telemetry` and the switch. At the service seam, use a disposable `HOME` to
      pin reading unset as on and writing false and true; at the panel seam, pin the switch
      returning to its previous position on a failed write. Verify the focused service and panel
      tests pass.
- [x] 8.3 Add `/settings/version` and show each available update command. At the service seam, pin
      decoding of a reported update and that the removed install route cannot execute a command. At
      the panel seam, pin both standalone `openspec install` and npm update commands without an
      install request, and the failed-check message. Verify the focused service and panel tests
      pass.
- [x] 8.4 Update README: OpenSpec 2.0 floor, re-approval for `model`, the layout, archived changes,
      the project page, workflow destinations, metadata editing, session icons and settings. Verify
      with `npm run format:check`.

## 9. Release checks

- [x] 9.1 Rebuild installable bundles and run `npm run check`. Run the panel tests in Chromium,
      Firefox and WebKit. Report browser evidence and any coverage that couldn't run.
- [x] 9.2 Live-host check in the Docker host on a project with active, archived and spec content and
      on one without OpenSpec, covering each view, a workflow in each destination, a goal and label
      edit, generation with a Small Model, session icons and settings. Ask the user before checks
      that create sessions or worktrees. Stop verification hosts after the checks. Record the user's
      external-device setup confirmation without requiring a separate host sign-in test. Report what
      was and wasn't verified.

## Approved native consolidation

- [x] 10.1 Consolidate optional native top alerts and shared property/dialog/icon presentation;
      remove per-button skill warnings and Project version reads, retaining prompt and read guards.
- [x] 10.2 Align metadata editors and label-side wands; implement Settings About, version links,
      exact command display and below-value details. Prior proof is baseline only for round two.
- [x] 10.3 Rebuild all three bundles and run focused three-browser regressions and final full
      checks. Earlier consolidated verification below is baseline evidence, not candidate proof.

## Workflow follow-up

- [ ] 11.1 Manually inspect the round-two frozen candidate: unified alerts and inline commands,
      goal-before-label cards, stable wrapping goal editor, removable label chips and create option,
      top-aligned property rows/link column, separate Board caret and shared Project/Change back.
- [x] 11.2 After approval, adapt affected assertions and run focused regressions and validation.

- Review the consolidated 1.3.0 candidate before deciding whether to archive any completed change.

## Consolidated verification

### Native consolidation candidate

- The approved refinements are implemented. Three new regressions failed against the baseline before
  implementation. Focused Chromium passed 23/23; the post-fix run passed 9/9, including the
  unchanged long-goal cap and scrolling assertions, native banner spacing, shared footer geometry
  and all five consolidation cases.
- Final `OPENSPEC_TELEMETRY=0 npm run check` passed all static gates, 286/286 tests and all three
  installable builds. Affected Firefox coverage passed 31/31.
- At this checkpoint WebKit was environment-blocked before app execution: `webkit-2359` could not
  load `libevent-2.1.so.7`. The earlier extracted-library directory is absent. Its WPE wrapper
  replaces `LD_LIBRARY_PATH`; no app or system dependency change has been made. The user requested
  stopping further tests to provide manual feedback. Task 10.3 was deferred at that checkpoint. That
  attempt recorded launch failures, not passing app assertions; the later authorised Docker
  verification above supplies the completed candidate coverage.
- Both parent-owned read-only reviews report no concrete findings; neither reran tests. Native-host
  remeasurement remains separately owned by the parent.
- `validate-change-on-open` is deliberately only the CLI-created `.openspec.yaml`, with no planning
  artefacts or implementation. The three implementation changes pass strict validation.
- Candidate bundle identities, the metadata-only validation placeholder and preservation of both
  original metadata deletions were checked. The verification below describes historical baselines,
  not acceptance of the current candidate.

### Review remediation verified

- Review fixes cover launch feedback, metadata concurrency/reconciliation/context errors, editor
  focus and pointer behaviour, Work Status recovery/loading/accessibility, archived focus,
  activity-button retention, cached alerts and metadata permissions. Fifty affected panel/status
  tests and eighteen service tests pass; focused UI coverage passes in all three browsers.
- Task 8.3 is complete: pinned OpenChamber 2.7.3 has a separate 20-second service proxy timeout.
  After timeout it marks the service failed; a subsequent version recheck can restart that service
  while an installer is active. Extending only HTTP/CLI deadlines does not resolve this. There is no
  supported request-timeout override. The narrow review fix uses the existing Copy command path for
  standalone updates too and removes in-app installation, rather than adding an asynchronous
  updater. Focused proof passed eighteen service tests, nine contracts tests and seven settings
  panel tests. Standalone/npm command copying performs no mutation; the removed install route
  returns 404 with zero CLI calls. Telemetry's unknown-write reconciliation remains covered. The
  provisional longer HTTP/CLI timeouts were removed.
- Task 9.1 is complete. All three changes have all implementation tasks checked (58/58). Initial
  integration failures used the old unqualified board-link selector; that selector is corrected and
  both integration cases pass in Chromium, Firefox and WebKit.
- The copy-only candidate passed final `OPENSPEC_TELEMETRY=0 npm run check` (282/282 tests and all
  static/build gates), Firefox (193/193), WebKit (193/193) and OpenSpec 2.0
  service/contracts/integration (81/81). The browser runs use
  `node --test test/panel.test.mjs test/integration.test.mjs test/document.test.mjs` with
  `OPENSPEC_TEST_BROWSER`; WebKit used extracted system libraries available for that run. The native
  pinned-host check copied exactly the actual CLI-reported update command without any
  installer/model/session/worktree request. All owned verification hosts were stopped and the new
  host's data removed; baseline state was preserved.
- A concurrent CLI-floor run exposed a 60 ms recovery budget in the new queue test and an existing
  subprocess-output startup timing limit. Only the new queue test's timing was widened, preserving
  all expiry, recovery and cleanup assertions; three focused cases and twelve concurrent cases pass.
  Sequential final full and CLI-floor checks passed. Application hashes are unchanged.
- The first Firefox run reached 152 successful cases before its overall 600-second command limit,
  with no assertion failure. The complete 193/193 rerun used a 1,200-second limit and the same
  application bundles. Earlier broad live evidence remains baseline evidence; the separate native
  copy smoke verifies the review-corrected candidate.

### Baseline implementation verification

- `OPENSPEC_TELEMETRY=0 npm run check` passed lint, formatting, typecheck, all 263 tests and the
  three installable bundle builds with OpenSpec 2.1.0.
- OpenSpec 2.0.0 selected explicitly on `PATH`:
  `node --test test/service.test.mjs test/contracts.test.mjs test/integration.test.mjs` passed
  77/77, including both local/shared planning integration cases, project authoring and section
  handoffs. Full `npm run check` also passed 263/263 and all build/static gates on this CLI floor.
- `node --test test/document.test.mjs` passed 6/6 in Chromium, Firefox and WebKit using
  `OPENSPEC_TEST_BROWSER`. WebKit used the extracted system libraries described in the session's
  verification evidence.
- `OPENSPEC_TEST_BROWSER=webkit node --test test/panel.test.mjs test/integration.test.mjs test/document.test.mjs`
  passed 178/178 with extracted system libraries available for that historical run.
- The same three-file command with `OPENSPEC_TEST_BROWSER=firefox` passed 178/178. Each browser
  covered all 170 panel tests, both local/shared integration cases and all six document tests;
  Chromium ran through `npm run check`.
- Independent spec review found a same-root planning-retarget navigation mismatch. Its regression
  failed before the fix and passed in a 16-test focused run; independent recheck closed the finding.
  The Firefox phone-frame teardown harness regression passed six repeated three-test runs after
  reproducing the null-source error; unexpected live-frame and unknown-source messages still fail
  the harness.
- A renewed WebKit run exposed an asynchronous setup-test race. The corrected test holds the
  rootless response, proves no premature setup action/request, releases the response and waits for
  the rendered action. Deterministic red-to-green proof and five WebKit repeats passed, alongside
  six affected tests in each of Chromium and Firefox. Application source and bundle hashes did not
  change.
- A WebKit theme diagnostic proved light root tokens and the correct visible card while the hidden
  retained card still returned cached dark computed styles. The test checks applied tokens and the
  visible detail, then the same card after returning to the board. First-paint assertions remain
  intact. Six WebKit repeats and seven affected tests in each of Chromium and Firefox passed.
- All three implementation changes passed strict OpenSpec validation without issues.
- `openspec validate --all --json` passed 14/14. Existing long-requirement warnings in unchanged
  root specs and an older change prevent repository-wide strict validation from passing.
- `npm audit --omit=dev` reported no vulnerabilities. A separately approved lint-only lock refresh
  updated ESLint and typescript-eslint within the existing manifest ranges and cleared all nine
  development findings. Full `npm audit` reports zero vulnerabilities and `npm run check` passes
  263/263 with the refreshed lock. Runtime entries, other direct development dependencies and
  installable bundle hashes were unchanged by that lint-only refresh.
- Task 9.2 is complete. The user confirmed configuring the Small Model from an external device. A
  repeated Docker-host LAN sign-in is not an extension acceptance requirement. This confirmation
  does not claim a separate password-protected LAN topology was tested. All verification hosts are
  stopped. All three changes completed their initial implementation tasks (58/58); the review
  remediation section above records the final checks.
- Real Small Model goal and labels generation passed on the passwordless loopback Docker host using
  the user-configured DeepSeek V4.1 Flash 1017 (`deepseek/deepseek-flash`). Exactly two wand
  requests completed without retries; both values saved to canonical metadata and persisted after
  reload. The generated goal matched the original goal. Fixture metadata was restored byte-for-byte.
  The disposable container, its three authentication/data volumes and private browser state were
  removed afterwards. All owned verification hosts were stopped; original baseline volumes, archive
  and bundle hashes remained unchanged.
- Live acceptance on OpenChamber 2.7.3 and OpenSpec 2.0.0 passed fresh installation,
  same-registration upgrade with model re-approval, final-bundle identity, Disable/Enable and
  service readiness. Work Status task 7.2 passed tracking persistence, explicit empty state,
  completed-turn refresh, row/menu/strip, shared tooltips, rail selection and shared dialogue
  cancellation. Its 320px touch check used a real host iframe with coarse-pointer emulation, not a
  physical phone.
- Six real fixture sessions proved New chat and New worktree first-message submission for change,
  config and specs workflows. Current-chat actions remained unsent. Board, archived documents,
  manual metadata edits, project/spec views, settings, planning-identity replacement, fixed bars and
  setup reconciliation passed live checks. Live session-icon checks are recorded below; automated
  coverage is not relabelled as live proof.
- The historical live checks ended with owned hosts stopped, original baseline volumes preserved and
  the separate fresh host/volumes removed. Installed bundle hashes matched that automated candidate.
  Those results support historical project task 4.3, Work Status task 7.2 and foundation task 9.2
  sign-off, with the coverage limits above; they do not accept later feedback bundles.
- Additional real-host session-icon smoke passed seven checks: green running icons on card/detail,
  named controls opening the correct session, a real question's yellow waiting state taking priority
  over another running session, and removal on completed/idle turns without board reads. The host
  stopped afterwards with its volumes, storage identity, grants and candidate hashes preserved.
  Failed/retrying states were not manufactured live; their deterministic tests remain separate.
