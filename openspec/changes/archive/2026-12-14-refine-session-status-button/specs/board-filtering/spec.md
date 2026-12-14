# Spec Delta

## ADDED Requirements

### Requirement: The label filter panel uses native floating-surface styling

The outer Labels filter panel SHALL use the same floating border and shadow treatment as native
dropdown menus in the current theme, visually separating it from underlying cards. Its dimensions,
radius, placement, scrolling, controls, focus and dismissal behaviour SHALL remain unchanged. The
inner selector and unrelated menus SHALL NOT receive additional floating styling.

#### Scenario: Open the filter over cards on mobile

- **WHEN** the user opens Labels over Card view on a narrow or coarse-pointer panel
- **THEN** the outer panel has the native dropdown's floating edge and shadow treatment
- **AND** the panel remains within the existing viewport bounds without horizontal page overflow
- **AND** chips wrap and choices scroll with the existing native touch targets
- **AND** no new backdrop, modal behaviour or placement mechanism is introduced

#### Scenario: Change the host theme

- **WHEN** the host switches between light and dark themes with the filter open
- **THEN** the outer panel's edge and shadow follow the native dropdown treatment for that theme
- **AND** the existing filter state, mounted input, focus and caret are retained
- **AND** opening the condition menu does not apply a second shadow to the inner selector or change
  the native condition menu's appearance

#### Scenario: Preserve filtering and dismissal

- **WHEN** the user selects or removes labels, clears the filter, opens its condition menu or
  dismisses the picker
- **THEN** the existing filtering, focus and inner-before-outer Escape behaviour remain unchanged
- **AND** styling introduces no additional data reads, writes or session operations
