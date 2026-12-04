# Native macOS CI investigation

Unscheduled bug, deliberately partial planning. The user deferred it from RC2 and requested a fix
before the following release, without assigning a future version. The causes remain unresolved.
Further experiments are parked; no fix, archive or release operation is authorised here. Keep this
reconciliation uncommitted pending the user's final review and Docker acceptance.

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

The RC2 scope exception does not satisfy the original two-platform pass criterion or complete
`offer-profile-workflows` task 7.4. The user's final handoff approval, manual Docker acceptance and
physical Android acceptance remain pending; no full release acceptance is claimed.

## Start here

`evidence/manifest.json` indexes every retained evidence file with its original source, collection
command/provenance, byte sizes and SHA-256 hashes. Paths in that manifest are relative to this
directory. Temporary source paths document provenance only; all indexed bytes are retained here.
Logs are losslessly compressed as `.log.gz`; read them with `gzip -dc <path>`.
`evidence/failure-extracts.md` provides readable failure context without replacing full logs.
`evidence/source-context.md` preserves relevant RC1 test, harness, workflow and dependency context.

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

The SDK 2.7.3 popup can close on resize, outside scroll or focus changes. Those are possible
mechanisms, not established causes of the failed Escape locator. The keyboard sequence, workflow
button and SDK match stable, but earlier mobile geometry changed, so baseline flakiness is not
proven. `withPanel` checks collected errors after the callback succeeds; a timeout can bypass that
assertion and hide errors from the final failure report.

Original failing native runs have no retained screenshot, trace, video or per-request/menu event
timeline. Full logs cannot recover events they never recorded. No product crash is established, and
no single shared cause is established across these failures. Any later reproduction should retain
the original assertions and identify causal ordering before choosing a correction. No timeout bump,
extra guard, alternative keyboard dispatch or product patch is selected.

`evidence/capture-verification.json` records the allowlisted copy's secret-pattern scan, redaction
count, gzip/hash/reference checks and size. It is a capture-integrity check, not test validation.
Detection is heuristic, not a guarantee that all sensitive material can be recognised.
