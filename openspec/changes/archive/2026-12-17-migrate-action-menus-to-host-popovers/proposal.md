# Proposal

## Why

Use the same native dropdown for all Board and Change action menus in the desktop host layout. Keep
the host presentation for mobile layouts and apply the same menu choices and safeguards on both
paths.

## What Changes

- Use the pinned SDK dropdown when the host reports desktop for per-change More and workflow
  destination arrows in Board Card, Compact and List and in Change, and for the Board toolbar's
  `View and section options` menu. This includes narrow desktop panes and coarse pointers.
- Keep host popovers for those menus on phone, tablet and unknown form factor. Follow a reported
  host layout change, including when the outer web host switches to mobile in a narrow touch window.
  Panel width and pointer type do not independently choose a surface.
- Keep Work Status menus host-backed on every device. Leave deferred Project authoring on its
  existing shared host path and its release flag unchanged.
- Preserve labels, ordering, separators, available workflows, launch destinations, keyboard access,
  focus recovery and captured-context safeguards. Use public SDK controls and native theme defaults.
- Restore Board Labels as the inline dropdown anchored to its toolbar trigger. Keep the condition
  selector, full loaded-catalogue search, chips, Clear and immediate local filtering.
- Restore Change Labels as the inline chip, input and suggestion editor. Moving focus outside the
  editor saves changed labels; moving within it keeps editing, and Escape cancels.
- Keep the inline Labels condition selector, unrelated form selects, dialogs, Goal editing and label
  generation unchanged.
- **BREAKING:** Hosts without advertised popover support cannot open menus assigned to the host
  popover path. Report the limitation explicitly without falling back or upgrading the host/SDK.
  Desktop Board and Change dropdowns and the inline label controls do not depend on that capability.
- Target this improvement at 1.6.0, independently of `improve-change-tracking`, which owns Work
  Status and its menus. This change neither implements nor enables Work Status or another visual
  refinement.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: Use desktop dropdowns or host popovers for Board and Change action menus by
  reported host layout. Retain toolbar rows, resize behaviour and the inline Labels filter.
- `change-workflows`: Keep the same actions, ordering and stale-selection safeguards on both
  presentations of the destination arrows and per-change More in Board and Change.
- `board-filtering`: Restore the inline, context-scoped Labels filter and its local catalogue.
- `change-metadata-editing`: Restore in-place label editing with save on blur and Escape to cancel.

## Impact

- `src/panel.ts`, `panel/index.html`, `src/panel/primary-action.ts`, `src/panel/workflow-button.ts`,
  `src/panel/board-view.ts` and their controller integration. `detail-view.ts` and gated Project
  authoring consume the same shared controls.
- Desktop dropdowns stay in the owning frame and use the same guarded actions as host popovers. The
  host path keeps the existing package entry and notification relay to the live owner. The label
  controls stay in their owning views, with their current read and write behaviour.
- Extend the existing panel tests at the affected seams and preview the exact candidate on the
  loopback development host before suites. No new test files/helpers or real workflow launches are
  authorised.
- Rebuild affected tracked bundles when implementing. The private protocol, manifest permissions,
  public CLI commands and dependency versions stay unchanged.
