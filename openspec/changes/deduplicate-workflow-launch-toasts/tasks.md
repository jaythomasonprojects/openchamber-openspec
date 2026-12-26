# Tasks

## 1. Archive all

- [x] 1.1 Remove the clean-success extension toast. Extend the existing Archive all fixtures in
  `test/panel.test.mjs` to assert no success `toast` request, exactly one `start-session` with the
  prompt, no worktree, and the original board and draft retained. Run the cancellation, partial
  link, skipped/failed/no-model, refusal, and uncertain or late-response cases after rebuilding.
- [x] 1.2 After Jay approves live resource creation, verify Archive all on the matched 2.9.0 host
  in a disposable project. Passively record the actual request and persisted first message and
  reference, and verify one visible host success toast without claiming archival completion.

## 2. Ordinary launch and tracking outcomes

- [x] 2.1 Audit New chat on the pinned host after approval. Match the actual launch request and
  sent result, session navigation and persisted message/link to the visible host and extension
  toasts. Remove only confirmed overlap. If changed, pin that result in the existing New chat
  browser coverage and rerun partial and uncertain cases.
- [x] 2.2 Audit New worktree separately after approval. Match the launch, worktree and session
  result, follow-up link reconciliation, persisted message/link and navigation to the visible
  toasts. Preserve useful feedback for retained resources or partial results. If changed, verify
  the outcome in the existing worktree browser coverage, including no replay.
- [x] 2.3 Check Track and Untrack individually on an authorised development-host chat. Verify the
  intended link/unlink request and current-session membership readback against visible feedback.
  Confirm Track is already host-only and keep Untrack's extension confirmation if the host is
  silent. Rerun the existing tracking guard and uncertainty coverage without absorbing either
  pre-existing Windows synchronisation fix.
