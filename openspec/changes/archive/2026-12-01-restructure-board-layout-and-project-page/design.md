# Design

## 1.3.0 release scope

Keep the inert Board Filter placeholder hidden with `SHOW_BOARD_FILTER` in
`src/panel/release-features.ts`. A false flag creates no control, popup, keyboard stop or accessible
entry point. Changing the flag alone would expose a no-op, not working filtering.
`add-board-filtering` owns the feature's requirements, implementation and review.

Project Config/Specs remain read-only; `project-actions-for-config-and-specs` owns authoring and its
separate release flag. Neither deferred feature blocks this redesign's completion. Recorded
implementation and automated evidence are in tasks.md, together with the user's explicit
confirmation of current-candidate verification, deployment and installation, and authorisation to
archive.

## Context

See proposal.md for motivation. The specs under `specs/` define behaviour; this file covers how.

- The panel mounts Board, Change and Project views from `src/panel/controller.ts`, using
  `board-view.ts`, `detail-view.ts` and `project-view.ts`. Each uses the shared full-height shell
  with fixed bars and an inner content scroller.
- `src/panel/resources.ts` retains task and document reads per directory, root, planning target and
  change until Refresh or a context change, within a 4 MiB budget.
- The service (`src/service/http.ts`, `src/service/openspec.ts`) checks the root and planning target
  for each request and runs the CLI through `runOpenSpec` in `src/service/cli.ts`, using JSON mode
  except for setup and setting writes. Detail documents are read by the service from the paths
  `status --change` reports (`documentsFor`, `readDocument`); goal and labels come from
  `.openspec.yaml` (`metadataFor`).
- Shared workflow controls and the destination launcher use `src/panel/workflow.ts`,
  `src/panel/worktree.ts` and `host.startSession` for the per-stage workflows.
- The combined release uses SDK 2.7.3 and a matched development host. The Work Status contribution
  sets that supported host/SDK requirement; the board also uses storage, generation, attachment and
  session/worktree APIs from the same SDK.
- On OpenSpec 2.1.0, these were run read-only: `list --archived --json`, `list --specs --json`,
  `version --json`, `version --check --json`, `config list --json`. These were checked only through
  `--help`: `config set telemetry.enabled`, `init --tools opencode`, `install`. The Docker host pins
  2.0.0, the floor, and the service tests run them all against a disposable root or home.
- The `v2` branch is a reference only: borrow an idea or a snippet where it fits, but leave its
  views and structure behind. `dev-host/` is the exception and is copied, then adjusted.

## Goals / Non-Goals

**Goals:**

- One layout shell shared by the three views, so bar placement cannot drift between them.
- One workflow-button component used on cards, the change view and the project page.
- New reads follow the existing retention, root-check and fail-fast rules.

**Non-Goals:**

- No polling or prefetch: project data loads only when the project page opens, spec documents only
  when expanded, version data only when settings opens.
- No separate skill-management UI. Detection is read-only; explicit project setup installs the
  OpenCode skills selected by the installed CLI's profile.
- No port of v2's board, archive, metadata or settings views.

## Decisions

### Host-native controls

Use sentence-case source display labels and matching tooltips/accessible names, not CSS case
transformation. Workflow/Project callers derive the display label without changing their original
action id, callback, menu destination, prompt or identity. The phone Archive all selector follows
the capitalised accessible name. Literal chip/suggestion values, change/file names and code retain
their spelling; already sentence-case controls need no rewrite.

The round-3 mockup sets layout, hierarchy and interaction, not pixels. Controls use the SDK UI
components with their default variants and sizes: `mountButton` (primary for the stage default,
secondary for other workflows, ghost for icon utilities), `mountMenu` for arrows, `mountSwitch` in
settings, `mountTabs` for artefact and project tabs, `mountTextField` for goal edits,
`mountSearchField`, and `mountBadge` tones. Colours come from theme tokens: the session icon uses
the success, warning and error tones, and delete uses the danger tone. Custom CSS is limited to the
bar layout, responsive wrapping, and joining a workflow button to its arrow. Keyboard and focus
behaviour come from the SDK components; agreed accessible names and existing supported behaviour
stay.

### A shared layout shell for every view

Each view mounts into one shell: a fixed top bar, a scrolling content region and a fixed bottom bar
with left (utilities) and right (actions) slots. The shell is a full-height flex column, as detail
already is. The board moves from page scrolling to scrolling inside its content region.

Views update slot contents in place and never replace the shell or content elements. This keeps
focus, caret and scroll position across refreshes and theme changes, as AGENTS.md requires.

Alternative: CSS `position: sticky` bars over a page-scrolled board. Rejected: detail already uses a
flex column, and two layout models would let bar placement drift.

The 480 CSS pixel threshold for icon-only `Archive all` is a CSS media query that hides the label
span; the accessible name stays on the button.

### Views and navigation

The controller gains a project view in its own panel module. Navigation stays in the controller:
board → project, board → change (active or archived), back returning to the board. Board search text
lives in the controller, so leaving and returning keeps it.

### Collapse state in extension storage

Key `collapse:` followed by the 16-hex-digit FNV-1a 64-bit hash of `<projectId>\0<root>`, 25
characters for any path length, within the SDK's 128-character key limit. The value holds
`projectId`, `root` and an object of section name to boolean; a value whose `projectId` or `root`
differs is ignored as a hash collision. It is written on every toggle, `Collapse all` and
`Expand all`, and read once when the viewer enters a project context, before the first board render.
Refresh keeps the in-memory state. A read failure uses the defaults and a write failure keeps the
in-memory state. Search computes displayed state from matches and never writes.

Alternative: SHA-256 through `crypto.subtle`. Rejected: browsers expose it only in secure contexts,
and the Docker host's LAN mode serves plain HTTP.

### Board load adds two parallel reads

Each board load runs, in parallel with the existing `list` and summaries:

1. `list --archived`, then `.openspec.yaml` for each archived entry, read with `metadataFor` rooted
   at `<planning>/changes/archive/<name>/`. Each entry decodes `name`, `completedTasks` and
   `totalTasks`; the rest is ignored. A failure is stored separately and reported through a native
   toast; explicit Refresh rereads the board and archive data.
2. The skills read (below).

Alternative: one `list --all` call. Rejected: it would let an archived-listing failure fail the
whole board, which `archived-changes` forbids.

### Archived change view

`/archived/documents` lists the `.md` files in the archived folder (no recursion beyond `specs/`,
depth 4, 200 files), after confirming the name is in a fresh `list --archived`. `/archived/document`
reads one with the existing `readDocument` containment and 240,000-byte bound. Tabs group files by
artefact using the same Proposal, Specs, Design, Tasks order; `tasks.md` is a document because
`instructions apply` refuses archived names.

Upstream cause: every per-change CLI command (`show`, `status`, `instructions`, `validate`) reports
`unknown_item` or `not found` for archived names, even `archive/<name>`.

### Project page reads

| Route    | Source                          | Decoded fields                                |
| -------- | ------------------------------- | --------------------------------------------- |
| `/specs` | `list --specs`                  | spec `id`                                     |
| `/spec`  | `<planning>/specs/<id>/spec.md` | file content, after confirming `id` is listed |

Planning root comes from the board's latest listing's `planningRoot`, the resolved `openspec/`
directory. `root` remains the CLI project directory and `planning` remains an opaque target
identity, so a linked planning directory does not confuse display paths with request scope. The page
needs no `doctor` call. The Specs tab reuses the change view's expandable document rows and Markdown
renderer (`document-view.ts`), one row per spec. The panel retains these reads in `resources.ts`
under new kinds with the same keys, budget and Refresh rules as task and document reads.

### Skills detection

`/project/skills` looks for directories named after the six board skills (`openspec-propose`,
`openspec-explore`, `openspec-apply-change`, `openspec-update-change`, `openspec-verify-change`,
`openspec-archive-change`), each containing `SKILL.md`, in:

- Project: `<directory>/.agents/skills` and `<directory>/.opencode/skills`.
- Global: `$HOME/.agents/skills` and `${XDG_CONFIG_HOME:-$HOME/.config}/opencode/skills`.

It returns the location (`project`, `global`, `both`, `none`) and the set of skills found anywhere.
The panel derives the `Skills` location property and shared top-alert guidance from it. These are
the locations OpenSpec 2.0+ installs to.

### Workflow buttons

One module, replacing `primary-action.ts`, renders a split button: an SDK button for the workflow
and an arrow that opens `mountMenu` with the menu items it is given. It takes a label, a style, a
tooltip, an activation handler and a list of menu items, and has three consumers:

- Cards and the change view pass the workflow's prompt handler and the items `New chat` and
  `New worktree`. Style comes from the stage table in `change-workflows`; on the change view the
  stage default renders last.
- Project authoring handlers remain behind `SHOW_PROJECT_AUTHORING_ACTIONS`. With it false, neither
  the controls nor the authoring-only config-presence read is mounted or issued. The read-only
  Config document and Specs tabs remain available.

- Current chat: `host.compose` with the prompt, then `host.attach` with the change item.
- New chat: `host.startSession` carrying the change item and prompt, pinned to the originating
  registered project. From its main directory, omit `worktree`; from an existing worktree, name that
  existing directory through the SDK so a context switch cannot create the chat elsewhere. Neither
  path creates a worktree.
- New worktree: the existing `worktree.ts` flow, generalised from Apply to any workflow, naming the
  worktree and branch `<change>` for Apply and `<change>-<workflow>` otherwise.

`src/panel/prompts.ts` gains the Update prompt; Explore's builder is reused for Ready.

### Session icons

`observeActivity`, modelled on v2's `src/panel/activity.ts`, subscribes with `onSessions` for the
selected project and links a session when one of its `items` carries this extension's change data
for the same directory, root and planning target. State: `failed` when `activity` is `idle` and
`outcome` is `failed`; `waiting` for `waiting-question` or `waiting-permission`; `running` for
`running` or `retrying`; otherwise none. Precedence picks failed, then waiting, then running. Equal
states choose the latest `updatedAt`, then ascending session ID.

### Metadata editing

`/metadata` takes `change`, `field` (`goal` or `labels`) and the new value. The service checks the
context and that the change is active (`validatedChange`), parses `.openspec.yaml` with `yaml`'s
`parseDocument`, sets `goal` or `affected_areas`, and writes through a temporary file renamed over
the original, preserving other keys and comments. Labels are trimmed, lowercased, deduplicated and
non-empty; the goal is one line.

The save returns canonical `{ goal, affectedAreas }` metadata. `/metadata/get` returns the same
shape after fresh context, active-listing and containment checks, allowing an unknown save outcome
to be reconciled without dispatching the write again.

Generation runs in the panel with `host.generate`. Goal: the system prompt asks for one sentence of
at most 160 characters, given the proposal text (loaded through the existing document read). Labels:
it asks for one to four lowercase, hyphenated labels as a JSON array, preferring the project's
existing labels. Output that is empty, too long or not the expected shape is an error, not a partial
value.

Generation locks its property through the save. A missing proposal disables the wand with an
explanation. Editor identity stays stable across ordinary refreshes of the same context and change,
preserving drafts and caret position. Each field also owns an operation generation: completion must
match both the current identity and that generation, so returning to a change cannot let an older
operation clear a newer lock or message.

### Settings

Local tooltip preferences remain available without a selected directory; CLI controls are disabled
there. With a directory selected, global OpenSpec settings remain available without an OpenSpec
root.

- Tooltips: key `settings:tooltips`, default true. All panel tooltips go through one helper that
  sets them only while enabled, so turning tooltips off removes them without touching accessible
  names.
- Telemetry: `/settings/telemetry` reads `config list --json` (`telemetry.enabled`, unset means on)
  and writes `config set telemetry.enabled true|false`.
- About: `/settings/version` runs `version --check --json` and decodes `version`, `update.status`,
  `update.latest` and `update.command`. Available updates show the exact reported command as
  selectable inline code, without a copy button, for every installation method, including standalone
  `openspec install`. There is no install route or panel mutation.

Upstream cause: OpenChamber 2.7.3's service proxy independently aborts after 20 seconds and marks
the service failed. A subsequent request can restart that service while an installer is active.
Neither the SDK request nor the service manifest exposes an operation-specific timeout override.
Longer extension HTTP/CLI deadlines cannot make synchronous in-app installation safe. Copying the
reported command leaves installation outside that service lifecycle, without asynchronous job
tracking, polling or additional capabilities.

### Setup runs init without JSON output

Upstream cause: OpenSpec 2.1.0 rejects `--json` on `init` and `config set`, while the service's JSON
command mode appends it. `runOpenSpec` supports a plain-output mode for these commands: success is
judged by exit code, and stdout is bounded and discarded. Telemetry writes then read
`config list --json` to return the canonical setting. Setup, metadata and telemetry errors after
mutation dispatch carry outcome `unknown`; no mutation is retried automatically. Global settings
need a selected directory, not an OpenSpec root.

The board offers no setup button. Its shared `mountAlert` warning directs users to Settings when the
existing `canSetup` absent-root discriminator is true. Pass that same state to Settings, whose
conditional setup area holds the native SDK setup button without a Project heading. Close Settings
before invoking the existing setup dialogue; its context guard, confirmation, uncertain-outcome
reconciliation and post-setup refresh remain unchanged. No extra read or setup implementation is
introduced.

A fresh listing that reports an absent root invalidates any retained planning scope and leaves the
board visible, even if Project or Change was open. Setup is offered only after that absent-root
response; a broken or unresolved existing planning path still reports an error, not setup.

`/setup` follows the create-change pattern:

1. Confirm that `context()` reports `NO_OPENSPEC_ROOT` for the directory, and that `lstat` of
   `<directory>/openspec` reports `ENOENT`.
2. Run `openspec init --tools opencode` in the directory.
3. Confirm that `context()` now resolves the root to that directory.

Any failure after dispatch is reported with outcome `unknown`. The panel then reconciles with a
fresh listing and dispatches nothing more. The service adds `openspec: "absent" | "present"` to the
`NO_OPENSPEC_ROOT` details so the panel offers setup only for `absent`.

### Docker development host

Copy `dev-host/Dockerfile` and `dev-host/compose.yaml` from `v2`, pinning OpenSpec 2.0.0, and add
`dev-host/workspace/` to `.gitignore`.

- Default (`compose.yaml`): publishes `127.0.0.1:${DEV_HOST_PORT:-57124}` only. It keeps v2's
  `OPENCHAMBER_ALLOW_UNAUTHENTICATED_LAN`, which OpenChamber needs to bind `0.0.0.0` inside the
  container; nothing outside the host's loopback can reach the port.
- LAN mode (`compose.lan.yaml`, applied with `-f compose.yaml -f compose.lan.yaml`): replaces
  `ports` with `!override` to publish on all interfaces, and replaces `environment` with `!override`
  to drop `OPENCHAMBER_ALLOW_UNAUTHENTICATED_LAN` and set
  `OPENCHAMBER_UI_PASSWORD: ${DEV_HOST_UI_PASSWORD:?Set DEV_HOST_UI_PASSWORD for LAN mode}`.

LAN mode fails closed twice: Compose refuses to start without the password, and OpenChamber is
expected to refuse an unauthenticated non-loopback bind without the override, which task 1.1
confirms. AGENTS.md documents both modes and says to publish beyond loopback only through LAN mode.

Live checks use Playwright in its own browser against this host, as AGENTS.md already requires for
the extension iframe. Generation needs a Small Model configured inside the container.

## Approved native presentation consolidation

Board card titles and the Change name group share `.title-name-row` for flex layout, vertical
centring and the existing gap. Share the Change title's 28px minimum/centring rule with the card
title, whose flex growth puts activity at the same right content edge as the percentage/bar. Use the
same `mountActivity` SDK small ghost button on both surfaces. Card callers reserve its full slot
even before any activity is observed: invisible and inert when idle, without removing the native
button's dimensions. This preserves width/wrapping and coarse-pointer height as well as desktop
height. The Change view retains conditional activity visibility and its stationary badge.

In the Change title row, mount session activity directly after Copy inside the flexible name group.
Keep the stage badge outside that group at the far right, so activity visibility changes only the
name group's available width, not the badge position. Cards without a copy/stage row retain their
existing title/activity order.

Cards reuse the SDK progress caption for task counts, hiding it for zero tasks. Their separate
artefact caption appears only while `completedArtifacts < totalArtifacts`, without a `No tasks yet`
fallback or suffix. Card and Tasks-tab captions already use the SDK default; removing Work Status's
custom font size makes all three use `dist/ui/style.js`'s `0.75rem` caption, including the
percentage. The card artefact caption also reuses `.oc-sdk-progress-label`, without its former
custom font size. Goal and stale-notice sizes remain unchanged; no progress or tab-label size
changes.

Reuse `layout.ts`, stacked SDK fields, SDK banners and native controls, not a new component
framework or theme. Only Project collects missing skills in an optional top alert; Board and Change
never shows skill notices. Buttons retain prompt/destination semantics without warning icons or
per-action skill explanations. Core guidance is `openspec config profile`, then `openspec update`;
custom config skills are explicitly separate.

Layout A uses `mountTextField`, as New change does, for Goal, both About versions and Project's
Planning root and Skills. SDK defaults own normal height, padding, radius and typography. About and
Project values are disabled because the SDK has no read-only option; Goal retains its native
textarea read-only state for archives. Delete `property()` and its grid, icon compaction, field
insets and metric overrides. The only shared addition is `fieldLabelRow()`: an external explicit
label and standard small ghost icon button, left and right respectively. It reuses the SDK caption
and field classes; buttons stay outside the implicit input label and remain independent of disabled
inputs. Reuse the existing dialog-body stack spacing rather than a new layout system.

The fixed title precedes one existing `.detail-content` scroller containing Goal, Labels, the
existing artefact toolbar, then document/task content. The footer stays outside it. The toolbar uses
sticky positioning at the scroller top with an opaque panel background and its existing 8px bottom
gap; delete its external horizontal margins because the scroller owns that padding. Long metadata
increases scroll height rather than consuming the footer's viewport budget. No goal-height cap or
additional scroller is needed. Refresh failures hide document/task content only.

Board, Change and Project retain only the header's 16px bottom padding between header contents and
the first scrolling row. The shared Board/Project scroller and Change scroller have zero top
padding; delete the Change body's redundant top margin and unused `.view-body` margin rule. Sticky
tabs consequently use `top: 0`, without negative-offset compensation. Horizontal/bottom padding, the
16px Labels-to-tabs gap and footer geometry remain.

Give the document/tasks panel a CSS minimum height of its scroller content height minus the SDK tab
height (28/14rem, or 36/14rem on coarse pointers) and the existing 8px toolbar gap. With the
scroller's bottom padding this supplies enough scroll range to pin the tabs even while a new file is
loading or short. Keep the existing one-time selection reset; do not re-scroll after load or add an
observer/state flag.

The tabpanel role/id and focus target belong on the document/tasks region, a sibling after the
toolbar, not on the shared scroller containing the tablist. Tab `aria-controls` and panel
`aria-labelledby` use that region. Keep the scroller and tab controls mounted. Initially show Goal;
on later tab selections start the new file beneath the sticky toolbar after rendering its content.
Unchanged selections preserve scroll and the existing selected-tab focus restoration.

Retain chips when their label order/content and effective disabled state are unchanged. Snapshot
these values before rebuilding, so unrelated activity/metadata renders cannot dispose the focused
Remove control. Label changes or real disabled-state transitions still update the controls. Their
callbacks use the current editor state, so retained chips do not capture a stale change context.

Goal keeps the SDK multiline field mounted: natural content height while unfocused, full content
while focused, with native `field-sizing: content` and one line-height of extra bottom padding
providing exactly one spare visual row. A scroll-height/ResizeObserver fallback handles browsers
without field-sizing. No resize handle or focused height cap. Enter still saves, rather than
inserting a newline into the one-line metadata contract. Preserve editor identity, focus, caret,
Escape cancellation, blur saves and unknown-outcome reconciliation. Labels keeps its chips and
native Add label input inside one SDK input surface. Only that composite wrapper spans multiple
rows; its inner SDK input retains default metrics and delegates its edge/background to the outer
surface. Chips occupy the first row and Add label occupies a full-width second row when needed. For
existing chips and an empty input, collapse that row's SDK field wrapper to zero height with clipped
overflow while not editing. Keep the input mounted, enabled and in its native tab order. The
existing box click handler focuses it except on buttons, and input focus/beforeinput begins editing
and reveals it. Reflect the existing edit state in a data attribute, rather than adding a second
disclosure flag: pure `:focus-within` cannot collapse after Escape restores input focus. An input
with text or a chipless box stays visible. Reuse all suggestion, add/remove, Enter, Escape,
blur-save and focus-restoration handlers; only the row's visibility changes. Project suggestions and
the bottom create option keep their behaviour. SDK fields, buttons and badges suffice; searchable
select is single-value, not a tag editor. Native datalist cannot supply removable chips and an
explicit create row, and a popover adds no value to inline suggestions. No third-party runtime
dependency or component framework is needed.

Board cards put goals before labels and use the artefact-count text size for goals. Split-button
edge styles target only their triggers, leaving SDK menu items rounded on every corner. Project
drops its version property and version read, uses Change's back-button helper, and is opened only by
the Board title's separate caret. The icon-button helper supplies the same muted colour for the
caret and back controls, rather than a back-only colour rule. Project uses Config first, then its
counted Specs tab, on the same SDK artefact strip and keyed `document-panel.ts` renderer as Change.
Config uses the single-document mode, with source rendering and `No config yet` when absent. Its
scoped read is lazy on display, retained per context, and reread after Refresh; tab switches keep
mounted panels and restore each tab's scroll. The shared module owns mounted disclosure/document
handles and their presentation; Project retains ownership of scoped lazy reads. Preserve focus,
caret, scroll and disclosure identity through ordinary updates; delete the separate Project specs
styles. Settings uses native dialog title/body/footer spacing and right-aligned ghost Close. About
shows an optional update/check error banner directly below its heading, CLI and manifest extension
versions in disabled fields, host-safe GitHub buttons at the right of their label rows, and the
exact reported command as inline code in the About banner, without a copy button. The shared SDK
banner adds warning/stop icons and safe inline code nodes because its API only accepts strings. Use
semantic warning/error tokens, never fixed colours. Banners are reserved for missing skills and
outdated CLI or failed version checks. All other operational errors and save feedback use
host-native toasts, not local error panels or field warnings. Retained reads report failures once
per completed read, not per render. Failed reads remain recoverable through each view's Refresh;
original-context uncertain mutation dialogs retain their read-only reconciliation controls. SDK
toast kinds are info, success and error, without warning or arbitrary action callbacks. The shared
notifier makes every error persistent until dismissed; success and info retain host-owned expiry.

Change footer utilities are delete, refresh, then a muted absolute refresh date/time. Record the
time only after a successful change-summary or archived-list read, scoped to the current context.
Board uses the same mounted time element and records completion of its primary listing/summary batch
only when no summary failed. Clear it on context replacement, not an ordinary failed refresh; do not
advance it on render or metadata save. A panel-width query at 640px hides Board/Change timestamps
without removing their retained state, restoring them above that width. In that query use the SDK
`xs` horizontal button metrics (8px reference padding and 0.75rem text) and 4px utility/group gaps
to accommodate the three-workflow set at 360px. Keep native button heights, arrow menus, labels and
actions; do not force overflow or replace controls. This is source-based sizing pending manual
review, not browser proof. No timer or polling is needed. Retain document scrolling, board grid and
compact status layouts. No installation, timeout changes or validation feature.

## Risks / Trade-offs

- [Re-approval] Declaring `model` asks every user to approve again. → README and release notes say
  why.
- [Board load gets slower] Two more parallel reads, and `list --archived` waits on telemetry like
  every CLI call. → They run in parallel and fail inside their own section or property.
- [Metadata write races an agent] An agent editing `.openspec.yaml` at the same moment can lose one
  write. → The write is atomic; the last writer wins and the next Refresh shows the result.
- [Worktree name collision] A second worktree for the same workflow and change fails. → The host
  reports it and the existing partial-outcome rules apply.
- [SDK defaults differ from the mockup] Native sizes, spacing and colours will not match the mockup
  exactly. → Accepted: layout, hierarchy and interaction are the target.
- [Tooltip helper] Controls that set tooltips directly would ignore the setting. → A panel test pins
  that no tooltip shows with the setting off.

## Migration Plan

1. README states the OpenSpec 2.0 floor, the re-approval for `model`, and the new layout.
2. Rebuild `panel/main.js` and `service/main.js`; the private protocol changes with them.
3. Rollback: revert the change and rebuild both bundles. Users approve again only if they reinstall.
