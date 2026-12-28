# Tasks

## 1. Reconcile exact links missing from the Work Status listing

- [x] 1.1 Extend the fake SDK seam in `test/panel.test.mjs`, reproduce before fixing, then queue
  the existing Work Status read for a newly observed missing link. Mount Work Status before a
  Board create, Track in this chat, and assert the persisted exact link, one resulting Status
  listing, selected-only summaries and the new row without manual Refresh. Count the Board's
  normal create reload separately and assert tracking causes no Board reload.
- [x] 1.2 In the same seam, verify that an exact inactive link gets at most one reconciliation
  without a row or summary for it, and that duplicate deliveries, activity-only updates and
  wrong-scope links cause no further reads. Verify coverage recovery and held-read coalescing using
  the existing tests. Rebuild with `npm run build:status` and `npm run build:panel`, run the
  focused Chromium cases, preserve Windows waits and report exact results and gaps.
