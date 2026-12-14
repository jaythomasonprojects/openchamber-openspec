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
  current existing chat without composing, sending or starting work. Preserve automatic workflow
  linking and existing active-session navigation.
- Add **Untrack in this chat** to the shared change More menu, including Work Status. Remove only
  the current chat's link, leaving other chats' links untouched.
- Use the main List row presentation in Work Status without labels: compact passive session-status
  icon, clickable change name, primary workflow, destination menu and More. Remove progress rings
  and visible progress graphics; retain accessible exact task counts.
- Keep activity live during ordinary chat work. Refresh change data on current-chat context, link
  changes, explicit Refresh and completed turns, without polling or board-wide prefetch.
- Restore the Work Status contribution and release flag as part of reviewed 1.6.0 implementation and
  acceptance, not merely because its target version is reached.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Current-chat multiple-change membership, List-style workflow rows,
  passive activity, scoped reads and navigation.
- `session-activity`: Prompt-free Track, current-chat Untrack and ordinary-chat activity continuity.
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

The pinned SDK supports linking the current session but has no public unlink method. Supported
unlinking is a dependency to resolve before implementing Untrack or declaring this feature complete.
Do not invent an SDK API, replace unlinking with a hidden-changes list, or assume a dependency
upgrade is approved.

No separate tracking database, saved manual list, session picker, cross-chat/worktree aggregation,
polling or new CLI output is planned. The separate `refine-session-status-button` change remains
outside this revision.
