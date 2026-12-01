# Spec Delta

## MODIFIED Requirements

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
