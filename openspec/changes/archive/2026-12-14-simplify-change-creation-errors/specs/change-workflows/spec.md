# Spec Delta

## MODIFIED Requirements

### Requirement: Reconcile uncertain creation without blind retries

A failed creation SHALL retain the draft and restore editing with only `Cancel` and `Create` after
pending work settles. The persistent error toast SHALL preserve the original error. Uncertain
outcomes SHALL receive one fresh original-context check and honest feedback, even if checking fails.
Another creation SHALL require explicit intent in the originating context, without automatic retry,
overwrite, inferred success or claimed rollback.

#### Scenario: Creation outcome is unknown

- **WHEN** the creation response is lost after dispatch
- **THEN** the viewer reads one fresh original-context listing without dispatching another creation
- **AND** after that read settles the draft is editable with only Cancel and Create, whether a
  matching change is listed, absent or the read fails
- **AND** the persistent error toast explains that creation was not confirmed and reports the
  check's result without claiming that this attempt created any matching change

#### Scenario: Existing name is rejected

- **WHEN** creation fails because the submitted name already exists
- **THEN** the error toast retains the duplicate-name explanation
- **AND** if that failure is classified as uncertain the internal check still runs once, without
  replacing the useful error with generic uncertainty
- **AND** the settled dialogue retains both entered values and offers only Cancel and Create, with
  editable fields rather than a conditional recovery workflow
- **AND** the existing change is neither modified nor opened automatically

#### Scenario: Known rejection returns directly to editing

- **WHEN** the service reports a known creation rejection before writing
- **THEN** no reconciliation listing or automatic creation retry occurs
- **AND** the persistent error toast shows that rejection and the draft remains editable with only
  Cancel and Create

#### Scenario: Matching change is found after an uncertain outcome

- **WHEN** the fresh original-context listing contains the submitted name
- **THEN** the error toast states that a matching change exists without attributing it to this
  attempt
- **AND** the dialogue returns to editing without inspection controls, navigation or rollback
- **AND** the user can edit the draft and explicitly submit a new attempt

#### Scenario: No matching change is found after an uncertain outcome

- **WHEN** the fresh original-context listing does not contain the submitted name
- **THEN** the error toast reports that no matching change was found without claiming rollback
- **AND** the dialogue returns to editing and makes no additional creation request until the user
  explicitly submits again

#### Scenario: Internal check fails

- **WHEN** the listing used to check an uncertain creation fails
- **THEN** the persistent error toast retains the creation error, explains that the outcome could
  not be checked and advises manual inspection before another attempt
- **AND** the fields and Create become available again in the original context without a Retry read
  action or an unresolved-attempt lockout
- **AND** the failed read does not trigger another automatic listing or creation request

#### Scenario: Repeated activation while pending

- **WHEN** creation or its internal outcome check is pending
- **THEN** another Create activation cannot dispatch a second creation
- **AND** field editing remains disabled until the pending work settles, while Cancel or Escape can
  close the dialogue without claiming to undo the request

#### Scenario: Dismiss and reopen a failed draft

- **WHEN** the user closes a settled failed-creation dialogue using Cancel or Escape and reopens New
  change in the same context
- **THEN** the entered name and goal are retained and editable, with only Cancel and Create
- **AND** reopening alone does not repeat creation or reconciliation

#### Scenario: Retry after editing

- **WHEN** the user edits a failed draft and explicitly activates Create in its originating context
- **THEN** exactly one new creation attempt uses those edited values
- **AND** a repeated identical failure is reported again rather than silently suppressed
- **AND** a confirmed success retains the normal success, dialogue-close and board-refresh behaviour

#### Scenario: Context changes during an uncertain attempt

- **WHEN** the selected project or planning context changes while creation or its check is pending
- **THEN** reconciliation still reads only the original context
- **AND** the original draft cannot be submitted in the replacement context
- **AND** the late result neither opens a matching change nor refreshes the replacement board as
  successful creation
- **AND** feedback identifies the original context when needed, and settled draft handling retains
  the existing context boundary rather than carrying old inputs into a new project
