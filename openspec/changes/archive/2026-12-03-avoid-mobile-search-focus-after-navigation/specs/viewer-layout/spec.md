# Spec Delta

## ADDED Requirements

### Requirement: Touch navigation returns focus without entering Search

On a touch device, successful deletion and Back from a Change view with no available return card
SHALL focus the existing Project and specs control instead of Search changes. Touch SHALL mean a
host-reported coarse pointer or phone. Without a device report, existing focus behaviour SHALL
remain unchanged.

#### Scenario: Delete on a touch device

- **WHEN** a user confirms deletion and the board returns on a touch device
- **THEN** focus moves to Project and specs without focusing Search
- **AND** the originating board's search text and normal post-delete refresh remain unchanged

#### Scenario: Back when the card has left the board

- **WHEN** a touch user leaves Change and its card is no longer available
- **THEN** focus moves to Project and specs instead of Search

#### Scenario: Return to an available card

- **WHEN** the return card remains available
- **THEN** Back restores that card's focus on touch and non-touch devices

#### Scenario: Fine pointer or absent report

- **WHEN** deletion succeeds or Back has no available card on a fine-pointer device or without a
  device report
- **THEN** Search receives focus as before

#### Scenario: Intentionally search

- **WHEN** a touch user activates Search directly
- **THEN** it receives focus and accepts input normally
