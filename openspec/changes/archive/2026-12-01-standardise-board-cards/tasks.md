# Tasks

## 1. Compact board-card slices

Use the existing `test/panel.test.mjs` fake-host seam for every automated test below. Author each
slice's tests with its implementation, but defer running them until the visual review in 1.4 is
approved. Build and typecheck are permitted before that approval. Prefix new cases with `board card`
so they can be selected together. Do not mark the slices complete without their post-review focused
verification.

- [x] 1.1 Implement the shared card structure in the retained board renderer and CSS, with maximum
      two-line titles and three-line goals, natural card heights, omitted absent goal/label rows and
      a bottom-aligned footer. Top-align cards within each grid row without stretching sparse cards.
      At the existing panel seam, replace reserved-height expectations with cases for
      short/long/missing values, shorter sparse cards sharing the busy cards' top edge, both
      progress summaries, taskless and archived cards, full accessible names and stable native
      activity-slot geometry. Verify the preview with `npm run build:panel`, `npm run typecheck` and
      visual inspection; after 1.4, obtain expected-failure and passing evidence for those focused
      cases.
- [x] 1.2 Implement compact mode in the shared label helper while retaining default detail wrapping:
      whole ordered badges and a measured, passive `+N` indicator with accessible hidden-count text.
      Remove the counter button, label popover, reveal state, focus handling and reveal cleanup. At
      the existing panel seam, replace popover expectations with cases for all-fit, no labels or
      reserved row, no badge fitting, a long first label, exact hidden counts, markup-like text, a
      non-focusable/non-interactive count, full labels on opening detail, resize, typography changes
      and hidden-section reveal. Pin search over hidden labels and no extra board reads. Verify
      build/typecheck and visual behaviour; after 1.4, obtain focused expected-failure and passing
      evidence.
- [x] 1.3 Implement board-only Primary + More presentation in the existing workflow helper,
      retaining detail's full button set and ordering. At the existing panel seam, update superseded
      direct-card workflow assertions and add cases covering every stage's primary and More entries,
      current-chat drafts, fake new-chat/worktree dispatch, keyboard dismissal, disabled/pending
      controls and stale selection rejection. Verify build/typecheck and visible controls; after
      1.4, obtain focused expected-failure and passing evidence without changing prompt or launch
      semantics.
- [x] 1.4 Rebuild and update/reinstall the candidate in the loopback development host, disable and
      enable the extension and confirm Enabled. Show active and archived cards with varied titles,
      goals, labels and progress in wide and narrow layouts for manual review. Include short sparse
      cards beside taller busy cards, omitted empty rows and aligned top edges. Verify Primary +
      More, passive hidden-label counts and opening detail for complete labels without creating real
      sessions or worktrees. Wait for explicit visual approval of this presentation before running
      tests or marking the presentation approved.
- [x] 1.5 After visual approval, verify slices 1.1–1.3 at their agreed panel seam. Record each new
      regression's expected baseline failure and final passing result, using only this change's
      owned behaviour for baseline comparison and preserving unrelated work. Rebuild the panel
      before each candidate run. Run the focused new `board card` cases and the affected existing
      caption, badge, workflow, archived, long-title and activity cases; fix regressions within
      those slices before marking them complete.

## 2. Cross-cutting acceptance

- [x] 2.1 Run the affected panel cases in Chromium, Firefox and WebKit using `OPENSPEC_TEST_BROWSER`
      and the existing test runner after `npm run build:panel`. Verify 320px and wide layouts,
      light/dark themes, enlarged host text and coarse-pointer SDK sizing. Confirm retained focus,
      full detail content and existing workflow controls, and no additional board reads. Record
      commands, browser results and any unavailable coverage; do not substitute a full suite for the
      agreed focused checks.
- [x] 2.2 Rebuild the tracked `panel/main.js`, rerun the final build/typecheck and repeat the
      development-host smoke check if post-review fixes affected the visible result. Verify that
      only the intended panel source, CSS, existing tests and generated panel bundle changed, and
      report anything not verified. Do not change service bundles, dependencies, manifest
      permissions or CLI behaviour for this presentation-only change.

## 3. Review regression follow-up

- [x] 3.1 In the existing `withPanel` long-custom-tab case in `test/panel.test.mjs`, replace the
      superseded direct-card workflow expectation with Propose as the only primary action and
      Explore available through More. Retain the subsequent overflowing-tab and fallback-Tasks
      assertions. After visual approval of the combined candidate with `minor-fixes` task 8.1,
      confirm the recorded stale-expectation failure becomes a focused pass at the same panel seam.

## Verification evidence

- The top-aligned development-host presentation and matching planning edits received explicit visual
  approval before automated tests. The candidate was installed from `/extension`, disabled, enabled
  and confirmed Enabled. No real sessions or worktrees were created.
- Baseline: `14f3db9` in a disposable checkout copy, with the candidate panel tests and unchanged
  dependencies. `npm run build:panel` followed by
  `node --test --test-name-pattern='^board card' test/panel.test.mjs` produced six expected
  failures: the geometry case lacked the shared footer; the passive-count and measurement cases
  lacked the compact label row; the stage-workflow, launch-guard and layout-matrix cases lacked
  More. The activity-slot preservation case passed on both baseline and candidate, as expected for
  retained behaviour.
- Final focused acceptance: all seven new cases and 25 affected existing cases passed in Chromium,
  Firefox and WebKit, 32/32 each with no skips. Each candidate run followed `npm run build:panel`.
  Coverage includes 320px/wide layouts, both themes, enlarged host text, coarse-pointer sizing,
  retained focus, complete detail metadata, workflow guards and unchanged board-read counts.
- Native WebKit lacked `libevent-2.1.so.7`. The WebKit run passed in the matching Playwright 1.63.0
  Noble image with isolated HOME, read-only checkout/dependencies and no network access.
- Build, typecheck, focused ESLint, formatting of changed source/tests/Markdown, and scope checks
  passed. Service/status bundles, dependencies, permissions and CLI behaviour were unchanged.
- Test filter and final logs: `/tmp/opencode/cards-focused-pattern.txt` and
  `/tmp/opencode/cards-top-{baseline,chromium,firefox,webkit}-accepted.log`.
- Integration with `dev` at `d17a344` retained its shared workflow-action styles, document layout
  and fine/coarse-pointer workflow geometry coverage. The expanded merge check passed 40 cases in
  each browser, with no failures and one existing project-authoring feature-gate skip. Filter and
  logs: `/tmp/opencode/cards-merge-pattern.txt` and
  `/tmp/opencode/cards-merge-{chromium,firefox,webkit}.log`.
- Review follow-up: the long-custom-tab case retains its overflow/fallback-Tasks assertions and
  checks Explore through More. Its stale direct-button expectation failed in the review at
  `e74dfbd`; the corrected case passed in all three browsers. The combined follow-up passed 13/13
  focused cases per browser and the Chromium panel suite passed 188 cases with no failures and 17
  existing skips. Evidence: `openspec/changes/minor-fixes/verification.md`, review-follow-up
  section.

## Workflow follow-up

- Review the completed change and request archive separately.
- At release, run `npm run check` and the required Chromium, Firefox and WebKit verification under
  the repository's release instructions. This change does not authorise a release, tag or push.
