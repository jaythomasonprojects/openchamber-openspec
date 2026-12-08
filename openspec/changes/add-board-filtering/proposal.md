# Proposal

## Why

Search matches text and the Board's stages already describe progress, but neither provides exact
selection of recorded labels. Finish the deferred filter with one label selector, without adding
progress filters that duplicate the stages.

## What Changes

- Add an icon-only `Labels` filter with an active count badge between search and the Board's
  momentary collapse controls. The exclusive Board/List group remains in the heading. Its dropdown
  contains `Labels [Contains ▾]` above the Change view's searchable label selection pattern:
  removable selected chips, an input and remaining label choices.
- Offer `Contains`, `Does not contain`, `Is empty` and `Is not empty`. Contains matches any selected
  label; Does not contain matches none. Empty conditions need no selected labels. An empty selection
  under either membership condition applies no restriction.
- Reuse only the small selection UI with SDK controls. The Board offers no creation of labels,
  generation wand, metadata saving, checkboxes, Any/All switch, separate chip row or Done button.
- Apply selections and removals immediately without closing the picker. Outside interaction,
  keyboard focus leaving the picker, Escape or toggling its trigger dismisses it.
- Combine the label condition with text search across active and archived cards. Use all loaded
  labels for choices, not only labels on cards that currently match. Section counts show matches;
  header totals and Archive all remain board-wide.
- Extend search's temporary section expansion to active label filters without changing saved
  collapse state. Retain filters through Refresh and Change/Project navigation; reset them on
  context replacement or panel reopening. Do not persist filters.
- Keep the release gate disabled until implementation and live-host visual review are complete. The
  existing `feature` and `1.5.0` labels remain planning intent, not shipping evidence.

## Capabilities

### New Capabilities

- `board-filtering`: Exact label conditions, searchable multi-selection, local filtering and
  context-scoped filter lifetime.

### Modified Capabilities

- `viewer-layout`: Allow the released Labels entry point and apply temporary section expansion to
  both search and label filtering.
- `change-workflows`: Keep Archive all independent of label filtering as well as search.

## Impact

- Panel-only implementation: Board rendering and controller state, the metadata selector's shared
  selection UI, panel styling and the existing release feature flag. Service and private protocol
  changes are unnecessary.
- No new CLI commands, output fields, dependencies, host permissions, storage or background reads.
  Existing summary failures and retained stale cards keep their current handling.
- Automated coverage stays at the existing fake-host panel seam in `test/panel.test.mjs`, including
  regression coverage for the Change label editor. No new test files, helpers or service tests.
- The SDK select is single-select and closes on selection, so compose existing SDK primitives rather
  than forcing it to act as a persistent multi-select.
