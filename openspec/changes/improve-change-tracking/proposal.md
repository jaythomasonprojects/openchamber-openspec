# Proposal

## Why

Work Status shows only the open chat's first linked change, even when several chats in the same
checkout are working on different OpenSpec changes. This makes the glance view incomplete and causes
board activity navigation to replace one tracked row with another.

## What Changes

Target 1.6.0, not the 1.3.0 release candidate. The design and tasks are retained for reassessment,
not approval to implement or re-enable Work Status. Feature-flag work owns disabling the section for
1.3.0; agree its future behaviour before applying this plan.

- Show all session-linked active OpenSpec changes in the selected checkout/worktree, once per
  change, regardless of the open chat.
- Combine linked chats' activity using the existing failed, waiting, running priority.
- Retain the overview through same-checkout chat switches and Refresh; refresh task counts when a
  relevant linked chat finishes a turn.
- Preserve project, exact checkout, OpenSpec root, planning-target and ready-directory-coverage
  checks.
- Include only explicit session links, not unlinked proposals or worktree-name guesses. Keep the
  compact rows, listing-only progress and existing board navigation.
- Add regressions for two chats/two changes, duplicate links, background-chat completion and
  exclusion of other worktrees.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-change-section`: Replace single-chat inference with a checkout-scoped linked-change
  overview, aggregated activity and relevant-session progress refresh.

## Impact

- Changes are confined to panel-side tracking, status control, its display cache and existing
  fake-host panel tests, with the Work Status description in `README.md` updated to match. The
  board's session-link creation semantics remain unchanged.
- No service, database, polling, permissions, dependency upgrade or new CLI command/output is
  required. Cross-worktree aggregation and manual tracking remain out of scope.
- Visible behaviour changes deliberately: changing chats no longer changes the overview; a worktree
  name alone no longer introduces a row. Display-only cached counts become checkout-scoped; legacy
  session-scoped display entries can be ignored without migration.
- The glance view's usefulness remains uncertain. I usually prepare proposals in the main checkout
  and implement in separate worktrees, so its practical value may mainly be proposal tracking.
  Reassess whether to keep, simplify or remove it before implementation. The release target does not
  accept the retained design or expand its scope.
