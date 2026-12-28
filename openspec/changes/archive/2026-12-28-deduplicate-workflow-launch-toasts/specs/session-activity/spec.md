# Spec Delta

## ADDED Requirements

### Requirement: Confirm tracking actions once

A confirmed Track SHALL rely on OpenChamber's success feedback. A confirmed Untrack SHALL retain
extension success feedback if the host does not confirm it. The extension SHALL preserve distinct
failure and uncertain-outcome feedback for both actions.

#### Scenario: Track succeeds

- **WHEN** the selected change is newly linked to the current chat and the link is confirmed
- **THEN** the host shows one success toast and the extension adds no success toast

#### Scenario: Untrack succeeds

- **WHEN** removal of this extension's matching link from the current chat is confirmed
- **THEN** the user sees one success confirmation, supplied by the extension if the host is silent
