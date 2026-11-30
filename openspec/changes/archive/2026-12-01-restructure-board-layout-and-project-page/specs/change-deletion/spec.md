# Spec Delta

## MODIFIED Requirements

### Requirement: Confirm deletion from change detail

Detail SHALL place a danger-coloured, icon-only trash action, with the accessible name and tooltip
`Delete change`, at the left end of its bottom bar before refresh.

#### Scenario: Apply the confirm deletion from change detail constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

It SHALL be available in every stage for a currently available active change and SHALL NOT appear
for archived changes. Activation SHALL open a labelled confirmation dialogue naming the change and
stating that its planning folder will be permanently removed, without undoing implementation or
deleting main specs. The dialogue SHALL offer Cancel and `Delete`, support keyboard dismissal before
submission and restore focus appropriately. No deletion SHALL occur before confirmation. Pending
confirmation SHALL become invalid when the selected project, root or change is replaced.

#### Scenario: Cancel or confirm

- **WHEN** the user opens the deletion dialogue and cancels or dismisses it
- **THEN** the change and files remain intact and focus returns to the invoking control
- **WHEN** the user explicitly confirms the unchanged target
- **THEN** exactly one deletion attempt starts and repeated confirmation is disabled while pending

#### Scenario: Switch context before confirming

- **WHEN** the selected project, root or change changes while confirmation is open
- **THEN** the old confirmation cannot delete either the old target or the replacement target

#### Scenario: Delete control

- **WHEN** change detail is shown for an active change at any viewport width
- **THEN** delete shows only a red trash icon at the bottom left and has the accessible name
  `Delete change`
