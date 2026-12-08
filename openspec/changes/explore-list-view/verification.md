# Verification

## Board implementation

Base: `33f02df9d3da5053c93360c54660d94ba0433cc4`, branch `feature/explore-list-view`.

- Tasks 1.1–2.3 each demonstrated an expected failing regression before implementation at the
  existing fake SDK seam in `test/panel.test.mjs`.
- `npm run build:panel`, then
  `node --test --test-name-pattern='list view|list indicator' test/panel.test.mjs`: 15 passed, zero
  failed or skipped.
- The affected Board/card/toolbar/release-flag cases together with the list cases: 26 passed, zero
  failed or skipped.
- `npm run typecheck` and `npm run lint`: passed.
- Prettier check on all changed source, test, HTML and README files: passed.
- Isolated `openspec validate explore-list-view --strict`: exit 1 for the existing viewer-layout
  toolbar requirement exceeding 500 characters. No behaviour or toolbar delta was changed to silence
  that warning; the concurrent filtering toolbar delta still needs intentional reconciliation.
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

## Real development host evidence

Board source commit: `622d8762fb11260e676b43623aae19d607d4352f`. The native Extensions UI installed
`/extension`, allowed the existing capabilities, disabled and enabled the extension, and confirmed
`Enabled` (`/tmp/opencode/list-host-enabled.png`).

The disposable Compose project and container are both `openspec-list-acceptance`, served only at
`http://127.0.0.1:57124`. It uses the pinned existing image, verified as OpenChamber 2.7.3 and
OpenSpec 2.0.0. `/tmp/opencode/list-host-override.yaml` overlays the standard Compose file, mounting
this worktree read-only at `/extension` and `/tmp/opencode/list-host-workspace` at `/workspace`,
with new `openspec-list-acceptance_{config,share,state}` volumes. Its environment override contains
no credentials. The historical stopped review container, standard volumes and `.env` were untouched.
The disposable host remains running for coordinated reuse.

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
