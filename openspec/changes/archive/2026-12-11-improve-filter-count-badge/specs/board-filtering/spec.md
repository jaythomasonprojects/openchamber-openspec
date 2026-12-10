# Spec Delta

## ADDED Requirements

### Requirement: Filter state uses a primary-tone corner badge

The Labels trigger's visible state badge SHALL use the native SDK primary tone, with its centre at
the button's top-right corner. The badge SHALL remain outside normal layout and non-interactive.
Showing it or changing its dimensions SHALL NOT add padding, margins or spacing, resize the trigger,
or move neighbouring controls.

#### Scenario: Single and multiple selected labels

- **WHEN** an active membership condition has one or twelve selected labels
- **THEN** the badge shows `1` or `12` using the native primary badge tone
- **AND** its centre stays aligned with the same trigger corner despite its changed width
- **AND** trigger and neighbouring control positions remain unchanged

#### Scenario: Empty conditions and clear state

- **WHEN** Is empty or Is not empty is active
- **THEN** the existing dot uses the same primary corner treatment without inventing a selected
  count
- **WHEN** the membership condition is cleared with no selected labels
- **THEN** the badge is hidden without changing toolbar layout

### Requirement: Corner badge presentation preserves accessible filtering

The decorative badge SHALL remain excluded from the accessibility tree and pointer hit testing. The
trigger SHALL retain its accessible condition/count description, keyboard operation,
preference-aware tooltip and native target size. Theme or typography changes SHALL retain a readable
badge without clipping or obscuring adjacent control icons.

#### Scenario: Use keyboard and pointer

- **WHEN** the user focuses or activates Labels with a visible badge
- **THEN** the existing accessible description identifies the applied condition and selected count
- **AND** the badge is not a separate focus target or an obstruction to the trigger or its neighbour
- **AND** no filter state or operation count changes merely from the new appearance

#### Scenario: Narrow panel and theme changes

- **WHEN** the toolbar is 311px wide, text is enlarged, or light/dark theme changes
- **THEN** the native primary tone follows the host theme and the whole badge remains readable
- **AND** badge placement adds no horizontal page overflow or custom colour literals
