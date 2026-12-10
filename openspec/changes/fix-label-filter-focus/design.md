# Design

## Context

See `proposal.md` for motivation and the `board-filtering` delta for behaviour.

`src/panel/label-filter.ts` owns the filter's opt-in focus policy. Opening retains Labels focus,
Clear retains its button, and selector activation preserves existing typing focus. If an activated
choice or chip disappears, the condition trigger provides a stable non-text fallback before the
deferred focus-out check. That check closes the picker when focus leaves its retained boundary.

`src/panel/label-selector.ts` owns retained input/chip/choice DOM but not the filter's focus policy.
`src/panel/metadata-view.ts` uses that selector with its own editing and blur-save lifecycle, which
must remain unchanged.

The pinned SDK's `dist/ui/select.js` focuses its listbox on opening. Its private `dist/ui/popup.js`
closes on every window resize and captured scroll outside the popup. The public select API,
documented in `node_modules/@openchamber/sdk/API.md`, has no dismissal-policy option. These are
verified upstream behaviours; their involvement in the reported Android event sequence is not
established. An agent-captured Android event trace is unavailable; user-assisted behavioural
acceptance is recorded below.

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

### Verify the condition transition and record causal limits

Verify the exact sequence: explicitly focus and type in search, activate Contains while the Android
keyboard is open, then choose Does not contain without input refocus. Actual user-assisted
confirmation can establish this behavioural outcome. An instrumented blur/focus, keyboard,
resize/scroll and expanded-state trace is not an acceptance prerequisite when unavailable; record
that limit rather than infer a causal owner. An injected resize can demonstrate SDK popup dismissal,
not the Android cause.

Retain the accepted local opt-in/fallback correction and existing SDK select. The existing panel
regressions and actual user outcome are the authorised verification method, not a claim that a
separate SDK fix was necessary or made. If the defect recurs and evidence indicates an SDK change,
dependency upgrade or replacement control, present that evidence and the smallest candidate for
approval before extending scope; record the concrete design/task before implementing it.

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

### User-assisted Android acceptance and evidence limits

On 10 December 2026, the user answered the existing `realAndroidcheckremainingfilterbug` card:
`ive tested, its now fixed`. The card explicitly asked for an actual Android/software-keyboard
check: deliberately focus and type in label search, activate Contains while the keyboard is open,
then choose Does not contain. This is real-device user acceptance of that transition, not desktop or
touch emulation. No device model, Android/browser version or instrumented event sequence was
supplied.

The user's subsequent label-layout/menu correction said `Everything else looks good though`. That
does not withdraw the explicit Android acceptance and does not supply an instrumented trace or
causal diagnosis.

The accepted candidate retains the local opt-in focus/fallback correction in `label-filter.ts` and
the existing SDK select. Panel regressions cover explicit typing, condition selection without input
refocus, inside interaction, outside/Tab dismissal and inner-menu-first Escape. The accepted focus
candidate passed the full check (404 passed, 52 existing feature-gated skips) and the affected
Firefox/WebKit checks (52 passed each). The loopback preview was rebuilt, reinstalled and
Disable/Enable verified as Enabled; combined filtering flows were checked without creating sessions
or worktrees.

The controlled resize trace in `/tmp/opencode/focus-controlled-condition-trace.log` demonstrates SDK
popup dismissal after an injected frame resize, with ordinary and emulated touch pointers. It does
not capture the user's Android blur/focus, keyboard, resize/scroll or expanded-state sequence, and
does not establish the historical Android cause. Behavioural acceptance is complete; causal
attribution between local boundary handling and SDK dismissal remains unproven. The user reports the
candidate fixed, so no additional application correction, dependency change or replacement control
is justified by this evidence.

Tasks 2.1 and 2.2 use the accepted actual-device outcome, existing local correction and panel
regressions as their evidence. They require the causal and instrumentation limits to remain
explicit, not a new test cycle or an invented separate fix. User acceptance does not claim that
unrecorded investigative steps occurred or that SDK resize dismissal caused the original failure.

## Risks / Trade-offs

- Removing a focused option can leave focus on the body and dismiss the picker: use the existing
  stable condition control as the non-text fallback and verify Enter/Space activation.
- Desktop users lose automatic search entry: normal Tab navigation and explicit input activation
  remain; this is the intended shared policy.
- Reduced autofocus alone is not Android acceptance: retain the exact user-assisted transition
  evidence and require evidence/approval before any future SDK or replacement-control change.
- Parallel badge and toolbar changes touch nearby controls: limit this change to focus/dismissal
  behaviour and preserve their layout and presentation.

## Migration Plan

No stored-state or protocol migration is required. Rebuild the tracked panel bundle after source
changes; installation does not build it. Verify the candidate before including it in `1.5.0`.
Rollback is reverting this change's source and rebuilt bundle, with no filter data to migrate.
