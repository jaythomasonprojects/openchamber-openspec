# Verification

## Warning semantics and offline browser verification

The shared icon mapping separates outlined warning triangles from filled failed-activity squares.
All warning banners use `mountAlert`'s warning key, including absent-root setup, missing skills and
CLI update/check warnings. List and Work Status retain the requested red centre square; Board card
failed-session buttons retain the same filled square with their native button colour. The separate
error-banner/cancellation icon is unchanged.

Evidence is under `/tmp/opencode/row-spacing-refinement/warning-fix/`. The existing setup and
offline-update cases fail against `25bec70` with the expected filled 16×16 warning square instead of
the outlined 20×18 triangle (`red.log`). The existing List and Board card failed-activity cases pass
in that red run, independently establishing the square treatment to preserve. The correction adds
one icon key and changes only the shared warning-banner mapping. No dependency, widget, application
network workaround, protocol, manifest or release-flag change is included.

The focused existing List/filter/status/setup/settings/skills/Board-activity cases pass 38/38 in
Chromium, Firefox and offline WebKit (`affected-{chromium,firefox,webkit}.log`). Assertions
distinguish warning outline geometry and absent fill from the activity square's fill, equal sides
and perimeter. They also retain Board card focus, native button colour and representative-session
navigation.

AGENTS.md records the Docker execution boundary: install dependencies/OpenSpec with network access,
then run the fixture suites with `--network none`, isolated homes and the existing GLib schema
setting. This avoids connected CLI telemetry stalls without changing app or test behaviour.

`DO_NOT_TRACK=1 npm run check` passes lint, formatting, type checking, all tests and builds: 455
tests, 403 passed, 52 expected skips and zero failures (`check.log`). Each installable bundle is
then rebuilt with `-- --preserve-symlinks`. The panel SHA-256 is
`6de336aca36cf6acd249684639e2a91ddc69f764384ae02a9f5bc09cbaa581c7`; status is
`87663133d58c5a4fa68c8980cf26ae0223482f8d875f273aa680a6bb67aebfed`. Service retains the unchanged
`b253efe6026d07e2013d136f351efb7f457bcc0dd539a95df8cfb46056e00ac4` hash. Earlier panel/status hashes
and captures below identify the preceding candidate, not this warning correction.

The complete Firefox panel/integration/document matrix also passes with `DO_NOT_TRACK=1`: 338 tests,
286 passed, 52 expected skips and zero failures (`matrix-firefox.log`). The default Chromium suites
run within the passing full check.

The complete panel/integration/document matrix passes in locked Playwright 1.63.0 Docker WebKit with
`--network none`: 338 tests, 286 passed, 52 expected skips and zero failures
(`matrix-webkit-offline.log`). Both real-service integration cases complete, including their
assertions after Goal editing. This final offline matrix supersedes the connected-run validation
limitation below; those earlier failures remain historical evidence of the telemetry-dependent
environment, not a passing run or a Goal-editor fix.

The normal loopback installation is reinstalled from `/extension`, Disabled/Enabled and confirmed
Enabled with the canonical served panel hash (`host-install.log`, `host-final.log`). Fresh
`actual-{1400,390,360}-{light,dark}-{host,frame,taskless}.png` captures and
`actual-host-evidence.json` identify this source revision and preserve the approved row geometry.
Fresh fake-host crops retain the exact failed square, without real busy sessions
(`visual-canonical-chromium.log`, `fake-current-source-taskless-*.png`). The normal Work Status
contribution remains absent. The original single idle session, exact link, zero messages/tokens/cost
and both fixture trees remain unchanged (`host-final-state.json`, `fixtures-preserved.json`).

## Approved postlanding row-spacing refinement

Base: `93789c2a20eb76806212c1e7c56d98065182bd6d`, branch `feature/refine-list-row-spacing`. The user
approved the current-source spacing prototype, requesting only that the error icon be "a square
stop, not an alert icon". This section supersedes earlier taskless-hidden-track, 50px slot and
asymmetric phone-gutter evidence below. The heading, filtering, labels, primary actions,
state/loading rules and release availability are unchanged.

The local List adaptation uses the existing native ghost button with 32-reference-unit icon-only
width, the native 44px coarse minimum and a matching passive slot. Phone cards have equal 6-unit
horizontal padding and 4-unit gaps; desktop retains its 12px padding and 8px gaps. The shared
indicator retains a neutral empty task track and accessible `No tasks` without an arc, visible
progressbar or percentage when taskless. Its existing shared icon mapping draws a filled square for
failed activity in List, Work Status and Board card session controls. Board cards retain their
native button colour rather than adopting the List centre's activity colouring. Generic warning
banners retain their outlined triangle through a separate warning mapping. Idle centres stay empty;
waiting/running retain pause/play and native colours. Work Status inherits the shared visual without
a row-layout change.

Evidence directory: `/tmp/opencode/row-spacing-refinement/`. The four selected existing cases fail
against the exact current-base bundles for the expected hidden taskless tracks, triangle shape and
50px allocation (`red.log`). The shape regression checks fill, square bounds, perimeter and centre,
not an exact path string. The first green run finds one superseded archived-padding assertion, which
is updated to the approved equal phone padding rather than weakened (`green-chromium.log`). The
affected List/filter/non-skipped status set then passes 34/34 without skips
(`green-chromium-final.log`). Additional assertions cover taskless waiting/failed/idle activity in
both surfaces, with no invented progress.

Fresh actual-host screenshots are `actual-{1400,390,360}-{light,dark}-{host,frame,taskless}.png`.
`actual-host-evidence.json` records served hashes and row/target measurements for all six layouts.
These use the installed candidate, existing fixture data and real native SDK controls, not the
prototype images. At the host's 16px phone root, equal trailing gutters measure 7.84375px, titles
align at 56.40625px, rows remain 70px and all primary/destination targets remain at least 44×44px.
The 14px fake-host geometry checks retain the approved 55px coarse-phone / 53px fine-desktop title
insets and 7px phone trailing gutter. Fake-host waiting screenshots and the fresh
`fake-current-source-taskless-{idle,waiting,failed}-{fine,coarse}-{light,dark}.png` crops establish
the exact activity glyphs without manufacturing real busy sessions.

The loopback-only `openspec-list-acceptance` host is rebound read-only to this worktree using
`host-override.yaml`, retaining its original three named volumes and workspace. Reinstall,
Disable/Enable and Enabled confirmation are recorded in `host-install.log`. The six normal-host
checks pass (`host-proof-current.log`). Earlier harness attempts encounter the host's persistent
network connection and a desktop-only Settings selector on phones; readiness is corrected to the
actual visible host controls, with no runtime change or bypass.

A separate disposable extension copy at `/workspace/.row-spacing-status-acceptance` enables only
retained Work Status for its presentation check. `status-host-proof.log` and `list-live-proof.json`
record passing actual light/dark desktop/phone checks, native gutters, Open navigation to the
existing linked change, retained 1-of-2 counts and a browser-local held-read `Last known` check. It
uses the single existing empty session and does not retarget its link. Taskless and failed Work
Status states are fake-host coverage, not actual-host busy-state or tracking acceptance.

`npm run check` passes lint, formatting, type checking, all tests and builds: 455 tests, 403 passed,
52 expected skips and zero failures (`check.log`). The final canonical affected set passes 34/34
without skips in Chromium, Firefox and locked Playwright 1.63.0 Docker WebKit
(`canonical-focused-{chromium,firefox,webkit}.log`), including the four retained Work Status
presentation cases. The final status assertions cover taskless waiting/failed/idle and the filled
square, without enabling the release feature. No test file, helper, dependency or protocol is added.

After the full check, all three bundles are rebuilt with each script's `-- --preserve-symlinks`.
Canonical SHA-256 values are:

- Panel: `be1a08a5236345f4e53a96e6229f200297de9dfc8f35cc91eaaa5166361b896d`
- Status: `bd3c762142266db380d3749c140191ce2e89796a3c2e4ed18a6999b9402a28aa`
- Service: `b253efe6026d07e2013d136f351efb7f457bcc0dd539a95df8cfb46056e00ac4`

Service is byte-identical to the base. `host-restore-normal.log` and `host-final-restored.log`
record reinstalling `/extension`, Disable/Enable and the final served panel hash.
`host-final-state.json` confirms Work Status false, absent contribution/frame, the single original
idle session with its exact original link, no messages and zero tokens/cost. Both fixture trees
retain their recorded file hashes (`fixtures-preserved.json`). The host remains loopback-only, on
this worktree's read-only mount with its original volumes, available for independent review.

The first WebKit full matrix completes with 334 tests: 282 passed, 50 expected skips and two
failures (`matrix-webkit.log`). Both failures are the existing local/shared integration cases timing
out at `test/integration.test.mjs:372`, waiting for a Goal edit. An integration-only retry repeats
the same two failures (`webkit-integration-retry.log`). An immutable archive of the exact `93789c2`
base, rebuilt against the same locked dependencies and CLI in the same container, also fails both
cases at the same line (`webkit-integration-base.log`). These are historical connected-Docker
results, not a demonstrated Goal-editor defect. Independent controls complete both integration cases
with `--network none` or `DO_NOT_TRACK=1`, while default connected execution times out: the failure
depends on the CLI telemetry environment. No Goal editor, integration test or service fix is
included in this refinement. The affected WebKit set and document cases pass in the connected run;
that full matrix is not passing and does not verify assertions downstream of its two Goal-edit
failures.

The full Firefox panel/integration/document matrix passes: 338 tests, 286 passed, 52 expected skips
and zero failures (`matrix-firefox.log`). The final canonical affected cases pass 34/34 in each
engine, including the latest retained status assertions.

Task 4.2's execution and evidence requirements are complete: all three existing suites ran in each
browser with the required isolation, focused List and non-skipped status cases executed, and
failures, skips and unavailable coverage are recorded explicitly. Completion does not claim a green
WebKit matrix or release acceptance. The connected-run telemetry limitation is separate from
application correctness; the offline rerun uses the recipe in AGENTS.md without app workarounds.

Physical devices, external-device access, real prompts/busy activity, session creation and SDK
worktree launches are not covered or authorised. No push, tag, release, sync or archive occurs.

## Review polish after 07766a0

The accepted combined candidate's records below retain their original hashes and evidence paths.
This bounded follow-up changes only README availability/tour wording and the filter's tooltip and
accessible description. Empty conditions describe only the applied condition; membership conditions
use `1 label` or `N labels`. Matching, retained selections, count/dot badges, layout, release flags,
manifest, API and dependencies are unchanged.

The new regression in `test/panel.test.mjs` first fails with the expected singular and unary
description mismatches (`/tmp/opencode/filter-list-polish/descriptions-red.log`). It exercises all
four conditions with one and two retained selections, checking tooltip/description text, unchanged
badges, matching, restored chips and no extra operations.

After rebuilding, the existing focused filter/combined/heading/reflow cases pass 12/12 without skips
in Chromium, Firefox and locked Playwright 1.63.0 Docker WebKit. Logs are
`/tmp/opencode/filter-list-polish/focused-{chromium,firefox,webkit}.log`; the pattern is
`board filtering|list view heading icon|list view keyboard toggle|board title and toolbar`.
Firefox/WebKit full matrices are not repeated for this string-only change; their earlier evidence
below is retained rather than relabelled as a new matrix run.

Final `npm run check` passes lint, formatting, type checking, all tests and builds: 402 passed, 52
expected skips and zero failures among 454 tests (`/tmp/opencode/filter-list-polish/check.log`). All
three installable bundles are then rebuilt with `-- --preserve-symlinks`. The canonical panel
SHA-256 is `5900650ad2ee4303ec3eab4d3862544e4e66d728f2927b6dd3cd07768d68b6f0`; status and service
remain byte-identical to the accepted candidate. Both changes remain strict-valid and `all_done`
(7/7 filtering, 10/10 List).

The normal loopback package is reinstalled, Disabled/Enabled and confirmed Enabled after that
canonical rebuild. `/tmp/opencode/filter-list-polish/host-final-state.json` verifies the new served
panel hash, Work Status false, absent status contribution/frame, the unchanged single empty fixture
session and exact link, and zero messages, tokens and cost. `host-descriptions.json` in the same
directory checks the actual host's four condition descriptions/tooltips with one retained label,
including unchanged number/dot badges and restored selection. No new session, prompt or worktree is
used. The host remains on the read-only integration mount; `dev` is not landed.

## Combined integration candidate

Branch: `integration/filtering-list-view`, based on `33f02df9d3da5053c93360c54660d94ba0433cc4`. It
merges filtering `9523f9281355f50bdc29bf418a0529e5f4d9a364` and List
`f9dcc45dc07b8499736ed7d1e82b611729993673` (runtime parent
`a14590f058a26ced8b6853c64061a1e36fe5636b`), without landing on `dev`.

The existing filter mounts in `.board-label-filter`, between search and the native momentary
Collapse/Expand group. It uses a native icon-only trigger, selected-count badge, unary-condition
dot, accessible count/condition description and preference-aware tooltip. Its retained selector,
dismissal, matching and context lifetime are unchanged. The dropdown is bounded to the panel gutter
even though the trigger precedes the section controls. Board/List remains exclusive in the heading.
Both viewer-layout deltas contain the exact same toolbar requirement, including the disabled-filter
scenario. The optional setup alert belongs only to this change's ADDED requirement, so archive order
cannot overwrite the toolbar or duplicate that alert.

The two low-priority List review corrections are bounded to `panel/index.html`: compact archived
rows retain 12px right padding while keeping zero compact left padding; exceptional enlarged-text
actions occupy grid row 2 rather than leaving an empty row 2 before row 3.
`/tmp/opencode/filter-list-integration/red-semantics.log` reproduces the missing filter icon, row 3
and zero archived right inset before those corrections. The initial unresolved-import run is
separate and is not the behavioural red proof.

Existing `test/panel.test.mjs` cases cover the active count badge at 320/360/640/1000px, 14/24px
interface text and coarse targets; combined search/filter restrictions, counts and disclosure
through Board/List switches; planning/root/directory filter reset without resetting List; picker
focus/caret through themes and Refresh; and board-wide Archive all while no filtered changes are
visible. Filtering adds no host/service/storage operations. Each explicit view selection adds only
its existing device-scoped presentation preference write, with no extra listing or metadata reads.
No new test file, helper or coverage boundary is introduced.

The first Firefox matrix exposed a picker-only assumption about search's inner `clientWidth`. At
320px, the accepted inline row gives the native search 140px, the filter 44px and section controls
88px, with two 8px gaps. Firefox reports 62px for the input's inner `clientWidth` despite its 140px
rendered box. The final regression checks the full remaining flex space and native input bounding
box, then actually types and verifies search matching. It does not shrink targets, add Firefox CSS
or accept overflow. The diagnostic is
`/tmp/opencode/filter-list-integration/compact-search-firefox-diagnostic.log`.

That initial Firefox matrix completed with 283 passed, 52 named skips and only this assertion
failure among 336 tests (`/tmp/opencode/filter-list-integration/matrix-firefox.log`). The corrected
case passes at 320px width and 700/480/360px heights, with a 140px native input box in each run
(`/tmp/opencode/filter-list-integration/compact-search-firefox-green.log`).

Requirement mapping for independent review:

- Filtering's eight requirements map to `src/panel/label-filter.ts`, `label-selector.ts`,
  `board-view.ts` and controller context reset. The `board filtering` tests cover picker,
  conditions, full loaded choices, matching/totals, dismissal, context lifetime, stale data,
  retained focus and responsive bounds. The existing metadata tests protect creation and saving
  owned by the editor.
- Filtering's workflow and disclosure requirements map to controller bulk-archive dispatch and
  `board-view.ts`'s combined `matches` predicate and temporary section expansion. Existing
  search/archive tests and the combined case pin full scope, saved collapse state and no extra
  operations.
- List's first three requirements map to controller presentation initialisation, device storage and
  selection-generation guard. The existing `list view` default, preference-race and toggle tests
  remain.
- List's compact content, labels/workflows and retained-interaction requirements map to keyed
  `board-view.ts` entries and `panel/index.html`. Existing responsive, archived, stale, action,
  focus and geometry cases include the two low-priority regressions.
- List's indicator/activity requirements map to `change-indicator.ts`, existing `activity.ts`
  classification and retained session controls. `list indicator` tests pin separate task/activity
  semantics, taskless rows, exact counts, colours, alignment and representative navigation.
- The shared toolbar maps to `board-view.ts`, `label-filter.ts` and the heading/toolbar styles.
  Existing heading, title/reflow and new combined assertions cover both accepted features.
- Retained Work Status requirements map to `status-controller.ts`, `change-indicator.ts` and
  `panel/status.html`. The four non-skipped `status list rows` cases cover presentation and stale
  Open handling independently of the disabled tracking tests. Task 3.2's actual-host comparison and
  exact empty-session link readback are recorded under Authorised empty-session Work Status check
  below. The combined candidate's status bundle is byte-identical to that accepted List bundle.

Both isolated strict OpenSpec validations pass. Latest apply reports filtering `all_done`, 7/7, and
List `all_done`, 10/10 (`/tmp/opencode/filter-list-integration/apply-{filtering,list}-final.json`).
The completed List task/evidence commit is merged without runtime changes. The loopback host was
subsequently allocated exclusively for combined verification. Integration creates no real session,
Send or SDK worktree launch and does not retarget the retained empty session's link. The normal
flags remain `boardFiltering: true`, `workStatus: false`, `projectAuthoring: false`, and the
manifest still omits Work Status.

`npm run check` passes lint, format checking, type checking, every test and all builds: 453 tests,
401 passed, 52 expected skips and zero failures
(`/tmp/opencode/filter-list-integration/check-final.log`). The skips are 33 disabled broader Work
Status cases, 17 disabled Project-authoring cases and two disabled-only filtering assertions. All 20
`list view`/`list indicator`, eight `board filtering` (including the combined case) and four
`status list rows` cases execute without skips. Local real-CLI tests use OpenSpec 2.3.0; this is not
a new release-floor claim.

All three tracked bundles are regenerated with each build script's `-- --preserve-symlinks`
argument. Canonical panel/status/service SHA-256 values are:

- `b7074761898cf790b15ecc677a1fc9ec40ad4b94f1dbc03f777c0f69fa2f866d`
- `40860f18e6a50bdbb0c492fb9b1678494686ed1bc84cbd6d6ddf047f4452ac42`
- `b253efe6026d07e2013d136f351efb7f457bcc0dd539a95df8cfb46056e00ac4`

Status matches the approved List bundle and service matches the shared base byte-for-byte. The final
canonical Chromium run passes eleven affected combined/geometry/status cases with zero
failures/skips (`/tmp/opencode/filter-list-integration/final-canonical-chromium.log`). A disposable
flag-off copy passes the five heading/release-flag assertions without skips, including absent
filtering DOM (`/tmp/opencode/filter-list-integration/rollback-flag-off.log`). No source release
flag was changed for that check.

The locked Playwright 1.63.0 WebKit Docker panel/integration/document matrix passes 284 tests with
52 named skips and zero failures (`/tmp/opencode/filter-list-integration/matrix-webkit.log`). Both
disposable real-CLI local/shared integration cases execute, as do all affected List, filtering and
retained-status presentation cases. The Docker copy has separate dependencies and isolated
HOME/USERPROFILE/XDG paths, with `GSETTINGS_SCHEMA_DIR=/usr/share/glib-2.0/schemas`; it does not use
the shared development host.

The final Firefox panel/integration/document matrix also passes 284 tests with 52 named skips and
zero failures (`/tmp/opencode/filter-list-integration/matrix-firefox-final.log`). Both disposable
real-CLI integration cases and all 32 focused List/indicator/filtering/status presentation cases
execute. Chromium's same three suites execute in the passing final full check. The corrected native
search assertions therefore run in all three engines without a product-specific workaround.

After the search-geometry assertion update, the eleven affected combined/geometry/status cases also
pass without skips in locked WebKit
(`/tmp/opencode/filter-list-integration/final-affected-webkit.log`). Product code and bundle hashes
are unchanged from the full WebKit matrix.

The accepted 35-label/320px WebKit follow-up is resolved by List's existing
`.area-count { position: relative }`. The combined fixture's initial dark document width is 320px;
after selecting three labels, both light and dark measure 320px. The visible card still has all 35
labels. The picker remains x=16..304, with wrapping chips and scrollable choices. The matrix log
records the exact measurements. Removing only that anchor in a separate disposable copy reproduces
document width 2755px and fails the strengthened document-wide guard
(`/tmp/opencode/filter-list-integration/overflow-webkit-mutation-red.log`). The combined checkout
does not add a second CSS fix. Chromium measures 314px document width (its reserved scrollbar)
inside the same 320px viewport, also without overflow.

Fake-host visual evidence is
`/tmp/opencode/filter-list-integration/combined-{list,board}-{1000,360}-{light,dark}.png`, including
the exact waiting-session native button. Active picker captures are
`combined-filter-{light,dark}-320.png` and `combined-filter-dark-wide.png` in the same directory.
These demonstrate the combined checkout, not physical-device or actual-host acceptance. The existing
filtering screenshot switch also refreshes its standard `/tmp/opencode/filtering-chromium-*` preview
files; the namespaced copies above identify this candidate.

Historical feature-only results in the following sections do not substitute for the combined results
above.

## Combined loopback-host conformance

The exclusively allocated `openspec-list-acceptance` host uses the existing loopback port 57124,
workspace, image and config/share/state volumes. Only its read-only `/extension` source is rebound
to this integration worktree, using `/tmp/opencode/filter-list-integration/host-override.yaml` with
the normal Compose file and the unchanged project name. The original
`/tmp/opencode/list-host-override.yaml` is preserved and still names the List worktree. Native
Reinstall, Disable and Enable complete and the extension shows Enabled
(`/tmp/opencode/filter-list-integration/list-live-normal-enabled.png`). The first install attempt
hit the container's startup connection reset before any UI action; the subsequent native
installation passed.

Desktop light/dark captures show the real icon/count badge and picker, all four label conditions,
repeated selection/removal, unknown choice text, search composition and Board/List switching. The
input retains focus/caret through theme changes and an explicit Refresh. Counts, matching sections
and effective disclosure remain unchanged through view switches and Change navigation. The 1076px
page frame has no document-wide overflow. Filtering produces zero SDK/service/storage operations;
three explicit view switches produce exactly three device-scoped presentation writes and no other
SDK requests. Served panel SHA-256 matches the canonical value above.

The same checks pass in light/dark 390px emulated-phone drawers, with the real count badge, inline
search/filter/momentary controls, native targets of at least 44×44px and no horizontal overflow.
Phone project selection replaces `filtering-review` with `list-review`: search and the label
condition reset, the badge disappears and the explicit List presentation remains selected. The
host's update notification is dismissed through its native Close control when it covers navigation;
no update is installed. The workspace button's native accessible name includes its
uncommitted-changes suffix after Git metadata resolves, which the capture script handles without
forcing controls or changing product code.

Captures are
`/tmp/opencode/filter-list-integration/actual-{desktop,phone}-{light,dark}-{picker,list,board}.png`,
matching `-frame.png` crops, and phone `-context-reset.png` images. These are actual-host Chromium
emulation, not physical-device touch/scrollbar, real busy-session or Small Model evidence.
`actual-host-evidence.json` in the same directory records served hashes, geometry, matching counts,
zero filtering operations, the three expected presentation writes, session snapshots and phone
context reset.

The desktop full-page host's existing session row was disabled during the attempted live
cross-project check. It was not forced or bypassed. Desktop live context replacement is therefore
not claimed; the complete planning/root/directory reset and presentation-retention proof remains in
all three browser matrices. No extension behaviour was removed or deferred.

The retained empty session is read back without changing its item, activity or worktree. Its
messages, token usage and cost remain zero. Work Status stays absent from the normal installation;
the authorised Work Status comparison below remains applicable because its bundle is unchanged. The
capture harness never sends a prompt, creates a session or launches a worktree.

The final four viewport/theme combinations pass
(`uv run --with playwright python /tmp/opencode/filter-list-integration/host-proof.py`,
`/tmp/opencode/filter-list-integration/actual-host-proof-final.log`). `host-final-verify.py` also
passes after those captures. Its `host-final-state.json` confirms the normal package is Enabled with
Work Status false, no manifest contribution or mounted status frame, the canonical served panel
hash, exactly one idle fixture session, the unchanged exact active item, zero messages, zero tokens
and zero cost.

The host's non-extension mounts and both fixture Git statuses match the pre-allocation records.
`host-mounts-{before,final}.json`, `host-ports-final.json`, `host-mounted-hashes.log` and
`fixture-{list,filtering}-{before,final}.txt` are in the same evidence directory. Publication
remains loopback-only at `127.0.0.1:57124`; the integration mount is read-only. The existing
fixtures, empty session, historical container, standard volumes and `.env` are preserved. The host
remains running with the normal combined package Enabled, and its exclusive allocation is released
for coordinated reuse. No product change was required during the actual-host checks.

The combined candidate is ready for the separate Opus review and acceptance decision, not landed or
published. No version bump, push, tag, release, archive or main-spec sync is included.

## Approved heading/icons implementation

The user selected `approve-implement` on "Review icon-only heading layout", saying "I think that
will do for now." This authorises the compact v2 rows, heading icon group, implementation, testing
and independent review, not publication or physical-device acceptance. The implemented list branch
reserves `.board-label-filter` for the real filtering component; it does not ship a disconnected
filter or claim combined filtering acceptance before integration.

Task 1.1 reproduced the missing heading group; 2.1 reproduced the separate outline; 2.2 reproduced
labels remaining visible at the compact boundary; 2.3 reproduced the retained 24px rather than 12px
compact leading inset. Logs are
`/tmp/opencode/list-approved-{toolbar,indicator,labels,geometry}-red.log`. The revised focused
Chromium run passes 20 list-view/indicator cases with zero failures/skips
(`/tmp/opencode/list-approved-focused-chromium.log`). Preference race and no-extra-read proofs
remain.

The allocated `openspec-list-acceptance` host was reinstalled from `/extension`, then Disabled and
Enabled through Settings. `/tmp/opencode/list-approved-host-enabled.png` records Enabled. Its
read-only mount, both review fixtures and isolated volumes are retained; no environment, historical
container, standard volume, session creation, Send or SDK worktree launch was used.

`/tmp/opencode/list-approved-real-host-evidence.json` and matching
`list-approved-real-host-{desktop,phone}-{light,dark}-{list,board}.png` captures show actual-host
heading placement, native grouped controls, taskless/long-name rows, hidden compact labels, retained
Apply destination and desktop More. The 1076px desktop / 390px emulated-phone frames use actual host
tokens. The served panel SHA-256 matches checkout and container:
`1e438bb1e0a7fec359f8599df4aa319e902388ab1717291411971b43c7053833`.

`LIST_VIEW_SCREENSHOTS=/tmp/opencode/list-approved-fake node --test --test-name-pattern='list indicator waiting session|list view visual evidence' test/panel.test.mjs`
passes both cases without skips. Matching fake-host images include the exact waiting/pause native
session button, taskless and busy rows. They are not real-host activity evidence.

Task 2.4 therefore records approved-design conformance for this branch before Work Status reuse.
Physical touch/scrollbar behaviour, real busy-session activity and Small Model generation are not
claimed. Combined filtering remains the lead's integration responsibility.

## Retained Work Status and full verification

The non-skipped `status list rows` cases replace the linear-progress presentation checks at the
existing `?status` fake frame. The red run reproduces the remaining linear widget
(`/tmp/opencode/list-approved-status-red.log`); the green run passes all four cases without skips
(`/tmp/opencode/list-approved-status-green.log`). They pin shared arc/glyph semantics, computed
light/dark activity colours, exact accessible counts, taskless idle rows, disabled tooltips, long
names/enlarged text, retained Open focus, native geometry, auto-height, no extra metadata reads and
visible `Last known` with disabled Open through pending/failed reads. Tracking/release gates remain
separate.

The full check caught and fixed search text being reset when placeholder updates ran on resize.
`board title and toolbar reflow` now retains the typed query and focus with the heading group.
Label-capacity coverage uses native measured labels above the 640px boundary rather than assuming
identical font metrics at a single intermediate width.

`npm run check` passed: 394 tests passed, 50 named skips, zero failures
(`/tmp/opencode/list-approved-check.log`). Lint, formatting, typecheck and all builds passed.
Tracked bundles were rebuilt with `-- --preserve-symlinks` afterwards. Normal Work Status remains
false with no manifest contribution; no dependency, permission, protocol or service source changed.
Final panel/status/service hashes are respectively:

- `1e438bb1e0a7fec359f8599df4aa319e902388ab1717291411971b43c7053833`
- `40860f18e6a50bdbb0c492fb9b1678494686ed1bc84cbd6d6ddf047f4452ac42`
- `b253efe6026d07e2013d136f351efb7f457bcc0dd539a95df8cfb46056e00ac4`

The WebKit panel/integration/document matrix passed 277 tests with 50 named skips and zero failures
in locked `mcr.microsoft.com/playwright:v1.63.0-noble`
(`/tmp/opencode/list-approved-matrix-webkit.log`). Both real-CLI local/shared integration cases
executed. Its first attempt exposed GLib's missing schemas after fixture isolation redirects
`XDG_DATA_DIRS`; setting the native `GSETTINGS_SCHEMA_DIR=/usr/share/glib-2.0/schemas` resolves it
without relaxing CLI home isolation or changing a helper. The recipe is recorded in `AGENTS.md`.

Firefox's same matrix passed 277 tests with 50 named skips and zero failures
(`/tmp/opencode/list-approved-matrix-firefox.log`). Chromium's three suites ran within the passing
full check. In each engine, all 20 list-view/indicator cases and four `status list rows`
presentation cases executed, not skipped. The named skips are 17 disabled Project-authoring cases
and 33 disabled broader Work Status tracking/integration cases, not those new presentation cases.

After those full runs, the fake status host's background was corrected to follow its own ready-theme
tokens so transparent Work Status screenshots are legible, and dormant caption expectations were
updated to accessible progress queries. Product code/bundle hashes did not change. The final six
affected heading/toolbar/status cases passed without skips in Chromium, Firefox and locked WebKit
(`/tmp/opencode/list-approved-final-affected-{chromium,firefox,webkit}.log`). Fake-host status
images are `/tmp/opencode/list-approved-status-{chromium,firefox}-{desktop,touch}.png`; these are
presentation evidence, not actual-host linked-session coverage.

The initial task 3.2 investigation stopped at the permission gate. A disposable package with only
its status contribution enabled was installed with the existing permissions, but fresh read-only
`/api/session` responses contained an empty `data` array
(`/tmp/opencode/list-approved-session-read.json`). No session was created during that attempt.
Enabling the contribution alone was not treated as tracked-row or Open proof. The normal
`/extension` installation was restored and confirmed Enabled before waiting for permission.

## Authorised empty-session Work Status check

The user selected **Allow the empty test session**, authorising exactly one empty session in
`list-review` on loopback `openspec-list-acceptance`. The test session is
`ses_da8b3d80effe6E6t4vKC5MDSSX`, titled **Work Status empty acceptance fixture**. It remains
available for inspection. No additional session, prompt, Send, model turn, session tool execution or
worktree launch was used.

Creation used the host's native OpenCode session API with only a title and
`location.directory: /workspace/list-review`. Before linkage, a fresh public SDK snapshot verified
the current session, ready directory coverage, exact registered project, idle state, no worktree and
no existing items. The fresh listing verified `first-change` in the active collection:

- Project ID: `path_L3dvcmtzcGFjZS9saXN0LXJldmlldw`
- Directory and root: `/workspace/list-review`
- Planning: `["/workspace/list-review/openspec","48","286812"]`
- Item: `first-change`, collection `active`

The public `host.sessionLink(changeItem(...))` linked that existing current session. The persisted
item was read back through `host.listSessions` after reload with all scope fields unchanged, rather
than inferred from a composer chip. Creation and the first SDK snapshot are recorded in
`/tmp/opencode/list-live-created-session.json` and
`/tmp/opencode/list-live-created-sdk-snapshot.json`. Exact pre-link scope and persisted readback are
`/tmp/opencode/list-live-link-attempt.json` and `/tmp/opencode/list-live-link-readback.json`. The
diagnostic SDK client namespaces its request IDs separately from the mounted extension. This does
not establish automatic tracking acceptance.

The desktop light/dark check shows the real tracked row with `1 of 2 tasks complete`, a neutral arc,
empty idle centre and no separate activity outline. Open's native 28px target and alignment with the
header controls are retained, with zero guest root padding and a 58px auto-height frame. Activating
Open shows the correct `first-change` Change view while fresh SDK snapshots retain the same session,
directory, root, planning and active item.

The phone check selects that existing session through the native session switcher and opens the
workspace's Work status tab, not the header's metadata drawer. At the host's 16px text scale, native
controls measure 41.14px and rows 50.28px, matching the 36px/44px reference sizes scaled from 14px.
The guest adds 6.86px horizontal padding inside the retained host gutter; the transparent guest does
not duplicate the host's tinted surface. Auto-height is 99px. Both light/dark layouts retain
header/row alignment, exact counts and no horizontal overflow. Open selects the correct Change view
without changing the intended session or work context.

`uv run --with playwright python /tmp/opencode/list-live-proof.py` passes all four desktop/phone,
light/dark combinations. `/tmp/opencode/list-live-proof.json` records fresh before/after SDK
snapshots, native geometry, request paths and served hashes. Screenshots are
`/tmp/opencode/list-live-{desktop,phone}-{light,dark}-status.png`, matching `-status-frame.png`
crops, and `-open-change.png` handoff captures. These are Chromium emulation, not physical-device,
scrollbar, busy-session or Small Model acceptance. The served panel and status hashes match the
unchanged canonical hashes above. The completed presentation and Open checks required no product
changes.

A browser-local hold of the real `/changes` read after explicit Refresh retains the arc and exact
counts, shows `Last known` and disables Open. Releasing the unchanged response restores fresh counts
and enables Open. `/tmp/opencode/list-live-pending-last-known.png` records this pending-read state.
No fixture or server data was changed to induce it; a live failed-read or busy state is not claimed.

The normal `/extension` package was reinstalled, its unchanged permissions reapproved, then
Disabled/Enabled and confirmed Enabled (`/tmp/opencode/list-live-normal-enabled.png`).
`uv run --with playwright python /tmp/opencode/list-live-final-verify.py` passes: the normal Work
Status flag is false, its manifest contribution is absent, no status iframe is mounted and the
served panel hash matches the canonical hash. `/tmp/opencode/list-live-final-restored.json` also
confirms exactly one idle `list-review` session, no `filtering-review` sessions, the retained exact
item, zero messages, zero token usage and zero cost. Both fixtures, the historical container,
standard volumes and `.env` are preserved. The host remains running and its allocation is released.
No source, generated bundle, dependency or integration change accompanies this task/evidence update.
With task 3.2 checked, isolated `openspec instructions apply --change explore-list-view --json`
reports `all_done`, 10/10 complete and zero remaining
(`/tmp/opencode/list-live-apply-complete.json`). Isolated strict validation, formatting checks on
the two documentation files and `git diff --check` pass. The accepted product code and previous
browser-matrix proof remain unchanged; the full suite was not repeated for this documentation-only
completion.

## Board implementation

Base: `33f02df9d3da5053c93360c54660d94ba0433cc4`, branch `feature/explore-list-view`.

- Tasks 1.1–2.3 each demonstrated an expected failing regression before implementation at the
  existing fake SDK seam in `test/panel.test.mjs`.
- `npm run build:panel`, then
  `OPENSPEC_TEST_BROWSER=<engine> node --test --test-name-pattern='list view|list indicator' test/panel.test.mjs`:
  18 passed per engine in Chromium, Firefox and WebKit, zero failures or skips.
- The affected Board/card/toolbar/release-flag cases together with the list cases in Chromium: 29
  passed, zero failures or skips.
- `npm run typecheck` and `npm run lint`: passed.
- Prettier check on all changed source, test, HTML and README files: passed.
- Isolated `openspec validate explore-list-view --strict`: passed after separating the optional
  setup alert into its own requirement without changing behaviour. The concurrent filtering toolbar
  delta still needs intentional reconciliation.
- All three bundles rebuilt from source. In this worktree, append `-- --preserve-symlinks` to each
  build script to retain dependency module names when `node_modules` links to the main checkout.
  This avoids unrelated generated path changes; it does not modify dependencies or build scripts.

Fake-host screenshots are under `/tmp/opencode/list-view-{list,board}-{1000,360}-{light,dark}.png`.
They include taskless, long-name and waiting-session rows. These are evidence for review, not user
visual approval or physical-phone acceptance.

## Historical remaining gates

Task 2.4 requires real loopback-host review and explicit user acceptance of the toggle and combined
indicator before Work Status reuse. Tasks 3.1, 3.2 and the post-acceptance full/browser checks
remain pending. Work Status remains disabled and absent from the manifest.

The user identified indentation of the yellow waiting/pause session row. Corrected exact-state
evidence is recorded below, but user visual acceptance has not been obtained. Task 2.4 remains
unchecked and Work Status reuse remains blocked.

## Independent review fixes

New regressions first reproduced Firefox showing no short labels despite available space, a 28px
busy-row name shift, and an 8px trailing archived-row gap. The corrected layout uses a bounded label
track independent of hidden badge contents, native icon-slot handling and matching passive spacing,
and archived grids without an action column. Computed light/dark running, waiting and failed outline
colours are checked against their native status tokens.

The pending preference test waits for the actual SDK result and following paint, rather than
asserting while the read is outstanding. A source mutation removing
`selection === presentationSelection` made that test fail with `board !== list` (exit 1); the normal
source passes. The mutant bundle was built from altered in-memory source and restored by rebuilding
the real source in `finally`. No mutation remains. No additional service reads were introduced.

WebKit verification used locked `mcr.microsoft.com/playwright:v1.63.0-noble`, a disposable checkout
and dependency copy, isolated HOME/USERPROFILE/XDG directories and no network. Native WebKit lacks
the required system library on this machine. WebKit exposed an off-screen absolute accessible-label
caption after resizing; anchoring it to its badge removed the root overflow without hiding content.

Evidence logs:

- `/tmp/opencode/list-review-red-firefox.log`: all three layout regressions fail before the fix.
- `/tmp/opencode/list-guard-mutant.log`: pending-read guard-removal mutant fails as expected.
- `/tmp/opencode/list-review-affected-chromium.log`: 29 affected cases pass.
- `/tmp/opencode/list-review-green-firefox.log`: 18 focused cases pass.
- `/tmp/opencode/list-review-green-webkit.log`: 18 focused cases pass.

Provisional fake-host review images are
`/tmp/opencode/list-review-provisional-{list,board}-{1000,360}-{light,dark}.png`. The earlier images
were preserved. These are for independent re-review only, not final revised visuals or user
approval. No shared-host deployment was made during that independent review round.

## Screenshot timing

Independent re-review accepted the runtime fixes but found a provisional image captured during the
SDK's 150ms toggle transition. A settled-style assertion reproduced the evidence defect before the
capture fix: the selected fill was still an interpolated colour rather than the theme selection.

The fake-host capture case moves the pointer off the choices, waits for their native animation
promises, and asserts one pressed choice with the settled selection fill and a transparent peer. All
candidate screenshots request `animations: "disabled"`. The actual-host capture script at
`/tmp/opencode/list-host-capture.mjs` applies the same checks to page, frame and task-row captures;
its syntax check passes. The corrected capture round below uses these checks.

`OPENSPEC_TEST_BROWSER=<engine> node --test --test-name-pattern='list view visual evidence' test/panel.test.mjs`
passes in Chromium, Firefox and locked WebKit Docker, with screenshot output disabled. Logs are
`/tmp/opencode/list-capture-style-{red,chromium,firefox,webkit}.log`. The panel bundle hash remains
`2817f8071991ac7538de6742320e96e645deab4fe233271e35e5b2303387327f`; no runtime behaviour changed.

No new images or host changes were made for that evidence-only fix.

## Corrected waiting-row review

The reported state is `waiting-question`, rendered as a yellow outline and pause glyph inside the
native small ghost session button. The runtime alignment fix in
`3dedd0d5766531b7c4fe3eb29e15ba9b7dfb531e` already handles it; no further runtime change was needed.

The exact-state regression compares both indicator and name positions with the same row's neutral
state and a separate taskless row at 360px and 1000px, in light/dark themes and fine/coarse
profiles. It also checks the native SDK button, warning colour, accessible task counts, 28px fine /
44px touch minimum targets, correct representative-session navigation and no extra service reads.

After the required builds,
`OPENSPEC_TEST_BROWSER=<engine> node --test --test-name-pattern='list indicator waiting session|list view visual evidence' test/panel.test.mjs`
passed both affected cases in Chromium, Firefox and locked WebKit Docker, zero failures or skips.
Logs: `/tmp/opencode/list-corrected-waiting-{chromium,firefox,webkit}.log`. Lint, typecheck, test
syntax, formatting and isolated strict OpenSpec validation passed. The accepted runtime's full
matrix was not repeated for this test/evidence-only change.

Corrected fake-host evidence uses the exact yellow waiting/pause session button, with fine desktop
and coarse phone controls:

- `/tmp/opencode/list-corrected-fake-waiting-rows-{1000,360}-{light,dark}.png` matches the user's
  long-name row immediately above `first-change`.
- `/tmp/opencode/list-corrected-fake-{list,board}-{1000,360}-{light,dark}.png` provides context.

The exclusive development host allocation was used to rebind this worktree read-only at
`/extension`, rebuild all three bundles, complete the native UI's Reinstall confirmation, then
Disable/Enable and confirm Enabled (`/tmp/opencode/list-corrected-host-enabled.png`). The original
`list-review` and separate `filtering-review` fixtures and existing isolated volumes were preserved.

Corrected real-host baseline evidence, all explicitly checked against `list-review`:

- `/tmp/opencode/list-corrected-real-host-{desktop,phone}-{light,dark}-{list,board}.png`
- Matching `-frame.png` crops and phone List `-tasks.png` captures.
- `/tmp/opencode/list-corrected-real-host-evidence.json` records the 1076px desktop / 390px emulated
  phone frames and settled pressed styles.

All candidate screenshots disable animations. Source commit at deployment was
`94ed01c9e07b55c6b2c59eeeadb11a9d3d7d1db7`; subsequent edits affect tests/evidence only. Both
browser contexts served panel SHA-256
`2817f8071991ac7538de6742320e96e645deab4fe233271e35e5b2303387327f`, matching source and container.
Status/service hashes remain the values below, with normal release flags false and no Work Status
manifest contribution.

The real host's read-only session listing returned HTTP 200 and zero sessions. No real busy session,
Send action or SDK worktree launch was used. The waiting-state images are fake-host evidence, not
real-host activity or physical-phone approval.

The host is released running on loopback 57124 with this list worktree mounted read-only. Project,
container, override, workspace and volume names are unchanged; the historical stopped container,
standard volumes and `.env` were not changed. The lead owns further allocation.

## Initial development host evidence

Board source commit: `622d8762fb11260e676b43623aae19d607d4352f`. The native Extensions UI installed
`/extension`, allowed the existing capabilities, disabled and enabled the extension, and confirmed
`Enabled` (`/tmp/opencode/list-host-enabled.png`).

The disposable Compose project and container are both `openspec-list-acceptance`, served only at
`http://127.0.0.1:57124`. It uses the pinned existing image, verified as OpenChamber 2.7.3 and
OpenSpec 2.0.0. The initial list check used `/tmp/opencode/list-host-override.yaml` over the
standard Compose file, mounting this worktree read-only at `/extension` and
`/tmp/opencode/list-host-workspace` at `/workspace`, with new
`openspec-list-acceptance_{config,share,state}` volumes. Its environment override contains no
credentials. The historical stopped review container, standard volumes and `.env` were untouched.
The disposable host was handed off running for coordinated reuse; the lead owns allocation.

Real-host captures use native page/drawer controls and system light/dark modes, with a 1076px
desktop page frame and a 390px emulated phone drawer. Desktop initially selected Board; the fresh
phone context selected List. The phone retained an explicit Board choice on the following mount.
Taskless and long-name/taskful rows were checked without submitting a workflow:

- `/tmp/opencode/list-real-host-{desktop,phone}-{light,dark}-{list,board}.png`
- Matching `-frame.png` crops; phone List `-tasks.png` captures reveal the taskful rows.
- `/tmp/opencode/list-real-host-evidence.json` records dimensions, defaults and the served bundle
  hash.

The browser-served panel SHA-256 matched the worktree and container-mounted file:
`9b7d4fdc6afef415b67c5dbe55a4f3c9de918d86bd373623f34b7f228e6d1c0c`. Status and service bundles were
also checked against the mounted source:
`fd76f2591f3f6b6c437fca3a5eeb1734da4f51555fbe75822fc3e1e9ed1de077` and
`b253efe6026d07e2013d136f351efb7f457bcc0dd539a95df8cfb46056e00ac4`, respectively.

No real sessions or worktrees were created, and no Send action was used. The host's read-only
session listing reported zero sessions. Busy-state evidence is therefore limited to the fake SDK
captures; real-host busy rows and physical-device coverage remain unavailable under the current
permission. User visual acceptance has not been obtained. Task 2.4 remains unchecked, and the
indicator has not been reused in Work Status.
