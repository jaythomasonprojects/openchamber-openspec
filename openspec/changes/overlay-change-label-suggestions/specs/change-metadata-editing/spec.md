# Spec Delta

## ADDED Requirements

### Requirement: Change label suggestions overlay the artefact tabs

Change detail SHALL display label suggestions in an overlay anchored below its Add label input.
The list SHALL NOT contribute to the height of the editor or move the artefact tabs. The Board
label filter SHALL retain its separate layout and behaviour.

#### Scenario: Open or filter suggestions in Change

- **WHEN** existing suggestions appear or their count changes with the Add label row already visible
- **THEN** the list overlays content below the input and the tabs stay in the same position
- **AND** the input row can still expand or collapse as before, independently of the list

#### Scenario: Reach suggestions at a narrow width

- **WHEN** the change is open at a narrow width with more choices than fit at once
- **THEN** the list stays within the usable panel width and all choices remain reachable
- **AND** a user can Tab to a suggestion and choose it with the keyboard without submitting a save

#### Scenario: Cancel or leave the draft

- **WHEN** the user presses Escape in the editor with suggestions open
- **THEN** the overlay closes, the draft is discarded and focus returns to the mounted input
- **WHEN** the user instead leaves a changed draft by moving focus out of the editor
- **THEN** the overlay closes and the existing scoped save runs once
