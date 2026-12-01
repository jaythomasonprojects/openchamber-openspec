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

Each card SHALL show neutral affected-area badges beneath its goal, or its title when no goal is
recorded, in a single non-wrapping row. It SHALL show the longest leading sequence of complete
badges that fits, reserving room for a passive `+N` indicator when labels remain hidden. `N` SHALL
equal the number of labels not shown. Badges SHALL preserve metadata order and literal text and have
no action of their own. The viewer SHALL hide the card's group when the list is empty.

The indicator SHALL expose accessible text identifying the hidden label count. It SHALL be
non-focusable and have no action or label-reveal view. Opening the change SHALL expose complete
labels in detail as the value of its `Labels` property, after `Goal`, wrapping when needed; editing
follows `change-metadata-editing`. The existing stage badge SHALL retain its meaning and appearance.

#### Scenario: Show areas on both surfaces

- **WHEN** the user views a card and opens its detail
- **THEN** the card shows the labels that fit in metadata order and detail shows every recorded
  label
- **AND** the card places goal above labels, as in detail's `Goal` then `Labels` properties
- **AND** badges do not change workflow stage or task counts
- **AND** searching matches full recorded labels even when they are hidden by the preview

#### Scenario: Fit long labels and narrow layouts

- **WHEN** labels are long or the viewport is 320px wide
- **THEN** the card's labels occupy at most one row without horizontal page overflow or hiding title
  and action controls
- **AND** a label that cannot fit completely counts as hidden instead of wrapping or being clipped
- **AND** opening the change makes every complete label readable in detail

#### Scenario: Count hidden labels without skipping metadata order

- **WHEN** a card records five labels and only its first two fit alongside the overflow indicator
- **THEN** it shows those two badges followed by `+3`
- **AND** it does not skip a hidden long label to display a later shorter label
- **AND** if no complete badge fits, it shows `+5` alone

#### Scenario: Fit every label or no labels

- **WHEN** every recorded label fits in the available row
- **THEN** all badges appear without an overflow indicator or a `+0` indicator
- **AND** removing all labels hides the label group without placeholder text

#### Scenario: Resize or change typography

- **WHEN** the available card width or host typography changes, or a retained hidden section is
  revealed
- **THEN** the visible badges and hidden count reflect the available space and current text metrics
- **AND** the labels remain one row without a board reload or metadata write

#### Scenario: Treat the count as information rather than a control

- **WHEN** a card shows `+N`
- **THEN** its accessible text identifies how many labels are not shown
- **AND** the indicator is skipped during keyboard focus navigation
- **AND** pointing at or clicking it does not reveal labels, edit metadata or dispatch a workflow

#### Scenario: Read every label in detail

- **WHEN** the user opens a change whose card shows `+N`
- **THEN** detail exposes every complete recorded label in metadata order
- **AND** the preview has not altered the recorded labels

#### Scenario: Display markup-like labels literally

- **WHEN** an affected-area label contains markup-like text
- **THEN** both the card preview and detail display that text without creating elements, loading
  resources or executing code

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
