# Design

## Context

`src/service/openspec.ts` already distinguishes an absent `openspec` path from a present one when
returning `NO_OPENSPEC_ROOT`. In `src/panel/controller.ts`, `loadBoard()` handles the absent result
before the generic toast branch. A present result reaches that generic branch; the browser fixture
`__noRoot(true)` pins that behaviour. `src/panel/board-view.ts` only receives `canSetup` for its
inline setup banner. Work Status has a separate reader and a separate toast path for a present
root failure; its absent branch is already quiet.

## Goals / Non-Goals

- Reuse the existing setup classification and Board banner. Keep setup availability independent of
  the diagnostic text.
- Do not change root discovery, setup commands, polling, or general read-error policy.

## Decisions

- Handle only the present `NO_OPENSPEC_ROOT` case at the Board listing-error seam. Pass its guarded
  diagnostic to the existing banner slot, use error styling, and give Refresh as the retry path.
  Use the available service reason; if it only reports failure to resolve a project, explain that
  an `openspec` path exists but cannot be used. Do not guess whether the file, link or target is at
  fault. Suppressing every read toast, or inspecting the filesystem in the panel, would lose
  useful errors or duplicate service logic.
- Clear the setup diagnostic on context replacement or a successful listing. Keep the existing
  absent-state invalidation and stale-result guards; a read failure does not authorise a write
  through a previously retained scope.
- Identify the origin of toast requests with Board-only, Work Status-only and both-mounted paths.
  This change targets the Board's duplicate channel. Record any independent Work Status feedback
  separately so useful standalone errors are preserved; do not synchronise or silence toasts
  across frames.

## Risks / Trade-offs

- A generic CLI failure could be mistaken for broken setup → Use the structured classification,
  not matching on diagnostic text; exercise an unrelated listing error too.
- A previous project's alert could remain visible → Exercise context replacement and successful
  recovery through the ordinary Refresh path.
