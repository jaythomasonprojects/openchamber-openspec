# Tasks

Target 1.4.0. The keyboard change supplies the device-layout integration used for safe-area metrics.
Use the pinned touch commits in proposal.md, excluding their Work Status stylesheet.

## 1. Touch sizing and safe-area layout

- [x] 1.1 At `test/panel.test.mjs`'s existing fake-host seam, adapt the contributor's visible-target
      sweep and confirm current coarse controls, including split arrows, fail the 44×44px minimum.
      Integrate scoped main-panel CSS minima, search-clear room, disclosure padding and tab-panel
      sizing. Verify Board, Change, Project, their dialogues, opened menus and disclosures at
      390×844; measure effective area under clipping rather than hiding or skipping failing targets.
- [x] 1.2 In the same panel seam, adapt narrow-footer and typography coverage alongside the sizing
      change. Verify 320px/390px widths and 14px/16px/20px root text preserve coarse minima through
      wrapping, unchanged fine-pointer metrics, labels, focus, split joins, action order and all
      workflow destinations. Replace only superseded touch-size/one-row expectations. Confirm
      document ends and horizontally scrolling tabs stay reachable.
- [x] 1.3 In the same panel file, add the donor's safe-area mapping/render checks and confirm the
      current footer ignores a 34px bottom inset. Extend the keyboard change's single layout owner
      and footer padding. Verify ordinary 12px spacing plus the closed-keyboard inset, zero/absent
      metrics, keyboard-open suppression and later metric changes without a remount or board read.

## 2. Focused integration

- [x] 2.1 Rebuild the panel and run focused touch-target, footer, typography, tab/disclosure and
      first-touch metadata regressions. Run targeted lint/format, `npm run typecheck`,
      `git diff --check` and
      `openspec validate improve-mobile-touch-targets-and-safe-areas --strict --no-interactive`.
      Inspect the diff for unchanged fine-pointer presentation and no status/attach UI changes.
- [x] 2.2 Verify combined keyboard, safe-area and navigation-focus cases after all three mobile
      slices are integrated. Confirm mounted controls retain focus and normal scrolling, and record
      the possible host-provided Android inset duplication rather than add OS heuristics.

Full acceptance, including `npm run check`, Chromium/Firefox/WebKit, native CI and the loopback
host, is tracked once in
[shared acceptance](../2026-12-03-fix-panel-identity-for-side-by-side-installs/tasks.md), section 3.
Record any unavailable physical-device checks separately from browser emulation.

## Workflow follow-up

- Review implementation and combined acceptance before spec sync/archive. Preserve profile-aware
  Project layout when reconciling this change's separate viewer-layout requirement blocks.
- Leave retained Work Status sizing for its 1.6.0 reassessment; do not enable it for this release.

## Focused proof

The slice passed 47 focused Chromium checks after expected RED failures for 24×36px split arrows and
12px footer padding instead of 46px. At `afe846c`, the integration owner rebuilt the panel and
repeated the combined existing-panel selection: 69 passed, zero failed, one existing
disabled-Project-authoring skip. Independent Sol review found no blockers.

Exact slice commands and limits are in `/tmp/opencode/mobile-rc-touch/acceptance-notes.md`; combined
commands, output and static checks are in `/tmp/opencode/mobile-rc-integration/`. These are
fake-host results, not real-host or physical-device acceptance. The host may already reserve its
reported bottom inset, causing cosmetic extra Android spacing; no platform heuristic is added.
Combined full-suite, browser, CLI-floor, native CI and partial loopback-host results are recorded in
the shared acceptance's Combined evidence and remaining limits section. Physical-device, nonzero
live keyboard/inset, model-backed and post-push dev CI coverage is not established.
