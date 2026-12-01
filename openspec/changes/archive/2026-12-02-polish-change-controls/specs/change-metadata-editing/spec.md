# Spec Delta

## ADDED Requirements

### Requirement: Labels retain their themed editing surface from first activation

The Labels composite SHALL use the same themed editing background on first activation and after
selecting or creating a label, with a visible focus indication. Pointer hover or retained touch
hover SHALL NOT leave an unfocused hover fill across the composite while focus is inside it.
Suggestion highlights SHALL remain local to the active suggestion.

#### Scenario: Activate an untouched Labels box

- **WHEN** the user first clicks or taps an active change's Labels box, or tabs to its input
- **THEN** its editing background is correct for the current light or dark theme before any label is
  selected or created
- **AND** the input has focus, the focus indication is visible and matching suggestions appear

#### Scenario: Keep the background after label interaction

- **WHEN** the user selects a suggestion or creates a label while focus stays in Labels
- **THEN** the composite retains the same themed editing background as on first activation
- **AND** the chips, input focus and suggestion highlighting retain their existing behaviour

#### Scenario: Change theme while editing labels

- **WHEN** the host changes between light and dark themes while Labels contains an unfinished draft
- **THEN** the composite uses the new theme's editing background and focus indication
- **AND** the same input remains mounted with its draft and caret intact, without saving
