# Tasks

Target 1.6.0. Reassess this retained plan with the user before implementation or re-enabling Work
Status. The 1.3.0 feature-flag work is separate; these unchecked tasks are not release blockers for
that version.

All behavioural regressions use the existing fake SDK host in `test/panel.test.mjs`. Capture the
expected pre-fix failure for each new or changed behavioural regression before implementing its
slice, then confirm it passes. Retain already-passing safety checks. Rebuild the panel and status
bundles before focused panel runs; rebuild the service bundle before any test that uses it.

Use the existing test runner directly, for example
`node --test --test-name-pattern='status|Work Status' test/panel.test.mjs`, after the required
builds. Narrow the pattern for each slice. Do not add a test file, helper, service or CLI-output
test seam.

## 1. Checkout-wide membership and chat independence

- [ ] 1.1 In `test/panel.test.mjs`, replace first-link-wins expectations with regressions for two
      chats linked to two changes and one chat linked to two changes. Implement exact-checkout link
      projection in `tracked-change.ts` and render every linked active change once, in listing
      order. Exclude unlinked proposals and worktree-name-only matches. Verify both rows, distinct
      listing counts, taskless progress hiding and no legacy manual-storage access in focused panel
      tests.
- [ ] 1.2 In the same fake-host seam, make board activity navigation between two known same-checkout
      chats perform actual host session selection. Add the reported regression: both rows survive
      Refresh, either board play button, direct chat switching and no open chat. Separate overview
      lifetime from current-chat selection in `status-controller.ts`. Verify retained row/Open nodes
      and no chat-switch-only progress read or subscription replacement. Update the `README.md` Work
      Status description and verify it describes the selected checkout, not one session.
- [ ] 1.3 In the same fake-host seam, cover a same-checkout chat switch during a held Open/New
      change handoff, plus opening a row linked only to a different chat. Preserve chat-scoped
      mailbox requests with separate navigation invalidation. Verify cancellation of the stale
      handoff without clearing rows, and successful current-chat board selection without a board
      listing reload.

## 2. Per-change activity and relevant turn completion

- [ ] 2.1 In `test/panel.test.mjs`, add duplicate-link activity cases with multiple chats on one
      change and a separate change with different activity. Implement row-specific aggregation using
      the existing failed-before-waiting-before-running rules. Verify one row per change, priority
      transitions, retry/question/permission classification, neutral idle/unknown states and
      retained rows after idle. Assert activity-only updates do not read progress; retain existing
      board activity tests if factoring a shared pure selector.
- [ ] 2.2 In the same fake-host seam, finish a linked background chat through authoritative session
      snapshots while a different chat remains open. Implement observed engaged-to-idle refresh and
      remove the shown-chat-only refresh dependency. Verify changed task counts from one scoped
      listing, including a failed ending with task edits, with no per-change status/tasks or board
      summary reads. Assert initial/repeated idle outcomes, waiting transitions and unrelated
      completions do not add reads.
- [ ] 2.3 In the same fake-host seam, hold a listing while several linked chats finish and switch
      the open chat before release. Preserve the no-overlap/one-queued-refresh scheduler and
      checkout-scoped read generation. Verify exactly one follow-up listing, both rows and current
      counts after release, and no polling or visibility-triggered reads.

## 3. Scope boundaries and stale display

- [ ] 3.1 In `test/panel.test.mjs`, combine two valid local links with a third session in another
      worktree sharing the project/root/planning target. Preserve session-directory and item-scope
      checks in membership, activity and completion decisions. Verify two local rows, no remote
      row/activity/read triggers, rejection of an other-worktree session whose item names the local
      directory, and rejection of mismatched project/root/planning/change identities. Preserve
      ready-directory coverage despite aggregate topology errors; unavailable coverage must not
      become empty success or a fabricated completion.
- [ ] 3.2 In the same fake-host seam, cover held/failed listings and cache restoration across chat
      switches, checkout/root/planning replacement and coverage recovery. Make the bounded
      display-only cache checkout-scoped, ignore legacy session-scoped entries and reject stale
      responses from replaced contexts. Verify both last-known rows stay non-actionable after a
      failed refresh, chat switches retain their identity, replacement scopes cannot restore them,
      and a fresh successful listing restores actions. Retain storage-failure, cache-bound and
      focus/geometry checks; update obsolete session-specific fixture expectations.

## 4. Integrated release verification

- [ ] 4.1 Build the installable bundles, run `npm run lint`, `npm run format:check`,
      `npm run typecheck` and the focused status/board-activity panel tests. Inspect the diff to
      verify only the intended panel/test/documentation changes and generated bundles are present,
      with no manifest permission, CLI or service-protocol changes. Record commands and results.
- [ ] 4.2 Run the loopback development-host check from `AGENTS.md` after updating/reinstalling and
      disabling/enabling the extension. Ask before creating real sessions or worktrees. Verify two
      linked chats/two rows, Refresh, board play navigation, background completion, deduplication
      and other-worktree exclusion. Record observed behaviour and any check blocked by unavailable
      host/session setup; do not substitute fake-host results for live evidence.
- [ ] 4.3 Before release inclusion, run `npm run check` and browser verification in Chromium,
      Firefox and WebKit using the existing panel, integration and document suites and documented
      build prerequisites. Report each browser's evidence and any unavailable coverage explicitly.
      Revalidate this change with
      `openspec validate improve-change-tracking --strict --no-interactive`.

## Workflow follow-up

- Review and verify the implementation against these artefacts before synchronising specs and
  archiving this change.
- Before implementation, evaluate whether the automatic checkout overview provides a useful glance
  view, especially for proposal work. Agree whether to keep, simplify or remove it; this retained
  plan does not authorise telemetry, manual tracking or cross-worktree expansion.
