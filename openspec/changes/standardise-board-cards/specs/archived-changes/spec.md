# Spec Delta

## MODIFIED Requirements

### Requirement: Archived cards are read-only

Each archived card SHALL retain the archived name exactly as OpenSpec lists it, its labels and goal
when recorded, and its task completion as `X of Y tasks complete` with a completion bar when tasks
exist. Its visible name and goal SHALL follow the shared maximum two-line title and three-line goal
previews, and its labels SHALL follow the single-line badge and passive `+N` overflow treatment.

#### Scenario: Apply the archived cards are read-only constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Taskless cards SHALL show no task line or bar. Archived cards SHALL show no workflow buttons, `More`
workflow menu or session icon, and SHALL reserve no empty action row. Activating the name SHALL open
the change view for that archived change. The title control's accessible name SHALL retain the full
archived identifier.

Task completion SHALL appear once, in the progress caption. The separate artefact line SHALL show
only incomplete artefact counts and SHALL be omitted when all artefacts are complete or no artefact
information is available, without substituting another task caption.

The label overflow indicator SHALL be non-interactive and non-focusable. Opening the archived change
SHALL expose full names, goals and labels in the read-only detail view. Archived cards SHALL size
naturally, omit absent goal and label rows, and use the same bottom-aligned progress arrangement as
active cards without stretching to equal heights.

#### Scenario: Expand Archived

- **WHEN** the user expands Archived
- **THEN** each card shows the shared name and goal previews, its compact label row when recorded,
  and task completion when tasks exist, with no workflow buttons
- **AND** `1 of 1 tasks complete` appears once for a one-task completed archive

#### Scenario: Inspect a long archived change

- **WHEN** an archived card has a name over two lines, a goal over three lines and labels that
  exceed one row
- **THEN** its previews and overflow counter do not cause the card to grow with those values
- **AND** its full name remains accessible and opens the corresponding read-only detail
- **AND** `+N` indicates the hidden label count without adding a control
- **AND** opening the archived change exposes every full label without adding authoring controls
