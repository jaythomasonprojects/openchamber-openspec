# Tasks

## 1. Keep setup feedback on the Board

- [x] 1.1 Use the existing absent/present distinction to show the present-root diagnostic inline
  without a Board toast. Extend the existing setup and refresh fixtures in `test/panel.test.mjs`:
  check initial load and repeated Refresh for both branches, Settings setup availability, no setup
  write, recovery after correction, and an unrelated read failure that still toasts. Rebuild the
  panel bundle and run those cases.
- [x] 1.2 Verify the Board's setup feedback on the loopback development host with a disposable
  project, without creating a session or worktree. Compare Board and Work Status separately and
  together; record which frame issues each toast request, and check that the Board's setup alert
  remains specific and visible on repeat Refresh. Keep the two pre-existing Windows test waits
  outside this change.
