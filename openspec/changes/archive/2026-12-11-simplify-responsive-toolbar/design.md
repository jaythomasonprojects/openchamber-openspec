# Design

## Context

See `proposal.md` for motivation. The retained toolbar in `src/panel/board-view.ts` delegates
presentation and section actions to the controller. Its 48rem CSS boundary selects the toolbar
arrangement, not card content. The native menu and wide controls must expose Card view, Compact view
and List view through the same retained state.

SDK 2.7.3 `API.md` and `dist/ui/menu.*` support action rows and separators, but not item icons,
radio items, embedded controls or a public menu-close method. Its popup already dismisses on resize,
but that dismissal does not itself restore focus.

## Goals / Non-Goals

**Goals:** two native toolbar arrangements with one state source and a common horizontal-ellipsis
overflow icon.

**Non-Goals:** a grouped-control popup, custom menu framework, icon-bearing menu rows, an SDK
upgrade, new device detection or changes to workflow dispatch. The coordinated card change owns the
phone initial default and preference extension.

## Decisions

### Put all full-width controls beside Search

Keep the retained three-choice presentation group in the search row. Keep project identity and
totals in the heading. At compact widths, keep Search and the one retained Labels picker outside the
native overflow menu. Do not duplicate the picker or modify its anchoring interface.

Use CSS for two arrangements and intrinsic remaining Search width. Retain the tested 48rem toolbar
boundary. Exercise 720px, 1080px and 1280px as well as the phone widths. Do not add intermediate
tiers or per-control resize observers. The iframe's CSS width, not monitor resolution or
presentation choice, determines arrangement.

### Use native menu rows and existing callbacks

Mount one SDK menu with exactly `Card view`, `Compact view`, `List view`, a separator,
`Collapse all` and `Expand all`. Do not add icons, checks, `(current)` or another selected marker to
its action rows. Use the existing presentation/collapse callbacks, not a second state model. The
direct presentation buttons keep their exclusive pressed state; the menu remains an unmarked action
list. Do not rename other controls or stored `board`/`list` values just because the menu wording
includes `view`. The wide native presentation group uses the same Card view, Compact view, List view
order, accessible names and tooltips, mapped to the unchanged `board`, `compact`, `list` values and
callback. There is no storage migration, second mode state or width-derived card-mode choice.

The absence of SDK icons/radio rows is an upstream capability limit, not a reason to patch generated
menu DOM. The user chose the existing action-list style over a custom alternative. No compatibility
adapter or SDK upgrade is needed.

### Reuse one horizontal-ellipsis trigger icon

Add the icon through the existing icon adaptation in `button-icon.ts`, which already handles
text-only SDK trigger slots. Use it for the shared primary-action More trigger and compact toolbar
menu. Keep `More` as the workflow accessible name and use `View and section options` for toolbar
overflow. Keep tooltips preference-aware. Do not add a second disclosure arrow or shrink native
button targets.

Keep applicable More in Card, Compact, List and Change at every width, before the existing labelled
primary and destination arrow. Reuse the mounted horizontal-ellipsis menu, ordering, availability,
disabled/pending and captured-context guards; do not duplicate workflow state or change dispatch.
More remains absent when the profile/stage has no secondary workflow; archived cards/rows retain no
workflow targets. Resizing or changing mode does not hide an otherwise applicable More trigger.

The coordinated card/List design owns narrow List's 12px inset/8px identity alignment, name-minimum
exception and native action-strip allocation. Keep existing `sm` action metrics outside constrained
List; its public compact sizing and 4px owned-trigger padding preserve native fonts/heights and 44px
coarse targets without styling menu items or SDK internals. Card/Compact identity and label
gap/folding remain unchanged. Preserve exactly Propose, Fast-forward, Continue, Explore, Apply,
Update, Verify and Archive, each on a single caption line; no renaming, wrapping or icon-only
primary.

After the constrained name and optional name-to-actions gap yield, only unavoidable intrinsic List
action overflow uses native horizontal scrolling. The lead selected that local-overflow default
under delegated autonomy; it is not a user caption/scroll selection. Some controls may be outside
the strip viewport, but native panning and scoped focus reveal must fully expose each target. No
whole-row/page overflow exception or toolbar/Card/Compact scrolling policy is introduced. Preserve
the same positive 6px More-to-primary gap as Card/Compact, including while scrolling and in the
Change footer with More closed or open; primary and its destination arrow remain joined without a
gap.

Reuse the card/List owner's scoped reveal on focus and existing layout/mode reconciliation. SDK
2.7.3 fixed native More/destination popups escape the strip clip in the owned fixture; no portal or
SDK override is needed. Its outside-scroll listener dismisses menus, so a first user activation
queued behind reveal scroll must wait for that strip's actual scroll event and recheck captured
identity, focus, connection and disabled/pending state. Obsolete activation is discarded. Preserve
native dismissal, with no global event suppression, timeout guesses or automatic reopening.

### Retain handles and explicitly manage layout focus

Keep the search field, filter picker, full-width buttons and menu handle mounted across ordinary
updates. CSS hides the inactive arrangement from layout and accessibility. Extend the board's
existing resize handling to reconcile focus when a toolbar control becomes hidden. Preserve the
candidate's compact-to-compact menu-resize recovery as well as both arrangement transitions.

Let the SDK dismiss its menu on window resize. Do not reach into its popup internals or add a second
menu-open state machine. After a layout transition, restore focus to a visible equivalent when
needed. Reject obsolete hidden toolbar items before dispatch. Keep the retained Labels trigger
visible so its resize positioning continues to work. `fix-label-filter-focus` separately owns opt-in
search and the actual Android keyboard-to-condition-menu acceptance gate; toolbar work must not
reintroduce automatic input focus or claim that condition bug is resolved.

### Keep verification at the agreed panel seam

Extend `test/panel.test.mjs` toolbar, preference, filtering and workflow-menu cases. Test real
native menu keyboard behaviour through the fake SDK host, including operation counts and retained
elements. There are no new host calls, protocol fields, service tests or test helpers to add.

## Risks / Trade-offs

- Compact view/section actions take an extra activation: keep the approved rows plainly labelled,
  without restoring a rejected selection marker.
- Menu and direct controls are two representations: derive both from controller state and retain
  existing callbacks instead of synchronising independent state.
- Resizing can strand focus: cover both transition directions, open menus and focused controls.
- Icon-only More is less self-describing: preserve its accessible name, native target and tooltip.
- Exceptional List action scrolling cannot show every control simultaneously: verify panning,
  full-button reveal in both keyboard directions and after layout changes, plus native menus and
  guarded first activation after reveal scroll. Do not treat the old all-visible checks as proof.
- Badge overhang can interact with the compact menu: check the combined layout with
  `improve-filter-count-badge`, without adding badge-specific toolbar padding.

## Migration Plan

The implemented List/filtering baseline is synced separately from these revisions. This delta
replaces the heading/search-row assumptions without rewriting or archiving the original changes. No
preference migration, new permission or consumer CLI requirement is introduced.

Implement the toolbar slice without duplicating the card/List owner's allocation or focus handling,
then check the combined panel with `simplify-list-progress-and-labels` and `fix-label-filter-focus`
before release. Rollback restores the prior placement and trigger labels, leaving saved
presentation/filter state untouched. Live checks follow `AGENTS.md` on the development host; no real
workflow launch is required to inspect this presentation.
