# Native macOS CI investigation

Unscheduled CI investigation. The user deferred the unresolved macOS and Windows risks from RC2 and
requested a fix before the following release, without assigning a future version. Experiments stayed
parked through RC2. After RC2 the user reopened the investigation to reproduce the failures on
GitHub Actions and prove a fix; see [Native reproduction after RC2](#native-reproduction-after-rc2).
Release authorisation is handled separately.

## Native reproduction after RC2

Evidence for section 4 of `tasks.md` is in `evidence/native/`. Summaries are JSON derived from the
job metadata and full job logs; the logs are retained as `.log.gz`.

### Clean reproduction

[Run 47274867506](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47274867506)
on temporary branch `ci/flaky-macos-repro`, revision `a28608eaacf47d804a5475e235483035f4d795e4`. It
differs from `dev` `dc144d1` only in `.github/workflows/verify.yml`: a five-attempt matrix per
platform and, on macOS, 20 further invocations of the unchanged workflow-menu test. Summary:
`evidence/native/clean-repro-a28608e.json`.

- Every normal `npm test` passed on all ten jobs (366 passed, 0 failed, 53 skipped), as did the npm
  and standalone launcher checks. No `ERR_NO_BUFFER_SPACE` occurred on Windows.
- 6 of the 100 focused macOS invocations failed, at least one in each of the five macOS jobs, with
  two signatures in the same test:
  - 4 × `locator.press: Timeout 30000ms exceeded` waiting for the `New chat` menuitem at
    `test/panel.test.mjs:13104` (jobs `144846066163` repeat 8, `144846065759` repeat 20,
    `144846066194` repeats 7 and 13). In repeat 13 the locator resolved the item, then reported
    "element was detached from the DOM" during the press: the menu closed just after opening.
  - 2 × `28 !== 44` touch-target height at `test/panel.test.mjs:13086` (jobs `144846066228` repeat
    6, `144846066137` repeat 4). The clean log does not identify the width or the pointer media
    state.

Linux runs of the same test passed, including 12 concurrent local invocations.

### Normal-suite reproduction

[Run 47277828615](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47277828615),
revision `4623a1ba05623e48b124675e4557a7e5ab2028cc` (unchanged `dc144d1` code; workflow only), ran
`npm test` four times on each of five macOS jobs. Logs and the two real failure extracts:
`evidence/native/baseline-normal/`.

- All five standard runs passed (366 passed, 0 failed, 53 skipped), as did both launcher checks.
- Job `144855822189`, repeat 3: the unchanged workflow-menu test failed inside `npm test` with
  `locator.waitFor: Timeout 30000ms exceeded` waiting for the `New chat` menuitem to be visible,
  `test/panel.test.mjs:13103`.
- Job `144855822189`, repeat 2: "coarse narrow typography retains targets, split joins, scrolling
  tabs and document ends" failed at `board/320/14` (`test/panel.test.mjs:1365`): every listed button
  was 28 px tall and the `Search changes` input 32 px, in its touch context. Earlier detail checks
  on the same page had passed, and no media or style state was captured. This is the touch-geometry
  signature in a second test.
- Every repeat also failed `CLI launches installed OpenSpec…` (`test/service.test.mjs:2712`,
  `null !== 'npm'`); 13 repeats failed only that. This is a workflow artefact: the repeat step ran
  after the standalone CLI was prepended to `PATH`, while the job still expected the npm install. It
  affects only that launcher test, not the panel tests; the candidate proof runs its repeats before
  the standalone install.

This reproduces the named test inside an unfiltered `npm test` (419 tests: 364 passed, 2 failed, 53
skipped), after Enter and before any Escape attempt. Touch or mouse iteration and resize timing were
not logged for that invocation. The menu test uses only the fake SDK host, so the launcher artefact
does not reach it, but system load is not claimed to match a standard run. The run is neither a
clean whole-suite baseline nor candidate acceptance: none of the five failed jobs or 15 failed
repeats count as menu failures beyond repeat 3.

### Probed native capture

Temporary branch `ci/flaky-macos-probe` adds a diagnostic probe to the workflow-menu test only. In
the panel frame it records trusted resize, scroll, focus, pointer and key events, menu and item
identities, and the call stack of every removal of the open menu, an ancestor or an item. Node-side
phase marks use the same epoch clock without extra browser calls. Failed iterations write the
record; the probe changes no action, assertion or timeout.

- [Run 47275794437](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47275794437),
  `64b286b539d50fd986e54562931d0b59fa14069a`: 23 of 240 focused invocations failed across six macOS
  jobs. Summary and failed records: `evidence/native/probe-v2/`.
- [Run 47276298093](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47276298093),
  `695a361`, adds pointer media, DPR and screen tracking and samples the button's height, pointer
  media and computed sizing in the original height evaluation: 18 of 240 failed. Summary and failed
  records: `evidence/native/probe-v4/`.
- All 12 normal suites and both launcher checks passed in these runs.

Every one of the 39 probed menu failures has the same order: Enter opens the `Run Apply in` popup,
then the panel's trusted 360×700 `resize` arrives 1–22 ms later and the SDK's `onResize` removes the
same popup (`onResize` → `close` → `popup.remove`). There is no Escape keydown, item replacement or
page error before that removal. In 21 the menu never became visible to the test (`locator.waitFor`
timeout); in the others the test saw it, then the press found it gone or detached (`locator.press`
timeout). A passing record shows the opposite order: Escape closed the menu before the same late
resize arrived. The resize comes from the test's own `setViewportSize(360)`; its delivery lagged the
call by 10–12 ms (median), up to about 150 ms, so the failure depends on whether that lag outlasts
the test's next steps. Upstream, SDK 2.7.3 closes menus on any window resize, which is ordinary
behaviour; the defect is the test opening the menu before its own resize has arrived.

These records directly explain the clean menu signatures (the visibility and Escape timeouts). They
do not prove that every historical, untraced failure had this cause.

Two v2 failures were `28 !== 44` at the first touch step (1076 px), before any menu opened. In one,
no 1076 resize had been recorded by the failure snapshot; in the other, it had been recorded by
then. Neither trace timestamps the original height reading, so its order relative to the resize is
unknown. In v4, 714 touch samples were all 44 px with `pointer: coarse` true and `min-height: 44px`,
including 89 taken while the step's resize was still pending, and no pointer media changed. No
failing same-evaluation sample has been captured, so the geometry cause is unproven.

### Controlled red and green

`evidence/native/forced/make_forced_menu.py` generates a disposable copy of the test. It pins the
host iframe at its previous pixel width across `setViewportSize(360)` and unpins it at a chosen
point, so the panel receives its genuine 360×700 resize late. Actions and assertions are unchanged.
Local Linux Chromium, logs in `evidence/native/forced/logs.tar.gz`:

- Resize withheld until the menu opens or 300 ms pass: unchanged `dc144d1` test failed 10 of 10 (8
  `waitFor`, 2 `press` timeouts); corrected `be7b6ff` test passed 10 of 10, each recording the
  360×700 resize before the menu opened.
- Released after Enter: unchanged test fails with the `waitFor` signature. Released after the menu
  is visible: unchanged test fails with the `press` signature.
- Released 300 ms after the change: the unchanged test passes, without recording the 360×700 resize
  on either page, because it finishes while the pinned panel is still 640 px wide. This is not red
  evidence.

These are forced regressions at the observed origin, not native observations or frequency evidence.
The pin delays the panel's size as well as its resize event, whereas natively the panel can already
measure 360 px before the late dispatch. Failed red logs do not record the release reason.

### Correction

`be7b6ff` records panel resizes from the host page before the first viewport change, then waits
after each `setViewportSize` until the panel has received that step's own resize. Each wait is
bounded by Playwright's default timeout. In this fixture the recorder exists before any change and
each step moves to a distinct size from the 1280×720 default, so no step's event can be missed; it
is not a guarantee against other resizes or platform events. Assertions, timeouts and the Enter →
visible → Escape sequence are unchanged.

### Corrected menu on native runners (Playwright 1.63, CLI 2.1.0)

[Run 47282955090](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47282955090),
revision `c82185efdf74d584db11dd6a64381e6ab239059f`: candidate `c10ff7f` (code identical to
`be7b6ff`) plus a workflow-only commit. Each macOS job ran `npm test`, two more normal suites before
the standalone install, both launchers and 40 focused workflow-menu invocations. Summary and logs:
`evidence/native/candidate-c82185e/`.

- macOS, five jobs: all 15 normal suites passed (366 passed, 0 failed, 53 skipped), 0 of 200 focused
  menu invocations failed, and the npm and SHA256-verified standalone launchers passed in every job.
  The unchanged test failed the menu signature 4 times in 100 clean focused invocations on the same
  runner class.
- Windows, five jobs: four passed completely; job `144872736387` failed only its first navigation
  with `ERR_NO_BUFFER_SPACE`, recorded under the Windows investigation.

This predates the CLI 2.1.1 pin and any dependency change, so it is evidence for the menu
correction, not acceptance of the final combined revision.

### Touch geometry (task 4.5)

Matched macOS arms ran the workflow-menu, "coarse narrow typography" and "coarse pointers give every
visible control" tests 40 times per job on four jobs each, with one failure-only diagnostic: the
original first measurement stays the asserted result, and only on mismatch the same evaluation adds
pointer media and `maxTouchPoints` for the panel frame and the host page, computed sizing and one
later re-measure. Logs: `evidence/native/geometry/`.

| Arm                                                                                                               | Menu   | Narrow | Coarse |
| ----------------------------------------------------------------------------------------------------------------- | ------ | ------ | ------ |
| Unchanged `f1df0d2` ([run](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47283258896)) | 12/160 | 2/160  | 0/160  |
| Barrier `153244e` ([run](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47283239134))   | 0/160  | 1/160  | 2/160  |

All 12 unchanged menu failures are the Escape family. Every touch-geometry failure in both arms has
the same sample: on a `hasTouch: true` page, the panel frame and the host page both report
`maxTouchPoints` 0 and no coarse pointer, any coarse pointer or `hover: none`; the panel's and SDK's
coarse rules are present, so buttons take their fine-pointer size (28 px at the default font). The
state persisted 500 ms later. In one coarse page only some views failed, but the local held-listener
control below shows the same views passing after an observed loss with no harness restore, so that
pattern is not evidence of the state alternating. So effective touch emulation was absent in the
browser, and the panel CSS responded correctly. The resize barrier does not change this rate and is
not credited for it.

A first lifecycle control (`b9f82e5`, 240 invocations of the coarse test, with a browser-level
target log) recorded no natural failure. A second control on the barrier arm
([run 47292521439](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47292521439),
`649c201`) added a passive pointer timeline to every touch page and, after an original failing
measurement, one `Emulation.setTouchEmulationEnabled` on the same target through a session that is
never detached. It caught three natural failures, one in each touch test (coarse `board-menu`,
narrow `board/320/14`, menu at 360 px; `rescue-649c201-records.jsonl`):

- each page started with touch emulation in effect (`maxTouchPoints` 1, coarse pointer) in both
  frames, then one change event at the same instant switched both to `maxTouchPoints` 0 and a fine
  pointer;
- the original failing measurement already read `maxTouchPoints` 0 in both frames. Relative to the
  change event it came 2.6 ms before (coarse), 285.0 ms after (narrow) and 55.4 ms before (menu);
- after the diagnostic's 500 ms settle, the reapply returned both frames to `maxTouchPoints` 1,
  coarse pointer and `hover: none`, and the first visible button sampled before and after it (same
  label, connected; not proven the same node, and at 360 px not the button the test measured) to
  `min-height: 44px` and 44 px, in 14–22 ms, with no resize or CSS change.

So Playwright's touch emulation was applied and later lost while the page was open, and restoring it
restores touch styling. What drops it is not established. Locally, detaching a second CDP session
that had set touch emulation resets the page's `hasTouch` emulation (`touch-detach-control*`); that
is a candidate mechanism, not an attribution. An experimental Playwright 1.65.2 arm recorded 0 of
480 but changes the engine and harness together and is not selected.

`472e206` mitigates this in the test harness: every Chromium `hasTouch` page gets one same-target
session, never detached, that reapplies touch emulation when the page's coarse-pointer query reports
the loss, and logs `Restored touch emulation that the browser dropped`. Assertions and measurements
are unchanged. It is event-driven maintenance of the requested device, not a guarantee before each
measurement: in two of the three native failures the measurement already read the loss before the
change event fired, so this listener could not have prevented them. In a local control
(`touch-loss-control.py`, logs in `touch-loss-control-logs.tar.gz`), a loss injected by that detach
mechanism before the coarse sweep, followed in both arms by the same bounded wait of up to 2 s for
touch to return, failed the unchanged test 5 of 5 and passed the corrected test 5 of 5, each with
one restore. That shows the reapply takes effect given time, not that the listener wins an immediate
race.

`6378ebc` corrects it at the measurement: the three evaluations the failures came from
(`smallTouchTargets`, and the workflow-menu footer layout and first-button height) each read
`navigator.maxTouchPoints` once before any geometry. Only if it is 0 and the page has the Chromium
`hasTouch` restore binding do they await one same-target `Emulation.setTouchEmulationEnabled`, then
take the original measurement once. No measured size selects that branch, no action or assertion is
repeated, and nothing polls, sleeps or changes a timeout or threshold; other engines and Chromium
pointer pages have no binding and measure as before. The check runs after earlier test actions, not
before every click or key, and the event listener and the guard can both send the same idempotent
command, so a restore is counted per guard or event, not per page or loss. The original measurement
remains authoritative: a reapplied device can be lost again, and a wrong rectangle on a healthy
touch device still fails.

In a local held-listener control (`held-listener-control.py`, logs in
`held-listener-control-logs.tar.gz`), both arms hold the event listener so it restores nothing, then
inject a loss by the detach mechanism immediately before the original `board-menu` sweep, with no
wait. Without the guard (`8bca1e3`) the first original result failed in 5 of 5 runs (`board-menu`
first, `Project and specs` 36×28) with no restore; with the guard (`6378ebc`) it passed 5 of 5, each
with one restore that only the guard could make. This exercises the shared sweep guard only, not the
two workflow-menu footer evaluations, and it logs the initial `maxTouchPoints` 0 and the absence of
any other restore rather than a continuous capability trace. It does not identify what drops the
emulation natively.

### Final candidate proof

Selected source `5377f85649bea7beccf4de1d2de9f9a6ca724b64`: the resize barrier (`be7b6ff`), the CLI
2.1.1 pins, the Windows loopback mitigation (`d75c659`), the disposable-home isolation (`16b6374`,
`00c28ed`), the touch-emulation listener (`472e206`) and the pre-measurement touch guards
(`6378ebc`), on the locked Playwright 1.63 browsers, with the permanent `dev`/`main` workflow
filters. Evidence: `evidence/final/5377f85/`.

- [Run 47300128680](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680),
  workflow-only child `421ab8c`: all six jobs passed. On Windows (three jobs) and macOS (three jobs)
  the npm 2.1.1 launcher, `npm test`, the SHA256SUMS-verified standalone 2.1.1 install
  (`windows-x64` `d0596470…`, `darwin-arm64` `0cd2c6a5…`) and the standalone launcher passed. The
  macOS jobs also ran two more normal suites, 40 workflow-menu and 40 touch-target invocations each:
  all 12 full suites were 419 tests, 366 passed, 0 failed, 53 skipped; 120 of 120 menu and 120 of
  120 touch invocations passed. No `ERR_NO_BUFFER_SPACE` occurred.
- Two "Restored touch emulation that the browser dropped" lines appeared, both in passing "coarse
  narrow typography" invocations (macOS jobs 1 and 2). The listener and the guards share that
  message, so neither restore is attributed to one path.
- Chromium 153, Firefox 155 and WebKit 26.6 each passed the workflow-menu and guidance tests at this
  exact source, from private locked installs with isolated homes (`ENGINES.md`): engine
  compatibility only.
- The local `npm run check` passed with disposable homes and OpenSpec 2.1.1: 419 tests, 366 passed,
  0 failed, 53 skipped. It started on `5377f85`; HEAD advanced to `4f67081` during the check. That
  commit changed only this README, so the result covers the selected executable inputs. The retained
  local log has SHA-256 `5492f9c1…635b`.

An earlier candidate, `8bca1e3` (without the guards), also passed its native run
([47296060379](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47296060379),
one restore) and three-engine check (`evidence/final/8bca1e3/`). It is a separate record and is not
credited to the selected source.

### Integration on `dev` (task 4.4)

`dev` fast-forwarded to `3ce0d0596274c8ea213d71d3362c814bfd9d70b2`. Only this change's evidence and
documentation differ from `5377f85`; both push and pull-request filters list only `dev` and `main`.
The resulting
[Verify run 47304745825](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47304745825)
passed on
[Windows](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47304745825/job/144944807736)
and
[macOS](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47304745825/job/144944808240).
The six raw logs for the separate selected-source repeat run are in
[`evidence/final/5377f85/jobs/`](evidence/final/5377f85/jobs/).

### Windows first navigation (task 4.3)

Windows jobs intermittently failed a fixture's first `page.goto` with `net::ERR_NO_BUFFER_SPACE`:
jobs `144195701449`, `144206923826` and `144872736387`, the last in the corrected-menu proof. A
native capture (run 47285871710, job `144882276858`) caught one at the original fixture: the server
was listening, Node recorded no accept or HTTP request, and Chromium's NetLog shows
`TCP_CONNECT_ATTEMPT` to that exact loopback endpoint ending with Windows error 10055 (WSAENOBUFS),
then `-176`. The failure is in the browser's connect, before our server.

Upstream reports this signature for Chromium on recent Windows (Playwright #43545) and disables the
`TcpPortRandomizationWin` feature for it (#43605, in Playwright 1.65). `d75c659` backports that one
change to the locked Playwright 1.63 browsers: on Windows Chromium the loopback fixtures launch with
Playwright's default disabled features plus `TcpPortRandomizationWin`, and nothing else differs.

[Run 47290104761](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47290104761):

- The ordinary job at exact `d75c659` (`144896179580`) passed the npm 2.1.1 launcher, the full
  `npm test` (366 passed, 0 failed, 53 skipped) and the checksum-verified standalone 2.1.1 install
  and launcher.
- A balanced ABBA/BAAB comparison on the same Chromium 153.0.8010.12 ran four normal suites per arm,
  916 fresh browser and listener fixtures per arm, with arguments identical except for the feature
  entry. Neither arm failed a navigation, so it shows compatibility, not that the feature fixes our
  failures.

`d75c659` is selected as a compatible backport of upstream's mitigation for the observed signature,
not as a proven cause. Windows reliability is judged from the combined proof and the `dev` run.

Playwright 1.65.2 was evaluated and rejected: Chrome 158 serialises the authored `flex-end` as
`flow-end`, breaking an exact computed-style check, and its Firefox 159 crashes the Settings view
natively on Linux. Its runs are experimental evidence only.

### Setup response (task 3.2)

Full report: `evidence/setup/REPORT.md`, from native driver
[run 47281065960](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47281065960)
on the historical failing tree and on `dc144d1`, each with OpenSpec 2.1.0 and 2.1.1.

- Natural exposure: all 124 first `/setup` requests with OpenSpec 2.1.0 returned 200, and every
  `init --tools opencode` ran a GitHub clone (median about 1 s).
- Controlled failure: with the clone blocked, the first `/setup` returned 504 `CLI_TIMEOUT`, outcome
  `unknown`, with `init` still pending at about 14.8 s inside the 15 s request deadline and `root`
  undefined, the historical signature. This captures the response and shows the dependency on
  GitHub; it is a control, not the cause of job `143250035379`, which stays unattributed.
- OpenSpec 2.1.1 stages the skills locally (upstream #2281, fixed by #2283): 61 of 61 focused first
  setups returned 200 with no git, `init` median 320 ms, and the blocked-clone control passed.
- Correction: `verify.yml` tests OpenSpec 2.1.1 for both the npm and standalone installs. It was
  proposed after local blocked-clone controls at 06:08:36Z and 06:14:33–35Z
  (`evidence/setup/local/`), then entered the candidate as `3787d27` at 06:53:41Z, after the native
  failing controls at 06:40:43Z and 06:41:59Z had confirmed them. The setup test's root,
  installed-skill and physical-path assertions are unchanged, and the archived identity task 2.1 is
  untouched. Standalone 2.1.1 first passed natively on Windows in job `144896179580` at `d75c659`;
  macOS standalone and the final combined revision come from the final combined proof.

`evidence/windows-cli-template-timeout.md` separately classifies a Windows 504 in the npm-template
argument fixture (`test/service.test.mjs:2806`) during an instrumented diagnostic job. It is not the
first `/setup`.

### Guidance and menu tests in three engines (task 2.2)

An independent verifier ran each focused test once per engine from a private `git archive` and
`npm ci`, checking 54 source, dependency and bundle paths against Git before and after building:

- Base `8158839` (code identical to `dc144d1`): the guidance test and its nested child passed in
  Chromium, Firefox and WebKit. Report: `evidence/browsers/base-8158839/REPORT.md`.
- Correction `be7b6ff`: the guidance test (2 passed) and the corrected workflow-menu test (1 passed)
  each passed on first invocation in Chromium 153, Firefox 155 and WebKit 26.6 (locked Playwright
  1.63.0 Noble image for WebKit). Report: `evidence/browsers/correction-be7b6ff/REPORT.md`.

The guidance test body is unchanged from the integrated profile-workflows adaptation except for the
later `openspec-sync-specs` fixture entry; its receipt barriers, retained-read equality and
applied-theme wait are intact. Native macOS and Windows run it only in Chromium, inside normal
`npm test`; native Firefox and WebKit are not covered. This is engine portability at the named
revisions, not whole-feature, native or release acceptance, and a later test or source change needs
a fresh run at that revision.

## RC2 reconciliation

The clean candidate `6580aa40b05430a78817dd60883b750b3c4b185c` retains product source tree
`79f359a90128b55c40336fbfcfe646b7d0474a99`. Its one clean native execution was
[run 47215822365](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47215822365),
attempt 1:

- Windows job `144644943579`: 366 passed, 0 failed, 53 skipped; npm and checksum-verified standalone
  launcher checks passed.
- macOS job `144644943316`: 365 passed, 1 failed, 53 skipped; npm launcher passed, standalone
  installation and launcher skipped after the suite failure. The New chat locator timed out at
  `press("Escape")`, `test/panel.test.mjs:13043`.
- Each platform's 53 skips comprise 36 disabled Work Status and 17 disabled Project authoring cases.
  They are separate from the missing macOS standalone coverage.

Windows `ERR_NO_BUFFER_SPACE` did not reproduce in that run, but its earlier failures remain
unresolved. The reviewed Settings-readiness, service-clock/request-gate and complete detail-read
baseline corrections are test corrections, not fixes for either original intermittent failure. No
rerun, replacement job or corrective implementation followed this clean execution.

The complete clean-run logs, source mapping and 58-file hash manifest are retained at
`/tmp/opencode/native-profile-ci-1-4/clean-candidate/native/`, starting with `REPORT.md`. Earlier
diagnostic proof remains in the sibling `diagnostics/`, `expanded-diagnostics/` and
`windows-light-capture/` directories. The historical evidence below is preserved unchanged.

The RC2 scope exception does not satisfy the original two-platform pass criterion or complete the
archived offer-profile-workflows task 7.4. The final code handoff and revised Docker acceptance are
approved, and the release-pinned local checks and strict change validation passed. Physical Android
validation remains pending in its active change. RC2 release authorisation was given separately and
does not establish a fix or full native acceptance for this investigation.

## Historical reproduction authorisation

This records the earlier reproduction boundary, not the current release scope.

Target 1.4.0, separate from release authorisation. The original capture is preserved below. Jay
subsequently authorised disposable local reproduction and a proposed correction, not permanent
implementation, native macOS access, remote CI operations or publication.

## Start here

`evidence/manifest.json` indexes the original capture with its source, collection
command/provenance, byte sizes and SHA-256 hashes. Paths in that manifest are relative to this
directory. The supplemental `evidence/reproduction/manifest.json` indexes the authorised local
experiments relative to its own directory. Temporary source paths document provenance only; all
indexed bytes are retained here. Logs are losslessly compressed as `.log.gz`; read them with
`gzip -dc <path>`. `evidence/failure-extracts.md` provides readable failure context without
replacing full logs. `evidence/source-context.md` preserves relevant RC1 test, harness, workflow and
dependency context.

The `release/`, `observation/`, `local/` and `historical/` evidence groups are intentionally
separate. Historical reports describe decisions at their collection time, not current publication
authority. No source checkout, dependencies, host credentials or provider state is included.

## Primary native failures

Repository: https://github.com/jaythomasonprojects/openchamber-openspec

RC1 revision: `a51939afebb0700de6a3c26bc991ec3b0463c423`. Run:
https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47013051862

- Attempt 1, macOS job `143935528219`: “Project alone shows native skills guidance without
  per-button warnings”, `test/panel.test.mjs:12786`, total request count 17 rather than 15 after a
  theme update. Suite 311 passed, 1 failed, 53 skipped; npm launcher passed, standalone skipped. The
  count is not proof that the theme update initiated the additional requests.
- Attempt 1, Windows job `143935528528`: suite 313 passed, 0 failed, 53 skipped; npm and standalone
  launchers both passed. Its full job log is retained for comparison.
- Attempt 2, macOS job `143941046781`: “workflows retain current and new-chat launches with
  worktrees only for Apply”. Line 11189 opens the menu with Enter; line 11190's visible wait
  completed; line 11191's New chat locator could not resolve for `press("Escape")` within 30
  seconds. Suite 312 passed, 1 failed, 53 skipped; guidance test passed, npm launcher passed,
  standalone skipped. This is not proof of why the menu item became unavailable.

Both failed macOS job logs, Windows comparison log, full run logs for both attempts, step metadata
and recorded counts are retained in `evidence/release/`. Exact job links are the run URL above
followed by `/job/<job-id>`; attempt links end in `/attempts/1` or `/attempts/2`. The first suite
reports 365 tests rather than 366 because its failed parent did not reach a nested test. Do not
compare that difference as an additional unreported crash.

## Passing observational native comparison

Run https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47020999988, attempt 1,
job `143962366712`, diagnostic revision `a0f7aadcf06e5133106f0c2ecae2e77ccd221f7b`, child of RC1.

Suite 313 passed, 0 failed, 53 skipped; npm and standalone launchers each passed 1/1. All 193
ordered observational events, full raw log, final-menu subsets, exact instrumentation and workflow
diff, metadata and source-equivalence audits are retained in `evidence/observation/`. Both mouse and
touch-configured iterations completed ordinary Escape closure, without an intervening resize,
outside scroll or external focus before Escape. No immediate page errors or event-cap truncation
were recorded.

Original assertions, timeouts, action order, dependency pins and npm concurrency were preserved.
Runtime files byte-matched RC1; only observation and the temporary macOS-only workflow differed. The
diagnostic branch is evidence, not a candidate fix or a branch to merge. Listeners, console output,
mutation callbacks and synchronous style/geometry reads add overhead and can mask a timing-sensitive
failure. A passing observed sequence is inconclusive. `hasTouch` does not demonstrate native
phone/device or keyboard-overlap acceptance.

## Local and historical context

`evidence/local/` retains three bounded Linux trial logs (one plain, two observational), the exact
probe and stable-to-RC test/runtime/layout diffs. All three passed. Linux is not native macOS; these
are non-reproductions, not proof of a baseline flake.

`evidence/historical/` retains on-hand full relevant logs and metadata:

- Original PR run `46819692248`, macOS job `143250035379`, revision
  `3a961a639d48d37b5a684a33bc310d7bd0e3d176`: setup test saw an undefined root; no actual HTTP
  response was captured. The whole-test duration of about 15.139 seconds does not establish that the
  setup operation exhausted its deadline.
- Run `46857694982`, macOS job `143378418859`, revision `9d1550184ed483b4845e9beca55b670e85bc1557`:
  Project-tab count 2 rather than 0. This specific initial-read baseline defect was addressed in the
  already archived `2026-12-03-fix-project-tab-read-baseline` change. It is resolved historical
  context, not an unfixed duplicate or a proven explanation for the RC guidance assertion.
- Diagnostic run `46864923382`, job `143403645381`: workflow revision
  `db42cd546371c3c107b1927c9e18892cd734b706`, original-PR source comparison. Guidance count 17
  rather than 15 and Project-tab assertion failed; setup observations passed. The retained full run
  also contains the original-base comparison. Do not conflate workflow SHA with tested source SHA;
  exact checkout details are in its full log.

Original historical run/job URLs use the same repository Actions URL pattern as the primary runs.
Existing `offer-profile-workflows` planning mentions an earlier Project-tab failure, but it is not a
duplicate investigation of these RC1 attempts. The archived baseline correction remains separate.

## Observations, hypotheses and gaps

This section records the position before RC2. For the menu,
[Native reproduction after RC2](#native-reproduction-after-rc2) supersedes its unselected causes and
corrections.

The authorised Linux reproduction and controls are recorded in
[the focused report](evidence/reproduction/report.md), with approach and remaining work in
`design.md` and `tasks.md`.

Controlled delayed receipt reproduced the guidance test's exact 17-versus-15 assertion twice on RC1
and twice on dev. The added receipts were exactly one `/specs` and one `/project/config/document`,
both before the theme event. This establishes the guidance test's baseline defect independently of
the already-fixed Project-tab test. The original native log still does not establish its request
paths.

The existing adaptation in profile-workflows commit `7e018a3a3fcae80574578a749e5494b6aa56bf02`
already contains the required receipt and applied-theme barriers. It passed both delayed-receipt
trials. Removing only its Project receipt barrier reproduced an 18-versus-16 failure with the same
runtime; injecting either extra initial-read path after the correct baseline still failed at 19
versus 18. Credit that adaptation instead of implementing a duplicate correction. This is focused
local evidence, not acceptance of the whole feature.

The SDK 2.7.3 popup can close on resize, outside scroll or focus changes. Those are possible
mechanisms, not established causes of the failed Escape locator. The keyboard sequence, workflow
button and SDK match stable, but earlier mobile geometry changed, so baseline flakiness is not
proven. `withPanel` checks collected errors after the callback succeeds; a timeout can bypass that
assertion and hide errors from the final failure report.

Original failing native runs have no retained screenshot, trace, video or per-request/menu event
timeline. Full logs cannot recover events they never recorded. No product crash is established, and
no single shared cause is established across these failures. Two additional unchanged Linux menu
invocations passed, one on RC1 and one on dev; neither reproduces the native failure. Menu and setup
corrections remain unselected. No timeout bump, sleep, retry, alternative keyboard dispatch or
product patch is proposed.

`evidence/capture-verification.json` records the allowlisted copy's secret-pattern scan, redaction
count, gzip/hash/reference checks and size. It is a capture-integrity check, not test validation.
Detection is heuristic, not a guarantee that all sensitive material can be recognised.
