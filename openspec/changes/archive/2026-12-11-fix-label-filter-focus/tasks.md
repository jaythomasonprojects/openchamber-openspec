# Tasks

Use the existing fake-host seam in `test/panel.test.mjs`; do not add a test file or helper. Build
the panel before focused runs, using `--preserve-symlinks` when dependencies are linked. For each
changed behaviour, demonstrate its expected test failure before the fix, then rerun the focused case
after implementation. The diagnosis gate in group 2 is part of this plan, not approval to change
upstream dependencies.

## 1. Opt-in label search

- [x] 1.1 At the existing panel seam, update/add filtering cases for opening, repeated pointer/touch
      selection, removal and Clear without input focus; implement the local focus-policy change in
      `src/panel/label-filter.ts`. Verify the picker stays open, Clear retains its semantics, moving
      to other controls does not refocus search, and explicit typing/Enter selection retains input
      focus and query-reset behaviour. Rebuild and run the focused filtering tests.
- [x] 1.2 At the same panel seam, cover Enter/Space activation of a focused choice or chip that is
      removed; implement the stable condition-trigger focus fallback without changing shared
      metadata editing. Verify repeated keyboard use, inside non-focusable clicks, outside focus,
      Tab-out dismissal and inner-menu-first Escape in the focused panel run; rerun the existing
      metadata-label editing cases.

## 2. Focused-input condition-menu transition

- [x] 2.1 Record the user-assisted actual Android search/type -> Contains while the keyboard is open
      -> Does not contain sequence and the user's `ive tested, its now fixed` response to the
      existing device-check card in `design.md`. State that no instrumented Android blur/focus,
      resize/scroll trace or causal owner was observed; the controlled SDK resize trace establishes
      a mechanism only. Verify the recorded outcome against that exact behavioural objective,
      without substituting headless emulation or inventing device/version details.
- [x] 2.2 Verify the accepted local opt-in/fallback correction against the existing
      `test/panel.test.mjs` regressions and the user's actual Android confirmation: focused-search
      condition activation remains usable, Does not contain applies without input refocus, and
      outside/Tab/Escape dismissal remains correct. Record the existing correction and evidence
      limits in `design.md`. No additional SDK/application fix is indicated by the accepted outcome;
      do not claim a causal diagnosis, an unobserved event trace or a separate new fix. Any future
      SDK/dependency/replacement-control change still needs evidence and approval.

## 3. Integrated acceptance

- [x] 3.1 Rebuild the tracked panel bundle and update/reinstall then Disable/Enable the extension on
      the loopback development host, confirming Enabled. Verify the combined browsing, searching,
      condition, clearing and keyboard flows at desktop and phone widths, and obtain Android
      confirmation that browsing does not summon the keyboard and the focused-input condition menu
      stays usable. Record evidence and any unavailable checks; do not create real sessions or
      worktrees.
- [x] 3.2 Verify the affected panel cases in Chromium, Firefox and WebKit, plus lint, formatting and
      typechecking. Report commands, results and browser/device gaps. Inspect the diff to confirm
      unchanged filter matching, metadata editing, service/protocol/manifest and surrounding layout.

## Workflow follow-up

- Before releasing `1.5.0`, run `npm run check` and retain the three-browser and Android acceptance
  evidence. The version label alone does not authorise a release, tag or push.
