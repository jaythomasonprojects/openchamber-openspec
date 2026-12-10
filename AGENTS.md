# OpenChamber – OpenSpec extension

## Setup and verification

- Use Node 22.20+, npm, and `openspec` on `PATH`. After `npm ci`, install test Chromium with
  `npx playwright install chromium`.
- `npm run check` runs lint → format:check → typecheck → test → build. Lint and typecheck exclude
  the JavaScript tests and Python worktree helper. `npm run format` does not include this file.
- Focused tests read generated bundles: run `npm run build:panel` before
  `node --test test/panel.test.mjs`, `npm run build:service` before
  `node --test test/service.test.mjs`, or `npm run build` before integration or harness tests.
- Work Status panel tests also need `npm run build:status`. `panel/status.js` is a tracked
  installable bundle alongside `panel/main.js` and `service/main.js`.
- With linked `node_modules`, rebuild canonical bundles with
  `npm run build:panel -- --preserve-symlinks` (likewise `build:status` and `build:service`) to
  avoid dependency-path churn in the tracked bundles.
- Contracts and document tests bundle their own source: `node --test test/contracts.test.mjs` or
  `node --test test/document.test.mjs`. Document tests still require Chromium.
- Filter with `node --test --test-name-pattern='pattern' test/panel.test.mjs`, after building the
  required bundle. Do not pass test flags through `npm test`, which chains builds and the test
  runner.
- Set `OPENSPEC_TEST_BROWSER` to `chromium`, `firefox` or `webkit` for the existing panel,
  integration and document suites. Install their browsers with
  `npx playwright install chromium firefox webkit`; Linux may also need Playwright's system
  dependencies. Keep the default Chromium run in `npm run check`.
- WebKit Docker: use a checkout copy in
  `mcr.microsoft.com/playwright:v<locked-playwright-version>-noble`, isolate `HOME`, install
  dependencies/OpenSpec with network access, build, then run the test container with
  `--network none` and `OPENSPEC_TEST_BROWSER=webkit`. Fixtures need only loopback; connected CLI
  telemetry can stall the metadata integration cases. Set
  `GSETTINGS_SCHEMA_DIR=/usr/share/glib-2.0/schemas`: fixture home isolation redirects
  `XDG_DATA_DIRS`, but WebKit still needs the image's GLib schemas. Keep CLI home isolation intact.
- Pure model test: `npm run build:model:test && node --test test/model.test.mjs`. Resource test:
  `npm run build:resources:test && node --test test/resources.test.mjs`.
- Browser tests use a fake SDK host for deterministic races. Service and integration tests also
  invoke the real CLI against disposable OpenSpec roots, not an installed extension or live project.
  Both run the real CLI under a disposable home (`isolateHome()` in `test/helpers/openspec.mjs`),
  because OpenSpec init and update otherwise register projects and rewrite `~/.agents/skills`. Any
  new test file that runs the real CLI calls it too. For automated local investigation and
  verification, give every ad hoc OpenSpec command disposable `HOME`, `USERPROFILE` and `XDG_*`
  directories. Even version, list, status and validation queries can write telemetry settings.
- Theme tests check applied root tokens and visible views, then reveal retained views before
  checking their computed colours. WebKit can retain stale computed styles while a view is hidden.
- Panel tests that change the viewport wait for the panel frame's own `resize` at each size before
  measuring or opening menus, with the listener registered before the first change. Native macOS can
  deliver it after `setViewportSize` returns, and SDK menus close on window resize. The event
  synchronises the frame's dimensions and resize handling only, not touch media or coarse styling.
- Validate GitHub Actions changes on a separate testing branch. Temporarily add that exact branch to
  the push filter in `.github/workflows/verify.yml`, then push and inspect with `gh run list`,
  `gh run watch` and `gh run view --log-failed`. Repeat until Windows and macOS pass the candidate
  revision. Restore only the `dev`/`main` push and pull-request targets before merging into `dev`,
  then check its resulting run. Keep the temporary branch rule out of the permanent workflow. The
  workflow file is the source of truth for platforms, versions and installation checks.
- **Setup: worktree** runs `uv run --no-project scripts/setup_worktree.py` (Python 3.12+) and links
  only `node_modules` from the main checkout. Installs affect every linked worktree; use separate
  dependencies when branches differ.
- Commit `openspec/` so worktrees pick up planning through Git. **New worktree** uses the host's
  default base, so commit the change on that base branch first.
- To share uncommitted planning, use the project's setup hook to link each worktree's `openspec/` to
  the main checkout's. The board follows the link but does not create or repair it.

## Runtime boundaries

- `src/panel.ts` applies the SDK theme before showing the panel. `src/panel/client.ts` uses the SDK
  service bridge, never direct CLI execution or browser HTTP. `src/panel/controller.ts` owns
  context, selection, read scheduling, and workflow actions; `src/panel/resources.ts` retains reads
  scoped by directory/root/planning target/change.
- Current-chat workflow actions prepare unsent drafts. **Run in new worktree** and confirmed
  **archive all** create sessions and submit their prompts through the SDK.
- Views own mounted DOM and SDK UI handles. Dispose their handles; theme changes and ordinary
  refreshes must not replace the search or detail shells and lose focus, caret, or scroll position.
- `src/contracts.ts` validates the private protocol; `src/model.ts` derives stages. `src/service.ts`
  starts the host-managed service. `src/service/http.ts` owns authentication and request bounds;
  `src/service/openspec.ts` owns scoped CLI translation and safe paths; `src/service/cli.ts` runs
  processes.
- The extension manifest is `package.json`'s `openchamber` field. `service/package.json` only keeps
  the generated service CommonJS inside this ESM repository.
- `panel/main.js` and `service/main.js` are tracked, generated installable bundles. Rebuild both
  after private-protocol changes; installation does not build them. `npm run clean` removes these
  bundles, not the ignored `build/` test outputs.

## Behaviour constraints

- Load the board only on initial/context loads, explicit Refresh, and after the panel's own create
  or delete. Apply, Sync and setup re-read skills and discard Project's dry-run check without
  reloading the listing (initial setup still loads the new board). Do not add polling, visibility
  revalidation, TTL, or board-wide document prefetch.
- Retained reads do not authorise writes or recovery. Reconcile uncertain writes with a fresh
  listing in the original context; do not retry the mutation automatically.
- Deletion checks the active parent and target after its final CLI context check. These checks and
  removal are not atomic; do not claim protection against every filesystem race.

## Development host

- Keep the Dockerfile's OpenChamber pin matched to the extension SDK version. This is a matched
  version check, not evidence that earlier host versions support the extension.
- From `dev-host/`, run `mkdir -p workspace` and
  `export DEV_HOST_UID=$(id -u) DEV_HOST_GID=$(id -g)` so the container can write the workspace,
  then `docker compose up --build -d`. The default host is `http://127.0.0.1:57124`, isolated from
  the installed host with its own config and data volumes. Create disposable projects under
  `dev-host/workspace/` (mounted at `/workspace`); the checkout is mounted read-only at
  `/extension`.
- In **Settings > Extensions**, install the local folder `/extension`. Rebuild the checkout's
  bundles before updating/reinstalling the extension; Docker does not build them.
- After changing the Dockerfile or its pinned versions, run `docker compose up --build -d`.
- For local credentials or private phone access, follow `dev-host/README.md`. Collect secrets
  through the secret tool; keep `dev-host/.env` user-readable only. Never print expanded Compose
  configuration or container environments. Keep Docker loopback-only for Tailscale Serve and
  preserve existing routes.
- For direct LAN publication, use the LAN overlay. Obtain `DEV_HOST_UI_PASSWORD` from the user
  through the secret tool, then run
  `docker compose -f compose.yaml -f compose.lan.yaml up --build -d` with it in the environment.
  Sign in at `http://<host-LAN-address>:57124`. The overlay replaces the loopback port and unsafe
  bind override, and refuses to start without a non-empty password. LAN mode uses plain HTTP; use it
  only on a trusted network.
- Stop with `docker compose down` (use both `-f` flags in LAN mode). Config and data survive;
  `down -v` removes this host's volumes when the disposable checks are finished.

## Live-host checks

- Use the loopback-only **Development host** for local live checks, including Small Model
  generation. It is passwordless unless local credentials configure sign-in. Treat external-device
  acceptance separately.

- Update/reinstall the extension to pick up checkout changes, then **Disable** and **Enable** it in
  **Settings > Extensions**; confirm **Enabled**. Reloading the iframe does not restart the service.
- The OpenChamber browser tool cannot inspect the extension iframe. Use Playwright in its own
  browser against the running host, for example `uv run --with playwright python <script>`.
- Coarse-pointer host resizes can reload the page at its mobile boundary. Await native navigation
  and reopen OpenSpec through the mobile Workspace panel. After Appearance changes, recheck panel
  visibility and actual iframe font size; mobile typography can differ from desktop.
- Ask the user before a check creates real sessions or worktrees.
- Before an activity-check prompt, verify a fresh SDK session snapshot contains the intended
  session's exact change item: directory, root, planning, change and active collection. Stop before
  Send if it does not match.
- For composer-based linkage, retain the reference URL in submitted text; a visible chip alone is
  not persisted-linkage proof. An independently authorised public `host.sessionLink` can link the
  current existing session without a prompt. Verify the current session before that call and read
  back the item before Send. Contract: `node_modules/@openchamber/sdk/API.md`, Actions.

## Releasing

- Land changes on `dev` first. Release candidates stay on `dev`; `main` retains the stable release.
  Promote `main` only for an explicitly approved stable release, by fast-forwarding it to `dev`.
- Release from a clean, committed `dev` with locked dependencies, the CLI version tested by
  `.github/workflows/verify.yml`, and a passing local CLI 2.0 floor run. Release forward rather than
  backfilling tags or Releases.
- Ask before tagging, pushing, or creating a GitHub Release. After tag approval, use
  `npm version patch` (or `minor` / `major`; `prerelease --preid=alpha` for alphas). Keep lifecycle
  hooks enabled and avoid `--force`: they run the checks and stage rebuilt bundles into npm's
  version commit.
- Inspect `git show --stat HEAD` and `git status --short`; confirm `vX.Y.Z` points to the version
  commit.
- Label merged PRs using `.github/release.yml`. Write `highlights.md` outside the checkout with what
  is new, what comes next, and the roadmap issue link.
- After push approval, release candidates use `git push --atomic origin dev vX.Y.Z-rc.N`. Approved
  stable releases use `git push --atomic origin dev dev:main vX.Y.Z`; `dev:main` fast-forwards
  `main` to the version commit, and the push fails as a whole if it cannot. After Release approval:
  `gh release create vX.Y.Z --verify-tag --generate-notes --notes-file /path/to/highlights.md`. Add
  `--prerelease` for alpha/beta builds and review the published notes.
