# Tasks

## 1. Put the primary action before More

- [x] 1.1 After Jay explicitly confirms applying the new order, change the combined Work Status
  controls' DOM order and adjust any order-dependent focus reveal. Extend the existing status
  popover and action-strip browser cases in `test/panel.test.mjs`: verify Apply and a non-Apply
  primary come before More visually and in Tab order; verify the 6 px gap and at least
  44 × 44 px touch targets; verify a long name, local panning, resize and first-tap menu opening.
  Rebuild affected bundles and rerun the existing Board and Change More-primary checks as well.
- [x] 1.2 Check a narrow row on the matched development host with keyboard and touch. Verify
  forward and reverse tabbing and the primary button's edge treatment; confirm that the primary
  prepares an unsent draft and More opens without dispatch until selection. Keep the two
  pre-existing Windows test waits outside this change.
