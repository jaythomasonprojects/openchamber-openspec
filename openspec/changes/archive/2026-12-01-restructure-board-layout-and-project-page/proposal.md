# Proposal

## Why

The 1.3.0 release reworks the panel around a layout agreed through three mockup rounds: fixed top
and bottom bars on every view, a project page for specs and project facts, archived changes on the
board, every workflow runnable in the current chat, a new chat or a new worktree, editable goals and
labels, live session icons, and a small settings dialog. This change unifies navigation and makes
project information, archived changes and workflow destinations accessible. It delivers that design
on `dev` and adds the Docker development host the release is verified in.

## What Changes

Release scope: the Board filter entry point is not mounted while `SHOW_BOARD_FILTER` in
`src/panel/release-features.ts` is false. The separate `add-board-filtering` change owns filtering
requirements, implementation and review. Search and Collapse all/Expand all remain. Config/spec
authoring belongs to `project-actions-for-config-and-specs`; read-only Config/Specs inspection
remains available.

Completion covers this implemented redesign and the user's explicit acceptance of its matching
candidate. Filter, config/spec authoring and the separate Work Status redesign are not completion
dependencies. tasks.md records the user's explicit confirmation that verification, deployment and
installation are complete, and their authorisation to archive. Retiring old feedback rounds alone
does not establish acceptance.

- **BREAKING:** Require OpenSpec 2.0 or later. `openspec list --archived` and
  `openspec version --json` are missing from 1.x; no fallback is planned. README states the floor.
- **BREAKING (re-approval):** Declare the `model` capability for goal and label generation. Every
  installed user approves the extension again after updating.
- Every view gets a fixed top bar and bottom bar with scrolling content between them. Bottom left
  holds utilities, bottom right holds actions.
- Board top bar: plain project title, a separate caret button and counts, then a search row with
  search, `Collapse all` and `Expand all`; Filter is not mounted for 1.3.0. Bottom bar: settings,
  help and an icon-only Refresh at the left; `Archive all` and `New change` at the right.
- Stage sections collapse and expand. Collapse state is saved per project in extension storage.
  Search temporarily opens sections with matches without changing the saved state.
- An Archived section, collapsed by default, lists archived changes as read-only cards that search
  covers. An archived card opens the change view read-only.
- Workflows per stage: Planning `propose`, `explore`; Ready `apply`, `update`, `explore`; In
  Progress `apply`, `verify`, `update`; Complete `archive`, `verify`. The first is the stage default
  in the primary style; the rest use the secondary style. Every workflow button prepares its prompt
  in the current chat, and its arrow menu runs it in a new chat or a new worktree.
- Missing OpenSpec skills appear only in Project's top alert naming the fix, without blocking the
  prompt.
- Missing project setup, missing skills and outdated-version/check warnings use banners. Operational
  read/save feedback uses host-native toasts, with Refresh and original-context reconciliation
  controls for recovery rather than per-view error panels.
- Change view: the conditional session icon follows Copy, with the stage badge always rightmost and
  position-stable. Goal and labels are outlined editable properties without edit buttons, each with
  a wand that generates the value with the user's Small Model. Refresh and a red trash icon for
  delete sit at the bottom left. Full-height Goal/Labels scroll with documents, keeping the title
  and footer fixed. Artefact tabs follow Labels directly above file content and stick to the shared
  scroller's top while reading. Unchanged label chips retain their mounted controls and keyboard
  focus through ordinary renders.
- Session icons at the card title row's right content edge and after Copy in the Change view: green
  play while running, yellow pause while waiting for the user, red alert after a failure, nothing
  visible when idle. Card title rows share Change title centring and reserve the native button slot
  so activity does not change card height or title wrapping.
- The project-title caret opens a project page laid out like the change view: properties for
  planning root, skills location, with missing skills in the top alert, and a Specs tab listing each
  main spec as a collapsible document.
- Project and Change share the artefact tab strip and document panel; Project has Config first,
  followed by its counted Specs tab. Change, Settings About and Project use stacked SDK fields at
  New change's defaults. Wands and GitHub buttons sit at the right of each field's label row. Goal
  shows all content when unfocused and adds one visual empty row on focus. Labels keeps chips above
  a full-width Add label row within one SDK surface. With existing chips, that row collapses until
  editing or a draft needs it; tapping the box or tabbing to the input reveals and focuses it. Task
  text and percentage use the SDK progress default across cards, Work Status and Tasks. Cards show
  artefact counts only while incomplete, using the same SDK caption size, and no task line for zero
  tasks. Board and Change keep a single 16px header-to-content gap. Change footer shows delete,
  refresh and the absolute time of the last successful read, without polling; Board shares that time
  element. At panel widths up to 640px, hide both times and use SDK compact horizontal footer
  metrics, retaining native touch heights and all workflow actions.
- Project authoring controls and inert placeholders are not mounted in 1.3.0. The retained authoring
  implementation is deferred to `project-actions-for-config-and-specs`; Config and Specs remain
  available read-only.
- A project without OpenSpec shows a native board alert directing the user to Settings. Settings
  offers **Set up OpenSpec** without a Project heading only for that absent-root case. It opens the
  existing confirmation and runs `openspec init --tools opencode`, which creates `openspec/` and
  installs OpenCode skills. The CLI controls their project-local or account-wide location.
- Settings dialog: tooltips on or off (saved in extension storage), OpenSpec telemetry on or off
  (OpenSpec's own `telemetry.enabled`), and the installed and latest OpenSpec versions. Every
  installation method shows OpenSpec's exact reported update command as inline code without a copy
  button; the extension does not run installers through the host's time-limited service proxy.
- A Docker development host from the `v2` branch for live checks before release. It is loopback-only
  by default; its LAN mode requires a password and fails closed without one.

Decisions recorded with the user:

- Buttons, menu labels, tooltips and accessible names use source-level sentence case. Display labels
  are separate from lowercase workflow/command identifiers. Literal names, label values, files,
  code, commands and dispatched prompts are not recased.

- The round-3 mockup is the target for layout, hierarchy and interaction, not a pixel specification.
  Controls use OpenChamber SDK components, variants, sizes and theme tokens by default; custom
  styling is limited to layout, responsive wrapping and grouping split controls.

- New worktrees for Apply keep the change's name; other workflows name theirs `<change>-<workflow>`.
- The extension does not manage skill selection or scope. OpenSpec owns them through its CLI.
- The settings dialog shows no OpenCode version, so the service needs no new executable.
- Live checks run in the Docker host. No real-host test file is added.

Out of scope: Board filtering (`add-board-filtering`), working project actions
(`project-actions-for-config-and-specs`), text after the session icon, links between specs and the
changes that touch them, and the Work Status section (`redesign-work-status-section`).

## Capabilities

### New Capabilities

- `viewer-layout`: fixed bars on every view, control placement, the search row, icon-only controls
  at phone widths, and collapsible stage sections with saved state.
- `archived-changes`: the Archived section, its read-only cards, search and the read-only change
  view.
- `project-overview`: the project page opened from the project name, with its properties.
- `spec-browsing`: the project page's Specs tab.
- `project-setup`: setting up OpenSpec from Settings, guided by the board's setup alert.
- `change-metadata-editing`: editing and generating goals and labels.
- `session-activity`: session icons on cards and the change view.
- `extension-settings`: the settings dialog.

### Modified Capabilities

- `change-workflows`: per-stage workflow sets, `update`, destination menus on every workflow,
  new-chat launches, worktrees for every workflow, missing-skill warnings, icon-only refresh, and
  `Archive all` placement.
- `affected-area-badges`: labels become an editable property in the change view.
- `viewer-help`: help moves to the board's bottom bar.
- `change-deletion`: delete becomes a red trash icon in the change view's bottom bar.
- `change-presentation`: the board scrolls between its bars; detail footer spacing moves to
  `viewer-layout`.

## Impact

- Manifest: `model` capability added (re-approval). Service executables unchanged (`openspec`).
- Panel: `src/panel/board-view.ts`, `src/panel/detail-view.ts`, `src/panel/controller.ts`,
  `src/panel/client.ts`, `src/panel/resources.ts`, `src/panel/primary-action.ts`,
  `src/panel/workflow.ts`, `src/panel/worktree.ts`, `src/panel/prompts.ts`, `panel/index.html`, and
  new views for the project page, settings and setup dialogs.
- Service: new routes in `src/service/http.ts` and CLI translation in `src/service/openspec.ts`;
  metadata writes to `.openspec.yaml`; `runOpenSpec` can omit `--json`.
- Protocol: new shapes in `src/contracts.ts`. Both bundles are rebuilt.
- Repository: `dev-host/` and an AGENTS.md section for it; `.gitignore` gains `dev-host/workspace/`.
- README: OpenSpec 2.0 floor, re-approval note and the new layout.
- Tests: `test/panel.test.mjs`, `test/service.test.mjs`, `test/contracts.test.mjs`.
