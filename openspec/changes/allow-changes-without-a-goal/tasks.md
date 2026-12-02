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

Release acceptance is tracked once in `../investigate-native-rc-failures/tasks.md`, section 4,
against the combined candidate. It includes `npm run check`, Chromium/Firefox/WebKit, CLI 2.0 floor,
native testing-branch CI and isolated-host checks for both changes. Do not duplicate those full runs
in this worker or treat this planning checklist as evidence that they passed.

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
`../investigate-native-rc-failures/tasks.md`, under Three-change local release evidence. The CLI 2.0
floor passes real empty/whitespace scaffold creation. The loopback host also passes name-only and
whitespace-only creation, adding a Goal later at 620px/300px guest widths, and actual unsent Propose
missing-goal guidance. An additional probe of the unchanged Goal-clearing path exposed invalid
empty-string metadata on CLI 2.0/2.1; that separate finding remains unresolved. The consolidated
release gate is still unchecked, including final native CI and remaining live activity evidence.
