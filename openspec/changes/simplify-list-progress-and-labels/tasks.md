# Tasks

## 1. Native completion and activity

- [x] 1.1 Extend the existing fake-SDK List indicator/count cases in `test/panel.test.mjs` to fail
      on circular rendering; implement exact visible `completed of total`/`No tasks` text within the
      existing Change target, rebuild the panel and verify zero, partial, full and taskless counts
      remain visible and accessible in narrow and wide List.
- [x] 1.2 At the same panel seam, extend existing activity/navigation cases for a separate native
      activity button; reuse the retained activity control and remove only List's redundant
      ring/session arrangement, then verify representative-session priority, shaped states,
      idle/passive alignment, archived rows, tooltips-off descriptions and retained focus without
      new data reads.
- [x] 1.3 Extend existing responsive List cases at the panel seam and implement name/count stacking
      up to 640px, inline roomy counts and the retained 20rem action fallback; verify
      311/320/360/640/1000px widths, fine/coarse targets, long counts, stale/unavailable
      disclosures, primary destinations and unchanged Board/Work Status behaviour.

## 2. Intrinsic label capacity

- [x] 2.1 Extend existing List-label capacity cases in `test/panel.test.mjs` to fail on blanket
      narrow-label hiding; implement independently allocated label space beside actions, bounded
      inline space and no empty archived action column, then verify spare second-row space is used
      without title/action displacement or measurement feedback across resizing and presentation
      switches.
- [x] 2.2 At the same panel seam, extend ordered passive-overflow cases for a track too small to fit
      `+N`; implement the List-specific whole-preview yield/restore boundary in the retained helper
      and verify exact counts, metadata order, resize/font/reveal recovery, non-interactive
      overflow, full labels in Change and unchanged Board-card previews.

## 3. Combined acceptance

- [x] 3.1 Run the affected existing panel cases in Chromium, Firefox and WebKit at reference and
      enlarged text, including at least 311px with real panel gutters; record actual application
      geometry and commands, distinguishing it from static-preview evidence and naming unavailable
      coverage.
- [x] 3.2 Perform the `AGENTS.md` loopback development-host check with the rebuilt extension
      enabled; inspect counts, labels, passive/archived rows, native targets and primary action
      wrapping without creating real sessions or submitting workflow prompts.
- [x] 3.3 Before including this change in the 1.5.0 release candidate, run `npm run check`, inspect
      the rebuilt panel bundle and diff, and confirm no unintended Work Status or release-feature
      change; record results without tagging, pushing or releasing.
