# Tasks

Target 1.4.0. Reuse only the issue #8 portion of Daniel's `v2/no-touch-autofocus` commit recorded in
proposal.md; do not import its broader New change/metadata focus sweep.

## 1. Navigation focus

- [x] 1.1 At the fake-SDK `test/panel.test.mjs` seam, adapt the contributor's fine/coarse Delete and
      missing-card Back regressions. Confirm current code focuses Search on touch, then implement
      the controller-local device flag and shared board-return choice. Verify touch focuses Project
      and specs, fine/absent reports retain Search, and a present card retains its existing focus
      target. Keep Search text and scoped deletion/refresh behaviour unchanged.
- [x] 1.2 In the same panel seam, retain direct Search input and context-replacement coverage while
      verifying the two navigation paths. Confirm intentional touch Search still accepts input,
      stale contexts receive no late focus, and no generic autofocus helper, metadata change or
      initial-focus policy is introduced. Add only a missing assertion for these scoped behaviours.

## 2. Focused integration

- [x] 2.1 Rebuild the panel and run focused Delete/Back, in-place detail focus and direct Search
      tests. Run targeted lint/format, `npm run typecheck`, `git diff --check` and
      `openspec validate avoid-mobile-search-focus-after-navigation --strict --no-interactive`.
      Record commands, activeElement observations and the physical-keyboard coverage limitation.
- [x] 2.2 Integrate with the other mobile slices and inspect the diff to confirm the keyboard change
      alone owns the layout module and this slice adds no service call or metric listener. Verify
      the combined narrow-panel focus cases after the touch sizing changes.

Full acceptance, including `npm run check`, Chromium/Firefox/WebKit, native CI and the loopback
host, is tracked once in
[shared acceptance](../2026-12-03-fix-panel-identity-for-side-by-side-installs/tasks.md), section 3.
Do not claim physical-phone keyboard acceptance from headless focus assertions.

## Workflow follow-up

- Review against the proposal/specs and combined acceptance before spec sync or archive.
- Keep the donor's additional focus behaviour outside this change unless separately requested.

## Slice verification

- Verified donor commit `8430a3c503520cbe557218dbb8f1e5415c0920e3`, authored by Daniel E.
  (`deinspanjer@gmail.com`), and adapted only its navigation logic and panel regressions. Read the
  installed SDK's ready/device documentation before using the fake host report.
- Node `v22.22.1`, OpenSpec `2.1.0`, default headless Chromium, fake SDK host, 320 × 700 viewport.
  Evidence is retained in `/tmp/opencode/mobile-rc-focus/`.
- RED: `npm run build:panel`, then
  `node --test --test-name-pattern='board focus after' test/panel.test.mjs`. `red-focus.log`: 4
  passed, 4 failed. Both Delete and missing-card Back reported activeElement's label as
  `Search changes`, not `Project and specs`, for coarse desktop and fine phone reports. Absent and
  fine desktop reports passed. The earlier `red.log` also exposed a test expectation missing the
  existing request's root/planning fields; that expectation was corrected before recording the
  focused RED.
- GREEN: `npm run build:panel`, then
  `node --test --test-name-pattern='board focus after|in-place detail restores search and focus|search keeps its caret|context switch during uncertain deletion|detail refresh marks a removed|confirmed deletion removes one|delete requires confirmation|Back restores the board scroll' test/panel.test.mjs`.
  `green.log`: 15 passed, 0 failed. Rebuilt with `npm run build:panel -- --preserve-symlinks` to
  retain canonical dependency comments with linked worktree dependencies, then reran the same tests:
  `final-green.log`, 15 passed, 0 failed.
- Observations: touch fallbacks focus `Project and specs`; absent/fine desktop fallbacks focus
  `Search changes`; available-card Back focuses `first-change`'s `card-main`. Direct Search accepts
  `change` and retains its value through navigation. Search entered in the replacement context
  retains focus/text through late deletion/read completion. Deletion remains one scoped request with
  one board refresh.
- Passed: `npx eslint src/panel/controller.ts`,
  `npx prettier --check src/panel/controller.ts test/panel.test.mjs`, `npm run typecheck`,
  `git diff --check`, and
  `openspec validate avoid-mobile-search-focus-after-navigation --strict --no-interactive`. Logs:
  `lint.log`, `format.log`, `typecheck.log`, `diff-check.log`, `validate.log`.
- Limits: these are fake-host focus assertions, not live SDK or physical-device keyboard evidence.
  No loopback host, real session/worktree, Firefox/WebKit, native CI or full `npm run check` was run
  for this slice. Combined release acceptance remains separate from the focused proof below.

## Combined focused proof

At `afe846c`, the integration owner rebuilt the panel with `--preserve-symlinks` and ran the
combined existing-panel selection: 69 passed, zero failed, one existing disabled-Project-authoring
skip. Narrow Delete/Back focus, intentional Search, retained caret, context replacement, keyboard
ordering, safe-area updates and touch sizing passed together. Diff inspection confirms this slice
adds no layout owner, metric listener or service call. Independent Sol review found no blockers.

Exact focused commands, output and static checks are in `/tmp/opencode/mobile-rc-integration/`.
Combined full-suite, browser, CLI-floor, native CI and partial loopback-host results are recorded in
the shared acceptance's Combined evidence and remaining limits section. Physical-device,
model-backed and post-push dev CI coverage is not established.
