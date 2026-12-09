# Proposal

## Why

Board/List sits apart from Search while section buttons wrap awkwardly in narrow panels. I want a
single responsive toolbar that uses the same native list menus as card actions, with consistent
vertical-ellipsis overflow triggers rather than another custom popup.

## What Changes

- Put Search, Labels, Board/List and Collapse/Expand together at comfortable widths, below project
  identity and totals.
- At constrained widths, keep Search and Labels directly accessible and put Board/List and section
  actions in a native list menu with separators.
- Replace visible `More` text with the same vertical three-dot icon on workflow overflow menus and
  the compact toolbar trigger, preserving contextual accessible names.
- Preserve search/filter state, device-local presentation choice, section state and native workflow
  destinations across layout changes.
- Use two toolbar arrangements, with a single fit-based threshold rather than additional phone or
  monitor-resolution variants.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: move presentation controls to the search row and provide compact toolbar
  overflow.
- `change-workflows`: make the shared secondary-workflow trigger icon-only without changing its
  actions, destinations or disclosure behaviour.

## Impact

Board view, shared primary-action controls, icon helper and panel CSS; existing fake-SDK panel tests
cover their behaviour. Existing List visibility policy for secondary workflow controls remains in
place. No SDK upgrade, permissions, storage format, CLI or service change. Coordinates with
`improve-filter-count-badge` at the existing Labels trigger and with the independent List revision.
The `1.5.0` label is release intent only.
