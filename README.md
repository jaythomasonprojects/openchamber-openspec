# OpenSpec for OpenChamber

A GUI for [OpenSpec](https://openspec.dev) in OpenChamber. Pass changes to an agent and follow them
from an idea to implementation.

![The fictional Fart Atlas project, with changes grouped by stage and task progress.](docs/images/board-view.jpg)
![A Fart Atlas change with its goal, labels and proposal open.](docs/images/change-view.jpg)

## Get started

Requires:

- OpenChamber 2.9.0 or later
- OpenSpec CLI 2.0 or later
- Node.js 22.20 or later, for the npm install

1. Install OpenSpec on the machine that runs OpenChamber:

   ```sh
   npm install --global @fission-ai/openspec@latest
   ```

2. In OpenChamber's **Settings > Extensions**, add
   `https://github.com/jaythomasonprojects/openchamber-openspec.git`.
3. Choose **Allow and enable** if you trust the requested permissions:
   - `prompt`: prepare workflows in the current chat.
   - `sessions`: read session activity and start workflow sessions or worktrees.
   - `model`: generate goals and labels with your Small Model.
   - `service` (`exec: openspec`): run the CLI with your full user access.
4. Open **OpenSpec** in the rail or under **Extension pages**.
5. Open the board's **Settings**, choose your **Workflows** and click **Apply**. These apply to
   every project on this OpenChamber server. Core workflows stay selected; add **Verify change** if
   you want a verification step.
6. Without an OpenSpec root, choose **Set up OpenSpec** in the same Settings dialog. For an existing
   project, use **Sync** on the Project page instead.

## Making a change

1. Create a change with **New change**.
2. Choose **Explore** to think it through, or **Propose** to prepare a plan.
3. Follow the change and its linked session activity on the board.
4. Choose **Apply** to implement the plan. Using **New worktree**? Commit the change first. A new
   worktree only gets files already committed on your base branch.
5. Once complete, choose **Verify**, if enabled, to check the implementation against the plan.
6. Choose **Archive** to finish the change.

A change workflow button prepares an editable draft in the current chat and tracks the change in
that chat before you send. Discarding the draft leaves the link in place. Its arrow offers **New
chat**; **Apply** also offers **New worktree**.

When the host reports a desktop, Board and Change **More**, workflow arrows and the Board's **View
and section options** open dropdowns inside the panel, including in narrow panes. On phones, tablets
or when the device type is unknown, they use host popovers. Work Status always uses host popovers.
On phones these open as bottom sheets. If the host does not support popovers, those menus report
that they are unavailable. Desktop Board and Change dropdowns, direct workflow buttons and inline
Labels still work.

## The tour

**Board.** Changes grouped by stage, with progress and workflow actions. Choose Card view, Compact
view or List view beside Search, or through the view menu on narrow panels. Card shows full
previews; Compact omits goals and progress captions; List keeps each change on one line. Card and
Compact show one progress bar, following required planning artefacts first, then tasks.

Desktop defaults to Card, phones to Compact and tablets to List; resizing does not switch views. An
explicit choice stays across projects on this device when the host supports device storage. Search
includes goals omitted from List. The filter beside Search offers label conditions and a
selection-count badge. Narrow lists hide label previews but keep More, the primary action and its
destination arrow. When those controls cannot fit, scroll their action strip horizontally. Open
Change for complete names and labels. Collapse stages, or use **Archive all** for completed changes.
Use **Refresh** after agent edits.

**Change view.** Read planning documents and tasks. Edit **Goal** and **Labels**, or generate them
with your Small Model. Label changes save when focus leaves the field. Press Escape to cancel.

**Project page.** Select the caret beside the project name to see project-wide OpenSpec **Config**
and **Specs**. **Sync** runs `openspec update` for the saved workflows and verifies the installed
skills. With no tools or skills configured, update cannot install missing skills: the panel reports
that limitation and keeps the guidance, without initialising the existing root. Apply and Sync
refresh skills without reloading the board; initial setup loads the new board.

Having trouble?
[Raise an issue](https://github.com/jaythomasonprojects/openchamber-openspec/issues).

## Contribute

Use Node 22.20+, npm and OpenSpec. Run `npm ci`, `npx playwright install chromium`, then
`npm run check`. After extension changes, run `npm run build`, update the installation, then
**Disable** and **Enable** it to restart the service. See [AGENTS.md](AGENTS.md).

### Release branches

We fast-forward releases through `dev` → `staging` → `main`: development, approved prereleases, then
approved stable releases. We also use `dev` for CI troubleshooting; pushes run checks, not releases.
See [Releasing](AGENTS.md#releasing) for the exact-commit CI gate and approval steps.

### Release features

Maintainers select features in [src/release-features.json](src/release-features.json): true makes
the UI available; false hides it. Board filtering and Work Status are available; Project authoring
remains hidden. These are source-controlled release choices, not runtime preferences or automatic
activation at a target version. The board, linked session activity and read-only Project documents
remain available.

Work Status shows the active changes linked to the current chat. Each row has session activity, a
clickable change name, workflow actions and an accessible progress bar when there is progress to
measure. New change, Open board and Refresh are in the section footer.

Use **Track in this chat** beside an inactive board change to link it without sending a prompt. Use
**More > Untrack in this chat** to remove its link from the current chat. Other sessions retain
their links. Older links remain untouched and do not appear in the new tracking controls.

Work Status also requires a manual manifest edit. While `workStatus` is false, omit
`openchamber.contributes.statusSection` from `package.json`. To enable it, restore
`{ "entry": "panel/status.html", "title": "OpenSpec", "height": 160, "requiresProject": true }`; the
unconditional manifest test checks consistency with the flag. Retain the status source, HTML, bundle
and build command while hidden.

Before re-enabling any feature, review its implementation, rebuild with `npm run build`, run its
applicable enabled-feature tests and accept its visible behaviour in the development host. Update
the installation and restart the extension as above. Named disabled-feature test skips do not
establish acceptance of the retained implementation.

To try a build beside the released extension on the same host, use a separate copy of the checkout.
In its `package.json`, change `name` and `openchamber.contributes.panel.id` (and the panel's
`name`), for example to `openchamber-openspec-dev` and `openspec-board-dev`. Then run
`npm run build` and install that copy. The panel reads its id from the manifest, so the copy links
its own sessions and opens its own board.
