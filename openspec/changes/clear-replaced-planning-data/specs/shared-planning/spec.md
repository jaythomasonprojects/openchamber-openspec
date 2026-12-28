# Spec Delta

## ADDED Requirements

### Requirement: Return to Board when Refresh discovers replacement planning

When Refresh establishes a replacement planning target, the panel SHALL return to Board and discard
previous-target cards, selected detail and availability before showing the new scope.

#### Scenario: The replacement lists the same change ID

- **WHEN** Refresh discovers a replacement planning target listing the ID of the open Change
- **THEN** the panel returns to Board without the old cards or detail, including while summaries are
  pending and if that change's summary or the entire batch fails
- **AND** metadata from the previous scope cannot be edited or written to the replacement
- **AND** after a successful Refresh and reopening the replacement Change, editing its labels starts
  from the replacement's own labels and saves once to that target

#### Scenario: Refresh keeps the same planning target

- **WHEN** Refresh confirms the same planning target and the open Change is still listed
- **THEN** the selected detail stays open and existing retained-display and Refresh behavior still
  applies
