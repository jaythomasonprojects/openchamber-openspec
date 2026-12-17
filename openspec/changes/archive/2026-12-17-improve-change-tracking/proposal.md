# Proposal

## Why

Work Status resolves only the open chat's first linked change, and the main panel's disabled idle
activity button cannot establish a missing link. Users need to track a change before work starts or
adopt work already running in the current chat, then monitor and act on all of that chat's linked
changes.

## What Changes

Target **1.6.0**, retaining the improvement classification.

- Show every explicitly linked active change in the current chat, once per change. Switching chats
  replaces the list; other chats and worktrees do not contribute rows. Remove worktree-name
  inference.
- Replace the main panel's disabled idle activity button with **Track**, linking the change to the
  current existing chat without composing, sending or starting work. Current-chat workflow
  preparation creates the same link after the host accepts the unsent draft; discarding the draft
  leaves the link in place. Preserve automatic linking for new destinations and existing
  active-session navigation. Use a neutral chain-link icon, named and tooltipped **Track in this
  chat**.
- Add **Untrack in this chat** to the shared change More menu, including Work Status. Remove only
  the current chat's link, leaving other chats' links untouched.
- Use compact borderless Work Status rows without labels or per-change containers: passive
  session-status icon, clickable change name, one labelled primary workflow and one **More**
  trigger, with a slim progress bar underneath. Omit visible task counts and tracked-count captions;
  retain accessible exact progress. No per-change expansion or separate Open button.
- Reveal the initial Work Status rows, applicable workflows and meaningful progress together. Retain
  already-rendered rows during refresh. Keep native workflow buttons fully visible when they fit and
  individually reachable through the row's action strip when they do not.
- Put compact New change, Open board and Refresh icon controls in the section body's footer. Use SDK
  defaults and keep full touch targets.
- Put alternate destinations, secondary workflows and Untrack under Work Status's single **More**
  host popover, which opens as a native bottom sheet on mobile. Main-panel split buttons and the
  custom Labels filter are outside this layout change.
- Keep activity live during ordinary chat work. Refresh change data on current-chat context, link
  changes, explicit Refresh and completed turns, without polling or board-wide prefetch.
- Restore the Work Status contribution and release flag as part of reviewed 1.6.0 implementation and
  acceptance, not merely because its target version is reached.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Current-chat multiple-change membership, borderless workflow/progress
  rows, passive activity, body-footer utilities, host popovers, scoped reads and navigation.
- `session-activity`: Prompt-free chain-link Track, current-chat Untrack and ordinary-chat activity
  continuity.
- `change-list-view`: Actionable Track in the main List activity slot, preserving active-session
  navigation and accessible progress.
- `change-workflows`: Allow the non-workflow Untrack entry in More even without secondary workflows;
  preserve existing workflow availability and destinations.

## Impact

Panel tracking, activity, shared row/action presentation, workflow dispatch, scoped data reads, the
private summaries service, Work Status contribution, generated bundles and existing panel/service
tests are affected. Update the README during implementation. Extend the existing summaries request
with an optional explicit change selection so Work Status reads planning summaries only for tracked
active changes; preserve the main board's all-change request, existing output and CLI calls. Reuse
the normal skills read. The counts-only Work Status read restriction is superseded.

Require OpenChamber 2.9.0 or later and pin the SDK and Development host to 2.9.0 for
installation-owned unlinking. New tracking items use stable per-change URLs and identifiers.
Pre-existing link formats are outside tracking and remain untouched, without compatibility or
migration.

No separate tracking database, saved manual list, session picker, cross-chat/worktree aggregation,
polling or new CLI output is planned. The separate `refine-session-status-button` change and
main-panel menu migration remain outside this revision.
