# Design

## Context

`src/panel/status-controller.ts` passes the same row-readiness predicate to `startWorkflow` for all phases. Its `read` makes every row non-live and clears `ready` before awaiting the listing. `src/panel/workflow-dispatch.ts` already distinguishes preflight from dispatch in its outcome checks, but its final navigation uses the preflight predicate again. The SDK separates `startSession` with navigation preserved from `openSession`; it can return a retained resource even when submission fails.

## Goals / Non-Goals

**Goals:** Keep dispatch authority fresh and completion authority tied to the original context, independent of temporary row readiness.

**Non-Goals:** Change other surfaces' dispatch policies, worktree tracking reconciliation, or the host result contract.

## Decisions

- Keep `currentAction` for preflight, including project/worktree inspection and the scoped active-list check before `startSession`. Do not wait for Refresh to revive an invalid preflight.
- For Work Status post-dispatch outcomes and navigation, let the dispatcher use a separate guard that can await an already-running scoped read. Recheck the captured `BoardScope` and `epoch` after waiting and before effects, including navigation after an awaited toast. A replacement listing or authoritative scope-loss error revokes completion; an A→B→A session switch increments `epoch` and cannot revive the old launch. Do not use the refreshed row's stage or readiness as authority over a side effect already dispatched.
- Use the existing read's settlement and scope checks rather than starting a launch-specific read. An unresolved scope must not authorize navigation. On settlement of the launch or loss of context, release the pending action without waiting for unrelated or queued reads. Keep existing dispatcher outcome messages and leave callers without the Work Status guard on their existing policy.

## Risks / Trade-offs

- A synchronous scope-only check while a listing is held can navigate before discovering a different target. Conversely, checking `ready` after dispatch loses useful feedback when a surviving scope's summaries or skills are unavailable. Check the identity confirmed by the read independently of workflow readiness.
- The active toast delta keeps ordinary success feedback host-owned and distinct outcome warnings extension-owned. Link-triggered refreshes from `refresh-new-tracked-changes` share this same wait and confer no new dispatch authority.
