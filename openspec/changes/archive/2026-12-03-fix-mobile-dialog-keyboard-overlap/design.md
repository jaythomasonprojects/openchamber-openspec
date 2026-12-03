# Design

## Context

See proposal.md for Daniel's two keyboard commits. `src/panel.ts` applies theme but not device
metrics. SDK 2.7.3's DOCUMENTATION.md describes `ready.device` as optional form factor, pointer,
insets and keyboard coverage. `panel/index.html` centres native modal dialogues in the full frame.

The contributor records the upstream cause in the pinned host's
`packages/ui/src/lib/guests/useHostDevice.ts`, `apps/MobileWorkspaceDrawer.tsx`,
`apps/mobileNativeChrome.ts` and `styles/mobile.css`: some web frames stay full height, while the
iOS native shell can shrink its drawer and still report the keyboard height. Resize and ready are
separate deliveries. This is evidence from the fork's host investigation, not a claim of a
physical-device check performed while planning.

## Goals / Non-Goals

**Goal:** give the existing dialogue shell the visible-frame bounds without double compensation.

**Non-goals:** a host/SDK patch, operating-system detection, inline Goal/Labels scrolling changes,
focus-policy changes, safe-area footer padding or a new test module.

## Decisions

- Adapt `mountDevice` and its pure layout calculation from `v2/keyboard-insets`, including the
  reverse-order correction. Mount once in `src/panel.ts`, update from the existing ready handler,
  recompute on frame resize and dispose on pagehide. Keep this as the sole device-layout owner used
  by the later safe-area slice.
- Expose remaining keyboard overlap as `--oc-keyboard`. Use actual frame dimensions, not
  screen.height, which also includes unrelated host chrome.
- Retain the donor's same-width tallest/latest keyboard-closed sizes. On a keyboard report, an
  unexplained shrink taking the whole keyboard (within the donor's 2px rounding allowance) counts as
  the host's keyboard resize. A smaller shrink instead uses the latest closed size. Subtract
  observed host shrink and clamp the remaining overlap at zero.
- Recompute on resize even without a new ready snapshot. With no comparable closed size after
  mount/width change, use the full reported overlap and scrollable content. Missing metrics mean no
  inferred offset.
- Use the native `dialog[open]:not(.detail)` shell's inset/max-height rules, retaining its existing
  32px total viewport clearance and making overflow scroll. The shared rule also fits other native
  dialogues without replacing their components. Leave creation/focus/mutation logic alone.
- Do not copy the fork's `.view-scroll` keyboard padding or text-field scrollIntoView sweep; New
  change's modal shell is sufficient for issue #9.

## Risks / Trade-offs

- A non-keyboard layout shrink as large as the keyboard can be misclassified. Preserve the donor's
  bounded heuristic and disclose it rather than claim the frame has authoritative host geometry or
  introduce platform-specific recovery.
- Keyboard-close report ordering can briefly retain a stale offset until the next ready/resize
  update. Do not add timers or polling.
- Tests can emulate geometry and event order, not establish behaviour on every physical device.
  Record that limit in the acceptance evidence.

## Migration Plan

Integrate the relevant fork source and tests into the current main panel, not the fork's planning
folders or rc.2 bundles. Rebuild the panel. No CLI, capability or dependency changes are needed. The
safe-area change builds on this module and must not create a second device listener/offset model.
Reverse both source and rebuilt bundle to revert; no user data is touched.

Use the existing panel test for both the pure layout import and fake-host rendering, as the donor
does. Focused verification precedes combined release acceptance in the panel-identity tasks.
