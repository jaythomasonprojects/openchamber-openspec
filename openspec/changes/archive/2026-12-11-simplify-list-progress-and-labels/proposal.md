# Proposal

## Why

I want List to remain a one-line scanning surface that uses spare width for labels without crowding
names, while Card and Compact show one artefacts-first progress bar. Full Card keeps two full-width
label rows below the goal; Compact stays compact even on desktop. I want More available in every
presentation, with List's identity spacing matching the unchanged Compact reference.

## What Changes

- List keeps activity, a left-aligned name and trailing primary/destination controls on one line.
  Above a 640px List-container width, protect a 28ch name budget and give remaining width to ordered
  labels with passive `+N`. Narrow rows hide the entire preview and reserve no label track. Rows
  without labels give the name all available width; archived rows reserve no actions. List has no
  visible task count, progress block or goal. The external Labels filter remains available.
- Match narrow List to Compact's 12px side inset and 8px activity-to-name gap, without changing Card
  or Compact padding, activity slots or glyphs. Archived List reserves no empty activity track/gap.
  Keep one horizontal line, including every button caption: constrained names yield their minimum
  width first. Full accessible names and keyboard navigation remain even if no readable name fits.
- Retain the existing labelled small primary button, destination arrow and horizontal-ellipsis More
  at all widths when secondary workflows exist. Constrained List uses native compact workflow
  sizing, 4px horizontal action-button padding and no optional name-to-actions gap. More retains the
  same positive 6px separation from primary as Card/Compact; primary and destination remain joined,
  retaining native fonts/heights and at least 44×44px coarse-pointer activity/workflow targets. A
  constrained name is the explicit minimum-width exception, not an action exception.
- If full labelled actions still cannot fit after the name yields, permit native horizontal
  scrolling of that List action strip alone, never the whole row or page. Not every button must be
  visible at once in that exceptional case; panning and scoped keyboard focus reveal make every full
  button reachable. Keep all eight existing captions, including `Fast-forward`, unchanged and
  single-line, without clipping their text, icon-only primaries or wrapping. Preserve native menus
  and guards. This local-overflow default was chosen by the lead under delegated autonomy, not by a
  user caption/scroll selection.
- Use the unchanged hollow neutral cue for no current session activity, without a button or tab
  stop. Running, waiting and failed sessions retain their native controls and representative-session
  selection. Exact completion meaning remains accessible, independently of activity.
- Compact-mode cards use an identity/progress area above compact labels and actions, separated by a
  real gap. Progress is one native phase bar, with no visible counts, captions, percentages or type
  words. Compact cards omit goals and retain More beside the primary action. Its existing label
  fitter yields additional space to those native controls without changing the lower-row gap.
- Full Card uses title, optional goal, then a full-width label block with two horizontal rows before
  folding into passive `+N`. Progress and actions follow below, not beside the labels. It retains
  More and the active phase's native caption, `X of Y tasks complete` or
  `X of Y artefacts complete`, with its percentage and track, at every width.
- Show one artefacts-first bar, never overlapping bars or a combined percentage. Unfinished required
  artefacts win even when tasks have progressed. Muted planning fill uses the normal track; after
  planning is satisfied, task fill uses native primary/success over a track matching that muted
  fill. Zero task progress therefore looks fully muted while its caption says
  `0 of Y tasks complete`. Completed planning without tasks retains a full muted artefact bar; no
  applicable artefacts and no tasks hides the bar rather than inventing 0/0. Reuse existing counts,
  stages and reads.
- Keep native progress and public theme colours, with one approved wrapper-scoped SDK track-selector
  styling exception because the SDK has no public track-colour property. Do not patch the SDK, add a
  custom bar, introduce a global override or change Change/Work Status progress.
- Offer Board, List and Compact without width-driven card-content switching. Without an accepted
  saved choice, phones initially use Compact, desktop/unknown devices use Board and tablets retain
  List. An explicit device-local choice wins across reopening, projects and resizing, including
  existing saved Board/List values. Preserve native targets, destinations, stale/archived behaviour,
  retained focus and the disabled Work Status surface.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-list-view`: retain one-line List with protected roomy names and remaining-space labels,
  Compact-matched narrow identity spacing, constrained name yield and exceptional local action
  scrolling with keyboard reveal; retain the third mode, default and preference contract.
- `affected-area-badges`: retain Compact's folding/yield, and give full Card two full-width label
  rows directly below the goal before folding, and reuse one-row folding for roomy List while
  keeping detail unchanged.
- `change-presentation`: define the full Card and Compact hierarchies and native task/artefact
  artefacts-first phase progress without changing count meaning.
- `session-activity`: place Board/Compact activity beside the name and use a passive hollow cue on
  cards without current activity, retaining Change's geometry and live-session semantics.

## Impact

Board/List/Compact rendering, mode-selected card CSS, existing native progress/activity controls,
the existing device-local presentation preference, retained badge helper, local action-strip focus
handling and `test/panel.test.mjs`. Artefact counts already exist in loaded summaries; no new read,
model meaning, service/protocol field, permission, dependency or SDK/CLI upgrade is required. The
shared ring stays available to disabled Work Status. Toolbar wording and horizontal dots belong to
`simplify-responsive-toolbar`; opt-in filter search and Android diagnosis belong to
`fix-label-filter-focus`. The `1.5.0` label is release intent only.
