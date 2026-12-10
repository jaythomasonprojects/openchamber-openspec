# Tasks

Automated additions use the agreed fake SDK host in `test/panel.test.mjs`. Each implementation task
first demonstrates its regression failing for the expected reason, then implements the behaviour and
passes the focused cases. Build the relevant generated bundles before each run. Use descriptive
`list view`, `list indicator` and `status list rows` test names to select cases. No new test file,
helper or real-CLI seam is planned.

During visual feedback rounds, build and deploy for manual review first. Defer rerunning automated
checks until that round is approved. Pin the approved breakpoint, inset reduction and preserved
native targets, not incidental indicator pixels.

The user approved the compact v2 rows and heading/icons design for implementation
(`approve-implement`, "I think that will do for now."). Task 1.1 includes the toolbar revision;
1.2's preference proof remains complete. Tasks 2.1–2.3 retain unaffected navigation, accessibility,
focus and no-extra-read regressions. Earlier `verification.md` entries describe the earlier
candidate. Task 2.4 records this approval and checks actual-host conformance before Work Status
reuse, without claiming physical-device acceptance or requesting the same design approval again.

The current-source refinement based on `93789c2` is approved, including the user's requested red
filled square stop instead of an alert triangle. Tasks 2.1, 2.3, 2.4, 3.1, 3.2 and 4.1–4.2 are
reopened only for affected runtime/proof. Earlier verification remains historical and is superseded
for taskless tracks, slot geometry and failure shape. No new task, test file or feature is added.

## 1. Presentation choice

- [x] 1.1 Put the native icon-only exclusive Board/List group in the heading at every width. Keep
      search followed by a `.board-label-filter` integration position and paired native icon-only
      momentary Collapse/Expand controls inline at reference scale. Do not mount a disconnected
      filter or duplicate filtering logic; combined integration wires its existing real component.
      At the fake SDK host seam, first demonstrate the revised placement regression, then implement
      joined groups, compact `Search` placeholder with accessible `Search changes`, long identity
      truncation, retained focus and 44px coarse targets at 320/360/640/roomy widths and enlarged
      text. At the fake SDK host seam, pin desktop, phone, tablet and absent-report defaults,
      keyboard selection, a narrow desktop retaining Board, and resize/theme/keyboard updates not
      switching presentation. Pin unchanged search, collapse state, section counts and request
      counts when toggling. Implement the one-time default without another read path. Verify with
      `npm run build:panel` followed by
      `node --test --test-name-pattern='list view' test/panel.test.mjs`.
- [x] 1.2 Add the explicit device-local preference. At the same fake SDK host seam, extend existing
      storage deferral in place and pin restoration, independent device profiles, cross-project
      retention, rapid selections, a late read not replacing a click, and unsupported/invalid/failed
      storage staying usable without an instance fallback. Implement the preference without blocking
      board loading. Update README.md's Board tour with the toggle, defaults and device-local
      choice. Verify the focused `list view` cases after rebuilding and read the tour against the
      implemented behaviour.

## 2. Compact board rows and indicator

- [x] 2.1 Revise the shared static progress/activity indicator. At the fake SDK host seam,
      demonstrate the regression and implement removal of the separate activity/status outline, with
      activity colour only on green play, yellow pause or red filled square stop glyphs and an empty
      idle/unknown centre. Pin independent task progress, zero tasks with a neutral empty track and
      accessible No tasks but no arc/progressbar/percentage, and aligned taskless slots. Retain
      exact accessible counts, activity priority, representative-session navigation, omitted
      goals/separate progress blocks, goal search, exact archived identity, read-only navigation and
      no extra reads. Verify after `npm run build:panel` with
      `node --test --test-name-pattern='list indicator|list view' test/panel.test.mjs`.
- [x] 2.2 Revise responsive labels and workflows. At the same fake SDK host seam, demonstrate the
      regression and implement single-line reference-scale rows, names using remaining space with
      ellipsis, and bounded label measurement with progressive passive `+N` overflow above 640px
      panel width. Pin the boundary: at 640px and below hide the entire label group and More, not
      second-row labels; above it retain native badges and roomy desktop More's accepted appearance.
      Retain stage/profile-aware primary actions and destination dispatch, including compact/phone
      Apply's split control and new-worktree destination, stale/unavailable messages, disabled
      actions, archived rows without actions, and secondary workflows in Change. Keep cards
      unchanged and update the Board tour's narrow-list labels/More trade-off. Verify focused
      `list view` cases after rebuilding, without submitting a real session or worktree.
- [x] 2.3 Revise compact geometry while preserving accessible retained interaction. At the fake SDK
      host seam, demonstrate the regression and implement the approved 32-reference-unit local
      icon-only List slots with native 44×44px coarse minima and user font scaling. Use equal 6-unit
      phone horizontal padding and 4-unit gaps, retaining roomy 12px padding/8px gaps. Pin trailing
      action/archived gutters and active/passive alignment for taskless, idle and waiting/busy rows,
      including long names, and single-line reference-scale phone rows. Retain full accessible
      names, counts/state with tooltips disabled, mounted controls/focus and presentation-switch
      focus transfer. Keep 320px/enlarged-text no-overflow, toolbar wrapping and primary destination
      reachability, with exceptional action wrapping rather than clipping or second-row labels.
      Synchronise viewport checks with iframe resize and reveal retained views for theme assertions.
      Verify focused `list view|list indicator` cases after rebuilding.
- [x] 2.4 Build and update/restart the extension in the loopback development host using AGENTS.md.
      Record the user's approve-implement decision and verify the implemented candidate against the
      approved v2 rows and heading/icons direction: real board/list toggle, single-line compact
      rows, label/More boundary, preserved Apply split control, reduced inset and
      arc-with-coloured-glyph indicator in light/dark desktop/phone layouts, including taskless,
      long-name and busy rows. During feedback, rebuild/deploy before rerunning tests. Verify
      Enabled and served bundle hashes, record actual-host conformance, fake-host exact busy-state
      evidence and unavailable physical-device coverage separately. No redundant design-approval
      round is required, but this task is incomplete without implemented conformance evidence. Stop
      on a materially different design decision. No real busy session, Send or SDK worktree launch
      is authorised.

## 3. Retained Work Status presentation

- [x] 3.1 After task 2.4 records approval and verifies the implemented list candidate, reuse its
      arc-and-coloured-glyph indicator and single-line compact treatment in Work Status without
      changing tracking or release availability. Do not add an activity/status outline or import
      board-button insets over host gutters. At the existing fake SDK host's `?status` frame, add
      non-skipped `status list rows` presentation cases for taskless/taskful rows, activity, exact
      accessible counts, visible `Last known` with disabled Open during pending/failed reads, native
      geometry, long names, auto-height, retained focus and no extra metadata reads. Update relevant
      old linear-progress assertions without taking on the separate tracking redesign. Keep the
      indicator informational and preserve Open. Verify after `npm run build:panel` and
      `npm run build:status` with
      `node --test --test-name-pattern='status list rows' test/panel.test.mjs`; a release-flag skip
      is not a passing result.
- [x] 3.2 In a disposable development installation only, enable the retained status contribution for
      manual comparison with the accepted list rows. Verify light/dark desktop/phone appearance,
      native gutters and Open without treating its existing tracking as accepted. Keep the release
      checkout's flag false and contribution absent. During feedback, rebuild/deploy before
      rerunning tests. Record the result and any unavailable device coverage; ask before creating
      sessions or worktrees.

## 4. Integration and release readiness

- [x] 4.1 After visual acceptance, run `npm run check` and confirm the rebuilt tracked panel and
      status bundles contain the accepted presentation. Verify the release flag and manifest still
      omit Work Status, the README does not advertise it as available, and no CLI, permissions,
      tracking semantics or unrelated files changed. Record commands and results; do not bump a
      version, tag, push or publish a release as part of this task.
- [x] 4.2 Run the existing panel, integration and document suites in Chromium, Firefox and WebKit
      after the required builds and browser installation. Use `OPENSPEC_TEST_BROWSER` and the
      existing test files, with no new coverage seam; follow AGENTS.md for platform constraints and
      disposable CLI homes. Confirm the focused list and non-skipped status presentation cases
      execute in each browser. Record failures, named skips and unavailable coverage explicitly
      rather than claiming release acceptance from the 1.5.0 target label.
