# Spec Delta

## MODIFIED Requirements

### Requirement: The project page defers authoring controls

The project page SHALL mount neither inert authoring placeholders nor active authoring controls
while the shared Project authoring release flag is false, including in 1.3.0. The board's
project-name chevron and read-only Config/Specs tabs SHALL remain available. The authoring-only
config-presence read SHALL not run while those controls are hidden.

#### Scenario: Inspect Project with authoring hidden

- **WHEN** the user opens Project with the Project authoring release flag false
- **THEN** read-only documents remain available without an authoring button or menu
- **AND** opening or refreshing Project issues no config-presence read
