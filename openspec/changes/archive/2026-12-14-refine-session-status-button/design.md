# Design

## Context

See `proposal.md` for motivation and the four delta specs for the behaviour contract.
`src/panel/activity.ts` owns one shared renderer for Board/Compact/List and Change. Board requests a
persistent idle slot; Change does not. Activity classification, urgency and subscriptions are
separate from rendering and need no changes.

The uncommitted implementation uses a small outline `mountButton`, calls its `update` handle with
`disabled: !next`, retains the same button across states, and removes the separately sized idle span
from `panel/index.html`. Its idle SVG is a horizontal dash. The dash and flexible List layout have
been visually approved in Docker; the added filter-panel refinement is not covered by that approval.

The installed SDK's `API.md`, UI button implementation and theme mappings confirm that outline and
disabled are existing public properties. There is no upstream defect or workaround here.

The List refinement replaces the fixed `28ch` name budget and narrow-label cutoff with a retained
name/labels wrapper. `mountAreaBadges` measures that allocation, shows ordered whole badges plus a
complete `+N`, hides the preview when even its count cannot fit, and recovers through its existing
resize/typography handling.

The outer `.label-filter-dropdown` uses an ordinary theme border and has no shadow. The pinned SDK's
native `.oc-sdk-popup` instead uses floating edge/shadow properties. The picker already owns its
sizing, placement, scrolling and focus lifecycle; none of that needs replacing.

## Goals / Non-Goals

**Goals:** Finish the reviewed spike through the existing renderer and local SVG set, and give List
a name-first, capacity-driven label allocation. Preserve native control metrics and ownership of
outline/disabled appearance. Make the outer Labels filter panel visibly float above cards using the
existing native dropdown treatment.

**Non-Goals:** No alternate button primitive, status model, idle-session destination, new host
operation, custom disabled style, progress/More adjustment, Card/Compact redesign, new sizing engine
or automated test work.

## Decisions

### Retain one ordinary native button

Keep `variant: "outline"` and `size: "sm"` on `mountActivity`'s existing SDK button. Update its
native `disabled` property rather than hiding it on active cards when activity becomes idle. Replace
its icon and accessible name in place; clear the previous session title when idle. The click
callback remains guarded by qualifying activity.

Preserve the existing `passive` option as the visibility boundary, despite its name: active cards
show the disabled idle button, while Change and archived cards retain no idle control. Both Board
and Change use native outline styling for qualifying activity. Do not add idle rendering to Change
or change Copy/stage-badge placement.

Keeping a ghost button plus a custom idle placeholder would retain the confusing invisible footprint
and duplicate sizing. A custom bordered wrapper would duplicate the SDK's styling. Neither is
needed.

### Change only the idle glyph

Replace the `idle` SVG path in `src/panel/button-icon.ts` with a centred horizontal line. Keep the
existing view box, stroke and icon adaptation. No icon dependency or visible text is needed. Do not
reuse pause, which already means waiting, or ellipsis, which already means More.

Remove only obsolete `.activity-idle` styling. Retain existing theme-based active-state text colours
and shared coarse-pointer target rules. Do not override the SDK's disabled opacity, background,
border or colours. A native button outline is not an activity-dependent border on the card or
progress bar; the progress specification and implementation remain unchanged.

### Let the List name determine the label start

Replace List's fixed character-budget allocation with intrinsic name sizing in `panel/index.html`.
Protect activity and native trailing actions first; give the name its natural single-line width,
bounded only by the row capacity remaining after those controls. Put the optional label allocation
immediately after that name rather than at a fixed or cross-row-aligned column boundary.

Retain the outer three-track List row for activity, flexible identity and actions. Add a small
retained identity wrapper in `src/panel/board-view.ts`; its inner grid allocates the name before
labels. Move the existing name and badge nodes into that wrapper only in List, returning them to
their original parents in Card/Compact. Preserve name focus when reparenting; ordinary updates
retain the same nodes without moving them again. The empty wrapper occupies no space outside List.
This markup adjustment was approved after the live stylesheet-only experiment made the name and
action strip share narrowing at enlarged text, causing avoidable action scrolling.

Give labels only the remaining capacity, with no minimum preview width. Treat name-to-label spacing
as part of that optional allocation, so a yielded preview leaves no gap competing with the name. Use
the same allocation at every width, removing only the label-specific 640px hiding rule. Retain
narrow action sizing, overflow scrolling, focus reveal, identity gaps and target floors. Archived
rows use the same name-first label rule without absent activity/action tracks.

Reuse the existing badge renderer and resize/typography reconciliation. Keep its allocation
independent of which badges it hides, so folding does not feed back into available width. Do not
measure name text in JavaScript, introduce polling or change Card/Compact folding. Prefer List-local
CSS over a new layout controller or refactoring the shared badge component.

Keeping the 28ch cap would still truncate names to preserve a label column. Keeping the narrow label
cutoff would hide previews that could fit after a short name. Proportional shrinking of name and
labels would let labels compete with the name, rather than yield first. None matches the agreed
priority.

### Reuse only the native floating surface values for the filter

In `panel/index.html`, keep the filter's existing one-pixel border and change its border colour to
`var(--oc-sdk-float-edge)`. Add `box-shadow: var(--oc-sdk-float)` and the native popup's
`background-clip: padding-box` treatment. Preserve the existing radius, elevated background,
dimensions, padding, placement and overflow rules. Apply this only to the outer
`.label-filter-dropdown`, not its selector, condition control or other menus.

SDK 2.7.3 defines these floating properties for light and dark themes in its installed UI
stylesheet. They are internal styling properties rather than a documented floating-surface API: this
is a deliberately narrow coupling to the pinned SDK, to check when upgrading it. No upstream patch
or new component is needed.

Do not add the full `.oc-sdk-popup` class: it also brings fixed positioning, dimensions and layout
rules that conflict with this custom multi-selection panel. Do not copy shadow literals or invent
another theme palette. Replacing the panel with a menu or host popover would add lifecycle and
interaction changes to solve a surface-only problem.

### Use manual Docker verification only

Rebuild the panel bundle, update/reinstall the local `/extension` installation in the loopback
Docker development host, then Disable/Enable it and confirm Enabled, following `AGENTS.md`. Review
the dash in Card, Compact and List, with light/dark themes and ordinary/enlarged text. Check native
disabled semantics, title alignment, separate Change navigation, archived absence and unchanged
More/progress appearance.

Review List with short and long names, no/few/many labels, active and archived rows, and width/text
changes that take the preview through whole badges, `+N` alone, zero capacity and recovery. Include
widths on both sides of the old cutoff and confirm short narrow rows can show fitting labels. Check
that the longest names consume the available name area only after labels and their gap yield,
without shrinking native actions, wrapping rows or changing the Card/Compact layout.

For the filter addition, update/reinstall the local HTML page in Docker and follow the same
Disable/Enable procedure. No JavaScript bundle rebuild is needed for this stylesheet-only
adjustment. Compare the outer filter's edge/shadow with an existing native menu in light/dark
themes, particularly over mobile Card view. Check viewport containment, shadow visibility,
scrollable choices, wrapped chips, condition-menu Escape order and retained input focus/caret.
Obtain approval of this added treatment and record the new page revision/hash separately from the
approved dash/List baseline.

Use existing authorised linked sessions for active-state checks if available. Ask before creating
any real session/worktree or sending a prompt; record unavailable activity coverage rather than
manufacturing evidence.

`test/panel.test.mjs` includes `.activity-idle` selectors and expectations that idle hides its
button, along with a 28ch probe and assertions that narrow List hides labels. The user explicitly
selected Docker review only. Do not edit or run those tests, add a helper, or represent manual
approval as an automated pass. This is not a release plan.

## Risks / Trade-offs

- Native disabled appearance can be subtle in some themes → inspect the actual dash rendering;
  retain SDK styling rather than introducing a local contrast workaround.
- A shared renderer also styles Change's active control → manually confirm its placement and idle
  hiding remain intact.
- Automated expectations contradict the new idle contract → record the mismatch as known
  verification debt, including fixed-budget and cutoff assertions affected by the List refinement.
  Any test reconciliation or release verification needs separate authorisation.
- Intrinsic sizing can accidentally give labels priority or retain empty spacing → manually review
  long names, complete preview disappearance and recovery while preserving native controls.
- Live running/waiting/failed states may be unavailable without new sessions → request permission
  before generating them and report the precise coverage obtained.
- Native floating edge/shadow properties are internal SDK styling → keep their use local to the
  outer filter, retain the SDK pin and verify the coupling during SDK upgrades.

## Migration Plan

No stored data, permissions or protocol changes are needed. Preserve the approved uncommitted
dash/List baseline and its recorded bundle evidence. Apply the extra filter CSS separately and
deploy only to the development host for review, recording the updated page revision and hash. If the
added treatment is rejected, roll back only its stylesheet declarations, preserving the approved
baseline and unrelated work. Do not commit, publish or promote a release as part of this change.
