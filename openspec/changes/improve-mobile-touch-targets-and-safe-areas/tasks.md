# Tasks

Target 1.4.0. The keyboard change supplies the device-layout integration used for safe-area metrics.
Use the pinned touch commits in proposal.md, excluding their Work Status stylesheet.

## 1. Touch sizing and safe-area layout

- [ ] 1.1 At `test/panel.test.mjs`'s existing fake-host seam, adapt the contributor's visible-target
      sweep and confirm current coarse controls, including split arrows, fail the 44×44px minimum.
      Integrate scoped main-panel CSS minima, search-clear room, disclosure padding and tab-panel
      sizing. Verify Board, Change, Project, their dialogues, opened menus and disclosures at
      390×844; measure effective area under clipping rather than hiding or skipping failing targets.
- [ ] 1.2 In the same panel seam, adapt narrow-footer and typography coverage alongside the sizing
      change. Verify 320px/390px widths and 14px/16px/20px root text preserve coarse minima through
      wrapping, unchanged fine-pointer metrics, labels, focus, split joins, action order and all
      workflow destinations. Replace only superseded touch-size/one-row expectations. Confirm
      document ends and horizontally scrolling tabs stay reachable.
- [ ] 1.3 In the same panel file, add the donor's safe-area mapping/render checks and confirm the
      current footer ignores a 34px bottom inset. Extend the keyboard change's single layout owner
      and footer padding. Verify ordinary 12px spacing plus the closed-keyboard inset, zero/absent
      metrics, keyboard-open suppression and later metric changes without a remount or board read.

## 2. Focused integration

- [ ] 2.1 Rebuild the panel and run focused touch-target, footer, typography, tab/disclosure and
      first-touch metadata regressions. Run targeted lint/format, `npm run typecheck`,
      `git diff --check` and
      `openspec validate improve-mobile-touch-targets-and-safe-areas --strict --no-interactive`.
      Inspect the diff for unchanged fine-pointer presentation and no status/attach UI changes.
- [ ] 2.2 Verify combined keyboard, safe-area and navigation-focus cases after all three mobile
      slices are integrated. Confirm mounted controls retain focus and normal scrolling, and record
      the possible host-provided Android inset duplication rather than add OS heuristics.

Full acceptance, including `npm run check`, Chromium/Firefox/WebKit, native CI and the loopback
host, is tracked once in `../fix-panel-identity-for-side-by-side-installs/tasks.md`, section 3.
Record any unavailable physical-device checks separately from browser emulation.

## Workflow follow-up

- Review implementation and combined acceptance before spec sync/archive. Preserve profile-aware
  Project layout when reconciling this change's separate viewer-layout requirement blocks.
- Leave retained Work Status sizing for its 1.6.0 reassessment; do not enable it for this release.
