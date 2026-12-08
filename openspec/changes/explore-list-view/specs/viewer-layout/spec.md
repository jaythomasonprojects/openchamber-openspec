# Spec Delta

## MODIFIED Requirements

### Requirement: The board top bar shows identity, counts and the search row

The board's top bar SHALL show the project name control at the left and the active change and task
counts at the right. Below them, a search row SHALL hold the search field, filling the remaining
width, followed by the Board/List presentation toggle and icon buttons with accessible names and
tooltips `Collapse all` and `Expand all`. The hidden Filter control SHALL not be mounted in 1.3.0.
The top bar SHALL contain no other controls.

#### Scenario: Open the board

- **WHEN** the board loads for a project with changes
- **THEN** the top bar shows the project name, the counts, and the search row with search, the
  Board/List toggle, `Collapse all` and `Expand all`, with no Filter control
- **AND** settings, help, refresh, `Archive all` and `New change` appear only in the bottom bar

#### Scenario: Select a presentation by keyboard

- **WHEN** the user focuses the presentation controls and activates Board or List
- **THEN** the selected presentation is conveyed accessibly and exactly one choice is selected
- **AND** the control retains focus without replacing the search field

#### Scenario: Fit the toolbar on a phone

- **WHEN** the toolbar cannot fit all controls on one row
- **THEN** its groups wrap without horizontal page overflow
- **AND** search, the presentation toggle and both collapse controls remain available
- **AND** native touch targets are not reduced to force a single row

## ADDED Requirements

### Requirement: An absent-root setup alert directs the user to Settings

An absent-root setup alert MAY precede the board's identity and search rows. When shown, the alert
SHALL direct the user to Settings.

#### Scenario: Show setup guidance before the board rows

- **WHEN** an absent-root setup alert is shown
- **THEN** it MAY precede the identity and search rows
- **AND** it directs the user to Settings
