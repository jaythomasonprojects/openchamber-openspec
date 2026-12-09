# Tasks

Use the existing fake-host seam in `test/panel.test.mjs`; do not add a test file or helper. Build
the panel before focused runs, using `--preserve-symlinks` when dependencies are linked. For each
changed behaviour, demonstrate its expected test failure before the fix, then rerun the focused case
after implementation. The diagnosis gate in group 2 is part of this plan, not approval to change
upstream dependencies.

## 1. Opt-in label search

- [ ] 1.1 At the existing panel seam, update/add filtering cases for opening, repeated pointer/touch
      selection, removal and Clear without input focus; implement the local focus-policy change in
      `src/panel/label-filter.ts`. Verify the picker stays open, Clear retains its semantics, moving
      to other controls does not refocus search, and explicit typing/Enter selection retains input
      focus and query-reset behaviour. Rebuild and run the focused filtering tests.
- [ ] 1.2 At the same panel seam, cover Enter/Space activation of a focused choice or chip that is
      removed; implement the stable condition-trigger focus fallback without changing shared
      metadata editing. Verify repeated keyboard use, inside non-focusable clicks, outside focus,
      Tab-out dismissal and inner-menu-first Escape in the focused panel run; rerun the existing
      metadata-label editing cases.

## 2. Focused-input condition-menu transition

- [ ] 2.1 Reproduce explicit search focus followed by condition activation on Android, recording the
      blur/focus, keyboard, frame resize/scroll and inner/outer expanded-state sequence. Use the
      loopback development host procedure in `AGENTS.md` and user-assisted device observation where
      needed. Record whether local boundary handling or SDK popup dismissal owns the failure in
      `design.md`. If a dependency, upstream or replacement-control change is needed, obtain
      approval and update its concrete design/task before proceeding. If device access is
      unavailable, record the limitation and leave diagnosis/acceptance incomplete.
- [ ] 2.2 Following the confirmed diagnosis and any required approval, implement the smallest
      correction and add its reproducing regression in `test/panel.test.mjs`. Verify that opening
      the condition menu from focused search remains usable through the reproduced keyboard
      transition, choosing Does not contain applies it without input refocus, and outside/Tab/Escape
      dismissal still works. Record the chosen correction and any upstream limitation in
      `design.md`; do not mark this complete merely because autofocus was removed.

## 3. Integrated acceptance

- [ ] 3.1 Rebuild the tracked panel bundle and update/reinstall then Disable/Enable the extension on
      the loopback development host, confirming Enabled. Verify the combined browsing, searching,
      condition, clearing and keyboard flows at desktop and phone widths, and obtain Android
      confirmation that browsing does not summon the keyboard and the focused-input condition menu
      stays usable. Record evidence and any unavailable checks; do not create real sessions or
      worktrees.
- [ ] 3.2 Verify the affected panel cases in Chromium, Firefox and WebKit, plus lint, formatting and
      typechecking. Report commands, results and browser/device gaps. Inspect the diff to confirm
      unchanged filter matching, metadata editing, service/protocol/manifest and surrounding layout.

## Workflow follow-up

- Before releasing `1.5.0`, run `npm run check` and retain the three-browser and Android acceptance
  evidence. The version label alone does not authorise a release, tag or push.
