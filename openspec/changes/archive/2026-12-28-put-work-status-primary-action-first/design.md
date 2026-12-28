# Design

## Context

The existing spec and `src/panel/primary-action.ts` intentionally place More first. Work Status calls
the primary renderer with `combined: true`; Board uses its split layout and Change has its own
footer. In `panel/status.html`, the action strip is scrollable at constrained widths and has 6 px
spacing plus native edge clearance. The focus reveal logic currently treats the primary as the
trailing control, and defers a menu click if focus-driven scrolling would dismiss that menu.

## Goals / Non-Goals

- Change the order only in the combined Work Status path, pending Jay's explicit apply decision.
- Preserve the same controls, existing menu ownership, workflow availability and guards.

## Decisions

- Mount and reconcile the combined primary and More in the new DOM order. Keep the primary first
  when eligibility changes or a retained row gains either control. CSS ordering would still leave
  keyboard and accessibility order reversed.
- Review the combined strip's trailing clearance and focus reveal against the new trailing More
  button. Base reveal on the actual edge and focused control while keeping local panning and the
  existing menu activation safeguard. Reuse the current CSS gap and coarse-pointer minima.

## Risks / Trade-offs

- The old end-of-strip assumption can clip a focused target or close the menu during first
  activation → Verify Tab and Shift+Tab, a narrowed strip, resize, and first-tap More with a long
  title. Include a non-Apply primary and verify Board and Change order separately.
