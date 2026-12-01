# Proposal

## Why

Labels can show a lighter background on first activation than after adding a label. Cards and detail
also present the same workflows differently, while repeated worktree destinations clutter menus and
can move inspection away from the implementation being inspected. Project tabs also restore
whole-page scroll offsets, making their sticky toolbar jump back beneath the properties when
switching tabs instead of behaving like Change.

## What Changes

- Keep the Labels composite's themed editing surface consistent from first focus through label
  selection or creation, retaining its focus indication and existing editing behaviour.
- Right-align card and detail actions, with one secondary `More` menu before the stage-default
  primary split button in visual and keyboard order. Move the remaining stage workflows into More,
  preserving their order. Keep detail's delete and refresh controls.
- Keep `More` as one plain-text button, without a disclosure arrow or internal divider. Preserve the
  primary split button's arrow.
- Match Project and Change tab selection: align the selected document beneath the pinned tabs. Keep
  properties visible on initial entry and preserve ordinary-update/reopen scroll retention. Project
  tab changes stop restoring separate whole-page reading positions.
- **BREAKING**: Remove `New worktree` from per-change Propose, Explore, Update, Verify and Archive.
  Only Apply offers that destination, on both cards and detail. Every existing stage workflow keeps
  current-chat preparation and `New chat`, in stable workflow and destination order.
- Keep the workflow sets, skill names, prompt semantics and existing launch guards. This change
  removes destination variants, not workflows, and does not alter project-level authoring actions.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-metadata-editing`: Stable themed Labels styling from first activation, including touch.
- `change-workflows`: Matching card/detail controls, More disclosure and Apply-only worktrees.
- `project-overview`: Align Project's selected document beneath its tabs instead of restoring a
  separate whole-page scroll position for each tab.
- `viewer-layout`: One consistent tab-selection scroll behaviour for Project and Change.

## Impact

- Panel presentation and workflow selection only. No new manifest permissions, dependencies, SDK
  calls, private protocol fields or OpenSpec CLI requirements.
- Existing users lose five per-change worktree launch variants. This is the approved simplification;
  there is no fallback or compatibility switch. Existing worktrees and sessions remain untouched.
- Likely implementation seams: `panel/index.html`, `src/panel/primary-action.ts`,
  `src/panel/detail-view.ts`, `src/panel/board-view.ts`, `src/panel/workflow.ts` and the per-change
  dispatch guard in `src/panel/controller.ts`. `src/panel/metadata-view.ts` and
  `src/panel/workflow-button.ts` supply the retained controls.
- `src/panel/layout.ts` owns the shared tab-alignment operation; Project and Change use it without
  adding a separate scroll controller or changing scoped document reads.
- Approved verification: extend the fake-SDK-host seam in `test/panel.test.mjs`, including
  first-focus colours, layout, menu contents and existing launch guards. Use narrow widths and
  dark/light themes and Project/Change tab alignment, with a development-host visual review. No new
  test files or test helpers.
- Other active changes remain outside this scope.
