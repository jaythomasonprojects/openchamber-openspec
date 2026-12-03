# Authorised local guidance reproduction

Thursday 3 December 2026. Linux only. Jay authorised bounded disposable writes/builds/browser
profiles and a proposed correction. No permanent source/test fix, native macOS access, remote CI
operation, live-host check or publication was authorised or performed.

## Sources and isolation

- RC1: `a51939afebb0700de6a3c26bc991ec3b0463c423`.
- Dev: `c48f9d9eb2c6231c9fefb4d50f3dc854de52d1eb`.
- Existing profile-workflows adaptation: `7e018a3a3fcae80574578a749e5494b6aa56bf02`.
- Planning worktree: `/tmp/opencode/macos-ci-repro`, detached from dev's named revision.
- Diagnostic snapshots: `/tmp/opencode/macos-ci-local/{rc1,dev,feature}`, made with `git archive`.
  The active feature worktree and live host were not modified.
- Each snapshot had its own copied `node_modules`. Package locks matched and a complete dependency
  file/symlink comparison found zero mismatches. No installation or shared-dependency mutation was
  performed.
- Node `v22.22.1`, npm `9.2.0`, SDK `2.7.3`, Playwright `1.63.0`, esbuild `0.28.2`. Existing Linux
  Chromium binaries were used with disposable profiles under each snapshot.

Both panel/status build commands passed for all three snapshots. RC1/dev generated bundles exactly
matched their tracked revisions. Feature bundles differed only in 33 main-bundle and 22
status-bundle dependency-path comments produced by copied rather than symlinked dependencies.
Normalising only that exact comment prefix yielded byte identity. Raw diffs and `source-audit.json`
retain both facts. All three test files were restored byte-for-byte to their pinned revisions after
diagnostics.

## Commands

The retained `driver.mjs.txt` reconstructs the disposable snapshots and probes. It is evidence, not
a test suite addition. Its repository/dependency paths are explicit; read it before reuse on another
machine. The successful main run executed:

```bash
node /tmp/opencode/macos-ci-reproduce.mjs
```

The additional feature barrier-removal control executed:

```bash
node /tmp/opencode/macos-ci-reproduce.mjs no-barrier
```

Each source build used `npm run build:panel` and `npm run build:status`. Every guidance invocation
used the existing seam:

```bash
node --test --test-name-pattern='Project alone shows native skills guidance without per-button warnings' test/panel.test.mjs
```

Environment: `OPENSPEC_TELEMETRY=0`, `PLAYWRIGHT_BROWSERS_PATH=/home/jthomason/.cache/ms-playwright`
and snapshot-local `TMPDIR=/tmp/opencode/macos-ci-local/<source>/diagnostic-tmp`. There were no
sleeps, retries, timeout increases or permanent workflow edits. Focused invocations do not reproduce
full-suite concurrency or native macOS execution.

Two early diagnostic-driver setup errors are retained separately: `diff` could not open Node's
`/dev/stdin` socket, then a repeat dependency copy refused a resolved bin symlink. The driver uses a
regular original-source file and recreates only its own copied dependencies with verbatim symlinks.
Neither error was a test failure or a modification to shared dependencies. The first setup attempt
also completed an unmodified RC1 guidance invocation successfully before the diff error; that
additional pass is retained in `setup-diff-error.txt`, outside the completed experiment set below.

## Controlled ordering and outcomes

The fake parent listener holds exactly the two existing `/specs` and `/project/config/document`
messages before recording them. It retains their original data/source and replays them through the
same listener. No counter is directly edited and no product code is changed.

For the old test, all existing visible-guidance, geometry and focus checks pass. The test then
captures its unchanged baseline before the two receipts are released. For the feature test, the same
two messages are released after visible guidance but before its existing receipt barrier. Exact
probe diffs are retained beside the logs.

- Unmodified guidance test: one passing invocation each on RC1, dev and the feature revision.
- RC1 forced ordering: two failures, each baseline **15**, final **17**.
- Dev forced ordering: two failures, each baseline **15**, final **17**.
- Feature with its existing barriers: two passes, each baseline/final **18/18**.
- Same feature runtime with only its Project receipt barrier removed: failure **18 versus 16**. Its
  initial/refresh barriers, applied-theme wait and original assertions remain.
- Feature negative controls: inject one valid extra `/specs` receipt or one
  `/project/config/document` receipt after the baseline. Both fail at **19 versus 18**.

The RC1/dev count increases consist of exactly one receipt for each delayed path. In every forced
old-test trial both messages arrive before the theme event, and the count remains 17 across it. Thus
the theme does not initiate the extra requests in this reproduction. This reproduces the native
numerical symptom using legal asynchronous receipt ordering.

The negative controls replay one captured read through the fixture with a diagnostic request id.
They establish that the unchanged total-count assertion detects an extra receipt; they are not proof
of an unexpected product loader. No original assertion is removed. Only the explicitly named
barrier-removal control removes a wait.

Log anchors:

- `rc1-forced-1.log.gz`, decoded lines 2–6: held paths, release, before/after-theme snapshots and
  15/17 counts; lines 14–25: unchanged assertion failure. The second RC1 and both dev logs agree.
- `feature-barrier-1.log.gz` and `feature-barrier-2.log.gz`, decoded lines 2–5: release before the
  existing barrier and 18/18 counts; final summaries pass.
- `feature-no-barrier.log.gz`, decoded lines 2–6: 16/18 counts; its original equality fails.
- `feature-extra-specs.log.gz` and `feature-extra-config.log.gz`, decoded lines 2–5: one additional
  read and 18/19 counts; assertion details follow.

## Proposed correction credit

Credit the existing adaptation in `7e018a3a3fcae80574578a749e5494b6aa56bf02`, not a duplicate patch.
The feature's named guidance test already checks exact initial/refresh receipts, all three Project
receipts before its baseline, and the applied light theme while preserving the no-extra-request
equality. The barrier-removal control isolates this correction from the feature's runtime changes.

Confidence is high that the original guidance test has a reproducible false-positive baseline race,
and that the existing feature barrier corrects that demonstrated mechanism while retaining
extra-read detection. The original macOS failure's actual request paths were not recorded, so this
does not retrospectively observe them or rule out another native failure.

## Native evidence and unresolved symptoms

The original native facts remain:

- Run `47013051862`, RC1 revision above, macOS attempt 1 job `143935528219`: guidance **17 versus
  15**, `test/panel.test.mjs:12786`, retained original job-log lines 697–711.
- Same run/revision, attempt 2 job `143941046781`: guidance passes, but workflow Escape lookup times
  out at `test/panel.test.mjs:11191`, retained job-log lines 699–709.
- Historical run `46819692248`, revision `3a961a639d48d37b5a684a33bc310d7bd0e3d176`, macOS job
  `143250035379`: setup root undefined at `test/service.test.mjs:955`; response absent from capture.
- Already-fixed Project-tab failure: run `46857694982`, job `143378418859`, revision
  `9d1550184ed483b4845e9beca55b670e85bc1557`, **2 versus 0**. The test-only fix
  `5a0ffd2eea9e5e4e39ac9e2697e36ae880cf9736` is already present and that test passed both RC1
  attempts. It did not modify the separate guidance test.

Two new unchanged workflow-menu invocations, one on RC1 and one on dev, passed using:

```bash
node --test --test-name-pattern='workflows retain current and new-chat launches with worktrees only for Apply' test/panel.test.mjs
```

Both original pointer/touch iterations and locator Escape interactions remain intact. These two
invocations ran in parallel in separate snapshots. They are Linux non-reproductions only. The
earlier native observational pass at run `47020999988`, revision
`a0f7aadcf06e5133106f0c2ecae2e77ccd221f7b`, still does not identify the failed menu event.

No additional setup execution was informative enough to justify it: previous instrumented native and
Linux runs already passed, while the failed response remains missing. Do not infer its cause from
whole-test duration or manufacture an equivalent-looking undefined root with an artificial deadline.

Native macOS access and remote reruns/pushes are not authorised. Remaining native requirements are a
failing menu lifecycle/error timeline and a failing setup status/error/timing capture, followed by
review before any correction. No Firefox/WebKit, full-suite, CLI-floor or release acceptance was
claimed for this local phase. PR #16 remains outside scope.
