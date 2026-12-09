# Design

## Context

See `proposal.md` for motivation. `src/panel/board-view.ts` mounts Board/List in the heading and
Search, Labels and section actions in a wrapping toolbar. It already retains controls and delegates
state to the controller. `src/panel/primary-action.ts` uses SDK `mountMenu` for a plain-text More
trigger shared by cards and Change.

SDK 2.7.3 `API.md` and `dist/ui/menu.*` support action rows and separators, but not item icons,
radio items, embedded controls or a public menu-close method. Its popup already dismisses on resize,
but that dismissal does not itself restore focus.

## Goals / Non-Goals

**Goals:** two native toolbar arrangements with one state source and a common vertical-ellipsis
overflow icon.

**Non-Goals:** a grouped-control popup, custom menu framework, icon-bearing menu rows, an SDK
upgrade, new device detection or changes to presentation defaults and workflow dispatch.

## Decisions

### Put all full-width controls beside Search

Move the retained presentation group from the heading into the search row. Keep project identity and
totals in the heading. At compact widths, keep Search and the one retained Labels picker outside the
native overflow menu. Do not duplicate the picker or modify its anchoring interface.

Use CSS for two arrangements and intrinsic remaining Search width. Select one conservative
breakpoint from actual panel fit in the agreed panel test seam; 1080px was an exploration candidate,
not a chosen product constant. Exercise 720px, 1080px and 1280px as well as the phone widths. Do not
add intermediate tiers or per-control resize observers. The iframe's CSS width, not monitor
resolution or presentation choice, determines arrangement.

### Use native menu rows and existing callbacks

Mount one SDK menu with Board, List, a separator, Collapse all and Expand all. Append `(current)` to
the selected view's label because the SDK lacks checked/radio items. Use the existing
presentation/collapse callbacks, not a second state model. Menu entry selection and visible
presentation buttons therefore share the same persistence and section behaviour.

The absence of SDK icons/radio rows is an upstream capability limit, not a reason to patch generated
menu DOM. The user chose the existing action-list style over a custom alternative. No compatibility
adapter or SDK upgrade is needed.

### Reuse one vertical-ellipsis trigger icon

Add the icon through the existing icon adaptation in `button-icon.ts`, which already handles
text-only SDK trigger slots. Use it for the shared primary-action More trigger and compact toolbar
menu. Keep `More` as the workflow accessible name and use `View and section options` for toolbar
overflow. Keep tooltips preference-aware. Do not add a second disclosure arrow or shrink native
button targets.

The existing narrow-List policy still hides secondary workflow controls at or below 640px. Replacing
the trigger text does not expand workflow availability or move actions.

### Retain handles and explicitly manage layout focus

Keep the search field, filter picker, full-width buttons and menu handle mounted across ordinary
updates. CSS hides the inactive arrangement from layout and accessibility. Extend the board's
existing resize handling to reconcile focus when a toolbar control becomes hidden; its current
fallback handles card controls only.

Let the SDK dismiss its menu on window resize. Do not reach into its popup internals or add a second
menu-open state machine. After a layout transition, restore focus to a visible equivalent when
needed. Keep the retained Labels trigger visible so its existing resize positioning and inner
condition-menu behaviour continue to work.

### Keep verification at the agreed panel seam

Extend `test/panel.test.mjs` toolbar, preference, filtering and workflow-menu cases. Test real
native menu keyboard behaviour through the fake SDK host, including operation counts and retained
elements. There are no new host calls, protocol fields, service tests or test helpers to add.

## Risks / Trade-offs

- Compact view/section actions take an extra activation: keep native rows plainly labelled and the
  current-view marker visible.
- Menu and direct controls are two representations: derive both from controller state and retain
  existing callbacks instead of synchronising independent state.
- Resizing can strand focus: cover both transition directions, open menus and focused controls.
- Icon-only More is less self-describing: preserve its accessible name, native target and tooltip.
- Badge overhang can interact with the compact menu: check the combined layout with
  `improve-filter-count-badge`, without adding badge-specific toolbar padding.

## Migration Plan

The implemented List/filtering baseline is synced separately from these revisions. This delta
replaces the heading/search-row assumptions without rewriting or archiving the original changes. No
preference migration, new permission or consumer CLI requirement is introduced.

Implement independently of List row rendering, then check the combined panel before release.
Rollback restores the prior placement and trigger labels, leaving saved presentation/filter state
untouched. Live checks follow `AGENTS.md` on the development host; no real workflow launch is
required to inspect this presentation.
