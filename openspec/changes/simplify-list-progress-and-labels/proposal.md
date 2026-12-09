# Proposal

## Why

List uses a custom circular completion drawing while hiding labels even when the narrow action row
has spare room. I want exact completion text and the existing activity control, with labels governed
by available space rather than a blanket phone-width rule.

## What Changes

- Replace List's circular progress display with exact `6 of 10`-style counts, or `No tasks`, visible
  on every row.
- Reuse the existing native activity/session button; keep activity distinct from completion and
  Change navigation separate from session navigation.
- Stack name and count at compact widths and keep them inline when roomy.
- Retain the protective narrow action-row fallback and let labels use its remaining space to the
  left of the primary action.
- Reuse ordered label folding and passive `+N`; omit the optional preview when even its complete
  count cannot fit.
- Retain bounded label space at wider widths, native targets, stale disclosures and archived
  behaviour. Add no coloured activity border.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-list-view`: use textual task completion, existing activity controls and intrinsic label
  space in compact rows.
- `affected-area-badges`: allow an optional List preview to yield completely when its full overflow
  count cannot fit, without changing Board-card or detail behaviour.

## Impact

Board/List rendering, List CSS, the retained area-badge helper and existing fake-SDK panel tests.
The shared ring remains available to the disabled Work Status view; this does not promise its
repository-wide deletion. Counts use more text space and lose the ring's proportional scan. No
dependency, SDK, CLI, permissions or service change. The `1.5.0` label is release intent only.
