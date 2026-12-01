# Proposal

## Why

Small usability fixes have accumulated while using the extension: uneven spacing, clipped tabs and
tiny Work Status controls. Fix them together by removing unnecessary SDK overrides and sharing the
small layout pieces that need custom styling.

## What Changes

- Remove release-version wording from test names and authoring skip reasons. Preserve assertions,
  skip conditions and useful explanations.
- Give Change and Project one shared document-layout composition: fixed title, scrolling properties,
  sticky artefact tabs, document region and fixed footer. Keep each view's reads and selection state
  separate.
- Restore SDK tab-track padding before considering additional styling. Selected borders and keyboard
  focus feedback must remain visible, with horizontal tab scrolling intact.
- Use shared parent-owned spacing: 8px between field rows in Change, Project, Settings and New
  change, and 16px between sections. Keep 16px between document properties and tabs, and between a
  visible warning and its following field group. Hidden warnings leave no empty gap. Keep SDK
  label/input spacing and control presentation unchanged.
- Give the existing workflow component one shared action-row rule: 6px between workflow groups,
  reduced to 4px in footers at widths up to 640px. Keep split buttons joined to their dropdowns.
- Use standard SDK small ghost icon buttons in Work Status instead of custom-shrunken controls. This
  deliberately replaces the 17px desktop and 29px touch hit boxes with SDK sizing, 28px and 36px
  high respectively at the reference text scale. The section can grow to fit them.

The spacing mockup was approved as the visual direction, not as proof of runtime behaviour. The
clipped-border cause remains provisional until checked in the real extension.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: shared scrolling structure for Change and Project, uniform field-row and section
  spacing including Settings and New change, visible tab edges and consistent workflow-group gaps.
- `project-overview`: properties scroll with documents while Config/Specs tabs become sticky, with
  consistent separation between visible warnings and fields.
- `session-change-section`: standard-sized icon controls with retained row alignment, focus,
  accessibility and automatic frame height.

Test-name cleanup and internal component sharing need no separate behaviour specification.

## Impact

- Panel layout, Change/Project views, Settings and New change grouping, metadata grouping, workflow
  groups and Work Status controls. Rebuild the tracked panel and status bundles during
  implementation.
- Existing fake-host browser fixtures in `test/panel.test.mjs` cover the UI work. The contracts,
  service and panel test files also receive label-only cleanup. No new test file or helper is
  planned.
- Preserve lazy scoped reads, per-tab scroll retention, keyboard access, theme updates, dialogue
  dimming, native touch sizing and the narrow footer contract.
- No new dependency, manifest capability, SDK call, CLI command, permission or storage migration. No
  new minimum CLI or host version is required. Project properties will scroll out of view and Work
  Status will occupy more space; these are intentional presentation changes.
- Filtering, board-card redesign, tracking behaviour, project authoring and broader CSS cleanup
  remain outside this change.
