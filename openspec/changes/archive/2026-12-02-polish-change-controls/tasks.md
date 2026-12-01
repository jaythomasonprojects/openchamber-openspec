# Tasks

## 1. Stable Labels focus styling

- [x] 1.1 At the fake-SDK-host seam in `test/panel.test.mjs`, reproduce first-focus styling with
      pointer hover retained over the Labels composite before any label selection. Confirm the
      background/image assertion fails for the reported mismatch, then correct the scoped composite
      styling in `panel/index.html`. Verify the focused test passes for initially empty and
      populated Labels, suggestion selection and new-label creation in light/dark themes, with focus
      visible and existing add/remove/save/Escape behaviour intact.
- [x] 1.2 Extend the same panel seam to cover a Labels draft during a host theme change and
      touch-style activation. Confirm each added regression assertion fails for its intended reason
      before its fix, then passes with the input, caret and draft retained and no incidental save.
      Reuse the first slice's style correction where sufficient; do not add a second state
      mechanism.

## 2. Consistent card controls

- [x] 2.1 At the fake-SDK-host seam in `test/panel.test.mjs`, first pin the failing card layout and
      More disclosure expectations, then render retained card controls as right-aligned `More`
      followed by the primary split button. Keep one undivided SDK trigger with accessible name
      `More`. Verify DOM/tab order, menu activation and overflow at desktop and 320px widths in both
      themes, while the primary divider remains unchanged.

## 3. Smaller, predictable destination menus

- [x] 3.1 At the fake-SDK-host seam in `test/panel.test.mjs`, update all-stage card/detail menu and
      tooltip expectations and confirm they fail before implementation. Add shared per-change
      destination eligibility and use it for menu rendering, selection validation and the existing
      per-change dispatch guard: current/new chat for every available workflow, new worktree only
      for Apply. Verify exact workflow/destination order, separators, no new-worktree entries in
      More and no change to project-level actions or prompts.
- [x] 3.2 In the same panel seam, adapt existing tests that launch removed worktree variants to
      exercise Apply for common launch behaviour. Verify current-chat prompts stay unsent, new chat
      submits in the selected directory, Apply still creates one correctly named worktree, keyboard
      dismissal returns focus, and stale/context/removal/pending and partial-outcome guards still
      pass. For any additional regression assertion, establish the intended failing case before its
      fix; retain existing shared-launch coverage rather than removing it.
- [x] 3.3 At the fake-SDK-host seam in `test/panel.test.mjs`, first reproduce detail's separate
      workflow buttons against the revised single-primary/More expectations. Share the retained
      compact controls across cards and detail, removing unused rendering options. Verify all-stage
      More order and exact destinations, menu activation, right alignment, DOM/tab order and
      overflow at desktop and 320px widths in both themes. Preserve the primary divider, retained
      handles and focus, and detail footer delete/refresh controls and their behaviour.
- [x] 3.4 At the same panel seam, adapt secondary detail launches to More without dropping existing
      coverage. Verify unsent current-chat drafts, new-chat submission, Apply-only worktrees,
      keyboard dismissal/focus return and stale stage/context/removal/pending/partial-outcome guards
      on detail. Establish the intended failing case before fixing any additional regression.
- [x] 3.5 At the fake-SDK-host seam in `test/panel.test.mjs`, pin plain `More` text without a
      disclosure arrow on cards and detail and confirm the assertions fail first. Remove only that
      arrow from the shared trigger. Verify menu activation, dismissal/focus return and retained
      primary split arrows, ordering and destinations.
- [x] 3.6 At the same seam, reproduce Project's unpinned Config → Specs → Config selection before
      manual scrolling and replace its obsolete per-tab page-offset expectations. Extract Change's
      existing document-start alignment into the shared document layout and use it from both views;
      remove Project's tabScroll bookkeeping. Verify pointer/touch and keyboard switching,
      short/empty/loading content, repeated selections and document ends. Keep first-entry
      properties, scoped lazy reads, retained panels/focus and ordinary refresh/theme/reopen scroll
      behaviour. Extend the existing Change layout cases rather than adding a test file or helper.

## 4. Cross-browser and visual acceptance

- [x] 4.1 Rebuild the panel with `npm run build:panel`, run the affected focused tests in
      `test/panel.test.mjs` in Chromium, Firefox and WebKit using `OPENSPEC_TEST_BROWSER`, then run
      affected lint, format and type checks. Record commands and results, including unavailable
      browser coverage, and confirm the generated panel bundle is included. Reserve `npm run check`
      for a release or an explicit request.
- [x] 4.2 Update/reinstall and disable/re-enable the extension in the loopback development host as
      described in `AGENTS.md`. Visually review first Labels activation and after
      selecting/creating, right-aligned More-before-primary cards, the plain undivided More label
      and matching compact card/detail controls and menus at desktop and mobile widths, with detail
      delete and refresh preserved. Record what was observed and what was not verified; ask before
      creating any real sessions or worktrees. Verify the implementation against the revised
      artefacts and resolve in-scope issues before marking acceptance complete. Review Project and
      Change tab pinning on repeat switches, including returning to Config without first scrolling.

## Baseline evidence: completed card and Labels scope

This evidence predates the detail-control revision. Tasks 3.3, 3.4, 4.1 and 4.2 require fresh
evidence before the revised change is complete.

- Regression-first Chromium runs reproduced the SDK hover gradient on first pointer/touch focus and
  during theme changes, the primary-before-More DOM order and missing More arrow, and the obsolete
  Explore worktree entry. Each affected test passed after its implementation slice.
- Rebuilt `panel/main.js` with `npm run build:panel`. The final build used
  `npm run build:panel -- --preserve-symlinks` to retain portable dependency comments when
  `node_modules` is linked from the main checkout.
- Focused browser command, with `OPENSPEC_TEST_BROWSER` set to each browser:

  ```sh
  node --test --test-name-pattern='Labels (first activation|draft and caret)|metadata blur saves|approved stacked metadata keeps|board card (Primary and More|More retains launch|layout retains|More discloses|activity retains)|detail back and standalone|workflows retain current|Apply native menu|new-worktree Apply|worktree Apply|new-chat targeting|workflow outcomes reject.*change actions|confirmed unavailable detail|missing skills warn' test/panel.test.mjs
  ```

  Chromium: 23 passed. Firefox: 23 passed. Native WebKit could not load `libevent-2.1.so.7`; the
  same 23 tests passed in `mcr.microsoft.com/playwright:v1.63.0-noble`, using a disposable checkout
  copy, isolated `HOME`, `npm ci` and a panel rebuild. No browser coverage is unavailable.

- `npm run lint`, `npm run typecheck` and
  `npx prettier --check src/panel/primary-action.ts src/panel/workflow.ts src/panel/controller.ts panel/index.html test/panel.test.mjs`
  passed. `openspec validate polish-change-controls --strict --json` passed.
- Reinstalled this worktree's built extension from `/tmp/polish-change-controls-extension` inside
  the existing loopback development container, without overwriting its `/extension` main-checkout
  mount. Allowed the unchanged permissions, disabled and enabled it, and confirmed **Enabled**.
- Live Chromium visual review used the existing disposable `readme-demo` project at
  `http://127.0.0.1:57124`. Reviewed desktop at 1440px and the host's mobile modal at 390px and
  320px, in light and dark system themes, including actual emulated taps. Labels kept their
  background and focus outline on first activation and after selecting and creating draft labels.
  Suggestion highlighting stayed local. Cards showed right-aligned, undivided More before the
  primary split button. Card/detail menus offered worktrees only for Apply and kept their order.
  Draft labels were cancelled with Escape. Screenshots are under `/tmp/opencode/polish-live-*.png`.
- No real sessions or worktrees were created. Real launch execution and physical-device acceptance
  were not exercised; launch semantics and guards were checked through the fake SDK host. The
  release-only `npm run check` was not run.

## Baseline artefact verification

- Completeness: 7/7 tasks, 4/4 added or modified requirements and all 17 scenarios accounted for.
- Correctness: Labels styling maps to `panel/index.html`'s composite `:hover:focus-within` override
  and the first-activation/theme-draft tests. Workflow vocabulary, placement and menus map to
  `src/panel/primary-action.ts` and `src/panel/workflow.ts`, covered across every stage.
  `src/panel/controller.ts` checks destination eligibility before the retained composition and
  host-launch paths; existing tests cover unsent drafts, routing, ownership, failures and stale
  selections. Refresh and custom-artefact behaviour remain unchanged.
- Coherence: retained SDK handles, actual DOM order, theme tokens and one per-change destination
  policy follow the design. Project actions, prompts, protocol, dependencies and manifest are
  unchanged.
- Final Chromium rerun: 27 passed, using the focused expression above plus
  `|Apply menu rejects|a failed Proposal advances|board bottom bar keeps|settings retain tooltip`.
  Lint, typecheck and affected formatting checks passed again. Re-enabled the final portable bundle
  and repeated all six live theme/viewport combinations successfully.
- No critical issues, warnings, suggestions or skipped artefact checks. Verification passed;
  physical-device and real-launch limits remain as recorded above.

## Revised-scope evidence

The following detail-control evidence predates the plain-More/shared-scroll revision.

- Regression-first Chromium tests failed on detail's extra Explore button and absent More trigger,
  then passed after both callers adopted the same compact renderer. Unused `compact` and
  `defaultLast` options were removed. Existing secondary detail actions were moved to More in the
  tests without removing their prompt, colour, stage, sizing or launch checks.
- Rebuilt the tracked panel bundle with `npm run build:panel -- --preserve-symlinks`. Focused
  command, with `OPENSPEC_TEST_BROWSER` set to each browser:

  ```sh
  node --test --test-name-pattern='card and detail Primary|detail compact controls|More retains launch|board card (layout retains|More discloses|activity retains)|Labels (first activation|draft and caret)|metadata blur saves|approved stacked metadata keeps|detail back and standalone|workflows retain current|Apply native menu|new-worktree Apply|worktree Apply|new-chat targeting|workflow outcomes reject.*change actions|confirmed unavailable detail|missing skills warn|Apply menu rejects|a failed Proposal advances|board bottom bar keeps|settings retain tooltip|completed board and detail|Planning detail explores|presentation footer|detail refresh marks|confirmed deletion removes|a refreshed incomplete summary' test/panel.test.mjs
  ```

  Chromium, Firefox and WebKit: 36 passed each, no failures or skips. WebKit used the documented
  `mcr.microsoft.com/playwright:v1.63.0-noble` route with a disposable checkout copy, isolated
  `HOME`, `npm ci` and panel rebuild.

- `npm run lint`, `npm run typecheck`, `git diff --check` and
  `npx prettier --check src/panel/primary-action.ts src/panel/detail-view.ts src/panel/board-view.ts test/panel.test.mjs openspec/changes/polish-change-controls`
  passed.
- Reinstalled the updated folder extension in the loopback development host, disabled/enabled it and
  confirmed Enabled. Live Chromium review passed at desktop 1440px and mobile modal 390px/320px in
  both themes, including emulated taps. Detail showed More before Apply at the right edge; More
  listed Verify current/new chat, then Update current/new chat, with one separator. Only Apply's
  arrow offered New worktree. Delete opened its confirmation and Cancel preserved the change;
  Refresh remained operable. Labels retained their styling and draft labels were cancelled.
  Screenshots: `/tmp/opencode/polish-live-detail-compact-*.png` and
  `/tmp/opencode/polish-live-detail-menu-*.png`.
- Real sessions/worktrees and physical devices were not exercised. Fake-host tests verified launch
  semantics, stale/pending guards, partial outcomes, deletion and refresh. No full release suite,
  commit, archive or publication was performed.

## Revised artefact verification

| Dimension    | Result                                                                  |
| ------------ | ----------------------------------------------------------------------- |
| Completeness | 9/9 tasks; 4/4 requirements implemented; all 17 scenarios accounted for |
| Correctness  | Focused tests and live review match the revised requirements            |
| Coherence    | Shared retained SDK controls and destination policy follow the design   |

- Labels map to the composite override in `panel/index.html` and the first-focus/theme tests.
- Workflow vocabulary, ordering and disclosure map to `src/panel/primary-action.ts`, called without
  rendering options by both `board-view.ts` and `detail-view.ts`. All-stage menu tests and the
  detail layout test cover the revised presentation. Detail's utility controls and callbacks are
  unchanged; refresh, deletion/cancellation, unavailable and pending behaviour passed.
- Destination eligibility maps to `src/panel/workflow.ts` and `controller.ts`. Both surfaces'
  launch-guard tests cover More's drafts/new chats, stale selections and pending launches.
- Host delegation remains in the existing controller/worktree boundary, covered by the Apply
  routing, ownership, collision, partial-outcome and late-navigation tests on both surfaces.
- Strict OpenSpec validation passed. The baseline scenario heading `Keep detail controls unchanged`
  is retained because the CLI rejects omitted scenario identities; its body specifies compact
  workflow controls and preserved footer utilities, not separate workflow buttons.
- No critical issues, warnings, suggestions or skipped artefact checks. Verification passed within
  the agreed test seams, with the real-launch/physical-device limits recorded above.

## Plain More and shared-scroll evidence

- Red: both More assertions found `More ▾` instead of `More`; Project's new selection test found its
  toolbar unpinned, and the long-document case restored deep scroll instead of the document start.
  Green: the shared plain label and layout alignment operation passed these regressions.
- The implementation moves Change's existing calculation into `layout.alignDocument()`, calls it
  from both views and removes Project's `tabScroll`. First-entry and unchanged-selection guards
  remain in the views. No new scroll state, observer, controller, dependency or test helper.
- Rebuilt `panel/main.js` with `npm run build:panel -- --preserve-symlinks`. Ran the 36-case focused
  expression in the detail-control evidence above, extended with
  `|Project tab changes pin|hides unfinished entry points|approved Change order|counted tabs use listing|Back restores the board scroll|Project alone shows|project page closes on`.
  Command:
  `OPENSPEC_TEST_BROWSER=<browser> node --test --test-name-pattern='<expression>' test/panel.test.mjs`.
  Chromium, Firefox and WebKit: 43 passed each, no failures or skips. WebKit used the documented
  Playwright 1.63.0 Noble Docker route with isolated HOME, a checkout copy, npm ci and panel build.
- `npm run lint`, `npm run typecheck` and
  `npx prettier --check src/panel/layout.ts src/panel/project-view.ts src/panel/detail-view.ts src/panel/primary-action.ts test/panel.test.mjs openspec/changes/polish-change-controls`
  passed. Formatting of the new Project delta was corrected before the final check.
- Reinstalled the updated extension in the loopback Docker host, disabled/enabled it and confirmed
  Enabled. Live Chromium review passed at desktop 1440px and mobile 390px/320px in light/dark
  themes. Plain More, retained primary arrows, menus, Labels and footer utilities were reviewed.
  Project showed properties on first entry; Config/Specs repeat selections and keyboard switches
  pinned the toolbar flush to the scroller top and placed the document immediately below it.
  Change's Specs/Proposal/Design/Proposal sequence stayed pinned too. Screenshots:
  `/tmp/opencode/polish-live-project-*.png`, `polish-live-change-tabs-*.png` and the existing
  card/detail screenshot series.
- No real sessions/worktrees were created or deleted. Physical-device testing and the full release
  suite remain outside this verification; touch selection was emulated in the existing seams.

## Final artefact verification

| Dimension    | Result                                                                   |
| ------------ | ------------------------------------------------------------------------ |
| Completeness | 11/11 tasks, 6/6 requirements and 30 scenarios accounted for             |
| Correctness  | 43 focused cases passed in each browser; six live theme/viewport reviews |
| Coherence    | One shared alignment calculation, plain More and retained SDK controls   |

The two added deltas preserve their complete baseline requirements and scenario identities while
replacing Project's per-tab page-offset contract. `layout.ts` supplies alignment to Project's
actual-tab-change handler and Change's guarded subsequent-selection path. Existing native sticky
styles and panel minimum height support short/loading content. The panel cases cover initial entry,
repeat/keyboard/touch switches, retained reads/panels/focus, document ends and ordinary
refresh/theme/reopen behaviour. The earlier Labels, workflow, destination and host-delegation checks
remain covered by the same focused run.

Strict OpenSpec validation, formatting, lint, typecheck and `git diff --check` passed. The installed
Docker panel bundle's SHA-256 matches the worktree bundle. No critical issues, warnings, suggestions
or skipped artefact checks were found. Verification passed within the recorded device/launch limits.

## Review follow-up: archived-to-active detail

- Review found a lifecycle regression missed by the earlier verification: archived detail disposed
  the retained More menu, so reopening active detail restored only its primary split button.
- Extended the existing archived-card panel case with archived → Back → active navigation and an
  Update-in-current-chat selection. Before the fix, it failed with zero More buttons instead of one.
  After removing `action.dispose()` from the archived update branch, it passed and composed the
  expected Update prompt. Archived controls stay hidden; final view disposal still releases the
  handle.
- Rebuilt with `npm run build:panel -- --preserve-symlinks`. Ran
  `OPENSPEC_TEST_BROWSER=<browser> node --test --test-name-pattern='archived cards isolate|review archived detail|detail compact controls|detail More retains launch' test/panel.test.mjs`:
  four passed each in Chromium, Firefox and Docker WebKit (Playwright 1.63.0 Noble), no skips. Lint,
  typecheck and affected formatting passed.
- Reinstalled and disabled/enabled the extension in the loopback development host. Live Chromium
  checks passed for archived-to-active More visibility, menu contents and Escape focus return on
  desktop/mobile in both themes. Live checks did not launch workflows; secondary dispatch was
  verified in the fake host. Full release checks and physical devices were not rerun.

## Pre-archive verification: 2026-12-02

- Fresh status and apply instructions confirmed all artefacts complete and 11/11 tasks done.
  Reviewed all six requirements and 30 scenarios against the implementation, tests and design.
  Labels maps to `panel/index.html`; workflow presentation, destinations and delegation map to
  `primary-action.ts`, `workflow.ts` and `controller.ts`; Project/Change selection maps to the
  shared operation in `layout.ts` and its two callers. The archived-detail lifecycle fix remains
  covered. No missing implementation, scenario coverage or design deviations found.
- Rebuilt with `npm run build:panel -- --preserve-symlinks`. Reran the 43-case focused expression
  above plus `|archived cards isolate|review archived detail`: 45 passed each in Chromium, Firefox
  and Docker WebKit, with no failures or skips.
- `npm run lint`, `npm run typecheck`, affected Prettier checks,
  `openspec validate polish-change-controls --strict --json` and `git diff --check` passed. Repeated
  the six live theme/viewport checks and four archived-to-active checks successfully. The installed
  development-host bundle matches the rebuilt bundle. Physical devices, real workflow launches and
  the full release suite remain outside the agreed verification scope.
- With user approval, synchronised the four capability specs: one added requirement and five
  modified requirements. All six requirement blocks and 30 delta scenarios match the main specs.
  Titles, Purpose sections, unrelated requirements and existing scenario identities are preserved.
  `openspec validate --specs --json`: 19 passed, no failures. Existing long-description warnings
  remain; the sync added no new warning entries. Main-spec formatting also passed.
