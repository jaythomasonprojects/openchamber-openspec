# Spec Delta

## MODIFIED Requirements

### Requirement: Tooltips can be turned off

`Tooltips` SHALL be a switch, on by default, with the text `Show hints on hover.` Turning it off
SHALL suppress visible hints in Board, Change and Work Status while keeping their controls'
accessible names. The choice SHALL be saved in extension storage and apply to every project.

#### Scenario: Turn tooltips off

- **WHEN** the user turns tooltips off while Board, Change or Work Status is mounted and hovers over
  Refresh or focuses an action with a hint
- **THEN** no tooltip appears, and Refresh keeps its accessible name `Refresh`
- **AND** any open hint is dismissed and tooltips stay off after the surface reloads

## ADDED Requirements

### Requirement: Action hints describe the control under the pointer or focus

An action with a tooltip SHALL have one useful hint and an accessible name independent of that
hint. Showing a hint SHALL NOT consume keyboard activation or the first tap. A control with a
custom tooltip SHALL NOT also have a native title tooltip.

#### Scenario: Distinguish Board workflow controls

- **WHEN** a user hovers over or focuses Apply and then its destination arrow in any Board presentation
- **THEN** Apply's hint describes preparing an unsent draft in the current chat
- **AND** the arrow's hint describes choosing a launch destination and mentions only destinations
  that it offers

#### Scenario: Inspect Change controls

- **WHEN** a user checks Change header actions, the primary workflow and its destination arrow or More
- **THEN** each control offers at most one hint that describes its own action without changing its
  accessible name, keyboard behaviour or menu selection

#### Scenario: Inspect Work Status at different widths

- **WHEN** a Work Status change name is clipped and the user hovers over or focuses it
- **THEN** the hint shows the full name and the accessible name stays complete at every width
- **WHEN** the name fits, including after a resize
- **THEN** no full-name hint is shown

#### Scenario: Activate a control on touch

- **WHEN** a user taps a Board, Change or Work Status action with hints enabled
- **THEN** the first tap performs its normal action or opens its normal menu
