# Spec Delta

## MODIFIED Requirements

### Requirement: Labels edit in place as chips

For an active change, the outlined `Labels` box SHALL show vertically centred, removable chips, the
mounted `Add label` input and matching suggestions in one inline editor. There SHALL be no separate
reveal button or Save/Cancel buttons. Focus leaving the composite SHALL submit a changed draft
through the existing scoped metadata save. Moving focus within the composite SHALL NOT submit it.
Escape SHALL cancel the draft without saving.

#### Scenario: Apply the labels edit in place as chips constraints

- **WHEN** the user activates Labels on an active change
- **THEN** suggestions show matching labels from loaded active and archived changes that the draft
  does not already contain
- **AND** chips have visible removal controls and the Add label input uses normal SDK field padding
  on its own full-width row
- **AND** only the input row's height changes on reveal or collapse; chip layout and the field label
  remain stable

The row SHALL be visible when editing, when its input contains text or when the box has no chips.
With chips and an empty draft outside editing, it SHALL collapse to zero height with clipped
overflow, while its input stays mounted in the native tab order. Save, Escape and unchanged blur
SHALL collapse an empty row again when chips remain.

#### Scenario: Preserve a focused Remove control

- **WHEN** the user tabs to a chip's Remove button without starting input editing
- **AND** an activity or ordinary metadata render leaves the labels and disabled state unchanged
- **THEN** the same Remove button stays mounted and focused
- **AND** using it removes that chip from the draft without writing metadata

#### Scenario: Reveal with touch or keyboard

- **WHEN** a change has labels and an empty draft outside editing
- **THEN** the Add label row is collapsed but its input remains in the tab order
- **WHEN** the user taps the box outside a button or tabs to that input
- **THEN** the row expands with the caret focused, without replacing the field or shifting the chips

#### Scenario: Cancel and resume adding

- **WHEN** the user presses Escape while editing labels
- **THEN** edits are discarded without a metadata request and the empty row collapses if chips
  remain
- **AND** focus returns to the mounted input
- **WHEN** the user types into that restored input or focuses it afresh
- **THEN** the row expands before accepting the draft

#### Scenario: Add a suggested label

- **WHEN** the user chooses `backend` from the suggestions
- **THEN** `backend` is added to the draft without closing the editor or saving
- **WHEN** focus leaves the composite
- **THEN** the confirmed label shows in the Change view and on the card after saving

#### Scenario: Create a new label

- **WHEN** the user types `billing`, which no change uses
- **THEN** the editor offers Add below matching suggestions
- **AND** selecting Add or pressing Enter in the input adds `billing` to the draft without saving

#### Scenario: Move focus within the editor

- **WHEN** focus moves between the input, chip removal controls and suggestions
- **THEN** editing continues and no save is requested

#### Scenario: Save once for the active change

- **WHEN** focus leaves a changed draft for the same editable active change
- **THEN** the existing scoped label save is requested once and focus stays at its destination
- **AND** further focus changes while the request is pending do not submit another write
- **WHEN** the user leaves an unchanged draft or a project, root, planning target or active change
  no longer matches the draft's context
- **THEN** no metadata is written and no edit is applied to a replacement change

### Requirement: Metadata uses stacked SDK fields

Goal and Labels SHALL use the same SDK field labels, typography, padding, radius and control sizes
as New change.

#### Scenario: Apply the metadata uses stacked SDK fields constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Each label SHALL sit above its field, with the standard small ghost wand button at the right end of
that label row. There SHALL be no shared label column or property grid, no compacted icon buttons
and no normal-field metric overrides.

Goal SHALL use the SDK textarea itself, with content sizing and its focus-only spare row. Labels
SHALL use one inline SDK-styled composite around the editable chips and normal SDK Add label input,
with no second inner frame. Save confirmations, unconfirmed saves, generation failures and other
operational feedback SHALL use host-native toasts, with errors persistent until dismissed and
success/info timed.

#### Scenario: Show an editing error

- **WHEN** a metadata save or generation fails at a narrow width
- **THEN** a host-native error toast shows the failure, without a field warning
- **AND** chip editing has no visible Enter/Escape instruction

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
