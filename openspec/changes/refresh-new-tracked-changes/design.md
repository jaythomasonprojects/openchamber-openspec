# Design

## Context

`src/panel/status-controller.ts` reacts to `onSessions` by calling `trackedChanges` in `src/panel/tracked-change.ts`, which intersects exact current-chat links with the listing. The SDK subscription provides initial and changed snapshots with directory-specific coverage and extension-owned items. An exact link that is absent from the cached listing cannot change the intersected membership.

## Goals / Non-Goals

**Goals:** Detect new links without treating an item or stale list as authority to display a change.

**Non-Goals:** Add a Board-to-Status event, host operation, polling, or another data path.

## Decisions

- Derive deduplicated exact change IDs from the covered current-chat session using the same identity checks as `trackedChanges`. Let the existing listing intersection keep listing order and remain the sole source of active membership and selected summary requests.
- Compare the new exact IDs against the preceding covered baseline for the same scope and the cached listing. Seed the baseline from the covered snapshot used by the first scoped read; update it when accepting covered snapshots, before queuing. Unknown coverage is not an empty baseline. Forget the baseline on scope replacement, including same-root planning replacement and chat changes.
- Send the addition signal through `queueRead` alongside the existing selected-membership and coverage triggers. A newly observed link that still is not listed gets one look; a duplicate or unchanged link does not retrigger. Prefer this to a special create event because the existing session stream covers manual and workflow links using the same identity.

## Risks / Trade-offs

- A qualifying link event during a held read can use its existing single follow-up. Do not add overlap, a second scheduler, or unlinked summary hydration.
- The Work Status row layout and empty-text deltas amend presentation only. `preserve-launch-results-during-refresh` must tolerate this read trigger without coupling it to launch completion or adding outcome-driven reads.
