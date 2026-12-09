# Design

## Context

See `proposal.md` for motivation. List rendering is retained inside `src/panel/board-view.ts`. It
mounts both `mountActivity` and a separate circular `mountChangeIndicator`/session button
arrangement. CSS hides the ordinary activity control, goal and linear progress in List.

At widths up to 640px, CSS hides all labels. A separate 20rem container fallback moves actions below
the name. `area-badges.ts` already folds an ordered prefix into passive `+N`, observing its
allocated width and typography. Commit `3dedd0d` and the label-capacity test protect against
content-dependent track sizing feeding back into measurement.

The revised static counts mockup passed narrow geometry checks only. It did not test the combined
application or the label placement proposed here.

## Goals / Non-Goals

**Goals:** retain per-row completion and session navigation with native/default presentation, and
make spare label space useful without adding a parallel layout system.

**Non-Goals:** removing completion, copying a host ring, adding activity borders, changing session
selection/priority, changing Board cards or enabling Work Status.

## Decisions

### Use exact text in the existing Change target

Show `completed of total` with expanded accessible task meaning, or `No tasks`. Keep it within the
name's Change-opening target, below the name at up to 640px and inline above it. Only the name
truncates; counts can wrap at exceptional text sizes. Preserve stale/unavailable disclosures rather
than substituting zero counts after a read failure.

The native SDK has linear progress but no determinate ring. A linear caption, percentage and track
cost more row space. Plain text removes the List drawing without importing host internals or adding
dependencies. It loses the ring's proportional scan and can consume more text width; this is the
accepted exploration direction, not a claim that text is always more compact.

### Reuse the existing activity control

Expose and place the existing SDK-backed `mountActivity` control at List's left rather than mounting
another button around a ring. Keep its play/pause/filled-square icons, accessible session identity,
tooltip and native size. Preserve inert passive alignment when no qualifying activity exists and no
session controls for archived items. Keep `observeActivity` selection and urgency unchanged.

Remove only the redundant List ring/session rendering path. `status-controller.ts` still uses the
shared indicator; do not delete it or change the disabled Work Status surface. Keep Board rendering
and its existing native linear progress unchanged.

### Allocate labels with intrinsic tracks, not visible badge content

Retain the existing 20rem protective action-row fallback. When it activates, allocate the lower row
as a remaining-space label track and max-content actions. A small retained layout wrapper is
acceptable if it keeps the label and action handles mounted; it must not introduce another renderer.
Do not add a 311px exception. Above the fallback, retain bounded label allocation so the title keeps
priority and changing hidden badges cannot resize the track.

Remove the blanket 640px label hide. Keep the justified name/count stacking and secondary-workflow
visibility policy at that boundary. Primary actions and exact completion take precedence when space
is exhausted; the preview remains optional. On archived rows, do not reserve a missing action
column.

### Extend the retained folding helper only at its smallest boundary

Keep metadata order, whole-badge measurement, exact passive `+N` text, retained handles and existing
resize/font scheduling. Add a List-specific tiny-allocation policy: if the complete count cannot
fit, show no preview until independent available width returns. Keep the measured allocation
independent of this visibility, so suppression cannot cause a self-sustaining zero-width state. No
additional ResizeObserver, polling or board read is needed.

Do not turn `+N` into a menu. Change already exposes every label and remains the accessible route
when the optional preview yields. Keep Board-card and detail rules unchanged.

## Risks / Trade-offs

- Counts and a native activity button can use more width than the ring slot: stack counts at compact
  widths and retain action wrapping, rather than shrink targets or hide completion.
- More row height on fine pointers is possible: verify real List geometry instead of importing the
  static preview's measurements as acceptance evidence.
- Intrinsic labels can reintroduce measurement feedback: keep bounded, parent-defined capacity and
  extend the existing label-capacity regression test.
- Labels can have no usable width: yield the full optional preview, not a clipped count; verify
  restoration and full detail access.
- Existing specs require rings and hide second-row labels: this change explicitly replaces those
  requirements. The prior baseline is synced without applying these new behaviours to main specs.

## Migration Plan

No data, preference, session or CLI migration. Implement against the synced List/filter baseline.
Coordinate shared workflow trigger appearance with `simplify-responsive-toolbar` without duplicating
its icon/menu work. Revert List-specific rendering and sizing to roll back; leave shared activity
and Work Status helpers intact.

Use existing `test/panel.test.mjs` activity, List, label-overflow and refresh/focus cases. No new
test file/helper or service/CLI seam is planned. For visible acceptance use the loopback development
host under `AGENTS.md`, not real session launches or the installed host.
