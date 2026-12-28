# Tasks

## 1. Reset Board state when planning is replaced

- [x] 1.1 Extend the fake SDK seam in `test/panel.test.mjs`, reproduce before fixing, then reset
  prior-target data when Refresh discovers the replacement listing. Keep the checkout, root and
  change ID identical with distinct old/new labels. Check Board return, no stale card or editable
  detail, and zero metadata writes while the replacement summaries are held, after a per-change
  failure and after a batch failure. Release or recover the summaries, explicitly reopen the fresh
  Change and assert one metadata write scoped to the replacement with only its intended labels.
- [x] 1.2 Rebuild with `npm run build:panel` and run the focused Chromium fake SDK regression
  together with the existing same-target retained-detail, summary-failure and planning-replacement
  tests. Preserve existing Windows waits and report exact results and gaps.
