# archived-changes Specification

## Purpose

Keep a project's archived changes on the board as a searchable, read-only record that opens in the
change view, out of the way of active work until the user expands them.

## Requirements

### Requirement: The board lists archived changes in their own section

The board SHALL show an Archived section after Complete, listing every change OpenSpec reports as
archived, with its count in the heading. Archived changes SHALL load with each initial, context and
explicit refresh board load, and at no other time. They SHALL NOT count towards the top bar's change
and task counts, and `Archive all` SHALL NOT target them.

#### Scenario: Load a project with archived changes

- **WHEN** the board loads for a project with one archived change
- **THEN** the collapsed Archived heading shows a count of 1
- **AND** the top bar counts include only active changes

#### Scenario: No archived changes

- **WHEN** the project has no archived changes and the user expands Archived
- **THEN** the section shows `No changes here`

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

### Requirement: Search covers archived changes

The board search SHALL match archived cards by name, goal and labels, as it matches active cards.

#### Scenario: Search for an archived change by label

- **WHEN** the user searches for a label that only an archived change records
- **THEN** the Archived section shows that card and the active sections show no cards

### Requirement: An archived change opens read-only

The change view for an archived change SHALL show its name, an `Archived` stage badge, its goal and
labels as plain values, and a tab for each Markdown document in its archived folder, with `tasks.md`
shown as a document. It SHALL offer no wand, editing, delete, session icon or workflow buttons. Its
bottom bar SHALL show only refresh and its muted absolute refresh date/time.

#### Scenario: Open an archived change

- **WHEN** the user activates an archived card's name
- **THEN** the change view shows the archived change with its documents and no editing or workflow
  controls

### Requirement: Archived documents stay inside the archived folder

Archived document reads SHALL be limited to Markdown files inside the change's folder under the
planning root's `changes/archive/`, for names the latest listing reports as archived. Reads SHALL
follow the same size, containment, rendering and retention rules as active change documents.

#### Scenario: Archived change disappears

- **WHEN** an archived change folder is removed after the board loaded and the user opens it
- **THEN** the change view reports the change as no longer available

### Requirement: An archived listing failure leaves active changes usable

If the archived part of the listing fails or returns unexpected output, a host-native toast SHALL
report the error and the active sections SHALL load and behave normally. Board Refresh SHALL retry
the read, without an Archived error panel or separate retry button.

#### Scenario: Archived listing fails

- **WHEN** the archived listing fails during a board load
- **THEN** active changes still appear in their sections
- **AND** a native toast reports the failure and Board Refresh permits recovery
