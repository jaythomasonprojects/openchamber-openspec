# Tasks

## 1. Establish panel failure evidence

- [x] 1.1 At the existing `test/panel.test.mjs` fake-host seam, retain replacement-iteration and
      unexpected-request diagnostics and establish guest processing before invoking the retained
      selection. Verify the synchronised cases through current native Windows/macOS CI. Correct test
      ordering only while those cases pass; require a failing synchronised reproduction before
      changing product guards. Under the explicitly accepted historical proof scope, record that the
      original macOS extra-dispatch cause remains unknown rather than claiming retrospective
      attribution. Do not add sleeps or speculative guard machinery.
- [x] 1.2 Correct the label test to expect More before Apply while retaining passive-label/count and
      no-dispatch assertions. Verify the focused existing panel test fails for the obsolete
      expectation before correction and passes afterwards. Do not change product layout or keyboard
      behaviour.

## 2. Bounded Windows npm execution

- [x] 2.1 At the existing `test/service.test.mjs` product-launcher seam, reproduce multiline
      rejection and implement whole-template recognition for pinned cmd-shim 6.0.3/plain Node and
      pinned-current/plain Node specimens, recording exact upstream revisions. Verify
      global/local/linked metadata/bin/shebang identity, exact LF/CRLF and special-character
      arguments, literal injection payloads, sibling/PATH interpreter selection, template-specific
      .JS removal and inherited PATHEXT, and customised-wrapper secure fallback. Retain controlled
      pre-fix product-runner evidence and verify the current native Windows behaviour through CI,
      retaining security-fixed cross-spawn and existing process supervision. Under the explicitly
      accepted historical proof scope, preserve the missing pre-fix native Windows product-run
      evidence as a limit; do not substitute fixture-only or simulated proof for it.
- [x] 2.2 At the same existing service-test seam, pin requested-cwd command selection with
      case-varied PATH keys, relative/empty/quoted entries, PATHEXT precedence, explicit command
      paths and extensionless fallback. Implement selection parity without extension-introduced
      process-wide chdir. Add failing deadline cases and race asynchronous resolution against the
      original absolute deadline: expiry must settle while filesystem work is held, and releasing or
      rejecting it later must not spawn or produce an unhandled rejection. Confirm focused cases
      fail for the expected reason before correction and pass after; retain output-bound,
      operation-failure and termination-cleanup coverage.
- [x] 2.3 Extend the existing installed-launcher test, preserving its workflow name-pattern match,
      to create disposable changes through runOpenSpec and parse metadata for
      multiline/special-character preservation and no injected command execution. Implement any
      remaining launcher correction required by that reproduction. Verify focused native npm and
      independent standalone selection on Windows/macOS, including cleanup; fixture-only success is
      not product-launcher evidence. Record the current native CI results and the explicitly
      accepted historical limit: pre-fix native Windows product rejection was not captured.

## 3. Actionable failures, launch-safe fixtures and review

- [x] 3.1 At the existing service and panel fake-host seams, add failing cases for trusted
      unsupported pre-spawn rejection across the runner, creation adapter and HTTP handling, then
      implement the narrow distinction from uncertain outcomes. Verify the existing persistent toast
      preserves the draft, offers alternatives and Settings GitHub reporting guidance, and never
      spawns or retries creation. Verify code strings alone cannot establish pre-spawn proof and
      actual launched, transport and timeout uncertainty still reconcile. Exercise validated
      versions and fixed diagnostic classifications with sensitive sentinels; confirm
      content/hashes, identifiers, arguments, paths, environment values, secrets, wrapper text and
      raw stderr are absent. Document bounded support and reporting in README.md. Rebuild affected
      bundles and verify focused failures before correction and passes afterwards.
- [x] 3.2 Reuse narrow product launch resolution in the existing `test/helpers/openspec.mjs`,
      retaining fixture timeout/output/cleanup handling. At the existing local/shared integration
      and missing-browser harness seams, reproduce the blocked Windows setup then verify the
      intended outcomes after correction without flattening Goals or weakening assertions. Keep
      independent product multiline coverage and record focused commands/results.
- [x] 3.3 Obtain independent review of the launcher/security/error-boundary and panel-test diffs
      against the design and specs. Resolve findings and rerun affected focused checks. Verify
      dependency choices stay bounded, no private cross-spawn API or new reporter is added, and
      tracked bundles match source.

## 4. Single integrated release gate

- [x] 4.1 Against one consolidated, reviewed candidate containing this change,
      `allow-changes-without-a-goal` and `standardise-release-feature-flags`, run the release gate
      once: `npm run check`, the required panel/integration/document suites in Chromium, Firefox and
      WebKit, the local CLI 2.0 floor run (including name-only creation), and strict OpenSpec
      validation. Obtain approval before testing-branch publication, then exercise native
      Windows/macOS CI and inspect exact-revision npm multiline/injection, complete-suite,
      independent standalone and cleanup outcomes. Follow AGENTS.md's temporary-branch process;
      restore permanent workflow triggers before integration and inspect the resulting dev run.
      Update/reinstall, disable and enable the extension in the isolated loopback development host;
      verify More-before-Apply order, name-only/whitespace-only creation, later goal editing and
      cleared-Goal Refresh at normal/narrow widths, unchanged Propose unsent missing-goal guidance,
      and unsupported-launcher error/reporting behaviour where available. Do not create real
      sessions/worktrees without separate approval. Confirm tracked bundles match the candidate and
      record commands, versions, exact revisions, browser/native/host results and any unavailable
      coverage. Keep this gate unchecked until proved; failed gates require correction and rerun,
      not waived acceptance. This task authorises no tag, release or other publishing. For the
      authorised serializer-only correction, retain the recorded Firefox/WebKit coverage when
      frontend sources/bundles are byte-identical, and rerun the full default local gate and
      affected CLI floor checks.

## Implementation evidence

Environment: Linux, Node 22.22.1, global npm OpenSpec 2.1.0. The documented shared `node_modules`
link was present; no dependency installation or lockfile change was needed.

- `gh run view 46764720303 --log-failed` confirms the prior Windows local/shared fixture failures
  came from cross-spawn's deliberate cmd.exe line-break rejection. The macOS card stale-menu failure
  reports only an extra dispatch count, not its replacement iteration or request.
- The existing label test failed at its Apply-focus assertion before correction. It passes with More
  then Apply, preserving passive labels/counts and no-dispatch assertions.
- Session replacement delivery is awaited at the existing fake-host message seam. Retained
  selections report the replacement and unexpected requests on failure. Both stale-menu cases pass
  on Linux before and after synchronisation. No product guard changed; the native macOS cause and
  acceptance remain unproved.
- The new recognised-template product-runner test failed with `CLI_UNAVAILABLE` before resolution
  support. Both literal pinned templates subsequently preserve LF/CRLF, metacharacters, quotes and
  Unicode through a real native Node process on Linux. This simulated Windows selection is not
  native Windows execution proof.
- Qualification checks cover global/local/linked package identity, bin/shebang mismatches, wrapper
  edits, sibling/PATH selection and child PATHEXT. Legacy `endLocal` restores PATHEXT; the current
  final SET removes `.JS` and includes its trailing space. Native comparison remains pending.
- Independent review found a supplied-env/service-PATHEXT selection mismatch and insufficient
  late-spawn observation. Command selection uses cross-spawn's effective lookup environment;
  interpreter selection uses the template's child environment. A disagreement test pins the service
  PATHEXT precedence. The held-filesystem test observes native/cross-spawn process-launch attempts
  directly for late success and rejection.
- Review also confirmed Node's sorted duplicate child-environment keys can disagree with which's
  last-key PATH selection. Duplicate PATH or PATHEXT casing therefore retains the original secure
  route. The focused qualification case failed before this guard and covers both keys afterwards.
- Independent GPT-6.1 Terra review of the final source and bundle reported no remaining concrete
  safety or behaviour findings. Its final focused qualification, command-selection, rejection,
  deadline and creation-outcome run passed 5/5. Review did not establish native acceptance.
- A controlled negative check removed only the resolution deadline race. The existing service test
  failed with `request must settle before held filesystem work is released`; the race was restored.
  This is regression evidence, not a claimed historical native run.
- Trusted unsupported rejection initially failed the HTTP test with `outcome=unknown`. The runner's
  private in-process proof survives both adapters. A serialised error with the same code, an
  actually launched CLI failure, transport loss and timeout retain unknown-outcome handling.
- The unsupported-launcher panel case confirms one persistent error toast, actionable alternatives
  and Settings/GitHub guidance, retained editable draft, no reconciliation and no automatic retry.
  Safe diagnostic cases exercise fixed classifications, validated/invalid versions and sensitive
  sentinels without exposing request or wrapper content.

Focused commands and results:

```sh
npm run build:service
node --test --test-name-pattern='CLI recognised npm templates|CLI Windows selection|CLI npm qualification|CLI npm command qualification|CLI unsupported pre-spawn|CLI resolution deadline|CLI launches installed|CLI preserves argument|CLI bounds|creation distinguishes|creation timeout' test/service.test.mjs
# 11 passed, including installed product LF/CRLF metadata and literal-injection coverage.
node --test --test-name-pattern='board card labels fit|More retains launch guards|unsupported launcher uses|creation no-match|uncertain creation' test/panel.test.mjs
# 8 passed in Chromium on Linux.
npm run build
node --test --test-name-pattern='compiled panel reads and creates' test/integration.test.mjs
# 2 passed: local and shared planning, retaining multiline fixture Goals.
node --test test/harness.test.mjs
# 5 passed, including missing-browser cleanup, timeout and output bounds.
npm run lint
npm run typecheck
npx prettier --check src/service/cli.ts src/service/openspec.ts src/service/http.ts src/service.ts test/service.test.mjs test/panel.test.mjs test/helpers/openspec.mjs README.md
# Passed.
```

The installable service bundle contains the implementation. Panel/status rebuilds contain only
shared-worktree dependency-path comment changes, not product UI changes. A repeated `npm run build`
and SHA-256 comparison confirmed all three generated bundles were reproducible in this worktree.

Unchecked native tasks retain their required Windows/macOS, independent standalone and cleanup
evidence. Task 4.1 remains the single consolidated release gate, including strict spec validation,
CLI floor, browser matrix, native CI and isolated-host acceptance. Nothing was pushed or published.

## Combined integration evidence

The main-checkout integration combines optional-goal commit
`197847f5afc3daf1593bbced44128c2356944a38` and native-launcher commit
`a6a667059aae71815823e2338a5dbe8f700ca1f1`, preserving both histories from planning base
`36c482224c52df78762ac4dd71cceea15c841890`. The only textual conflict was overlapping service-test
imports; both sets of coverage are retained.

`npm run build` regenerated all three tracked bundles from the combined source in the main checkout,
removing shared-worktree attribution churn rather than hand-merging generated text. No dependency
installation was run.

Focused combined verification on Linux with default Chromium:

```sh
node --test --test-name-pattern='creat|invalid planning links|shared planning scope|CLI recognised npm templates|CLI Windows selection|CLI npm qualification|CLI npm command qualification|CLI unsupported pre-spawn|CLI resolution deadline|CLI launches installed|CLI preserves argument|CLI bounds' test/service.test.mjs
# 24 passed, including three nested subtests; no failures or skips.
node --test --test-name-pattern='creat|propose preserves goals|planning replacement closes|board card labels fit|More retains launch guards|unsupported launcher uses' test/panel.test.mjs
# 22 passed, one existing feature-disabled project-authoring skip; no failures.
node --test test/integration.test.mjs test/harness.test.mjs
# 7 passed: two local/shared integration cases and five harness cases.
npm run lint
npm run typecheck
npx prettier --check src/service/cli.ts src/service/openspec.ts src/service/http.ts src/service.ts src/panel/create-dialog.ts test/service.test.mjs test/panel.test.mjs test/helpers/openspec.mjs README.md
openspec validate allow-changes-without-a-goal --strict --json
openspec validate investigate-native-rc-failures --strict --json
git diff --check HEAD
# All passed; both strict validations returned valid=true with no issues.
```

The combined checks retain blank-goal argument omission, supplied multiline text, required-string
rejection, trusted pre-spawn reporting, uncertain-outcome and context handling. This is focused
integration evidence, not completion of tasks 1.1, 2.1, 2.3, 3.2 or the single release gate 4.1.
Native Windows/macOS, independent native standalone/cleanup, CLI 2.0 floor, full browser matrix and
isolated-host acceptance remain pending. The macOS stale-menu cause remains unproved.

Independent GPT-6.1 Terra integration review found no concrete findings in the combined source/diff
or the interaction between optional Goals and trusted pre-spawn reporting. The reviewer inspected
the reported proof without rerunning checks and retained all release/native coverage limits above.

## Native candidate evidence

The owned temporary branch `ci/v1.3.0-native-checks` was absent from origin before creation. Only
that exact branch was added to the workflow's push filter in workflow-only commit
`f3e47480c0bd2d99fb3ef1beb8b1174af02168ca`; permanent dev/main push and pull-request targets,
matrix, versions and assertions were retained.

First candidate: `f3e47480c0bd2d99fb3ef1beb8b1174af02168ca`, containing integrated source
`6e34bb80ed020bfbd83d67d303927454bcd4e0ca`. Run:
https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46784779252. Both native
jobs passed the installed npm product-launcher step, launcher qualification, local/shared
integration, missing-browser setup cleanup, fixture termination and product timeout/output cleanup.
Each full suite reported 309 passed, one failed and 17 existing feature-disabled skips. Standalone
steps were skipped, not accepted.

- Windows failed the final Explore selection after refreshing a removed goal: Playwright reported
  the selected item detached during its click. A controlled check at the existing fake-host seam
  held summaries, opened Explore, retained its element, released summaries and awaited Refresh
  completion. The retained element was detached. The test waits for the refreshed card goal to be
  hidden before opening the menu.
- macOS failed waiting for New chat after requesting a 20px host font and pressing Enter. The test
  waits for the iframe root's applied 20px font before checking overflow and keyboard activation.
  This establishes the intended test state; it does not prove that delayed typography caused the
  historical timeout.
- Test-only commit `3e88a854d9cfb1812a20899cee562646750814d3` adds those two observable state waits,
  without sleeps, retries, product guards, bundle changes or weakened assertions. Focused Linux
  Chromium checks for both failures, both stale-menu surfaces and labels passed 5/5; Prettier
  passed. Independent `openai/gpt-6.1-terra` review found the two-line fix sound, with no
  correctness or coverage-weakening concerns.

Passing tested candidate: `3e88a854d9cfb1812a20899cee562646750814d3`. Run:
https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46786097884. Both jobs and
every installation/test step succeeded:

- macOS:
  https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46786097884/job/143136318412.
- Windows:
  https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46786097884/job/143136318505.
- Installed npm launcher: 1/1 on each platform, through `runOpenSpec`, asserting global npm
  installation, version/context, exact LF/CRLF Goal metadata with quotes, Unicode and
  metacharacters, and no injected sentinel file in a project path containing spaces and an
  ampersand.
- Full `npm test`: 310 passed, zero failures, zero cancellations and 17 existing feature-disabled
  skips on each platform. Both recognised npm templates, qualification/selection, secure unsupported
  rejection, resolution deadlines, optional-goal cases and the synchronised stale-menu cases passed.
  Both local/shared integrations and all five fixture/harness cases passed, satisfying task 3.2.
- Cleanup: the product-runner output-bound/timeout test passed on both platforms and asserted the
  SIGTERM-ignoring process was absent by PID after supervision. The stalled fixture was force-killed
  and its disposable root removed; missing-Chromium setup released servers. Installed-launcher tests
  also completed disposable-root removal for both npm and standalone. The termination fixture is not
  a claim of killing a real installed OpenSpec during an active mutation.
- Standalone install and launcher: SHA-256-verified pinned archives installed successfully; exact
  `Get-Command` path verification prevented npm fallback. The product test asserted standalone scope
  and passed the same LF/CRLF metadata/injection/context coverage, 1/1 per platform.

Workflow environment: Node 24.22.3, npm 11.19.1, OpenSpec npm/standalone 2.1.0, default Chromium.
`npm ci` used the unchanged lockfile: cross-spawn 7.1.0, Playwright 1.63.0 and SDK 2.7.3. Commands
used: `gh run list`, `gh run watch --exit-status`,
`gh run view --json jobs,headSha,url,status,conclusion`, `gh run view --log-failed` and
`gh run view --log` for both exact revisions. Full logs, job JSON and the controlled Explore check
are retained under `/tmp/opencode/native-ci-<run-id>*` and
`/tmp/opencode/native-explore-controlled-red.log` in the verification environment.

Workflow-only commit `69ca349` restores permanent dev/main triggers byte-for-byte against the
integration base. It was not branch-CI-tested: the passing SHA above includes the temporary push
filter, and the restoration changes only that filter. Product source and tracked bundles remain
identical to the integrated base; the only tested implementation follow-up is the two-line test fix.

Task 1.1 retains its historical stale-menu iteration/request and causal-evidence limit: synchronised
native cases pass, but the original extra dispatch was not retrospectively identified. Tasks 2.1 and
2.3 have passing native post-fix evidence; their requested pre-fix native Windows product-launcher
rejection was not captured by these runs (the earlier recorded native rejection was in fixture
setup). They remain unchecked rather than treating fixture-only or simulated pre-fix proof as native
product proof.

Task 4.1 remains unchecked. These two-change native candidates do not include the queued feature
flags work and do not replace the full local/browser matrix, CLI 2.0 floor, isolated-host acceptance
or resulting dev-run checks. No dev/main push, tag, release, archive/spec sync, dependency install
in the shared worktree, real host session or real worktree acceptance action was performed.

## Three-change local release evidence

The main checkout fast-forwarded cleanly from `e63a9d88b01c4e6ba5613a2476b58ae80ba9f8f1` to accepted
feature-flag commit `ef8109243714a87f399ca13755a01209c12eb831`. This candidate contains all three
1.3.0 changes, including the native test-state waits. `npm run build` regenerated the tracked
bundles in the main checkout rather than merging generated text. The regeneration changes only
dependency-path attribution relative to that accepted commit.

Linux verification used Node 22.22.1, npm 9.2.0, OpenSpec 2.1.0 and locked Playwright 1.63.0. No
shared dependency install, lockfile edit, workflow edit or version change was made.

```sh
npm run check
# 337 tests: 284 passed, 53 named feature skips, no failures or cancellations.
OPENSPEC_TEST_BROWSER=firefox node --test test/panel.test.mjs test/integration.test.mjs test/document.test.mjs
# 237 tests: 184 passed, 53 named feature skips, no failures or cancellations.
npx playwright install firefox webkit
```

The default Chromium run includes panel, integration and document coverage. Firefox completed the
same three suites. Each browser's 53 skips comprises 17 Project authoring cases, 34 Work Status
cases and two Work Status integration subtests. Both integration parents and their read-only Project
checks run. Skips do not accept the disabled implementations.

Native Linux WebKit failed to start because `libevent-2.1.so.7` was unavailable: 176 launch failures
and 51 feature skips, not acceptance evidence. The documented Docker replacement used
`mcr.microsoft.com/playwright:v1.63.0-noble`, Node 24.20.0, an isolated checkout copy at
`/tmp/opencode/release-130-webkit-copy`, `HOME=/tmp/release-home`, its own `npm ci`, isolated
OpenSpec 2.1.0 and `npm run build`. Inside that container:

```sh
OPENSPEC_TEST_BROWSER=webkit node --test test/panel.test.mjs test/integration.test.mjs test/document.test.mjs
# 237 tests: 184 passed, 53 named feature skips, no failures or cancellations.
```

The CLI floor used an isolated global-prefix install, not the shared dependency tree:

```sh
npm install --global --prefix /tmp/opencode/release-130-cli-floor-global --no-audit --no-fund @fission-ai/openspec@2.0.0
PATH=/tmp/opencode/release-130-cli-floor-global/bin:$PATH openspec version --json
# version 2.0.0; install.packageManager=npm; install.scope=global.
PATH=/tmp/opencode/release-130-cli-floor-global/bin:$PATH OPENSPEC_TEST_INSTALL=npm node --test test/service.test.mjs test/integration.test.mjs test/harness.test.mjs
# 92 tests: 90 passed, two Work Status subtest skips, no failures or cancellations.
```

This includes real-CLI name-only/whitespace-only scaffolds with absent goals, installed-product
LF/CRLF metadata and literal-injection checks, both local/shared integrations and fixture cleanup.
The first floor attempt used a local-prefix install with the global-npm assertion selected: 89
passed, one installation-scope assertion failed, two skipped. The corrected global-prefix run above
retains the assertion and passes; no test or product change was needed.

All three changes passed `openspec validate <change> --strict --json` with no issues.
`git diff --check` passed. Full logs are under `/tmp/opencode/release-130-*`.

The three main-checkout bundle SHA-256 values, unchanged by the full gate's final rebuild, are:

- `panel/main.js`: `e07c49895e3174c2c750c99d1a7baa51f0e914d8b3ad6942e233c58259c349ef`
- `panel/status.js`: `c8b13b123ed5de49b1fae7330dca6822e6cee6de16e72255308acebfcf083c00`
- `service/main.js`: `34cb4312edb55fd6d3759089e935d4610edb128a5e9c57931b32a61cdb0f27fa`

Independent `openai/gpt-6.1-terra` integration review found no material findings and matched all
three bundles byte-for-byte using in-memory esbuild. Its proof review confirmed the recorded
Chromium, WebKit and corrected floor totals, retaining the distinction between executed commands and
the context that test logs alone do not print.

Task 4.1 remains unchecked pending completed host acceptance, the final three-change native CI and
resulting dev-run evidence. Tasks 1.1, 2.1 and 2.3 retain their recorded historical causal/pre-fix
evidence gaps. This local gate does not retrospectively establish the original macOS stale-menu
cause or pre-fix native Windows product rejection.

An additional loopback-host probe found an unresolved existing Goal-clearing defect. Creating with
no Goal and adding one later both passed, but clearing a saved Goal writes `goal: ""` through
`src/service/openspec.ts`'s unconditional metadata assignment. The next Refresh cannot read that
change: both CLI 2.0.0 and 2.1.0 reject the empty metadata string with `change_error`, `too_small`
at `goal`. The live failure and direct CLI results are retained in
`/tmp/opencode/release-130-host-followup-final.log` and
`/tmp/opencode/release-130-clear-goal-cli20.json` / `release-130-clear-goal-cli21.json`. The
affected metadata-writing code is unchanged by these three changes. This is not a passing clear-goal
scenario or a resolved compatibility diagnosis. Only the owned disposable fixture's invalid empty
field was removed to restore its original valid missing-goal state for independent prompt
verification. No product fix or acceptance waiver was made; release needs a decision on this
finding. Independent Terra review classified it as a high-impact pre-existing defect and recommended
keeping it an explicit release-blocking risk until that decision.

The loopback host used OpenChamber 2.7.3, Node 24.23.0 and CLI 2.0.0, installed `/extension`, and
completed Disable/Enable with Enabled confirmed. Name-only creation and adding its Goal passed at
620px guest width. Whitespace-only creation and adding its Goal passed at 300px through the host's
sidebar/Expand panel controls. A prepared disposable Ready change has More before Apply. The actual
unsent Propose composer text preserves existing decisions, establishes a Goal only when absent and
asks for clarification when unclear. No real session, submitted message or worktree was created.
Host contribution/chooser/read-only checks and their limits are recorded in
`../2026-12-02-standardise-release-feature-flags/tasks.md`.

The successful paths are recorded in `/tmp/opencode/release-130-host-creation-final.log` and
`release-130-host-accepted-paths.log`; the original normal-width creation is in
`release-130-host-creation.log`. A genuine Windows unsupported-launcher host check is unavailable in
this Linux host; the passing runner/fake-host safety and reporting checks remain its evidence. Live
activity transitions were not established from the existing disposable sessions, and no new real
session was authorised to produce them. The stopped host's volumes and existing workspace content
were retained. These limits and the Goal-clearing finding keep host acceptance incomplete.

Final independent Terra evidence review found no additional material overclaim in the three task
records or completed host log. It confirmed that the unsent prompt is proved, live activity states
are not, and the Goal-clearing defect needs an explicit release decision. This is evidence review,
not release approval. A final `npm run build` reproduced all three hashes above; strict validation
of all three changes and `git diff --check` passed after recording the findings.

## Corrected cleared-Goal candidate

The user authorised fixing the existing cleared-Goal serializer defect before release. The
`allow-changes-without-a-goal` proposal, design and tasks were extended before implementation; the
existing empty-Goal metadata capability contract did not need a delta. The source correction only
deletes the already-trimmed empty Goal key instead of writing an invalid scalar. It does not alter
editing UI, prompts, context/uncertainty handling, write safeguards, dependencies or CLI floor.
Detailed bounded pre-fix metadata/request evidence and both-version red/green results are recorded
in that change's tasks, not waived or replaced by fixture repair.

On the corrected backend candidate, with Node 22.22.1, npm 9.2.0 and CLI 2.1.0:

```sh
npm run check
# 339 tests: 286 passed, 53 named feature skips, no failures or cancellations.
PATH=/tmp/opencode/release-130-cli-floor-global/bin:$PATH OPENSPEC_TEST_INSTALL=npm node --test test/service.test.mjs
# Verified global npm CLI 2.0.0: 83 passed, no failures or skips.
```

The two new real-CLI metadata subtests account for the full gate's increase from 337 to 339 tests.
They prove empty/whitespace clearing, null/absent semantics, comments and unrelated metadata
preservation, status readability and later editing. Focused service cases pass 28/28 on each CLI
version; affected panel cases pass 30 with one named Project authoring skip. Logs are
`/tmp/opencode/clear-goal-full-check.log`, `clear-goal-floor-service.log`,
`clear-goal-green-cli{20,21}.log` and `clear-goal-panel-focused.log`.

The normal and narrow loopback-host checks reinstalled and restarted the extension and passed
clear-to-Refresh plus later editing at 1056px/300px guest widths. The saved Goal key is absent after
clearing, the service returns null, and both CLI versions accept the actual cleared metadata.
Independent Terra source/proof review reports no material findings in the corrected scope. The
earlier Goal-clearing release finding is corrected with real-CLI and host proof, not left
unresolved. This correction does not scan or automatically repair existing invalid metadata.

Firefox and Docker WebKit were not rerun for this backend-only correction. Their prior 184-pass,
53-skip runs remain attributed to pre-correction candidate source `ef810924` and evidence commit
`6017f34`.
`git diff 6017f34 -- panel/main.js panel/status.js src/panel src/contracts.ts src/service/http.ts`
is empty. Both frontend bundle hashes above are unchanged. The corrected service bundle hash is
`9cfa1a17dad157b43609da961551320e84b2a94bdab68a29c606f897ccd0bea6`. The corrected full Chromium gate
and affected real CLI floor checks cover the changed boundary.

Task 4.1 remains unchecked for final exact-candidate native CI, the resulting dev run and live
eligible activity evidence. Tasks 1.1, 2.1 and 2.3 retain their historical causal/pre-fix evidence
gaps. No new native run, publication, tag/version change, real session/worktree or submitted message
was performed. The loopback host is stopped with its volumes and workspace preserved.

A repeated `npm run build` reproduced all three corrected-candidate bundle hashes byte-for-byte. All
three strict change validations and `git diff --check` passed after the evidence update. Terra's
final eight-file source/bundle/planning-record review found no material findings and retained the
release limits above; it is not release approval.

## Final three-change native acceptance

The complete corrected candidate source is `1c9a48f7f47169a30dd2d674a71873457a260286`, including
optional Goals, all three false release flags and the authorised cleared-Goal serializer correction.
The owned branch `ci/v1.3.0-final-checks` was absent from origin before publication. Workflow-only
commit `c3a6ef87983cbb7e6ddcc95bafc91ee1acba5bfb` added only that exact branch to the push filter.
Permanent dev/main push and pull-request rules, matrix, locked versions, coverage and assertions
were retained.

Exact tested SHA: `c3a6ef87983cbb7e6ddcc95bafc91ee1acba5bfb`. Run:
https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46796572947. The run and
both jobs succeeded, with every setup, installation, test and post-job step successful:

- Windows:
  https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46796572947/job/143172038248.
- macOS:
  https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46796572947/job/143172038677.
- Each installed npm launcher step passed 1/1, with zero failures or skips.
- Each full `npm test` reported 339 tests: 286 passed, 53 named feature-disabled skips, zero
  failures, cancellations or todos. The skips are 17 Project authoring cases, 34 Work Status panel
  cases and two Work Status integration subtests. They do not accept enabled implementations.
- Each SHA-256-verified standalone installation and independently selected standalone product
  launcher step passed. The launcher test passed 1/1, with zero failures or skips.

The npm and standalone steps invoke `runOpenSpec`, assert the expected installation scope, create
disposable changes in a path with spaces and an ampersand, compare exact LF/CRLF Goal metadata
containing quotes, Unicode and shell metacharacters, reject injected sentinel-file execution, check
context and complete disposable-root cleanup. Standalone's exact `Get-Command` application path is
checked before the test, preventing npm fallback. These are installed product-launcher results, not
fixture-only success.

Both complete suites passed the recognised npm templates, global/local/linked qualification,
interpreter/PATHEXT/command selection, secure unsupported fallback, trusted pre-spawn versus unknown
mutation outcomes, deadline and no-late-spawn cases. Both passed product argument/operation-failure,
stdout/stderr bounds and timeout supervision, including the absent PID assertion for the
SIGTERM-ignoring process. All five harness cases passed, including stalled-fixture force-kill and
root removal, fixture output bounds and missing-Chromium server cleanup. This is not a claim of
terminating a real installed OpenSpec during an active mutation.

Both synchronised stale-menu surfaces, More-before-Apply, optional-goal creation/context cases,
empty and whitespace-only cleared-Goal real-CLI subtests, unconditional raw/SDK manifest guard,
release hidden-state/read-only checks, active shared activity/session-link safety cases and both
local/shared integration parents passed. Only their Work Status subtests were skipped. No feature
was enabled for verification.

Runner versions were Node 24.22.3 and npm 11.19.1, with pinned npm/standalone OpenSpec 2.1.0 and
default Chromium. `npm ci` used the unchanged lockfile, including cross-spawn 7.1.0, Playwright
1.63.0 and SDK 2.7.3. No shared local dependency install was performed. Commands used were
`git ls-remote --heads`, `gh run list`, background `gh run watch --exit-status`,
`gh run view --json jobs,headSha,url,status,conclusion`, `gh run view --log` and
`gh run view --log-failed` (empty). Full logs and final job JSON are saved as
`/tmp/opencode/final-native-ci-46796572947.log` and
`/tmp/opencode/final-native-ci-46796572947-jobs.json`.

No source, test, bundle or dependency correction was needed, so there is no new source-fix commit or
additional source-review verdict. The existing independent Terra source/proof reviews remain
attributed to their recorded candidates. Workflow-only commit `5248dd1` restored permanent dev/main
triggers byte-for-byte. Before this evidence edit, `git diff 1c9a48f HEAD` was empty, including all
source and tracked bundles. The restored revision was not branch-CI-tested, because its permanent
triggers exclude the testing branch. Do not describe it as the tested SHA.

After saving the successful proof, `git push origin --delete ci/v1.3.0-final-checks` succeeded and
`git ls-remote --heads origin refs/heads/ci/v1.3.0-final-checks` returned no match. The local branch
and worktree are retained for integration. Integrate the evidence commit only, excluding the two
workflow-only commits; its resulting workflow has no diff from the source base.

At this native-CI checkpoint, tasks 1.1, 2.1 and 2.3 remained unchecked for their recorded
historical causal/pre-fix evidence gaps, not for a failing final post-fix native run. Feature-flag
task 3.2 remains distinct and unchecked for live eligible activity evidence. Task 4.1 remains
unchecked for that live evidence and the resulting dev run; release versioning/publication and any
required decisions on the historical gaps remain with the release lead. No dev/main push,
version/tag/Release, spec sync/archive, real host session, submitted message or worktree acceptance
action was performed.

## Accepted historical proof scope

I chose **Record historical limits** after reviewing the final current-candidate CI:

> The CI is all we have so I'm trusting that to test Windows and Mac. That's all we've got

Tasks 1.1, 2.1 and 2.3 are complete against the explicitly revised scope: synchronised current
Windows/macOS regression cases, native npm/independently selected standalone product transport,
injection/qualification/deadline/no-late-spawn and cleanup checks passed in run `46796572947`. This
accepts CI as the available native-platform evidence; it does not require physical machines or
further retrospective proof.

The original macOS extra-dispatch iteration/request and cause remain unknown. A pre-fix native
Windows product-launcher rejection was not captured: the recorded Windows pre-fix failure was
fixture setup, and controlled product-runner red evidence is not a native historical product run. No
evidence has been invented or relabelled. The design/task wording retains these limits while
removing the requirement to reconstruct them. Current product/security contracts, test assertions
and the final CI requirement are unchanged.

The shared gate 4.1 remains unchecked for outstanding live acceptance and the resulting dev run.
This decision authorises no versioning, tag, push, Release, archive or spec sync.

The separately authorised live activity attempt stopped at a read-only model-availability check. The
isolated host offers no `openai/gpt-6.1-terra`; its model picker search returned No models found. No
default/alternative model ran, and zero real sessions or prompts were created/submitted. The host is
stopped. Feature-flag task 3.2 records the precise blocker; it and shared gate 4.1 remain unchecked.
Accepted retrospective limits do not replace this still-required live evidence.

The subsequent single authorised DeepSeek attempt created one owned session and submitted one
harmless prompt, but its message metadata reported provider status 401. It did not establish the
required board/change-view activity, activation or no-Refresh transition evidence. No retry or
source fix was made. Feature-flag task 3.2 records the non-sensitive model/session/count evidence
and approved container teardown with volumes retained. Shared gate 4.1 remains unchecked for live
acceptance and the resulting dev run; the already accepted historical CI scope is unchanged.

Bounded follow-up diagnosis proved working DNS/TLS/HTTP models access inside the owned container and
runtime-key inheritance into managed OpenCode. Its native provider selects a saved key account
before the environment connection; a credential-value read was refused with 403 and not bypassed. No
unknown account was changed and no conditional retry was spent. Task 3.2 records the remaining
approval boundary and own-host teardown. Gate 4.1 remains unchecked.

The explicitly approved local DeepSeek disconnect succeeded through normal account management,
leaving the native environment connection selected. The one authorised retry in the same owned
session completed successfully, bringing total usage to one session and two prompts. Both views
observed genuine SDK running/completed states, but no matching change item or visible activity
control. Feature-flag task 3.2 records this remaining integration gap and teardown; gate 4.1 remains
unchecked. No product fix or additional prompt was attempted.

The separately authorised corrected fixture used one public SDK linkage write, verified the exact
persisted scoped item before Send, then used one additional prompt in the same owned session. Both
real views proved visible accessible activity, correct-session handoff and completion hiding the
control without Refresh. Feature-flag task 3.2 is complete; total usage is one session and three
prompts. The earlier missing candidate items were a composer-reference fixture error, not an
established product regression. Product files are unchanged. Shared gate 4.1 remains unchecked
pending the resulting dev run; accepted historical CI limits are unchanged.

## Completed consolidated gate

Task 4.1 is complete using the retained local/browser/CLI-floor and loopback-host evidence above,
the completed live activity proof in `../2026-12-02-standardise-release-feature-flags/tasks.md`, and
the resulting `dev` run
https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46818056967, attempt 2.
That run succeeded on the unchanged released `v1.3.0-rc.3` revision
`b68b039bfec041979101b5eb9d7b7c1b3ac71240`: both native Windows and macOS jobs passed the installed
npm launcher, complete suite and independently selected standalone launcher steps. This closes the
resulting-dev-run requirement after the release commit; it does not change that commit or its tag.

The first rc.3 attempt's macOS `tab selection reuses scoped reads` assertion failed with two reads
against an expected zero. A bounded controlled check reproduced a test-baseline request-delivery
race; a temporary readiness barrier passed all six cases. No repository correction was applied. The
successful unchanged-revision rerun is current CI evidence, not a product-fix claim or proof that
every intermittent failure is resolved.

The original macOS extra-dispatch cause remains unknown, and pre-fix native Windows product-runner
rejection was not captured. The accepted historical limits still apply. Firefox and Docker WebKit
retain their recorded pre-serializer-correction attribution; no new browser or host run is claimed.
The genuine Windows unsupported-launcher host check remains unavailable on the Linux host, with
runner/fake-host coverage retained. The release is a prerelease, not stable 1.3.0 acceptance.
