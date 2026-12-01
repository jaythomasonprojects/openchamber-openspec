# change-presentation Specification

## Purpose

Keep the viewer's progress counts, spacing, dialogue backdrops, board surface, and change-name
controls readable and consistent.

## Requirements

### Requirement: Completion counts use readable wording

The viewer SHALL display artefact and task completion counts as `X of Y`, not `X/Y`. This wording
SHALL apply to card artefact labels, card task progress, the board task tally, detail task progress,
and the progress summary in a prepared Apply prompt. Counts, percentages, and stage derivation SHALL
retain their existing meaning. Single-total tab counts and empty-state messages SHALL remain
unchanged.

#### Scenario: Show progress across the viewer

- **WHEN** a change has four applicable artefacts, four completed artefacts, thirteen tasks, and two
  completed tasks
- **THEN** its card shows `4 of 4 artefacts` and `2 of 13 tasks complete`
- **AND** the Tasks view, board tally, and prepared Apply progress summary use `of` between
  completed and total task counts
- **AND** formatting does not change the counts or stage

### Requirement: Detail toolbar retains space below navigation

The viewer SHALL reserve at least 8 CSS pixels beneath the detail toolbar's tabs, inside the shared
Change scroller immediately before document/task content.

#### Scenario: Apply the detail toolbar retains space below navigation constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The toolbar SHALL follow Goal/Labels, stick at the scroller top and use an opaque panel background.
The gap SHALL remain when the toolbar wraps at narrow widths. Tabs SHALL remain reachable without
content showing through them.

The document/tasks panel SHALL reserve at least the scroller's content height minus the sticky
toolbar, using the SDK tab height (28px desktop / 36px coarse-pointer at the reference scale) and
existing 8px toolbar gap. The tab-switch target SHALL be reachable for loading and short files
without a JavaScript re-scroll on load. Ordinary-render scroll/focus retention and reset on change
replacement SHALL remain unchanged.

#### Scenario: Scroll a long specification

- **WHEN** a user opens a long specification and scrolls the detail content
- **THEN** document content starts at least 8 CSS pixels below the toolbar controls
- **AND** content does not show through the sticky toolbar

#### Scenario: Wrap controls at sidebar width

- **WHEN** the detail toolbar wraps at a 320px viewport width
- **THEN** the space below the last toolbar row remains at least 8 CSS pixels
- **AND** every tab remains reachable without horizontal page overflow

### Requirement: Detail heading supports copying the change name

The viewer SHALL display an always-visible copy icon button immediately beside the change name in
the detail view. The button SHALL have the accessible label and tooltip `Copy change name` and
support pointer and keyboard activation. Activation SHALL copy the exact displayed change ID at the
time of activation, without quotes, Markdown, paths, or workflow commands. Copying SHALL NOT alter
the chat composer, send a message, or request fresh change data.

#### Scenario: Copy the displayed name

- **WHEN** a user activates Copy change name while viewing `add-copy-to-change-name`
- **THEN** the viewer requests copying exactly `add-copy-to-change-name` to the clipboard
- **AND** the chat composer and sent messages remain unchanged
- **AND** the viewer makes no additional change-data requests

#### Scenario: Copy with the keyboard

- **WHEN** a user focuses Copy change name and activates it with Enter or Space
- **THEN** the viewer requests copying the displayed change ID

#### Scenario: Switch changes

- **WHEN** a user opens a different change and activates Copy change name
- **THEN** the viewer requests copying the newly displayed change ID rather than the previous ID

#### Scenario: Copy while change data is unavailable

- **WHEN** a detail view retains its heading during refresh or after the change becomes unavailable
- **THEN** Copy change name remains available for copying that displayed ID

### Requirement: Copy feedback reflects the clipboard result

The viewer SHALL show a success toast with the message `Change name copied` only after the clipboard
operation succeeds. A failed clipboard operation SHALL show an error toast, SHALL NOT show success
feedback, and SHALL allow the user to retry through the same button. The viewer SHALL NOT retry
clipboard writes automatically.

#### Scenario: Successful clipboard write

- **WHEN** a requested clipboard write succeeds
- **THEN** the viewer shows a success toast containing `Change name copied`

#### Scenario: Failed clipboard write and retry

- **WHEN** a requested clipboard write fails
- **THEN** the viewer shows an error toast without success feedback
- **AND** no further clipboard write occurs until the user activates the button again
- **AND** another activation can copy the displayed change name successfully

### Requirement: Copy control remains reachable at sidebar widths

The viewer SHALL keep the change name and copy button together, with affected-area badges outside
that group in a separate row below it and above the goal at all detail widths. Badges SHALL wrap
independently of the name and copy button. Long names SHALL wrap without hiding the button or
introducing horizontal page overflow at a 320px viewport width. Ordinary detail updates SHALL
preserve the copy button's DOM identity and keyboard focus.

#### Scenario: Position affected-area badges between the name and goal

- **WHEN** a user views a change with affected-area badges and a goal
- **THEN** the badges appear below the name and copy button, above the goal
- **AND** the badges do not share the name and copy button's row

#### Scenario: Show a long change name at sidebar width

- **WHEN** a user views a long change name with affected-area badges at a 320px viewport width
- **THEN** the name wraps and the copy button remains visible and reachable
- **AND** no affected-area badge appears between the name and copy button
- **AND** the badges appear below the name group and above the goal
- **AND** the page has no horizontal overflow

#### Scenario: Preserve focus during detail updates

- **WHEN** Copy change name is focused and document or task loading updates the detail view
- **THEN** the same button remains mounted and retains keyboard focus

### Requirement: Modal dialogs dim the background clearly

The viewer SHALL retain the browser-default modal backdrop tint without an extension-defined colour
or opacity override and SHALL blur the background by 4 CSS pixels. This SHALL apply to create,
delete and archive dialogues in light and dark themes. Existing keyboard focus and cancellation
behaviour SHALL remain unchanged.

#### Scenario: Open a modal dialog

- **WHEN** the user opens a create, delete, or archive dialog
- **THEN** the backdrop uses the browser-default tint with 4px blur across the extension viewport
- **AND** the dialog remains undimmed and its controls remain reachable by keyboard

#### Scenario: Close the modal dialog

- **WHEN** the user closes a modal dialog through an existing supported cancellation action
- **THEN** the backdrop disappears and the underlying view regains its normal appearance

### Requirement: Board surface fills the viewport without limiting content

The viewer SHALL present a continuous themed page background over the full viewport height when the
board is visible. Short boards SHALL have no horizontal colour seam beneath their content. Long
boards SHALL scroll between the fixed top and bottom bars without clipping changes or controls.

#### Scenario: Show a short board

- **WHEN** the board content is shorter than the viewport in either light or dark theme
- **THEN** the themed page surface extends to the bottom of the viewport without a colour seam
- **AND** opening a modal dialog dims the full viewport consistently

#### Scenario: Show a long board

- **WHEN** the board content is taller than the space between its bars
- **THEN** the user can scroll that content to its final changes while both bars stay visible
- **AND** the page background remains continuous throughout the board

#### Scenario: Resize or change theme

- **WHEN** the user resizes the viewport or changes the host theme with the board visible
- **THEN** the background continues to fill the viewport in the current theme without a colour seam

### Requirement: Cards omit completed artefact and empty task summaries

Board cards SHALL show `N of M artefacts` only while artefacts are incomplete.

#### Scenario: Apply the cards omit completed artefact and empty task summaries constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Once complete, that line SHALL be omitted. Task progress SHALL appear only for a positive task
total, without `No tasks yet` fallback text. Cards, Work Status and the Change Tasks tab SHALL use
the SDK progress caption's default `0.75rem` for both task text and percentage, without per-surface
font-size overrides.

The card artefact caption SHALL reuse that SDK progress-label size through its existing class,
without a custom caption font-size rule. Goal/stale text, SDK task progress and the Tasks tab label
SHALL keep their existing sizes.

#### Scenario: Completed planning with tasks

- **WHEN** all artefacts are complete and the change has tasks
- **THEN** its card shows the task progress but no artefact-count line

#### Scenario: Completed planning without tasks

- **WHEN** all artefacts are complete and the change has no tasks
- **THEN** its card shows neither progress caption

### Requirement: Board cards use bounded title and goal previews

Active and archived cards SHALL show at most two title lines and three goal lines, truncating longer
content with an ellipsis without changing stored values. Short content SHALL use its natural height.
Absent goals SHALL occupy no row or placeholder space. The title control SHALL retain the full
change name as its accessible name and open detail, where the complete name and goal remain
available.

#### Scenario: Compare long and short previews

- **WHEN** cards with short and long titles and goals appear in the same row
- **THEN** short previews use less space than previews reaching their line limits
- **AND** no title exceeds two visible lines and no goal exceeds three visible lines
- **AND** the title row accommodates its native activity-button slot when applicable
- **AND** the full change names remain the title controls' accessible names

#### Scenario: Show a missing goal

- **WHEN** a change has no recorded goal
- **THEN** its card omits the goal row and its spacing without displaying fallback text
- **AND** opening the change does not invent or save a goal

#### Scenario: Open a clipped preview

- **WHEN** the user activates a card whose name or goal is visually truncated
- **THEN** the corresponding detail view exposes the complete recorded values
- **AND** card truncation has not altered metadata or workflow prompts

### Requirement: Board cards share a bottom-aligned footer

Cards SHALL use one structure: title, optional goal, optional labels, then a bottom-aligned footer
containing applicable progress and actions. Cards SHALL size naturally, with their top edges aligned
within each grid row rather than stretching to equal heights. Absent goals or labels SHALL reserve
no row or gap. Content gaps SHALL remain consistent. SDK controls SHALL retain their default sizes,
theme and touch sizing.

#### Scenario: Align sparse and busy cards

- **WHEN** a row contains one card with only an incomplete artefact count and another with labels,
  incomplete artefacts and tasks
- **THEN** their top edges align and each footer retains the same bottom padding within its own card
- **AND** the sparse card is shorter rather than padded to match the busy card's height
- **AND** content spacing above the footer does not expand to distribute spare height
- **AND** both applicable progress summaries remain visible on the busy card

#### Scenario: Omit inapplicable progress and actions

- **WHEN** a change has complete artefacts and no tasks
- **THEN** its card shows neither progress summary nor placeholder progress text
- **AND** an active card keeps its workflow controls at the bottom
- **AND** an archived card reserves no empty workflow-button row

#### Scenario: Omit absent content rows

- **WHEN** a card has no recorded goal or labels
- **THEN** its title is followed directly by its applicable footer content with normal spacing
- **AND** it reserves no empty goal or label area

#### Scenario: Preserve retained interaction and narrow layouts

- **WHEN** activity, theme or ordinary retained-data updates occur, or the panel is resized to 320px
- **THEN** retained card controls keep their identity and focus when still applicable
- **AND** controls remain reachable without horizontal page overflow
- **AND** native touch heights and larger-text wrapping are not replaced by clipped controls
