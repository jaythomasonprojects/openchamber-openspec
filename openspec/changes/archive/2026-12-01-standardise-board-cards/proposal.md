# Proposal

## Why

Board cards need a compact overview without letting long content dominate or leaving empty preview
space on sparse changes. Multiple split workflow buttons add visual clutter and wrap onto extra
rows.

## What Changes

- Use one compact card arrangement across active and archived changes: up to two title lines, up to
  three goal lines, optional single-line labels, then bottom-aligned progress and actions. Omit
  absent goals and labels; short content uses only the space it needs.
- Let cards size naturally and share a top edge within each grid row without stretching sparse cards
  to match busy cards.
- Show complete label badges that fit, in metadata order, followed by `+N` for the hidden labels.
  The count is a passive indicator, not a control. Open the change to read every label. A label too
  wide to fit counts as hidden rather than becoming a multiline badge.
- Keep one stage-default split button and a secondary `More` menu on active cards. Put the other
  workflows and all three of their destinations in a flat menu, separated by workflow.
- Retain SDK button, badge and progress defaults. Share necessary card layout and overflow behaviour
  instead of adding per-card overrides or density settings.
- Preserve progress visibility rules, live activity, search over full values and workflow dispatch
  safeguards. Archived cards remain read-only, with no workflow or activity controls.
- Keep detail views' full content, wrapping labels and existing workflow controls unchanged.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-presentation`: bounded, content-sized title and goal previews, omitted empty rows and
  naturally sized cards with bottom-aligned footers.
- `affected-area-badges`: replace card label wrapping with a single-line ordered preview and an
  accessible, non-interactive overflow count; retain full wrapping labels in detail.
- `change-workflows`: expose board workflows through the stage-default split button and `More`,
  retaining existing destinations, prompt semantics and detail controls.
- `archived-changes`: apply the shared card previews and label overflow to archived cards without
  adding authoring controls.
- `session-activity`: retain the native activity slot within the card's content-sized title row
  without changing detail-title geometry.

## Impact

Panel presentation only: the board renderer, shared badge and workflow helpers, card CSS and the
tracked panel bundle. No CLI, service protocol, SDK version, manifest capability or permission
change is needed.

The deliberate presentation changes are clipped card previews, differing card heights, a passive
count for labels that do not fit, and secondary workflows accessed through `More`. Full values
remain available in detail, along with every existing workflow destination.

Verification uses the agreed existing `test/panel.test.mjs` fake-host seam and manual
development-host review. Build and deploy for visual review first; run focused automated checks
after that review is approved. No new test file, helper or real CLI coverage is planned for this
presentation-only change.
