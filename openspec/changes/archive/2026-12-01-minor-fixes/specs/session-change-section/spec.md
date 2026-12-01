# Spec Delta

## MODIFIED Requirements

### Requirement: Preserve native geometry and mounted controls

Retain desktop 13px text/activity icons, a 24px header minimum with 2px following gap and 26px
name-row minimum. Right-side controls SHALL use standard small ghost icon buttons, with the same
sizing as the panel's shared icon controls: 28px high on fine pointers and 36px on coarse pointers
at the reference text scale, scaling with user text size. Rows SHALL grow to contain their controls.

#### Scenario: Apply the preserve native geometry and mounted controls constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Header controls SHALL have a 4px gap. Their boxes SHALL share the percentage/bar's right edge and be
vertically centred. Control glyphs and padding SHALL use the shared small icon-button presentation
rather than separate Work Status dimensions. Touch SHALL retain the 36px header minimum, 6px gap,
44px row minimum and 16px activity icons. The progress caption SHALL use the SDK default `0.75rem`
for task text and percentage, matching cards and the Change Tasks tab, with a 3px progress bar. The
name row SHALL use pinned Context sources' 8px desktop / 12px touch gap, including the space between
the truncated name and Open.

The total body inset SHALL match pinned Context sources: 4px desktop and 10px touch. Because the
host iframe wrapper already supplies 4px side margins, the guest root SHALL add zero desktop padding
and 6px horizontal touch padding, with no vertical root padding. The host-owned touch card SHALL
supply its existing tint and 2px vertical padding; no duplicate card SHALL be added. Header text,
row activity and progress SHALL share one left edge; header controls, Open, percentage and bar SHALL
share one right edge. There SHALL be no per-row progress indent or article top margin.

The progress line adds its natural height beneath the name only when tasks exist. Host gutters,
status-only automatic scrollbar gutter and auto-height reporting SHALL remain intact. Long names
SHALL fit narrow widths without horizontal overflow. Theme changes and ordinary reads SHALL keep
keyed row controls and focus. Tooltips SHALL honour the extension preference, with accessible names
retained when hints are disabled.

#### Scenario: Inspect desktop control targets

- **WHEN** Work Status is shown with a fine pointer at the reference text scale
- **THEN** New change, Open board, Refresh and Open have standard small ghost button targets 28px
  high, rather than the custom 17px targets
- **AND** the header and name row grow to fit them without clipping

#### Scenario: Inspect touch controls

- **WHEN** Work Status is shown with a coarse pointer at the reference text scale
- **THEN** all four icon controls use 36px-high touch targets instead of the custom 29px targets
- **AND** the existing touch row spacing and 44px name-row minimum remain intact

#### Scenario: Retain focus and fit a long name

- **WHEN** a narrow Work Status section shows a long change name and receives a theme or activity
  update while Open has keyboard focus
- **THEN** Open remains mounted and focused with an accessible name
- **AND** the name truncates before Open without horizontal overflow
- **AND** automatic height reporting includes the larger controls
