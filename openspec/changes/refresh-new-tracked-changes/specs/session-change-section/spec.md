# Spec Delta

## MODIFIED Requirements

### Requirement: Refresh on context and finished turns

Reads SHALL occur on mount, current-chat/context replacement, explicit Refresh, current-chat
completed turns and changes to matching link membership or resolved pending coverage. New exact
current-chat links absent from the cached listing SHALL trigger a read. Initial signals SHALL
coalesce, reads SHALL not overlap and at most one refresh SHALL queue. Activity-only updates, other
chats' completions, polling and visibility changes SHALL NOT trigger change-data reads.

#### Scenario: Other session finishes

- **WHEN** another session finishes a turn
- **THEN** this section does not read, even if that chat links to the same change

#### Scenario: Current chat finishes

- **WHEN** the current chat completes an observed turn after ordinary work
- **THEN** the section refreshes listing counts and workflow summaries for its linked active changes
- **AND** the main board is not reloaded

#### Scenario: Membership changes

- **WHEN** the current chat gains or loses a matching change link
- **THEN** the section reconciles membership and required data in that same scoped context
- **AND** a removed link cannot survive through a restored display cache

#### Scenario: Track a change created after Work Status mounted

- **WHEN** the current chat gains an exact link absent from the previous covered snapshot and from
  the section's cached listing
- **THEN** the section queues one normal read without a manual Refresh or a Board reload
- **AND** the change only appears if the fresh active listing includes it, with summaries read only
  for qualifying linked changes

#### Scenario: An absent link does not cause repeated reads

- **WHEN** a newly linked change is absent from the refreshed active listing and subsequent
  snapshots repeat the link, duplicate references or change only activity
- **THEN** that link does not produce a row or trigger another change-data read
- **AND** links from other chats or mismatched scopes do not trigger a read

#### Scenario: Completion during a read

- **WHEN** another eligible refresh signal arrives during a read
- **THEN** at most one follow-up read is queued, with no overlapping reads
