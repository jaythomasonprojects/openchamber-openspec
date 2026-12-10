# Tasks

## 1. Bounded native Settings

- [x] 1.1 At the existing fake-SDK seam in `test/panel.test.mjs`, extend Settings geometry coverage
      to fail on the 440px forced width; implement Settings-only content sizing capped at 520px and
      viewport-minus-32px, then rebuild the panel and verify the focused case at 311, 390, 720 and
      1000px without changing other dialog widths.
- [x] 1.2 At the same panel seam, extend the existing workflow/About cases for 20px text, stacked
      About fields, Close/Escape and keyboard-aware scrolling; implement any Settings-specific
      adjustment needed and verify the focused cases preserve native controls, focus, workflow
      selection and zero writes on open/resize.

## 2. Combined acceptance

- [x] 2.1 Run the affected existing panel cases in Chromium, Firefox and WebKit at
      reference/enlarged text scales; record commands, geometry and any unavailable browser coverage
      explicitly rather than treating a launch failure as a pass.
- [x] 2.2 Perform the `AGENTS.md` live-host check on the loopback development host with the rebuilt
      extension enabled; verify bounded Settings and unchanged New change/confirmation dialogs
      without saving preferences or creating real sessions.
- [x] 2.3 Before including this change in the 1.5.0 release candidate, run `npm run check`, inspect
      the rebuilt installable panel bundle and working-tree diff, and record the result without
      tagging, pushing or releasing.
