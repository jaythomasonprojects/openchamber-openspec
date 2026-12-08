# Proposal

## Why

Board cards take too much space on a phone and make changes harder to scan. A compact list should
keep direct workflow access without forcing desktop users away from the existing cards.

## What Changes

Target 1.5.0. Roadmap: https://github.com/jaythomasonprojects/openchamber-openspec/issues/5.

- Add a Board/List toggle to the existing board, covering active and archived changes. Keep its
  stages, search, collapse state, ordering, counts, refresh policy and detail navigation.
- Default to Board on desktop and List on phones and tablets, using the host's device report once
  when the panel opens. An absent report defaults to Board. Viewport resizing only changes layout,
  never the selected presentation.
- Remember an explicit selection per device through supported device-scoped extension storage,
  across projects. Without that storage, keep the selection for the mounted panel without using
  instance storage or preventing the view from working.
- List items omit goals and use one line at the reference text scale: combined
  task-progress/activity indicator, name filling the remaining space with ellipsis, optional compact
  labels and right-aligned native workflow controls. Keep the existing primary action, including its
  destination arrow, rather than making every primary action Apply.
- Above 640px panel width, retain bounded label measurement and progressive passive `+N` overflow.
  At 640px and below, hide the entire label group and More, not move labels beneath the name. Keep
  Apply and its split-destination control directly available. Roomy desktop retains More and its
  accepted appearance; secondary workflows remain in Change. Card content and controls stay
  unchanged.
- Reduce the compact indicator inset by 12px without shrinking the native 50×44px touch target. Keep
  accessible names, retained focus and enlarged-text safety rather than forcing compactness by
  clipping or reducing targets.
- Keep one static task-progress arc; remove the separate activity/status outline. Only the centre
  glyph carries activity colour: green play, yellow pause or red alert for running, waiting or
  failed activity, with an empty centre when idle. Preserve the board's existing activity priority
  and session-opening action. Taskless changes have no task-progress arc or invented percentage.
- Reuse the indicator and compact visual treatment in the retained Work Status rows, with Open
  rather than workflow controls. Do not enable the section, change its membership/tracking rules,
  add labels or fetch extra metadata. `improve-change-tracking` remains separate work targeted at
  1.6.0.
- The approved disposable v2 mock-up selects this direction, not visual acceptance of the current
  implementation or physical-device acceptance. Review the implemented candidate in the development
  host on desktop and phone layouts in light/dark themes before Work Status reuse.

## Capabilities

### New Capabilities

- `change-list-view`: Alternate board presentation, initial device defaults, device-local choice,
  compact active/archived rows and the combined progress/activity treatment.

### Modified Capabilities

- `viewer-layout`: Admit the Board/List toggle in the board's search toolbar without removing its
  existing controls or weakening narrow-layout and touch requirements.
- `session-change-section`: Replace the retained name-plus-linear-progress layout with the shared
  compact indicator treatment when Work Status is enabled, preserving Open, geometry, scope and
  display-only stale-count rules.

## Impact

- Panel-side presentation, retained status rendering, both HTML entries and their tracked generated
  bundles. The board controller supplies the selected presentation; its existing retained reads and
  workflow dispatch remain authoritative.
- The installed SDK already exposes form factor and device storage. No dependency upgrade, CLI
  command/output change, permission request, service route or new tracking store is needed.
- The SDK has no circular progress component. One small shared SVG indicator is justified by the
  selected visual direction; native buttons, badges, theme tokens and touch sizing remain in use.
  The SDK list widget is not a fit for rows with independent session and workflow controls.
- Deliberate behaviour differences: goals are visible in cards and Change, not lists; narrow lists
  require opening Change for labels and secondary workflows; device-local choices do not synchronise
  across browsers or host address aliases. Existing saved collapse state is unaffected.
- Verification uses the agreed fake SDK host in `test/panel.test.mjs`, not a new test file/helper or
  CLI seam. Include manual visual acceptance and release checks in Chromium, Firefox and WebKit.
  Disabled Work Status tests alone cannot establish acceptance of its retained presentation.
