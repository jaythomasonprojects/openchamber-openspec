# Tasks

Target 1.4.0. Reuse the two pinned keyboard commits in proposal.md, adapting the relevant code to
current dev rather than importing the donor's rc.2 source or bundles wholesale.

## 1. Visible modal region

- [x] 1.1 At `test/panel.test.mjs`'s existing fake SDK host, adapt the donor's full-height keyboard
      regression and confirm New change's actions fall below the visible boundary on current code.
      Integrate one device-layout owner in the main entry and the native modal shell's offset,
      maximum-height and scrolling rules. Verify a 390×844 frame with a 336px keyboard keeps the
      dialogue above y 508, with Create/Cancel reachable and optional-goal/cancellation unchanged.
- [x] 1.2 In the same panel file, reuse the donor's pure layout and browser ordering cases. Confirm
      a naive full-offset mapping fails the already-shrunk/reverse-order cases, then adopt the
      corrected same-width tallest/latest closed-frame calculation and resize recomputation. Verify
      full and partial shrink, resize-before-report and report-before-resize without double lifting
      or introducing timers.
- [x] 1.3 In the same seam, verify smaller closed frames, width changes, mount with the keyboard
      open, report absence and keyboard closing with a retained draft. Implement only the
      corresponding bounded layout/lifecycle handling; confirm pagehide disposes the resize listener
      and New change focus/validation/submission logic is untouched.

## 2. Focused integration

- [x] 2.1 Rebuild the panel; run focused keyboard layout, creation, modal-cancellation and desktop
      dialogue tests. Run targeted lint/format, `npm run typecheck`, `git diff --check` and
      `openspec validate fix-mobile-dialog-keyboard-overlap --strict --no-interactive`. Record
      outcomes and the geometry heuristic/device-emulation limits.
- [ ] 2.2 Integrate the safe-area slice into this same layout owner and verify both changes together
      using existing panel cases: no second keyboard calculation/listener, no extra closed-keyboard
      inset while typing, no inline-editor scrolling sweep and no service/permission/flag changes.

Full acceptance, including `npm run check`, Chromium/Firefox/WebKit, native CI and the loopback
host, is tracked once in `../fix-panel-identity-for-side-by-side-installs/tasks.md`, section 3.
Physical Safari/native-app results must be identified as device evidence, not inferred from the
emulated host.

## Workflow follow-up

- Review implementation, documented host cause and combined acceptance before spec sync/archive.
- Share the device-layout owner with the safe-area change; do not import unrelated fork fixes.
