# Design

## Context

`src/panel/controller.ts` installs the new planning scope after listing, then intersects retained cards and selection with the listed IDs. `resources.setContext` clears scoped resource entries but does not clear the controller's cards or selected model. The rendered metadata callbacks can therefore bind old model values to the new scope. Same-target summary failures intentionally keep last-known cards.

## Goals / Non-Goals

**Goals:** Make the accepted replacement listing a clean boundary for both rendered data and callbacks.

**Non-Goals:** Change CLI scope checks, metadata save/recovery semantics, or Board read scheduling.

## Decisions

- In `loadBoard`, clear prior-target state in the existing `planningReplaced` branch, before installing the new scope or yielding to project/collapse lookup. Retire cards, summary errors and availability, active and archived selection and read state, and scoped archive and skills results. Advance existing selection/read guards and use the established Board return and focus behavior. Audit fields against `invalidate`, but preserve the active listing operation so the replacement uses the listing already obtained.
- Keep `resources.setContext` and the existing scope guards for late completions. Do not special-case labels or change the metadata editor: it should receive only the currently selected target's data. Leave the normal same-target branch and its retained UI behavior intact.

## Risks / Trade-offs

- A reset after the first render or only after successful summaries would still expose old data on held and failed reads. The replacement reset precedes either outcome and leaves the normal replacement loading/error path in charge.
- `overlay-change-label-suggestions` continues to own the editor overlay; `show-unusable-openspec-setup-inline` continues to own unusable-root feedback. This reset does not change their requirements or Work Status state.
