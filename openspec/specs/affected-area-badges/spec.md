# affected-area-badges Specification

## Purpose

Make each change's recorded affected areas visible on its board card and detail view without opening
planning documents.

## Requirements

### Requirement: Summaries carry recorded affected areas

Each successful change summary SHALL carry the change's affected areas as non-empty strings. Values
SHALL come from `affected_areas` in that change's metadata, preserving their text and order. An
absent field, absent metadata file, or empty list SHALL produce no areas. Invalid affected-area
types SHALL produce a read error rather than coerced or inferred labels. Context, path-containment,
and metadata byte bounds SHALL apply to the metadata read.

#### Scenario: Read areas from metadata

- **WHEN** a listed change records `affected_areas` as `auth` followed by `api`
- **THEN** its summary carries the areas `auth` and `api` in that order
- **AND** the summary retains its goal and CLI-derived artefact information

#### Scenario: Read a legacy change

- **WHEN** metadata or `affected_areas` is absent, or the list is empty
- **THEN** the summary carries no areas
- **AND** the change remains viewable without a missing-area error

#### Scenario: Reject invalid or unsafe metadata

- **WHEN** affected areas are not a string list, contain an empty or non-string entry, or the
  metadata read fails its path or byte checks
- **THEN** the summary fails through the existing read-error handling
- **AND** the viewer does not invent badges or replace a retained successful summary with fabricated
  data

### Requirement: Cards and detail show the same read-only badges

Compact-mode cards SHALL show neutral affected-area badges in a single non-wrapping lower row beside
actions, with a 12-reference-unit gap before those actions. They SHALL show the longest leading
sequence of complete badges that fits, reserving room for passive `+N` when labels remain hidden.
`N` SHALL equal the number not shown. Full Card SHALL instead allocate two horizontal rows across
the full card content width directly below the goal, or title when no goal exists, then fold
remaining labels into passive `+N`. Progress/actions SHALL follow below, not restrict label width.
Badges SHALL preserve metadata order and literal text and have no action of their own. The viewer
SHALL hide the group when the label list is empty.

The indicator SHALL expose accessible text identifying the hidden label count. It SHALL be
non-focusable and have no action or label-reveal view. Opening the change SHALL expose complete
labels in detail as the value of its `Labels` property, after `Goal`, wrapping when needed; editing
follows `change-metadata-editing`. The existing stage badge SHALL retain its meaning and appearance.

Compact and List allocations SHALL be independent of visible badge content. If even a complete `+N`
cannot fit, the whole optional preview SHALL yield instead of showing a clipped count, and recover
when space returns. At every width, List SHALL fold one row of ordered labels immediately after the
natural name width, using only capacity remaining after the name and native controls. Labels and
their gap SHALL yield to zero before the name truncates, without a fixed name budget or blanket
narrow-width label cutoff. Detail's complete wrapping labels and metadata editing SHALL remain
unchanged.

#### Scenario: Show areas on both surfaces

- **WHEN** the user views a card and opens its detail
- **THEN** Compact folds its one-row preview while full Card folds after two full-width rows
- **AND** full Card places labels directly below the goal and above progress/actions
- **AND** detail exposes every complete label in metadata order after its Goal property
- **AND** compact cards keep labels on their lower row while List uses a capacity-driven one-line
  preview immediately after its name, without fixed label-column alignment
- **AND** badges do not change workflow stage or task counts
- **AND** searching matches full recorded labels even when they are hidden by the preview

#### Scenario: Fit long labels and narrow layouts

- **WHEN** Compact labels are long or its frame is 311px or 320px wide
- **THEN** its preview occupies at most one row without horizontal overflow or hiding title/actions
- **AND** a label that cannot fit completely counts as hidden instead of wrapping or being clipped
- **AND** opening the change makes every complete label readable in detail
- **AND** full Card uses up to two rows of whole badges and an exact passive hidden count at every
  width

#### Scenario: Count hidden labels without skipping metadata order

- **WHEN** a Compact card or List item records five labels and only its first two fit alongside the
  indicator
- **THEN** it shows those two badges followed by `+3`
- **AND** it does not skip a hidden long label to display a later shorter label
- **AND** if no complete badge fits, it shows `+5` alone when that complete count fits

#### Scenario: Fit every label or no labels

- **WHEN** every recorded label fits in Compact's or List's allocated row
- **THEN** all badges appear without an overflow indicator or a `+0` indicator
- **AND** removing all labels hides the label group without placeholder text

#### Scenario: Resize or change typography

- **WHEN** Compact's or List's available width or host typography changes, or a retained hidden
  section is revealed
- **THEN** the visible badges and hidden count reflect the available space and current text metrics
- **AND** Compact and List labels remain one row without a board reload or metadata write
- **AND** hiding badges does not change the parent-allocated width or create measurement feedback
- **AND** same-width mode changes reconcile the one-row or two-row capacity and exact hidden count
- **AND** List name-length changes reconcile the capacity left after the name and native controls

#### Scenario: Treat the count as information rather than a control

- **WHEN** a card shows `+N`
- **THEN** its accessible text identifies how many labels are not shown
- **AND** the indicator is skipped during keyboard focus navigation
- **AND** pointing at or clicking it does not reveal labels, edit metadata or dispatch a workflow

#### Scenario: Read every label in detail

- **WHEN** the user opens a change whose Card, Compact or List preview shows `+N` or whose preview
  yielded completely
- **THEN** detail exposes every complete recorded label in metadata order
- **AND** the preview has not altered the recorded labels

#### Scenario: Display markup-like labels literally

- **WHEN** an affected-area label contains markup-like text
- **THEN** both the card preview and detail display that text without creating elements, loading
  resources or executing code

#### Scenario: Compact allocation cannot fit its overflow count

- **WHEN** a Compact label allocation is narrower than its complete `+N`, or has no width
- **THEN** no partial badge or count is visible and the optional preview consumes no interactive
  target
- **AND** expanding the allocation restores the correctly measured preview
- **AND** Change remains available as the route to every label

#### Scenario: Roomy List folds without stealing name or action width

- **WHEN** a List container is wider than 640px and a row has recorded labels
- **THEN** the name takes its natural single-line width after native activity and actions fit,
  without a fixed character budget
- **AND** the preview begins immediately after the name and fits whole badges and an exact passive
  `+N` on one line within the remaining capacity
- **AND** hiding badges does not determine the allocation or cause measurement feedback
- **AND** a preview unable to fit its complete count yields without a reserved minimum width or
  label gap and recovers on width, name, font or reveal changes without new reads
- **AND** names truncate only after labels have yielded completely
- **AND** archived rows reserve no absent action column, while rows with no labels reserve no
  preview column or gap and allow the name all remaining width

#### Scenario: Narrow List hides the complete preview

- **WHEN** a List container at 640px or below has no remaining preview capacity after its natural
  name and native controls, or cannot fit a complete overflow count
- **THEN** no label or overflow count is visible and the preview reserves no minimum width or gap
- **AND** the retained name, activity and applicable native destinations keep their one-line layout
- **AND** increasing capacity restores the measured preview without metadata writes
- **AND** a narrow row with a short name can show whole labels or complete `+N` when they fit,
  without waiting to cross a width breakpoint

#### Scenario: Full Card labels use two full-width rows

- **WHEN** a full Card records enough labels for more than two rows, including on a phone
- **THEN** its longest ordered prefix of whole badges occupies at most two full-width horizontal
  rows
- **AND** a complete passive `+N` fits within that two-row preview and counts every hidden label
- **AND** no third row, partial badge or clipped count is shown
- **AND** labels use the full content width directly below the goal, with progress/actions below
- **AND** its More and primary destinations remain reachable without reducing native targets
- **AND** selecting Compact restores measured folding without changing metadata
- **AND** returning to Card at unchanged width restores its two-row capacity and correct `+N`
- **AND** fitting every label removes `+N` without reserving an empty second row

#### Scenario: Archived compact card has no empty action allocation

- **WHEN** Compact shows an archived change with labels
- **THEN** its label allocation can use the available lower row without a missing workflow column
- **AND** the labels remain passive and Change remains read-only

### Requirement: Badge updates follow existing refresh behaviour

Affected areas SHALL update through existing initial, context, and explicit Refresh summary loads.
Reading and showing badges SHALL NOT introduce new service requests, CLI invocations, polling,
document prefetch, or metadata writes. Retained or stale cards SHALL retain the areas from their
last successful summary until replaced by a successful read or discarded with that context.

#### Scenario: Refresh changed metadata

- **WHEN** metadata areas change and the user chooses Refresh
- **THEN** a successful summary updates both card and open-detail badges, including removing areas
  no longer present
- **AND** the refresh uses the existing summary request sequence without extra reads for badges

#### Scenario: Replace project context or fail a refresh

- **WHEN** a context changes or an area summary refresh fails
- **THEN** badges obey the existing context replacement and stale-summary behaviour
- **AND** a late response from the former context does not update the current view
