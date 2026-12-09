# Design

## Context

See `proposal.md` for motivation and the `board-filtering` delta for behaviour.

`src/panel/label-filter.ts` explicitly focuses the input on opening, selecting, removing and
clearing. Its pointer handling preserves focus during selector-button activation, and its deferred
focus-out check closes the picker if focus leaves the retained boundary. Simply deleting all focus
calls would leave keyboard activation vulnerable when a focused choice or chip is removed.

`src/panel/label-selector.ts` owns retained input/chip/choice DOM but not the filter's focus policy.
`src/panel/metadata-view.ts` uses that selector with its own editing and blur-save lifecycle, which
must remain unchanged.

The pinned SDK's `dist/ui/select.js` focuses its listbox on opening. Its private `dist/ui/popup.js`
closes on every window resize and captured scroll outside the popup. The public select API,
documented in `node_modules/@openchamber/sdk/API.md`, has no dismissal-policy option. These are
verified upstream behaviours; their involvement in the reported Android event sequence is not yet
verified. No live-device reproduction has been performed for this proposal.

## Goals / Non-Goals

**Goals:** Keep focus policy local to filtering, retain accessible keyboard operation, and
distinguish the confirmed forced-focus defect from the condition-menu dismissal before choosing its
correction.

**Non-Goals:** Shared-selector redesign, metadata-editor focus changes, device-specific focus modes,
new host calls, custom dropdowns, broad keyboard-layout changes or an automatic SDK upgrade.

## Decisions

### Preserve focus instead of automatically entering search

Opening retains focus on Labels. Clear retains focus on its button. Selection and removal preserve
the currently focused element when it remains connected, including the input when the user is
already typing. If the focused control is removed, focus the stable condition trigger before the
deferred boundary-dismissal check runs. Do not restore input focus merely because it was used
earlier.

Keep this policy in `label-filter.ts`. Retain existing input-preserving pointer behaviour where it
does not interfere with moving to other controls. Update the focus-out rationale to describe
internal focus retention rather than assuming every activation returns to the input.

Alternatives: dropping focus handling entirely risks dismissal and lost keyboard position; separate
touch/desktop policies add branching without serving the requested interaction. A general focus
manager is unnecessary for this one boundary.

### Diagnose the condition transition before choosing its correction

Exercise the exact sequence: explicitly focus search, open the condition select, then observe input
blur, listbox focus, keyboard dismissal, frame resize/scroll and both controls' expanded state.
Distinguish SDK popup closure from outer-picker boundary dismissal. A resize dispatched in the fake
host can demonstrate SDK behaviour but does not prove the Android cause.

Keep the SDK select initially. If the cause is local focus or boundary handling, correct that
handling and pin the reproduced sequence at the existing panel seam. If the cause requires an SDK
change, dependency upgrade or replacement control, stop and present the evidence and smallest
candidate for approval before extending scope; record the chosen correction in this design and its
task before implementing it. The condition-menu acceptance criterion stays unmet until verified.

Do not patch `node_modules`, suppress global resize/scroll events, introduce timing guesses, or
automatically reopen a menu. These approaches mask lifecycle errors and can fight deliberate
dismissal.

### Verify at the existing panel seam and on Android

Extend `test/panel.test.mjs`, retaining its fake SDK host and the existing filtering cases. Replace
assertions that require forced input focus with assertions for opt-in search, retained typing focus,
stable fallback after keyboard activation, inside interaction and correct outside/Escape dismissal.
Keep the shared metadata editor's existing regression coverage unchanged.

Use the loopback development host procedure in `AGENTS.md` for visible-behaviour verification.
Android keyboard-transition acceptance requires an actual device or user confirmation; a narrow
touch viewport alone is not evidence. No new test file, helper or service seam is needed.

## Risks / Trade-offs

- Removing a focused option can leave focus on the body and dismiss the picker: use the existing
  stable condition control as the non-text fallback and verify Enter/Space activation.
- Desktop users lose automatic search entry: normal Tab navigation and explicit input activation
  remain; this is the intended shared policy.
- The SDK may own the condition-menu defect: keep an explicit diagnosis/approval gate rather than
  silently treating reduced autofocus as a complete fix.
- Parallel badge and toolbar changes touch nearby controls: limit this change to focus/dismissal
  behaviour and preserve their layout and presentation.

## Migration Plan

No stored-state or protocol migration is required. Rebuild the tracked panel bundle after source
changes; installation does not build it. Verify the candidate before including it in `1.5.0`.
Rollback is reverting this change's source and rebuilt bundle, with no filter data to migrate.
