# Tasks

The change is reopened to finish verification. The user authorised updating and running automated
tests, replacing the earlier Docker-only restriction. Reconcile the passive-circle, 28ch name-budget
and narrow-label-cutoff expectations, cover the focus regressions and verify the live transition.
Required failing or unavailable checks leave this change incomplete. No push or release is approved.

The eight completed tasks cover the approved dash/List baseline. The added filter-panel styling is
implemented, Docker-reviewed and separately visually approved. Commit `54f947b` and the synced main
specs remain intact. The completed entries and evidence below record that baseline; section 5
records the separate verification required beyond the earlier visual approvals.

## 1. Finish the reviewed native activity control

- [x] 1.1 Retain the spike's small native outline button and SDK disabled updates in
      `src/panel/activity.ts`, including idle accessible identity, guarded session navigation,
      Change's idle hiding and archived absence; retain the removal of obsolete passive-slot CSS.
      Verify by reviewing the source diff against the activity specs, with no custom disabled
      styling, classification/subscription changes, More changes or progress changes.
- [x] 1.2 Replace only the idle circle path in `src/panel/button-icon.ts` with a centred horizontal
      dash using the existing SVG view box and stroke. Verify the source diff changes no active
      glyph, icon metrics or dependency.

## 2. Make List labels yield to the natural name width

- [x] 2.1 Replace List's fixed name budget and label-specific narrow hiding rule in
      `panel/index.html` with CSS-first intrinsic name sizing and a remaining-space label allocation
      immediately after the name, including archived rows. Add the approved small retained
      name/labels wrapper in `src/panel/board-view.ts`, preserving name focus and restoring the
      original parents outside List. Reuse existing badge folding and resize/typography handling;
      allow labels and their gap to yield completely before the name truncates. Verify the source
      diff preserves native activity/actions, narrow action scrolling and focus handling,
      Card/Compact layout and folding, with no new sizing engine or data reads.

## 3. Review the dash and List baseline in Docker

- [x] 3.1 Rebuild `panel/main.js` with `npm run build:panel` (use `-- --preserve-symlinks` with
      linked dependencies), then update/reinstall `/extension` in the loopback Docker host and
      Disable/Enable it as documented in `AGENTS.md`. Verify build success, Enabled state and that
      the served build includes both the idle dash and flexible List allocation, recording the
      source revision and uncommitted preview delta.
- [x] 3.2 Manually review Card, Compact and List in light/dark themes at normal and enlarged text,
      including a narrow/coarse-pointer layout. Verify native outline/disabled appearance, matching
      title alignment, idle accessible name and skipped keyboard target, separate Change navigation,
      no idle activity in Change or archived cards, unchanged Card/Compact layout and folding, and
      unchanged More/progress appearance. Report the browser and any unavailable device/theme
      coverage.
- [x] 3.3 Manually review List with short/long names and no/few/many labels on active and archived
      rows, resizing across the old 640px cutoff and changing text size. Verify labels begin just
      after each natural name rather than aligning in a column, fold through whole badges and `+N`,
      disappear completely with no competing gap before name truncation, and recover as capacity
      returns. Confirm short narrow rows can retain fitting labels, complete labels remain available
      in Change, and native controls stay reachable on a single row without page overflow.
- [x] 3.4 With existing authorised linked sessions where available, manually verify enabled
      running/waiting/failed navigation, representative-session priority and retained-button
      transitions back to the disabled dash without a Board reload. Ask before creating a session or
      worktree or sending a prompt; explicitly record unavailable coverage instead of claiming a
      pass.
- [x] 3.5 Present the finished Docker preview for approval and record the user's decision and actual
      manual coverage, including the unchanged automated-test mismatch. Verify approval applies to
      the rendered dash and flexible List build rather than the earlier preview; leave commits and
      releases for separate authorisation.

## 4. Give the filter panel native floating styling

- [x] 4.1 Update only the outer `.label-filter-dropdown` styling in `panel/index.html` to reuse the
      pinned SDK's floating border colour, shadow and background-clip treatment. Verify the source
      diff introduces no shadow constants, full popup class, inner-selector styling, dimensions,
      radius, placement, interaction, JavaScript or approved dash/List changes.
- [x] 4.2 Update/reinstall `/extension` in the loopback Docker host and Disable/Enable it as
      documented in `AGENTS.md`. Manually compare the outer filter with a native dropdown in
      light/dark themes and over mobile Card view at ordinary/enlarged text. Verify visible edge and
      shadow separation, viewport containment, scrollable choices, wrapped chips, retained input
      focus/caret, label selection/removal/clearing and condition-menu-before-picker Escape. Record
      the served page revision/hash, actual browser/device coverage and any unavailable checks;
      obtain approval of the new filter treatment without implying release authorisation.

## 5. Finish test reconciliation and focus verification

- [x] 5.1 Rebuild `panel/main.js` and run affected existing cases in `test/panel.test.mjs` to record
      the obsolete idle/List failures. At the existing fake SDK host seam, replace passive-slot,
      idle-button-hiding, 28ch-budget and blanket narrow-label-cutoff expectations with the native
      disabled dash and name-first capacity contract. Preserve meaningful Card/Compact, archived,
      accessibility, folding/recovery, native-target and filter-surface checks. Run the affected
      cases again and require them to pass; do not add a test file or helper.
- [x] 5.2 Extend existing cases in `test/panel.test.mjs` through the existing fake host. Verify a
      representative retained activity button transitions from enabled running activity to a
      disabled dash, moves focus to its own change name without navigation, and remains outside
      sequential keyboard navigation. Separately verify activity recovery does not redirect focused
      busy-disabled workflow destinations or toolbar controls. Demonstrate the checks detect the
      missing and over-broad focus predicates, then pass with the scoped correction. Keep any
      implementation fix minimal and rebuild the tracked panel bundle if it changes.
- [x] 5.3 Run `npm run check` after focused cases pass. Resolve failures attributable to this
      change, without dropping meaningful checks or refactoring unrelated work. Record the command
      and actual results; surface unrelated blockers explicitly. Keep this task unchecked until the
      required check passes.
- [x] 5.4 Update/reinstall `/extension` in the loopback Docker host and Disable/Enable it. Confirm
      the served bundle contains the scoped focus correction. With authorised linked activity,
      observe a focused running/waiting button become the disabled dash and focus move to the same
      change name without navigation; confirm pending workflow controls are not redirected. Ask
      before any real session/worktree creation or prompt. Record browser, served build and observed
      transitions. If activity or access is unavailable, report the blocker and leave this task
      unchecked; do not substitute fake-host evidence or re-archive.

## Dash and List baseline verification evidence

- The combined dash and flexible-List Docker baseline was visually approved through the review card.
  That approval does not include the added filter-panel refinement, commits, publication or release,
  and retains the automated-test and live activity coverage limitations below.
- Preview base: `73e23d380130843722138dc887f06fa3cf5266da`, with uncommitted changes to
  `src/panel/activity.ts`, `src/panel/button-icon.ts`, `src/panel/board-view.ts`, `panel/index.html`
  and the rebuilt `panel/main.js`.
- `npm run build:panel` succeeded. The Docker `/extension` installation was reinstalled, disabled,
  enabled and confirmed Enabled at `http://127.0.0.1:57124`.
- Served Chromium DOM confirms the native outline variant, actual disabled state, dash path
  `M6 12h12` and retained List identity wrapper. Its first row's label preview begins 8px after the
  natural name.
- Preview bundle SHA-256: `b9d63ed29478443ee2cd02bfa292b0674070ecce11664b666fb9073a29aac95a`.
  Stylesheet page SHA-256: `a5d8540285f1d0847b3c7ff01f82e8eca131617a476344e8a06df4b2b884b196`.
- Chromium live-host review sampled Card, Compact and List in dark mode at 100% interface size (14px
  frame root) and light mode at 150% (21px desktop root). A separate touch-enabled Chromium context
  reviewed the phone Workspace panel at 360px and 640px, with actual coarse-pointer media and the
  host's 24px enlarged mobile root. No page overflow occurred; the idle target measured
  approximately 60×62px in that enlarged touch view. Physical-device, Firefox and WebKit coverage
  was not performed; this was not an exhaustive theme/size matrix.
- Sequential keyboard navigation skipped the disabled idle control and reached the change name. A
  focused name retained focus when switching from List to Card. Card/Compact restored the original
  name and label parents, with no visible identity wrapper or changed phase-bar styling.
- Opening `active-counts` through its name exposed all six complete labels in Change, where idle
  activity remained hidden. Expanded archived rows showed names/labels without activity controls.
- List review used the existing `readme-demo` long-name fixture and `four-ui-acceptance` rows with
  no labels, one label, two labels and six labels. At enlarged touch width 360px the optional
  previews yielded to zero while action strips retained their full intrinsic widths. At 640px,
  `active-labels` regained both badges, `taskless-preview` showed complete `+2` alone and
  `active-counts` showed `improvement` plus `+5`. Archived label previews also recovered. Short-name
  previews were visible below the old 640px container cutoff; wide rows placed their labels
  immediately after each natural name rather than at a shared column boundary.
- No qualifying running, waiting or failed activity appeared in either reviewed fixture. Live
  enabled-session navigation, representative-session priority and active-to-idle transitions were
  therefore unavailable, not passed. No session/worktree was created and no prompt was sent. The
  conditional activity review is recorded under task 3.4; it is not active-state acceptance.
- Automated tests were neither edited nor run. Existing passive-circle, 28ch and narrow-cutoff
  expectations remain inconsistent with the revised behaviour. No full validation or release
  readiness is claimed.

## Filter-panel verification evidence

- Task 4.1 changes only the outer filter's border colour, background clipping and shadow in
  `panel/index.html:145–148`. The existing geometry, radius, inner selector and JavaScript are
  unchanged. SDK `dist/ui/style.js:240` uses the same properties for native popups.
- Reinstalled `/extension` in the loopback Docker host, then disabled and enabled OpenSpec. Settings
  confirmed Enabled. No rebuild was needed for the HTML-only adjustment.
- Preview base remains `73e23d380130843722138dc887f06fa3cf5266da`. Updated page SHA-256:
  `b5e6457112a242d756be785a75df4f9cb3208163df4ee28e0d5b48aa88e0fd77`. The served stylesheet and
  checkout stylesheet both hash to
  `f883c8871414ca58d2c526af669db419d7449db9889d66a49ea9629ea08325ee`. The host-wrapped served HTML
  response hashed to `17beb38406319020647e99c93dd9f633221c2bbab37b4e003eb26c692e517e43`. The panel
  bundle and all three approved source-file hashes match the dash/List baseline.
- Manual Chromium review of `four-ui-acceptance` compared the filter with its native condition menu.
  Computed border colour, layered shadow and padding-box clipping matched exactly in dark and light
  themes. The filter retained its own radius. Screenshots: `/tmp/opencode/filter-dark-native.png`
  and `/tmp/opencode/filter-light-enlarged.png`.
- Desktop review sampled 100% dark (14px frame root) and 150% light (21px root). Mobile Card review
  used a 360×800 viewport with confirmed coarse-pointer media in the extension iframe, at 100% (16px
  root) in both themes and enlarged 150% (24px root). The filter stayed at x=16 through x=344, with
  no horizontal page overflow. At enlarged text its bottom was 736px within the 744px frame; excess
  content remained scrollable. Selected long chips wrapped onto separate lines, retaining 44px
  minimum removal targets.
- Selected labels immediately filtered cards without closing the picker; removal and Clear restored
  the matching rows. Clear remained reachable by scrolling. First Escape closed only the native
  condition menu, and second Escape closed the picker and focused Labels.
- Changed the host theme through a second browser tab while the picker input held `label` with caret
  position 2. The original picker stayed open, retained the exact input node, focus, query and
  caret, and adopted the dark floating edge/shadow. Opening host Settings in the same tab dismisses
  the picker through its existing focus-out behaviour; that is not a theme regression.
- Mobile screenshots: `/tmp/opencode/filter-dark-mobile-100.png`,
  `/tmp/opencode/filter-light-mobile-100.png`, `/tmp/opencode/filter-dark-mobile-native.png` and
  `/tmp/opencode/filter-light-mobile-chips.png`. Physical-device, Firefox and WebKit checks were not
  performed. No automated tests, prompts, session/worktree creation, commits or publication.
- Source/artefact verification found all ten added/modified requirements mapped to implementation.
  `git diff --check` passed and `openspec validate refine-session-status-button` passed with the
  existing long-requirement warning. Previous unavailable live-activity coverage remains
  unavailable.
- The user approved the rendered filter treatment through the Docker screenshot review card. This
  decision covers the new border/shadow only, not commits, archive, publication or release. The
  browser review was stopped, temporary authentication state removed and the remembered
  development-host password forgotten.

## Review follow-up: activity focus

- Accepted the active-to-idle focus regression. `src/panel/board-view.ts` captures the focused
  control before updating activity, but the visible disabled button bypassed its existing
  change-name fallback. Only disabled `.session-activity` buttons join hidden controls in that
  fallback. Visible busy workflow and toolbar controls retain their existing focus behaviour. This
  preserves the keyboard user's place without activating the name or introducing another focus
  mechanism.
- Rebuilt `panel/main.js` with `npm run build:panel`; the build and `git diff --check` passed.
  Updated bundle SHA-256: `af1f38984708e93848f31a6c601f59bb22e0da9edb1620fc524905e07aa77d64`. This
  build supersedes the earlier bundle hashes; the HTML and filter styling are unchanged.
- Verification of this follow-up is source and generated-bundle inspection only. The active-to-idle
  live path remains unverified; no automated tests were added, edited or run. The Docker approvals
  above refer to the earlier visual build, not a live review of this focus correction.
- A second review identified that a general `:disabled` exception also redirected focus from busy
  workflow and toolbar controls. Narrowed it to `.session-activity button:disabled`. Source review
  traced SDK menu focus restoration, synchronous pending-state rendering and workflow-arrow
  disabling; the narrowed predicate leaves those visible controls outside the fallback.
- Left stale-row label allocation unchanged: the name and its existing disclosure intentionally take
  priority over optional labels. Left disabled hover tooltips to the native SDK behaviour; idle
  retains its accessible name. Left `panel/status.js` unchanged because its indicator never renders
  the idle glyph.

## Reopened automated verification evidence

This section records the pre-trim run; the condensed coverage is recorded below.

- Rebuilt the panel and reproduced seven failures in nine affected cases, including obsolete
  passive-slot selectors, the fixed name budget and blanket narrow-label hiding. The first full run
  exposed three more obsolete List assertions: narrow preview visibility, the display cutoff and an
  archived name button filling its row. Those assertions follow capacity and the retained identity
  allocation instead; action, accessibility, folding and overflow checks remain.
- Updated only `test/panel.test.mjs` at the existing fake SDK host seam. The List case covers
  natural and overlong names, ordered badges, complete `+N` alone, total disappearance before name
  truncation, recovery, active/archived rows, 311–1200px widths and 14px/24px text. The existing
  filter case compares its outer edge, shadow and background clipping with the real SDK condition
  menu in light and dark themes.
- Added regression checks for focused running/waiting activity becoming idle in Card, Compact and
  List, retaining the button, restoring its own name's focus without navigation and skipping the
  disabled dash during sequential navigation. Separate checks cover busy workflow destinations and
  disabled board utilities.
- Restored the missing focus fallback temporarily in the generated test bundle: the idle-focus check
  failed at `Card view restores focus after idle`. Repeated with the over-broad `:disabled`
  predicate: the busy-workflow check failed because focus moved to the name. Rebuilt from the
  unchanged scoped source after each experiment. No mutant bundle was installed in Docker.
- Native browser disabling may blur a workflow arrow to the document body. The regression check
  permits that native result or retained-arrow focus, but rejects the extension redirecting it to
  the name. This does not introduce a new workflow focus policy.
- Focused command:
  `node --test --test-name-pattern="^(idle activity|list indicator|list taskless|List labels follow|board card activity|Compact label capacity|board filtering retains)" test/panel.test.mjs`
  passed all 12 cases. The three further affected cases passed with
  `node --test --test-name-pattern="^list view (responsive labels|accessible retained focus|archived identities)" test/panel.test.mjs`.
- `npm run check` passed lint, formatting, typecheck, tests and final builds: 474 tests, 422 passed,
  zero failed and 52 skipped by the existing feature flags. Log:
  `/tmp/opencode/refine-full-check-final.log`. The earlier failed full run is retained at
  `/tmp/opencode/refine-full-check.log`. The final build also regenerates the status bundle's shared
  idle-path constant; its idle indicator behaviour remains unchanged.

## Reopened live verification evidence

- Reinstalled `/extension` at `http://127.0.0.1:57124`, disabled and enabled OpenSpec, and confirmed
  Enabled. Chromium `159.0.8154.58` served the scoped `.session-activity button:disabled`
  correction. Served and checkout `panel/main.js` SHA-256:
  `af1f38984708e93848f31a6c601f59bb22e0da9edb1620fc524905e07aa77d64`.
- Used the one authorised disposable Docker chat, `ses_d8cbaef98ffezkR10h3MJr6bj7`, linked to
  `active-labels` in `/workspace/four-ui-acceptance`. Before each activity prompt, a fresh SDK
  session snapshot confirmed its directory, root, planning identity, change and active collection.
  No worktree or installed-host session was created.
- The initial native New chat launch submitted its normal Apply prompt despite an attempted
  inspection-time payload edit. Stopped that run when discovered; its launch is not focus evidence.
  Inspection found no recently modified fixture files. Later prompts explicitly prohibited Apply,
  file inspection and changes, and requested only one `sleep` command and a short completion reply.
- A second SDK client injected for inspection interfered with the panel's native subscription.
  Reopened the panel and replaced it with passive message observation and uniquely named read-only
  snapshot requests. Discarded the interrupted-subscription attempts. A mutation-time focus attempt
  also failed to establish focus and is not accepted as focus evidence.
- The final live check waited for the native enabled running button, explicitly focused it and
  confirmed `focused: true`, `disabled: false`, `state: running` before waiting for idle. The native
  `oc-6` subscription reported running followed by idle/completed. The same button stayed connected,
  became disabled, showed `M6 12h12` and transferred focus to its own `active-labels` name. Change
  stayed hidden and the chat URL stayed unchanged. Evidence:
  `/tmp/opencode/refine-live-focus-passed.log`.
- Separately opened that row's native destination menu by keyboard and selected New chat with its
  read-only service preflight held by a browser route. The pending arrow was disabled and retained
  focus; `nameFocused` was false. Aborted that read before creation, observed the arrow re-enable,
  and removed the route. No session-creation or prompt request occurred during this check. This
  exercises the installed panel's pending state without another chat or workflow submission.
- Live focus coverage is desktop Card in Chromium, running to ordinarily idle. Waiting/failed
  activity, representative-session priority, other presentations and physical devices were not
  exercised live in this run. The automated regressions cover running/waiting focus recovery in
  Card, Compact and List; that broader fake-host coverage is separate from this live evidence.
- Closed the review browser and its keeper, removed temporary browser authentication state, and
  cleared remembered secrets (none remained when cleanup ran).

## Reopened artefact verification

- Completeness: all 14 tasks are complete.
  `openspec instructions apply --change refine-session-status-button --json` reports `all_done`;
  `openspec validate refine-session-status-button` passes.
- Correctness: all ten added/modified requirements map to implementation. Native activity and live
  classification are in `src/panel/activity.ts:13–148`, the dash in `src/panel/button-icon.ts:23`,
  retained identity/focus in `src/panel/board-view.ts:295–306` and `393–427`, List allocation in
  `panel/index.html:262–345`, and the filter surface in `panel/index.html:130–148`. No missing
  implementation or conflicting behaviour was found.
- Scenario review used the reconciled List/activity/filter cases, the integrated focus assertions,
  and existing Card/Compact folding, literal-label, session-scope/urgency and retained-focus tests
  in `test/panel.test.mjs`. The pre-trim full check passed; live evidence and its narrower coverage
  are recorded separately above.
- Coherence: the implementation follows the native-button, CSS-first retained-wrapper and
  outer-filter-only design, without new permissions, protocol, test helpers or frameworks.
  `panel/status.js` differs only in its generated unused idle path. No critical issue, design
  divergence or additional test change was identified.
- `git diff --check` and targeted Prettier checks pass. The inspection subscription gotcha is
  recorded under Live-host checks in `AGENTS.md`. Verification was handed over without committing or
  archiving; unrelated change-tracking work is untouched.

## User-approved test reduction

- Removed the three standalone focus tests. The existing activity-transition test covers retained
  running-to-idle focus recovery, skipped idle tab navigation and no unintended navigation. Existing
  More launch guards cover busy-arrow focus; the existing Archive all loading case covers toolbar
  non-redirection. No new test cases, fixtures or helpers remain.
- Removed repeated shared-path state/presentation combinations and duplicate idle-glyph assertions.
  The List allocation case samples 1200, 640 and 360px plus recovery, at 14px/24px text; existing
  narrow-action and Card/Compact tests retain their separate coverage. The overlong-name check runs
  once rather than inside every width/font combination.
- `test/panel.test.mjs` is 99 net lines larger than the committed baseline, down from 231. This
  deliberately reduces repeated automated coverage, not the supported behaviour.
- The condensed activity assertion fails with the missing fallback; the condensed launch-guard
  assertion fails with the over-broad `:disabled` fallback. Logs:
  `/tmp/opencode/refine-lean-missing-red.log` and `/tmp/opencode/refine-lean-broad-red.log`. Rebuilt
  the correct bundle after each temporary mutation; Docker was not reinstalled.
- Final command:
  `node --test --test-name-pattern="^(list indicator|list taskless|List labels follow|board card activity|Compact label capacity|board filtering retains|list view (responsive labels|accessible retained focus|archived identities)|(card|detail) More retains launch guards|archive all disables loading|review-ui activity transitions)" test/panel.test.mjs`
  passed all 16 selected cases, with zero failures or skips. Log:
  `/tmp/opencode/refine-lean-final.log`. Targeted Prettier, `git diff --check` and OpenSpec
  validation pass. The full suite was not rerun after this test-only reduction; its pre-trim result
  remains recorded above. Runtime source and the approved Docker bundle are unchanged.
