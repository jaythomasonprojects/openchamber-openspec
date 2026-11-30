# Spec Delta

## MODIFIED Requirements

### Requirement: Cards and detail show the same read-only badges

Each card SHALL show neutral affected-area badges beneath its goal, following the title. Detail
SHALL show the same labels as the value of its `Labels` property, after `Goal`, wrapping when
needed. Badges SHALL preserve labels and metadata order, render labels as text, and have no action
of their own; editing labels in detail follows `change-metadata-editing`. The viewer SHALL hide the
card's group when the list is empty. The existing stage badge SHALL retain its meaning and
appearance.

#### Scenario: Show areas on both surfaces

- **WHEN** the user views a card and opens its detail
- **THEN** both surfaces show the recorded areas in the same order
- **AND** the card places goal above labels, as in detail's `Goal` then `Labels` properties
- **AND** badges do not change workflow stage or task counts

#### Scenario: Fit long labels and narrow layouts

- **WHEN** labels are long or the viewport is 320px wide
- **THEN** labels and badge groups wrap without horizontal page overflow or hiding title and action
  controls
- **AND** complete labels remain readable

#### Scenario: Display markup-like labels literally

- **WHEN** an affected-area label contains markup-like text
- **THEN** the badge displays that text without creating elements, loading resources, or executing
  code
