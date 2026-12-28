# Design

## Context

`src/panel/worktree.ts` resolves the checkout to a registered project for Work Status, activity
tracking and workflow launches. OpenChamber's SDK workspace subscription contract limits each
frame to 32 subscriptions and treats only `ready` snapshots as complete. `inspectChatDestination`
currently starts all fallback worktree reads via `Promise.all`. With 105 loading reads, that creates
105 subscription attempts before any can settle.

## Goals / Non-Goals

- Limit each discovery to one temporary worktree subscription at a time through the existing
  `ready` helper. Keep the exact-root lookup and the later worktree and session collision checks.
- Keep the existing per-read error, timeout and unsubscribe behavior. No new caches, retries,
  concurrency settings or dependencies.

## Decisions

When no project root matches, await each project's worktree snapshot and record matching projects.
Walk the full list on success to detect duplicate ownership and propagate any failed or timed-out
read. A first-match search cannot establish uniqueness. A parallel batch would need a capacity
policy for a frame that also holds subscriptions for other work.

Extend the existing panel fake host with per-project worktree snapshots and the SDK frame limit.
Exercise the Work Status surface with loading snapshots that become ready. Use the existing workflow
launch seam to verify rejection when a later project makes ownership ambiguous or uncertain.

## Risks / Trade-offs

Warm snapshots require no subscriptions, but serial reads still pay for a host round trip per
project. Document a before/after comparison with ready snapshots and representative worktree
payloads over the local fake SDK bridge. This does not estimate latency on a live host or when
many project lists have to hydrate.

### Warm lookup measurement

The Windows Chromium fixture ran the original and rebuilt Work Status bundles in one browser,
alternating their order. Each workspace had three ready worktrees per project, with the selected
checkout in the last project. For each size, discard five warm-up pairs and measure 30 lookups per
bundle with `performance.now()`, from the fake host receiving the project-list request to receiving
the owning project's session subscription. All samples inspected every project and opened no
temporary worktree subscription.

| Registered projects | Median before → after | p95 before → after |
| --- | --- | --- |
| 25 | 1.0 → 1.1 ms | 2.0 → 2.2 ms |
| 105 | 4.6 → 5.3 ms | 5.1 → 5.8 ms |
| 250 | 9.4 → 10.3 ms | 15.8 → 13.0 ms |

The fixture includes browser message delivery and snapshot processing but excludes startup, real
host load, network latency, and worktree hydration. The tail measurements vary with browser
scheduling. Serial inspection can take longer when several cold snapshots have to settle.
