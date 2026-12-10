# Spec Delta

## MODIFIED Requirements

### Requirement: The label filter uses a persistent multi-selection picker

The Board SHALL offer a `Labels` dropdown with a condition above a searchable selector. Selected
labels SHALL appear as removable chips inside the selector, followed by its input and remaining
choices. Selection and removal SHALL apply immediately and keep the picker open without forcing
input focus. There SHALL be no label creation, generation, metadata saving, checkbox list, Any/All
switch, separate chip row or Done button.

#### Scenario: Select several labels without reopening

- **WHEN** a user opens Labels and selects `bug`, then `1.5.0`
- **THEN** both labels appear once as chips inside the selector and leave its remaining choices
- **AND** each selection updates the Board without closing the dropdown
- **AND** the input remains available for typing and selecting another label
- **AND** an unfocused input does not receive focus as a result of selection

#### Scenario: Remove a selected label

- **WHEN** a user removes the `bug` chip
- **THEN** the Board updates and `bug` returns to the available choices
- **AND** the dropdown stays open without moving focus into an unfocused input

### Requirement: Picker dismissal is separate from label selection

Outside pointer interaction, keyboard focus leaving the picker, Escape or toggling Labels SHALL
dismiss the picker. Interaction within it, including its condition menu, label choices and chips,
SHALL NOT dismiss it. Escape SHALL dismiss an open condition menu before the outer picker. Dismissal
SHALL retain the applied condition and labels; the closed trigger SHALL indicate an active selection
count or empty condition.

#### Scenario: Select with pointer or keyboard

- **WHEN** a user activates a label choice with a pointer, Enter or Space
- **THEN** it is selected without dismissing the outer picker
- **AND** removing the activated option from the choices does not count as an outside interaction

#### Scenario: Dismiss without resetting

- **WHEN** a user clicks elsewhere, tabs out of the picker, or presses Escape with no inner menu
  open
- **THEN** the dropdown closes and the applied filter remains
- **AND** Escape returns focus to Labels, while an outside interaction keeps its destination focus

#### Scenario: Open the condition menu while searching on mobile

- **GIVEN** the user explicitly focused the label search input and the mobile keyboard is open
- **WHEN** the user activates the condition control
- **THEN** the condition menu remains open and usable through the resulting keyboard transition
- **AND** the outer picker remains open
- **AND** selecting Does not contain applies that condition without refocusing the search input

#### Scenario: Dismiss the inner menu before the picker

- **WHEN** the user presses Escape with the condition menu open
- **THEN** only the condition menu closes and focus returns to its control
- **AND** a subsequent Escape closes the outer picker and returns focus to Labels

## ADDED Requirements

### Requirement: Label search receives focus only through explicit user entry

Opening the picker, selecting or removing labels, and clearing SHALL NOT move focus into an
unfocused search input. Existing input focus SHALL be preserved while typing or selecting through
the input. If an activated control disappears, focus SHALL remain usable within the picker on a
stable non-text control instead of entering the input. This policy SHALL apply on desktop and
mobile.

#### Scenario: Browse and clear without entering search

- **WHEN** a user opens Labels, selects and removes labels, then activates Clear label filter
  without entering the search input
- **THEN** these actions keep the picker open without focusing its input or summoning a keyboard
- **AND** clearing restores Contains with no selected labels without clearing Board search

#### Scenario: Explicitly search and select

- **WHEN** a user enters the search input, types a query and presses Enter on a matching label
- **THEN** that label is selected and the query clears with focus remaining in the input
- **AND** moving to the condition control or another picker control does not pull focus back

#### Scenario: Activate a disappearing control with the keyboard

- **WHEN** a user activates a focused label choice or removal control with Enter or Space and that
  control is removed
- **THEN** focus moves to a stable non-text control inside the open picker
- **AND** subsequent keyboard navigation and activation remain usable
