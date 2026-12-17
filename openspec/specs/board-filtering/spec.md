# board-filtering Specification

## Purpose

Let users narrow active and archived changes by recorded labels without extra reads or filters that
duplicate the Board's existing progress stages.

## Requirements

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

### Requirement: Label conditions have explicit membership and empty semantics

The condition SHALL offer `Contains`, `Does not contain`, `Is empty` and `Is not empty`, defaulting
to Contains. Contains SHALL match any selected exact label; Does not contain SHALL match none. With
no selected labels, either membership condition SHALL apply no restriction. Is empty SHALL match no
recorded labels and Is not empty SHALL match at least one; both SHALL hide the selector.

#### Scenario: Evaluate selected labels

- **WHEN** `bug` and `1.5.0` are selected
- **THEN** Contains matches a change with either or both labels
- **AND** Does not contain matches only changes with neither label
- **AND** `bugfix` alone does not satisfy the exact `bug` selection

#### Scenario: Evaluate empty conditions

- **WHEN** the user switches to Is empty, then Is not empty
- **THEN** the selector is hidden and the Board first matches unlabelled changes, then labelled ones
- **AND** switching back to a membership condition restores its selected chips

#### Scenario: Clear the filter

- **WHEN** the user activates Clear label filter
- **THEN** the condition returns to Contains with no selected labels
- **AND** the label restriction is removed without clearing Board search

### Requirement: Label choices come from the loaded Board

Choices SHALL be the unique recorded labels from all successfully loaded active and archived
changes, independent of Board search and the label condition. The selector's text input SHALL filter
remaining choices case-insensitively without changing Board search. Selected label text SHALL retain
its recorded spelling. Unknown text SHALL NOT create or select a new label.

#### Scenario: Find labels outside the visible matches

- **WHEN** Board search hides a change whose label is `maintenance`
- **THEN** typing `MAIN` in the label selector still offers `maintenance` if it is not selected
- **AND** the Board search text remains unchanged

#### Scenario: No matching label

- **WHEN** the input matches no remaining recorded label
- **THEN** the selector shows No matching labels with no Add option
- **AND** pressing Enter on unknown text does not change the selected labels or metadata

### Requirement: Label filtering combines with search without changing Board totals

A displayed card SHALL satisfy both the label condition and existing Board text search. This SHALL
apply to active and archived cards. Section counts SHALL report matching cards, while header
change/task totals SHALL retain the full active-listing totals. Filtering SHALL NOT alter stage
derivation, workflow eligibility or bulk-archive scope.

#### Scenario: Combine a label with text search

- **WHEN** Contains selects `feature` and Board search matches only one of two feature changes
- **THEN** only that matching card appears in its section count
- **AND** the header still reports the full active-listing totals

#### Scenario: Match an archived label

- **WHEN** a selected label appears only on a loaded archived change
- **THEN** that archived card matches and unrelated active cards do not
- **AND** the archived card remains read-only and excluded from header totals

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

### Requirement: Filter state lasts only within the mounted planning context

Condition and selected labels SHALL survive Refresh and visits to Change or Project within the same
context. Project/worktree, OpenSpec root or planning-target replacement and panel reopening SHALL
reset them. Refresh SHALL retain selected values even if they disappear from loaded labels. Closing
the picker SHALL clear its choice-search text, not its applied selection.

#### Scenario: Refresh and return from detail

- **WHEN** a user selects a label, opens Change, returns and refreshes the same planning context
- **THEN** the condition and selected labels remain applied
- **AND** a selected label absent from the refreshed choices remains removable rather than silently
  broadening the filter

#### Scenario: Replace context or reopen the panel

- **WHEN** the project/worktree or planning context changes, or the panel is reopened
- **THEN** the filter starts at Contains with no selected labels
- **AND** no filter preference is read from or written to storage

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
