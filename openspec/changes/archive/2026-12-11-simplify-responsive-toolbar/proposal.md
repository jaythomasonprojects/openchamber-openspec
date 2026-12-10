# Proposal

## Why

I want one responsive search-row toolbar with plain native view choices and consistent horizontal
overflow icons. Card view, Compact view and List view must remain explicit choices in that order
without introducing another popup framework or changing workflow destinations.

## What Changes

- Put Search, Labels, Card/Compact/List choices and Collapse/Expand together at comfortable widths,
  below project identity and totals.
- At constrained widths, keep Search and Labels directly accessible. The native menu rows are
  exactly `Card view`, `Compact view`, `List view`, a separator, `Collapse all` and `Expand all`,
  without icons, checks, `(current)` text or another selection marker.
- Use one horizontal three-dot icon on workflow More and compact toolbar overflow, preserving their
  contextual accessible names and preference-aware tooltips.
- Retain applicable More before the labelled primary and its destination arrow in Card, Compact,
  List and Change at every width. Reuse the same menu, availability and captured-context guards;
  archived rows have no workflows and a profile with no secondary workflow has no More.
- Coordinate constrained List with `simplify-list-progress-and-labels`: names yield first; unchanged
  full primary captions remain one line; only unavoidable action-strip overflow scrolls, with native
  panning and scoped full-button keyboard reveal. This local-overflow default is the lead's decision
  under delegated autonomy, not a user caption/scroll selection. Card/Compact spacing and the
  responsive toolbar's own layout remain unchanged.
- Preserve search/filter state, device-local presentation choice, section state and native workflow
  destinations across layout changes.
- Use two toolbar arrangements, with a single fit-based threshold rather than additional phone or
  monitor-resolution variants.
- Offer the same three modes in both toolbar arrangements. The coordinated
  `simplify-list-progress-and-labels` revision owns their card content, phone initial default and
  device-local preference; toolbar resizing never selects a mode. Visible names/order do not change
  the existing stored `board`, `compact` and `list` values.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: move presentation controls to the search row and provide compact toolbar
  overflow.
- `change-workflows`: make the shared secondary-workflow trigger icon-only without changing its
  actions, destinations or guards; retain applicable More in Compact and narrow List as well as full
  Card and Change, with the coordinated List-only local-overflow exception.

## Impact

Board rendering, shared primary-action controls, icon helper and panel CSS; existing fake-SDK panel
tests cover their behaviour. Card, Compact, List and Change retain applicable More at every width,
without renaming any primary caption or changing workflow semantics. The card/List revision owns
identity alignment, native action-strip allocation and scoped keyboard/menu-activation coordination.
No SDK upgrade, permissions, storage format, CLI or service change. Coordinates with
`improve-filter-count-badge` at the existing Labels trigger and with the independent List revision.
`fix-label-filter-focus` owns the opt-in search and Android condition-menu correction separately.
The `1.5.0` label is release intent only.
