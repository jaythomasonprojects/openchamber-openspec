# Tasks

## 1. Separate Work Status launch preflight from completion

- [x] 1.1 Extend the fake SDK seam in `test/panel.test.mjs`, reproduce before fixing, then preserve
  dispatched outcomes across the existing Work Status read. Hold launch and Refresh replies
  independently. For confirmed New chat and New worktree submission, verify one open after
  same-scope settlement and no duplicate confirmation; for failed send or an uncertain response,
  verify one actionable warning with any retained IDs/paths, no navigation and no retry. Assert no
  additional launch-driven read beyond existing preflight/worktree reconciliation and that pending
  clears.
- [x] 1.2 At the same seam, verify no stale navigation or outcome feedback when the held listing
  establishes replacement or the chat switches A to B to A, and no dispatch when a held preflight
  becomes stale. Rebuild with `npm run build:status` and `npm run build:panel`, and run the focused
  Chromium cases plus existing main-panel dispatch and feedback cases. Preserve Windows waits
  and report exact results and gaps.
