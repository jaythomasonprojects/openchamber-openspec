# Verification

## Outcome

The implementation matches the six changed requirements across `viewer-layout`, `project-overview`
and `session-change-section`, and follows the design's shared-layout, SDK-first and retained-DOM
decisions. No implementation issues remain in the checks below. The user accepted the live result,
including the final `Add label...` placeholder change. This change has not been archived.

Completeness: 10/10 tasks complete (`openspec instructions apply` reports `all_done`). Correctness:
all six requirements have implementation and scenario evidence. Coherence: the design decisions and
existing module/lifecycle patterns are retained. No critical issues, warnings or suggestions remain.

The planning artefacts were copied from the main checkout's uncommitted `minor-fixes` directory into
this worktree. The originals were left untouched.

## Requirement mapping

- Fixed bars and the document scroller: `src/panel/layout.ts:23`, `src/panel/detail-view.ts:75` and
  `panel/index.html:252`. The long-document, long-Goal, short/loading-tab and existing board-scroll
  cases cover the specified ordering and reachability.
- Shared field and section spacing: `panel/index.html:290`, `src/panel/layout.ts:23`,
  `src/panel/metadata-view.ts:20`, `src/panel/settings-view.ts:16` and
  `src/panel/create-dialog.ts:26`. The Project, Settings About and named-dialogue cases pin 8px
  field gaps and 16px section/warning gaps, including hidden warnings and retained controls.
- Complete tab edges and keyboard feedback: `panel/index.html:274`, with SDK track sizing left
  intact and the padded short-panel calculation at `panel/index.html:282`. The grouped-track and
  long-custom-tab cases cover focus, overflow and text scaling.
- Consistent workflow groups: `src/panel/primary-action.ts:16` and `panel/index.html:132` /
  `panel/index.html:538`. The workflow case checks joined split halves, order, menu access, 360px
  fit, large-text wrapping and both pointer types.
- Project properties and lazy documents: `src/panel/project-view.ts:37`, including its reciprocal
  tab/panel links and existing per-tab scroll storage. The read-only Project case covers long
  Config/specs, read counts, fixed bars, sticky tabs and retained DOM/focus/scroll.
- Native status controls: `src/panel/status-controller.ts:49` delegates to `mountIconButton`;
  `src/panel/button-icon.ts:40` owns the shared icon adaptation. The compact-status case checks four
  target heights, alignment, frame growth, scaling and keyed focus; neighbouring cases retain
  tooltip, truncation, touch-gutter and zero-task contracts.

## Automated evidence

The new geometry assertions failed before the corresponding fixes: 16px rather than 8px property
gaps, properties outside Project's scroller and missing Project tab/panel links, zero tab-track
padding, no footer workflow-group gap, and 17px rather than 28px desktop status controls.

The selected browser cases cover long Change metadata, long Config/spec content, fixed bars, sticky
short/loading documents, property/dialogue spacing, reciprocal ARIA links, retained reads, focus and
scroll, tab overflow, keyboard feedback, text scaling, themes, workflow wrapping and desktop/touch
status controls. Project's retained spec node and focused summary were also checked after theme
changes and reopening.

```bash
npm run build:panel
npm run build:status
npm run typecheck
npx eslint src/panel/layout.ts src/panel/detail-view.ts src/panel/project-view.ts src/panel/metadata-view.ts src/panel/primary-action.ts src/panel/button-icon.ts src/panel/status-controller.ts
npx prettier --check src/panel/layout.ts src/panel/detail-view.ts src/panel/project-view.ts src/panel/metadata-view.ts src/panel/primary-action.ts src/panel/button-icon.ts src/panel/status-controller.ts panel/index.html panel/status.html test/panel.test.mjs test/service.test.mjs test/contracts.test.mjs
git diff --check
openspec validate minor-fixes --strict --json
```

All passed. `panel/main.js` and `panel/status.js` were rebuilt and changed; `service/main.js` and
the private protocol are unchanged. The full suite was not run, as required for this non-release
change.

Browser selection used this exact pattern:

```bash
pattern='hides unfinished entry|approved.*Goal|status compact rows retain|status taskless long|status tooltip preference|status Open identifies|compact status fills|status offers only|SDK host interface size|refresh swaps its icon|counted.*tabs|long custom tabs|workflows split every|presentation footer|detail back and standalone|long change titles|copy change name stays|Back restores the board|metadata draft and caret|creation and detail use named|Settings About|shared bars|Markdown panel links|presentation page fills'
OPENSPEC_TEST_BROWSER=chromium node --test --test-name-pattern="$pattern" test/panel.test.mjs
OPENSPEC_TEST_BROWSER=firefox node --test --test-name-pattern="$pattern" test/panel.test.mjs
```

Each browser passed 26/26 cases. Firefox required two test corrections, not implementation
exceptions: a 0.01px tolerance for fractional geometry and actual Tab/Shift+Tab navigation to
exercise `:focus-visible`.

Native WebKit could not launch because `libevent-2.1.so.7` was unavailable. The same 26/26 cases
passed in `mcr.microsoft.com/playwright:v1.63.0-noble`, matching the locked Playwright version. The
container received a checkout copy without `node_modules`, `.git` or the disposable host workspace,
isolated `HOME`, ran `npm ci`, installed OpenSpec 2.0.0 into a temporary prefix, rebuilt
panel/status, then ran:

```bash
OPENSPEC_TEST_BROWSER=webkit node --test --test-name-pattern="$pattern" test/panel.test.mjs
```

After the additional Project node/focus assertions, `--test-name-pattern='hides unfinished entry'`
passed again in all three browsers, with WebKit using the same isolated Docker approach. No browser
coverage is outstanding.

Scoped searches found no release identifiers in test names or authoring skip reasons. A baseline
comparison confirmed service/contracts changes are label-only, and the bodies of 19 renamed panel
tests are unchanged. Four renamed panel tests deliberately extend the layout, workflow, Project
warning and Settings cases. Skip conditions and causal explanations are retained.

## Live-host evidence

A separate loopback host avoided changing the existing development host:

```bash
DEV_HOST_UID=$(id -u) DEV_HOST_GID=$(id -g) DEV_HOST_PORT=57125 docker compose -p minor-fixes-live up --build -d
uv run --no-project --with playwright==1.63.0 python /tmp/opencode/minor-fixes-live-check.py
```

The host runs OpenChamber 2.7.3 and OpenSpec 2.0.0. In Settings > Extensions, `/extension` was
installed, allowed, disabled and enabled again, then confirmed **Enabled**. A disposable project was
registered without creating sessions or worktrees.

Playwright confirmed both views' 8px property gaps, 16px following space, 2px SDK track padding, one
scroller and flush sticky toolbars. The sidebar footer used 4px workflow gaps. All three sessionless
Work Status controls were 28px high and Refresh completed successfully. Selected-tab corners and the
loaded document views were inspected in screenshots.

Session evidence is under `/tmp/opencode/`:

- `minor-fixes-live-enabled.png`
- `minor-fixes-live-detail.png` and `minor-fixes-live-detail-sticky.png`
- `minor-fixes-live-project-page.png` and `minor-fixes-live-project-page-sticky.png`
- `minor-fixes-live-status.png` and `minor-fixes-live-evidence.json`
- `minor-fixes-chromium.tap`, `minor-fixes-firefox.tap`, `minor-fixes-webkit-docker.tap`
- `minor-fixes-*-detail-14.png`, `minor-fixes-*-project-page-20.png` and status screenshots

The screenshots present the live result for acceptance against the approved spacing/sizing criteria
recorded in the change artefacts. The original mockup image is not part of this checkout. The live
project intentionally has no session, so a tracked row's Open control, activity updates and touch
geometry were verified through the agreed cross-browser fixture, not a newly created real session.
The fixture checks all four targets at 28px desktop and 36px touch, including user text scaling.

The isolated host was restarted on port 57126 for user review, then stopped after acceptance for
worktree cleanup. Its counterpart on port 57124 is unchanged.

## Uniform-spacing follow-up

The approved follow-up replaces the dialogue-spacing exception with shared `.field-group` (8px) and
`.section-stack` (16px) containers. Document warnings and properties share a section stack; hidden
warnings leave no phantom gap. New change groups its fields separately from its heading and footer.
Settings uses the same rules for preference rows, About fields and section boundaries. SDK field
internals, native closed-dialogue visibility and sticky document scrolling are preserved.

The three extended cases failed before the fix: New change and Settings had 16px field gaps, and
Project had no warning-to-field gap. Focused checks passed after implementation.

```bash
npm run build:panel
npm run typecheck
npx eslint src/panel/layout.ts src/panel/metadata-view.ts src/panel/settings-view.ts src/panel/create-dialog.ts
npx prettier --check src/panel/layout.ts src/panel/metadata-view.ts src/panel/settings-view.ts src/panel/create-dialog.ts panel/index.html test/panel.test.mjs
pattern='creation and detail use named|Project alone shows|Settings About uses|hides unfinished entry|approved Change order|counted artefact tabs sit|metadata draft and caret|create dialogue keeps|presentation modal backdrops|settings retain tooltip|settings latest tooltip|settings unknown telemetry|settings unresolved unknown|settings work without|numeric-prefixed names|safe creation refreshes|counted tabs use'
OPENSPEC_TEST_BROWSER=chromium node --test --test-name-pattern="$pattern" test/panel.test.mjs
OPENSPEC_TEST_BROWSER=firefox node --test --test-name-pattern="$pattern" test/panel.test.mjs
```

All checks passed, including 17/17 cases in each browser. The same selection passed 17/17 in WebKit
using the isolated Playwright 1.63.0 Docker approach above. Settings and New change cover
320px/390px widths and 14px/20px interface fonts. Firefox's fractional rectangle values required the
same 0.01px tolerance used elsewhere; both affected cases were rerun in Chromium and Docker WebKit
after that test-only adjustment. `git diff --check` and strict OpenSpec validation passed. Only
`panel/main.js` needed another rebuild; status/service bundles required no follow-up changes.

The live check ran:

```bash
uv run --no-project --with playwright==1.63.0 python /tmp/opencode/minor-fixes-spacing-live.py
```

On `http://127.0.0.1:57126`, the folder-installed extension was disabled/enabled and confirmed
**Enabled** before inspection. Live measurements confirmed Project's warning/field gap is 16px, its
field gap is 8px and its properties-to-tabs gap is 16px. Settings has 8px preference/version field
gaps and a 16px warning gap. New change has 8px between fields and 16px before its fields and
footer. Screenshots were inspected. No sessions, worktrees, new OpenSpec changes or
preference/telemetry mutations were created during the live check; New change was cancelled.

Evidence: `/tmp/opencode/minor-fixes-spacing-{chromium,firefox,webkit}.tap`,
`minor-fixes-spacing-live-{enabled,project,settings,create}.png` and
`minor-fixes-spacing-live-evidence.json`. Warning removal and retained controls/focus are covered by
the existing fake-host cases, avoiding changes to the live fixture's installed skills or CLI. The
user accepted the revised spacing. The full suite was not run.

## Merge checkpoint

The final placeholder-only regression failed with `Add label` and passed with `Add label...`; the
input's accessible name remains `Add label`. The panel bundle was rebuilt. Before merging,
`npm run typecheck`, `npm run lint`, `npm run format:check` and the 17-case follow-up selection plus
`approved stacked metadata keeps` passed (18/18 Chromium cases). The review host was stopped for
branch/worktree cleanup without changing the other Docker hosts.

## Review follow-up: tab focus and compact-card test

The review of `v1.3.0-rc.1..e74dfbd` found a stale direct-card workflow assertion and invisible
keyboard focus on selected artefact tabs. The approved follow-up updates the long-custom-tab case
for Primary + More and preserves the SDK's keyboard-focus fill through a scoped CSS rule. The
selected tracked-tab background in SDK 2.7.3 resets its generic focus fill; the adaptation keeps
native padding, borders, shadows and radii intact.

The planning revisions were approved before implementation. The candidate was built, installed from
`/extension` in the isolated loopback host on port 57125, disabled/enabled and confirmed Enabled.
Change and Project screenshots showed selected tabs with and without keyboard focus. The user
explicitly approved those visuals before automated follow-up checks. The live inspection created no
sessions or worktrees and did not change the installed local extension.

Baseline evidence:

- The unmodified Chromium panel suite at `e74dfbd` failed at the long-custom-tab case's
  `["Propose", "Explore"]` card expectation, before its tab assertions ran:
  `/tmp/opencode/review-e74dfbd-panel.log`.
- A disposable snapshot of `e74dfbd` at `/tmp/opencode/review-fixes-e74dfbd-baseline`, with the
  candidate test file and shared unchanged dependencies, failed the new appearance assertion: the
  focused and unfocused selected tab both had `background-image: none`. Command:
  `node --test --test-name-pattern='counted artefact tabs sit' test/panel.test.mjs`, after
  `npm run build:panel`. Log: `/tmp/opencode/review-fixes-baseline-focus.log`.

Candidate commands:

```bash
npm run build:panel
npm run typecheck
npm run lint
npx prettier --check panel/index.html test/panel.test.mjs openspec/changes/minor-fixes/design.md openspec/changes/minor-fixes/tasks.md openspec/changes/minor-fixes/verification.md openspec/changes/standardise-board-cards/tasks.md
pattern='board card|counted artefact tabs|long custom tabs|workflows split every stage|detail back and standalone|approved Change order|hides unfinished entry'
OPENSPEC_TEST_BROWSER=chromium node --test --test-name-pattern="$pattern" test/panel.test.mjs
OPENSPEC_TEST_BROWSER=firefox node --test --test-name-pattern="$pattern" test/panel.test.mjs
node --test test/panel.test.mjs
openspec validate standardise-board-cards --strict
openspec validate minor-fixes --strict
git diff --check
```

The focused selection passed 13/13 in Chromium and Firefox. WebKit passed the same 13/13 in
`mcr.microsoft.com/playwright:v1.63.0-noble`, with `OPENSPEC_TEST_BROWSER=webkit`, isolated HOME,
read-only checkout/dependencies and no network access. The appearance case checks both document
views at 320px with 14px/20px interface text in dark and light themes, visible fill differences and
retained keyboard focus. Existing cases retain horizontal tab scrolling, fallback Tasks, workflow
menus and native control geometry.

The complete Chromium panel suite passed: 205 tests, 188 passed, zero failures and 17 existing
feature-gated skips. Build, typecheck, source lint, changed-file formatting, strict validation and
diff checks passed. The tracked panel bundle was rebuilt without content changes; status/service
bundles, dependencies, permissions and CLI behaviour are unchanged.

Evidence:

- `/tmp/opencode/review-fixes-{chromium,firefox,webkit}-focused.log`
- `/tmp/opencode/review-fixes-chromium-panel.log`
- `/tmp/opencode/review-fixes-{detail,project-page}-{unfocused,focused,full}.png`
- `/tmp/opencode/review-fixes-live.py` (visual capture, not a new automated test seam)

The isolated review container `openspec-review-fixes` is stopped. Other hosts are unchanged. No full
`npm run check`, release-platform verification, commit, push, archive or release was performed.
