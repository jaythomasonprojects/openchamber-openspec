# Verification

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

## Remaining gates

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
