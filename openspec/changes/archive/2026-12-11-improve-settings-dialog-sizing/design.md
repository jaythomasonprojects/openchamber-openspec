# Design

## Context

See `proposal.md` for motivation. `mountSettings` creates a browser-native dialog in
`src/panel/settings-view.ts`. The shared non-detail rule in `panel/index.html` fixes its outer width
at 440px. Workflow columns use an intrinsic 11rem minimum; About fields use the shared 260px
minimum. The SDK 2.7.3 exports no modal component or default modal width.

A Settings-only decision is needed because content sizing, grid intrinsic widths and viewport bounds
interact. The previous 520px experiment was a DOM-only probe, not deployed acceptance.

## Goals / Non-Goals

**Goals:** make the native dialog content-sized within the agreed bounds while retaining controls
and the existing lifecycle.

**Non-Goals:** replacing the dialog, changing every modal, updating SDK/CLI versions, changing
workflow configuration or fixing the unconfirmed update warning.

## Decisions

### Override only Settings with a content-sized width and maximum

Use a scoped `.settings-dialog` sizing rule with content-based width, a 520px outer maximum and the
existing viewport-minus-32px constraint. Retain border-box sizing and existing padding. The ceiling
is not a minimum or forced width.

Removing the shared width without a bound lets long content grow too far. Changing the shared 440px
rule would alter unrelated dialogs. A forced 520px width is simpler syntactically but does not meet
the user's content-sizing preference.

### Keep native flow and existing controls

Retain workflow auto-fit columns and the stacked About fields. At the cap, 486px remains after the
existing padding and border, enough for two 11rem columns at a 20px root. Do not compress SDK
control metrics to fit more columns. Keep modal centring, keyboard compensation, scrolling and
Close/Escape handling unchanged.

There is no upstream sizing workaround to maintain: the SDK has no modal surface to adopt. Use the
browser rather than introducing another modal implementation.

### Verify through the existing panel seam

Extend Settings geometry coverage in `test/panel.test.mjs`, alongside
`Settings workflow checkboxes lock core` and `Settings About uses disabled fields`. Check widths,
workflow columns, stacked About, focus and other-dialog isolation through the fake SDK host. No
service, CLI, new helper or separate test file is needed.

## Risks / Trade-offs

- Intrinsic width can change with content or fonts: enforce the outer ceiling and viewport bound,
  and check native controls with reference and enlarged text.
- A scoped selector can accidentally lose to the shared dialog rule: inspect applied geometry in the
  existing panel tests rather than asserting CSS text alone.
- Longer content still makes Settings tall: retain existing vertical scrolling rather than invent a
  second content scroller.

## Migration Plan

No data or preference migration. Build and update the panel bundle only when implementation is
requested. Verify visible behaviour on the loopback development host under `AGENTS.md`; do not use
the installed host as a disposable test target. Reverting the scoped styling restores prior sizing.
