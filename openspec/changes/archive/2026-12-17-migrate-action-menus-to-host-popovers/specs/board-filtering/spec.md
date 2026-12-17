# Spec Delta

## MODIFIED Requirements

### Requirement: The label filter uses a persistent multi-selection picker

The Board SHALL offer a `Labels` dropdown anchored to its toolbar trigger within the panel, with a
condition above a searchable selector. Selected labels SHALL appear as removable chips inside the
selector, followed by its input and remaining choices. Condition changes, selection and removal
SHALL apply immediately and keep the picker open without forcing input focus. There SHALL be no
label creation, generation, metadata saving, checkbox list, Any/All switch, separate chip row or
Done button.

#### Scenario: Select several labels without reopening

- **WHEN** a user opens Labels and selects `bug`, then `1.5.0`
- **THEN** both labels appear once as chips inside the selector and leave its remaining choices
- **AND** each selection updates the Board without closing the dropdown
- **AND** the input remains available for typing and selecting another label
- **AND** an unfocused input does not receive focus as a result of selection

#### Scenario: Remove a selected label

- **WHEN** the user removes the `bug` chip
- **THEN** the Board updates and `bug` returns to the available choices
- **AND** the picker stays open without moving focus into an unfocused input

### Requirement: Picker dismissal is separate from label selection

Outside pointer interaction, keyboard focus leaving the picker, Escape or toggling Labels SHALL
dismiss the picker. Using its condition menu, label choices or chips SHALL NOT dismiss it. Escape
SHALL close an open condition menu before the outer picker. Dismissal SHALL clear the choice-search
text and retain the applied condition and labels; the closed trigger SHALL indicate the selection
count or empty condition.

#### Scenario: Select with pointer or keyboard

- **WHEN** a user activates a label choice with a pointer, Enter or Space
- **THEN** it is selected without dismissing the outer picker
- **AND** removing the activated option from the choices does not count as an outside interaction

#### Scenario: Dismiss without resetting

- **WHEN** the user clicks elsewhere, tabs out of the picker or presses Escape with no condition
  menu open
- **THEN** the dropdown closes and the applied filter remains
- **AND** Escape returns focus to Labels, while outside interaction keeps its destination focus

#### Scenario: Open the condition menu while searching on mobile

- **GIVEN** the user explicitly focused the label search input and the mobile keyboard is open
- **WHEN** the user activates the condition control
- **THEN** the condition menu remains open and usable through the keyboard transition
- **AND** the outer picker remains open
- **AND** selecting Does not contain applies that condition without refocusing the search input

#### Scenario: Dismiss the inner menu before the picker

- **WHEN** the user presses Escape with the condition menu open
- **THEN** only the condition menu closes and focus returns to its control
- **AND** a subsequent Escape closes the outer picker and returns focus to Labels

### Requirement: Filtering remains local and preserves existing failures

Filtering SHALL use the Board's loaded summaries and archived metadata without new service calls,
CLI invocations, document reads, polling, subscriptions or metadata or preference writes. Search
SHALL use the full loaded label catalogue. Stale cards SHALL use their retained labels and errors
SHALL retain existing reporting. A failed read SHALL NOT be treated as an unlabelled change.

#### Scenario: Change the filter without fetching or saving

- **WHEN** a user opens the picker, searches choices, changes a condition or selects/removes labels
- **THEN** only local presentation changes
- **AND** no new reads, writes, sessions, prompts or preference operations are requested

#### Scenario: Filter a retained stale card

- **WHEN** a retained card's latest summary fails and its saved labels match the filter
- **THEN** the card remains eligible with its stale indication
- **AND** an unreadable change without a retained summary is not invented as an empty-label card

#### Scenario: Browse a large loaded catalogue

- **WHEN** a matching label is in the loaded active or archived catalogue but outside the currently
  visible choices
- **THEN** searching can find it without rereading changes

### Requirement: The picker retains native interaction and responsive accessibility

The trigger, condition, input, removal controls and choices SHALL have accessible names and be
keyboard-operable. Ordinary Board and theme updates SHALL preserve the open picker, input focus and
caret. The dropdown SHALL stay within the panel at 320px width, with scrollable choices and wrapping
chips. SDK theme and touch sizing SHALL be retained.

#### Scenario: Use a narrow or touch panel

- **WHEN** the picker opens at 320px width or on a coarse-pointer device
- **THEN** its chips wrap and choices scroll without horizontal overflow
- **AND** controls retain the existing 44px touch-target requirement where applicable

#### Scenario: Update without losing editing position

- **WHEN** an ordinary Board or theme update occurs while the user types in the selector
- **THEN** its mounted input retains focus, text and caret without closing the picker

### Requirement: The label filter panel uses native floating-surface styling

The outer Labels dropdown SHALL use the native dropdown's floating border and shadow treatment in
the current theme. It SHALL stay anchored to Labels on desktop and touch layouts. Its dimensions,
radius, placement, scrolling, controls, focus and dismissal behaviour SHALL remain unchanged. The
inner selector and unrelated menus SHALL NOT receive additional floating styling.

#### Scenario: Open the filter over cards on mobile

- **WHEN** the user opens Labels over Card view on a narrow or coarse-pointer panel
- **THEN** the dropdown remains within the panel with the native floating border and shadow
- **AND** chips wrap and choices scroll with the existing native touch targets
- **AND** there is no backdrop or modal behaviour

#### Scenario: Change the host theme

- **WHEN** the host switches between light and dark themes with the filter open
- **THEN** the outer dropdown's border and shadow follow the native dropdown treatment for that
  theme
- **AND** the existing filter state, mounted input, focus and caret are retained
- **AND** opening the condition menu does not apply a second shadow to the inner selector or change
  the native condition menu's appearance

#### Scenario: Preserve filtering and dismissal

- **WHEN** the user selects or removes labels, clears the filter, opens its condition dropdown or
  dismisses the picker
- **THEN** live filtering, focus and inner-before-outer Escape behaviour remain in effect
- **AND** the surface introduces no additional change-data reads, writes or session operations
