# Spec Delta

## MODIFIED Requirements

### Requirement: Create a change scaffold from the board

The board SHALL offer `new change` when an OpenSpec context is resolved. It SHALL open a dialogue
asking for a change name and an optional goal. Names SHALL be lowercase letters or digits separated
by single hyphens; invalid input SHALL be reported in the dialogue without a request. Creation SHALL
make only the named scaffold in the originating context, recording the trimmed goal only when
non-empty. Success SHALL close the dialogue and reload the originating board. A draft or attempt
from one context SHALL NOT be submitted in a different context.

#### Scenario: Create a valid change

- **WHEN** the user submits a valid name and goal in the unchanged originating context
- **THEN** one scaffold with that trimmed goal is created, the dialogue closes and the board reloads

#### Scenario: Create without a goal

- **WHEN** the user submits a valid name with an empty or whitespace-only goal in the unchanged
  originating context
- **THEN** one scaffold without a recorded goal is created, the dialogue closes and the board
  reloads

#### Scenario: Reject invalid input

- **WHEN** the name is not hyphen-separated lowercase letters or digits
- **THEN** the dialogue shows the error and no creation request occurs
