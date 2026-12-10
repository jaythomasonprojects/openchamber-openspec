# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Cards omit completed artefact and empty task summaries`
- TO: `### Requirement: Cards show one artefact-first progress bar`

## MODIFIED Requirements

### Requirement: Completion counts use readable wording

Visible and accessible completion counts SHALL use `X of Y`, not `X/Y`. Full Card's active-phase
caption SHALL be `X of Y tasks complete` or `X of Y artefacts complete`. Compact SHALL expose the
active metric type and counts accessibly without visible progress text. Board tally, Change Tasks
and prepared Apply summaries SHALL retain their existing meaning, wording and empty-state behaviour.

#### Scenario: Show progress across the viewer

- **WHEN** a change has four applicable artefacts, all satisfied, thirteen tasks and two completed
  tasks
- **THEN** its full Board card shows `2 of 13 tasks complete` without an artefact summary
- **AND** Compact exposes exact task meaning without a visible count, caption or percentage
- **AND** the Tasks view, Board tally and prepared Apply summary retain `of` wording
- **AND** formatting does not change counts or stage

#### Scenario: Incomplete artefact caption

- **WHEN** two of four applicable artefacts are satisfied
- **THEN** full Board shows `2 of 4 artefacts complete` with native percentage and track at any
  width
- **AND** Compact shows its bar without visible caption, count, percentage or type words at any
  width
- **AND** both forms expose artefact type and exact counts accessibly, with tooltips off as well

### Requirement: Cards show one artefact-first progress bar

Card and Compact SHALL show at most one native phase bar. Unfinished required artefacts SHALL take
precedence over tasks. Once satisfied, a positive task total SHALL select task progress; without
tasks, a positive artefact total SHALL retain completed planning progress. With neither total, no
bar SHALL appear. Percentages SHALL describe only the selected phase, using existing counts without
changing stage derivation, adding reads or inventing unknown or 0/0 progress.

#### Scenario: Apply the cards omit completed artefact and empty task summaries constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

One bar SHALL select its phase from the current successful summary, without literal bar overlap, a
second visible metric or a combined/weighted percentage. No `No tasks yet` fallback or invented
taskless progress SHALL be added. Full Card, Work Status and Change Tasks SHALL retain the SDK
caption's default `0.75rem` for task text and percentage without per-surface overrides. Full Card
artefact captions SHALL use that same native metric. Goal/stale text SHALL retain existing sizes;
Work Status and Change SHALL retain their existing presentation.

Compact SHALL show its native bar without visible count, caption, percentage or type words,
including `Tasks` or `Artefacts`. The actual native progressbar SHALL have the exact active metric
name after updates and phase/mode changes, including with tooltips disabled. Full Card SHALL show
the native active-phase caption, percentage and track. List SHALL show no progress bar.

Artefact fill SHALL use the host's muted foreground treatment on the normal native track, remaining
muted at completed planning. Task fill SHALL use native primary/success styling over a track
matching the artefact fill's muted theme colour. No capacity-warning colours, activity borders or
custom progress rings SHALL be introduced. Phase selection SHALL remain independent of session
activity.

#### Scenario: Completed planning with tasks

- **WHEN** all applicable artefacts are satisfied and the change has tasks
- **THEN** its single bar shows the actual task proportion over the muted track, without a second
  artefact-count line or bar
- **AND** the caption and actual progressbar name describe task counts, not a combined percentage
- **AND** the existing stage remains derived from its task counts rather than forced to Ready

#### Scenario: Completed planning without tasks

- **WHEN** a positive applicable artefact total is satisfied and the change has no tasks
- **THEN** its single bar retains full muted planning fill, not task-success green
- **AND** full Card shows the completed artefact caption and Compact retains no visible progress
  text
- **AND** the progressbar exposes completed artefact meaning while tasklessness remains accessible
- **AND** no task ratio or 0 of 0 bar is invented

#### Scenario: No task progress after planning

- **WHEN** required artefacts are satisfied and zero of a positive task total are complete
- **THEN** the task fill is zero and the full muted track remains visible
- **AND** full Card says `0 of Y tasks complete`, using the actual total for `Y`, with native 0%
- **AND** Compact has no visible caption and its actual progressbar name exposes those task counts
- **AND** the muted background is not reported as 100% task completion

#### Scenario: Neither applicable artefacts nor tasks

- **WHEN** both applicable artefact and task totals are zero
- **THEN** neither presentation shows a progress bar, caption or placeholder row
- **AND** no artefact ratio, task ratio, percentage or combined total is fabricated

#### Scenario: Tasks without applicable artefacts

- **WHEN** the applicable artefact total is zero and the task total is positive
- **THEN** its single bar shows task progress directly over the muted track
- **AND** no 0-of-0 artefact state or synthetic planning-completion frame is introduced

#### Scenario: Preserve applicable artefact meaning

- **WHEN** the apply-required dependency chain contains four artefacts, two done or skipped
- **THEN** artefact progress is two of four, counting skipped requirements as satisfied
- **AND** ready or blocked members remain incomplete
- **AND** custom dependencies retain their meaning and optional non-required artefacts are excluded
- **AND** the count does not imply that a skipped output file was written

#### Scenario: Planning and execution examples

- **WHEN** proposal and specs are done, design is ready and tasks is blocked in a four-item chain
- **THEN** its Planning card shows the 2-of-4 artefact bar without inventing task totals
- **WHEN** all four resolve and the summary reports two completed tasks out of five
- **THEN** the single bar shows 2-of-5 task progress over the muted track, not two bars or combined
  completion

#### Scenario: Both metrics apply

- **WHEN** a successful summary has incomplete required artefacts and tasks already partially or
  fully complete
- **THEN** only the artefact phase appears, using its own exact counts and proportion
- **AND** full Card's caption and Compact's actual progressbar name identify artefacts
- **AND** satisfying the required artefacts selects actual task progress without changing either
  count, combining percentages or waiting for a timer

#### Scenario: Completion and theme changes

- **WHEN** artefact progress resolves or host theme changes
- **THEN** the selected phase follows the single-bar priority and current successful counts
- **AND** completed planning without tasks stays muted rather than using task-success green
- **AND** task-phase track colour matches the artefact fill's muted theme colour in both themes
- **AND** partial task fill remains native primary and completed tasks use native success green
- **AND** phase and theme updates do not restyle Change, Work Status or unrelated progress bars

#### Scenario: Retained stale or unavailable summary

- **WHEN** a summary refresh fails or a retained change becomes unavailable
- **THEN** existing stale/unavailable disclosure and disabled-action rules remain
- **AND** retained successful counts are not replaced with fake zero, taskless or fresh values

### Requirement: Board cards use bounded title and goal previews

Full Card SHALL show identity, optional goal, a full-width two-row label preview, then progress and
actions. It SHALL retain native captions, at most two title lines and three goal lines. Compact
SHALL keep its existing hierarchy without goal or progress text. Both SHALL retain applicable More
before primary at every width, full accessible names, exact completion meaning and Change
navigation. Absent goals SHALL reserve no row. Metadata and Card/Compact identity geometry SHALL
remain unchanged.

#### Scenario: Compare long and short previews

- **WHEN** full Board cards with short and long titles and goals appear in the same row
- **THEN** short previews use less space than previews reaching their line limits
- **AND** no title exceeds two visible lines and no goal exceeds three visible lines
- **AND** the title row accommodates its native activity slot without reserving extra title lines
- **AND** the full change names remain the title controls' accessible names

#### Scenario: Show a missing goal

- **WHEN** a change has no recorded goal
- **THEN** its full Board card omits the goal row and spacing without fallback text
- **AND** opening Change does not invent or save a goal

#### Scenario: Open a clipped preview

- **WHEN** a user activates a card with a clipped name or goal preview
- **THEN** Change exposes the complete recorded values
- **AND** truncation has not altered metadata or workflow prompts

#### Scenario: Compact card hierarchy

- **WHEN** Compact is selected at any width, including 311px and 1000px reference frames
- **THEN** left-aligned identity and its applicable single native phase bar occupy the upper logical
  row
- **AND** compact labels, applicable More and stage/profile-aware primary destinations occupy the
  lower logical row
- **AND** More precedes primary with the existing secondary workflows, destinations and guards
- **AND** no goal, progress count, caption, percentage or Tasks/Artefacts type word is visible there
- **AND** native targets and accessible exact metric meanings remain available
- **AND** the existing one-row label allocation yields to actions while retaining its
  12-reference-unit gap, passive counter and whole-preview recovery

#### Scenario: Explicit card modes retain content across widths

- **WHEN** available space changes with full Board or Compact selected
- **THEN** that same mode retains its content, applicable controls and visible focus
- **AND** full Card on a phone retains goals, captions, its two-row label block and More
- **AND** Compact on a desktop retains its bar-only progress, folded labels, no goal and applicable
  More before primary
- **AND** neither List nor another card mode is selected and no preference is saved
- **AND** resizing introduces no data reads or workflow dispatch

#### Scenario: More follows workflow availability rather than presentation width

- **WHEN** an active Card or Compact card has stage/profile secondary workflows
- **THEN** one retained More trigger is available before primary at every width with unchanged menu
  contents, availability, disabled/pending and captured-context guards
- **WHEN** the stage/profile offers no secondary workflow
- **THEN** no More trigger or reserved More space is present
- **AND** archived cards offer neither More nor a primary workflow target

#### Scenario: Keep Card and Compact identity geometry unchanged

- **WHEN** List adopts Compact's 12px side inset and 8px activity-to-name gap
- **THEN** Card and Compact keep their existing heading and body spacing, native activity slots and
  glyph sizes
- **AND** restoring More does not change their identity placement, full Card's two-row label
  capacity or Compact's lower-row gap and one-row folding policy
- **AND** List's local action-scroll exception is not applied to Card or Compact

### Requirement: Board cards share a bottom-aligned footer

Full Card SHALL place its full-width label block directly below the goal, or title when no goal
exists, with its single phase bar and actions below the labels. Compact SHALL keep its bar above its
lower labels/actions row. Each footer SHALL keep its bottom padding. Cards SHALL size naturally with
top-aligned edges, not equalised heights. Absent content and archived actions SHALL reserve no empty
row. Native controls, theme, targets and destinations SHALL remain intact.

#### Scenario: Align sparse and busy cards

- **WHEN** a full Board grid row contains a sparse card and a card with labels, artefacts and tasks
- **THEN** their top edges align and each footer keeps the same bottom padding within its own card
- **AND** the sparse card is shorter rather than padded to the busy card's height
- **AND** content gaps do not expand to distribute spare height
- **AND** the applicable single phase bar remains below the full-width labels on the busy full card
- **AND** label width is not reduced by its action controls

#### Scenario: Omit inapplicable progress and actions

- **WHEN** a change has neither applicable artefacts nor tasks
- **THEN** its card shows no progress bar, caption or placeholder row
- **AND** an active card keeps its primary workflow and destination controls
- **AND** an archived card reserves no empty workflow row or action column

#### Scenario: Omit absent content rows

- **WHEN** a card has no recorded goal or labels
- **THEN** its applicable content follows with ordinary spacing and no empty goal or label area
- **AND** compact cards never add a goal placeholder
- **AND** archived cards with no labels, applicable progress or actions leave no extra lower-row gap
- **AND** folded or temporarily yielded labels do not count as absent recorded content

#### Scenario: Preserve retained interaction and narrow layouts

- **WHEN** activity, theme or ordinary data updates occur, or the panel is resized to 311px or 320px
- **THEN** retained controls keep identity and focus while applicable, or focus moves visibly
- **AND** targets and destinations remain reachable without horizontal page overflow
- **AND** native touch heights and larger-text flow are not replaced by clipped controls
