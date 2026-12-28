# Spec Delta

## MODIFIED Requirements

### Requirement: Work Status reuses per-change workflow semantics

Work Status rows SHALL use the same stage/profile availability, exact captions, primary selection,
secondary workflow order and destination rules as the main List. Current-chat actions SHALL prepare
unsent drafts and track through the same owned operation as Track in this chat; only explicit New
chat or Apply's New worktree SHALL create sessions. Shared context, pending, partial-outcome and
no-automatic-retry safeguards SHALL apply. Refresh SHALL preserve dispatched launch outcomes.

#### Scenario: Work Status menu presentation

- **WHEN** the user opens More in Work Status
- **THEN** one host popover lists the primary workflow's New chat, then New worktree for Apply only
- **AND** destination labels name the workflow, for example `Apply in new chat`
- **AND** applicable secondary workflows follow in their existing order and destination groups
- **AND** applicable `Untrack in this chat` is the final, separate non-workflow entry
- **AND** the main panel retains its split buttons and separate More choices

#### Scenario: Prepare Apply from Work Status

- **WHEN** a ready current-chat Work Status row offers Apply and the user selects its main action
- **THEN** the normal named workflow prompt replaces the current composer draft, editable and unsent
- **AND** the existing exact link is retained without attaching a composer chip or sending
- **AND** no session/worktree is created or task completed merely by composition

#### Scenario: Choose an explicit destination

- **WHEN** the user chooses New chat or Apply's New worktree from Work Status's More menu
- **THEN** the normal workflow launch targets the originating project and checkout as applicable
- **AND** its automatic change link, first-message submission, guarded navigation and partial or
  uncertain outcome handling match the main panel
- **AND** the host popover selection is validated in its originating context and dispatched at most
  once, rather than trusting a child frame's captured data as current authority

#### Scenario: Change state or chat changes before dispatch

- **WHEN** the stage, availability, current chat or planning context changes after a row renders
- **THEN** its obsolete workflow action is not composed or launched into the replacement context

#### Scenario: Launch outcome arrives during Refresh in the original context

- **WHEN** a dispatched Work Status launch returns or fails during an existing Refresh and the
  originating scope and chat survive
- **THEN** after Refresh confirms the originating scope, confirmed successful submission opens
  the destination once, or an actionable partial or uncertain outcome is reported once with known
  resource identifiers
- **AND** completion clears pending state without an extra read, automatic retry or duplicate host
  confirmation

#### Scenario: The original launch context does not survive

- **WHEN** a read discovers the originating root or planning target was replaced, or the user leaves
  the originating chat even if they later return to it
- **THEN** the obsolete launch outcome does not navigate or issue extension feedback in the
  replacement context
- **AND** the obsolete launch does not leave an action pending in the current context
