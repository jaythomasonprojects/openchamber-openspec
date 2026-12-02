# Tasks

## 1. Optional goal creation

- [x] 1.1 At the existing `test/service.test.mjs` seam, add failing cases for empty and
      whitespace-only creation goals, supplied multiline goals, and missing or non-string goal
      payloads. Accept empty strings on the creation route only, remove the adapter's required-goal
      gate, and conditionally append the CLI flag. Verify exact arguments, preserved inner text,
      invalid-type rejection, unchanged shared required-string validation and existing context
      guards with focused service tests, failing for the expected reason before the fix and passing
      after.
- [x] 1.2 At the existing fake-SDK `test/panel.test.mjs` seam, add failing cases for name-only and
      whitespace-only creation, supplied-goal preservation and invalid-name rejection. Remove the
      dialogue's required-goal gate, retaining the field and string payload. Verify one scoped
      request, successful close and originating-board refresh with focused panel tests before and
      after the fix.

## 2. Focused integration and review

- [x] 2.1 Rebuild the panel and service bundles, then run focused existing creation,
      context-replacement, uncertain-outcome and Propose goal-preservation tests. Confirm name-only
      creation does not weaken scoped writes or reconciliation and does not change metadata or
      prompt behaviour. Record exact commands, results and any coverage limits.
- [x] 2.2 Obtain independent review of the scoped diff against this design and spec. Resolve
      findings and rerun only affected focused checks; record the review result and confirm tracked
      bundles match the reviewed source.

## 3. Cleared Goal compatibility

- [x] 3.1 At the existing real-CLI metadata seam in `test/service.test.mjs`, extend the metadata
      preservation case to clear an existing Goal with empty and whitespace-only values. Prove
      failure before correction with CLI 2.0.0 and 2.1.0, then delete the empty Goal key in the
      existing YAML serializer and prove status/readability, absent-key/null-read semantics,
      unrelated metadata/comments/labels preservation and later non-empty editing. Keep scoped
      mutation, active-target, concurrency, path and uncertain-write safeguards unchanged. Rebuild
      the service and run focused metadata/creation/context cases on both CLI versions.
- [x] 3.2 Rebuild all tracked bundles, run the affected existing panel editing/context/uncertainty
      cases, and verify actual clear-to-Refresh at normal and narrow guest widths in the owned
      loopback project after extension restart. Obtain independent Terra review of the scoped fix
      and real-CLI evidence. Record the corrected candidate's full local check and affected CLI 2.0
      floor run once in the shared native-change release gate. Keep prior Firefox/WebKit coverage
      explicitly attributed to its candidate when their frontend source/bundles are unchanged.
      Preserve historical and live-activity evidence gaps.

Release acceptance is tracked once in `../2026-12-02-investigate-native-rc-failures/tasks.md`,
section 4, against the combined candidate. It includes `npm run check`, Chromium/Firefox/WebKit, CLI
2.0 floor, native testing-branch CI and isolated-host checks for both changes. Do not duplicate
those full runs in this worker or treat this planning checklist as evidence that they passed.

## Focused verification evidence

Environment: Linux, Node v22.22.1, OpenSpec 2.1.0, default Chromium. The worktree setup command
`uv run --no-project scripts/setup_worktree.py` confirmed the existing shared `node_modules` link;
no dependency installs were run.

- Service red: after `npm run build:service`,
  `node --test --test-name-pattern='creation accepts blank goals|creation rejects missing' test/service.test.mjs`
  rejected empty goals with `BAD_REQUEST` and whitespace-only goals with `BAD_GOAL`. Supplied
  multiline text and invalid-payload regression cases passed.
- Service green: after rebuilding,
  `node --test --test-name-pattern='creat|invalid planning links|shared planning scope' test/service.test.mjs`
  passed all 15 tests (including three subtests). This includes real CLI empty/whitespace scaffolds
  with absent metadata goals, exact CLI arguments, strict required-string validation and scoped
  creation guards.
- Panel red: after `npm run build:panel`,
  `node --test --test-name-pattern='creation with .* goal sends|creation rejects invalid names' test/panel.test.mjs`
  failed only the empty/whitespace cases on the visible required-goal error; multiline preservation
  and invalid-name rejection passed. After removing the gate and rebuilding, all four passed.
- Rebuilt all tracked bundles with `npm run build`, then
  `node --test --test-name-pattern='creat|propose preserves goals|planning replacement closes' test/panel.test.mjs`
  passed 18 tests, with one existing project-authoring test skipped by its disabled feature flag.
  This covers uncertain name-only creation in the original and replaced project contexts, existing
  supplied-goal reconciliation and unchanged conditional Propose guidance.
- `node --test test/integration.test.mjs` passed both local/shared Chromium cases, retaining real
  supplied-goal creation, metadata editing and unsent Propose behaviour.
- `npx prettier --check src/panel/create-dialog.ts src/service/http.ts src/service/openspec.ts test/service.test.mjs test/panel.test.mjs`,
  `npx eslint src/panel/create-dialog.ts src/service/http.ts src/service/openspec.ts`,
  `npm run typecheck` and `git diff --check` passed.

The generated bundles include dependency source-path attribution changes from the shared
`node_modules` symlink. `panel/status.js` has only that attribution churn. Rebuild the consolidated
candidate rather than hand-merging generated outputs.

The combined release gate remains unrun and unchecked. These focused results are not CLI 2.0,
Firefox/WebKit, native Windows/macOS or isolated-host acceptance evidence.

Independent safety/behaviour review by `openai/gpt-6.1-terra` found no concrete correctness,
security or behaviour issues in the scoped source/test diff against the proposal, design and spec.
The reviewer assessed the actual focused results without rerunning the suites and explicitly
retained the release coverage limits above. A subsequent `npm run build` reproduced all three
reviewed bundle outputs byte-for-byte, confirmed by SHA-256 comparison.

Integrated local release commands and results are recorded in
`../2026-12-02-investigate-native-rc-failures/tasks.md`, under Three-change local release evidence.
The CLI 2.0 floor passes real empty/whitespace scaffold creation. The loopback host also passes
name-only and whitespace-only creation, adding a Goal later at 620px/300px guest widths, and actual
unsent Propose missing-goal guidance. At pre-correction candidate `6017f34`, an additional probe of
the unchanged Goal-clearing path exposed invalid empty-string metadata on CLI 2.0/2.1 and required a
release decision. The authorised correction and its evidence are recorded below. The consolidated
release gate is still unchecked, including final native CI and remaining live activity evidence.

## Authorised cleared Goal compatibility evidence

Before correction, the bounded disposable-host probe activated the existing Goal field, removed its
text and pressed Enter. The existing scoped `POST /metadata` carried `field: "goal", value: ""`. It
returned HTTP 200 with `{ "goal": "", "affectedAreas": [] }`. Actual owned metadata changed from:

```yaml
schema: spec-driven
created: 2026-12-02
goal: Goal added later for whitespace-only
```

to:

```yaml
schema: spec-driven
created: 2026-12-02
goal: ""
```

CLI 2.0.0 and 2.1.0 each returned status exit 0 before clearing and exit 1 afterwards, with
`change_error` / `too_small` at `goal` (minimum length 1). Board Refresh then showed the persistent
read-failure toast. This is distinct from successful name-only creation, which omits the key, and
successful later non-empty editing. The bounded transcript is
`/tmp/opencode/release-130-clear-goal-bounded.log`; it contains only disposable metadata and
sanitised request/result details, not user paths or content.

The intended empty-field behaviour is already specified by
`../../../specs/change-metadata-editing/spec.md`, including trimmed Enter/blur saves and the empty
placeholder. No capability requirement was reduced or added. The proposal/design were extended
before implementation following explicit authorisation; the editing UI, generation and prompts
remain unchanged.

The metadata/writeMetadata function block was byte-identical on planning base `36c4822`, integration
base `e63a9d8` and pre-correction candidate `6017f34` (SHA-256
`49de886868a86288055e475f101cb7b006b38b88a9ee54744e54cdc72bab35e9`). `git blame` attributes the
unconditional YAML assignment to `7b012c29`. The correction deletes only the already-trimmed empty
Goal key in that assignment. Existing metadata reads map absence to null, and the
editor/reconciliation already treat null as empty. Non-empty Goals and label assignments retain
their original path.

The mutation still uses the existing controller's captured context/epoch/opening checks, scoped
request payload, authenticated service route, active listing, safe named change/metadata path,
per-file queue, bounded YAML serialization and checked temporary-file rename. The defect was an
invalid scalar representation within the correct file, not a bypass of those boundaries. No recovery
subsystem, additional CLI operation or minimum-version change was introduced.

```sh
npm run build:service
node --test --test-name-pattern='metadata writes preserve' test/service.test.mjs
PATH=/tmp/opencode/release-130-cli-floor-global/bin:$PATH node --test --test-name-pattern='metadata writes preserve' test/service.test.mjs
# Before correction, each CLI version: zero passes, three failures
# (empty and whitespace-only real-CLI rejection, plus the parent).
npm run build
node --test --test-name-pattern='metadata|creat|invalid planning links|shared planning scope' test/service.test.mjs
PATH=/tmp/opencode/release-130-cli-floor-global/bin:$PATH node --test --test-name-pattern='metadata|creat|invalid planning links|shared planning scope' test/service.test.mjs
# After correction, each CLI version: 28 passed, no failures or skips.
```

The existing service metadata test proves real CLI status readability, absent-key/null-read
semantics, comments/custom/schema/label preservation and later non-empty editing. Its other
invalid-value/active-target assertions remain. Focused coverage also retains concurrent linked
metadata writes, context/path bounds, creation and uncertain outcomes. Red/green transcripts are
`/tmp/opencode/clear-goal-{red,green}-cli{20,21}.log`.

Corrected-candidate verification:

```sh
node --test --test-name-pattern='metadata|creat|planning replacement closes|propose preserves goals' test/panel.test.mjs
# 30 passed, one existing Project authoring skip, no failures.
PATH=/tmp/opencode/release-130-cli-floor-global/bin:$PATH OPENSPEC_TEST_INSTALL=npm node --test test/service.test.mjs
# 83 passed, no failures or skips, against the verified global npm CLI 2.0.0.
npm run check
# 339 tests: 286 passed, 53 named feature skips, no failures or cancellations.
```

The existing loopback host reinstalled `/extension`, then completed Disable/Enable and confirmed
Enabled for the corrected service bundle. Separate browser contexts established the viewport before
interaction: normal viewport 1440px / guest 1056px and narrow viewport 390px / guest 300px. Empty
and whitespace-only UI clears both removed the Goal key, returned HTTP 200 with `goal: null`, passed
status reads on CLI 2.0.0 and 2.1.0 and remained readable with an empty Goal after Refresh. Later
non-empty editing also passed in each context. The initial mid-run viewport-resize attempt returned
to the board before Goal filling and did not complete; only the separate-context runs establish
acceptance.

Host transcripts are `/tmp/opencode/clear-goal-host-green-{normal,narrow}.log`; the unsuccessful
resize interaction is retained separately as `clear-goal-host-green-resize-attempt.log`. No real
session, submitted message or worktree was created. The host was stopped; its volumes and existing
workspace content were preserved.

Independent `openai/gpt-6.1-terra` source and final proof reviews found no material findings in the
corrected scope. The review confirmed the red/green evidence, valid absent-key representation,
preserved metadata, real CLI reads and host correction. The unchanged frontend retains explicitly
attributed prior Firefox/WebKit coverage; corrected backend/full-gate evidence and remaining release
limits are recorded in `../2026-12-02-investigate-native-rc-failures/tasks.md`. No historical native
or live activity task was marked complete.

The complete corrected source candidate `1c9a48f7f47169a30dd2d674a71873457a260286` also passed final
Windows/macOS CI at exact tested SHA `c3a6ef87983cbb7e6ddcc95bafc91ee1acba5bfb` (temporary push
trigger only): https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46796572947.
Each complete suite passed 286 tests with 53 named feature-disabled skips, including both real-CLI
cleared-Goal subtests and active optional-goal/context/uncertainty cases. Independent npm and
standalone product-launcher steps each passed 1/1 on both platforms. Consolidated job URLs,
coverage/cleanup, exact source correspondence and remaining release evidence gaps are recorded once
in `../2026-12-02-investigate-native-rc-failures/tasks.md`, under Final three-change native
acceptance.
