# Spec Delta

## ADDED Requirements

### Requirement: Empty tracking text aligns with neighbouring status body text

The `Nothing tracked` text SHALL use the same left inset as the body text of adjacent native Work
Status sections. The alignment SHALL apply to the empty message without shifting tracked rows or
footer controls.

#### Scenario: Compare the empty state in Work Status

- **WHEN** the section shows `Nothing tracked` next to native status sections at desktop and narrow
  touch widths
- **THEN** the message and neighbouring body text start at the same left edge
- **AND** the message remains readable and the footer stays in its existing position
