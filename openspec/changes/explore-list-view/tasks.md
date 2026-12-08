# Tasks

Automated additions use the agreed fake SDK host in `test/panel.test.mjs`. Each implementation task
first demonstrates its regression failing for the expected reason, then implements the behaviour and
passes the focused cases. Build the relevant generated bundles before each run. Use descriptive
`list view`, `list indicator` and `status list rows` test names to select cases. No new test file,
helper or real-CLI seam is planned.

During visual feedback rounds, build and deploy for manual review first. Defer rerunning automated
checks until that round is approved. Exact indicator pixels are not acceptance criteria.

## 1. Presentation choice

- [ ] 1.1 Add Board/List toolbar controls and a presentation over the existing keyed board entries.
      At the fake SDK host seam, pin desktop, phone, tablet and absent-report defaults, keyboard
      selection, a narrow desktop retaining Board, and resize/theme/keyboard updates not switching
      presentation. Pin unchanged search, collapse state, section counts and request counts when
      toggling. Implement the one-time default without another read path. Verify with
      `npm run build:panel` followed by
      `node --test --test-name-pattern='list view' test/panel.test.mjs`.
- [ ] 1.2 Add the explicit device-local preference. At the same fake SDK host seam, extend existing
      storage deferral in place and pin restoration, independent device profiles, cross-project
      retention, rapid selections, a late read not replacing a click, and unsupported/invalid/failed
      storage staying usable without an instance fallback. Implement the preference without blocking
      board loading. Update README.md's Board tour with the toggle, defaults and device-local
      choice. Verify the focused `list view` cases after rebuilding and read the tour against the
      implemented behaviour.

## 2. Compact board rows and indicator

- [ ] 2.1 Add the shared static progress/activity indicator and compact list content. At the fake
      SDK host seam, pin accessible completed/total counts, independent task/activity updates, zero
      tasks without a percentage, running/waiting/failed/neutral states, existing urgency and
      representative-session navigation. Pin omitted goals and separate progress blocks, goal search
      still matching, exact archived identity and read-only navigation, and no extra reads.
      Implement using existing activity data and native controls. Verify after `npm run build:panel`
      with `node --test --test-name-pattern='list indicator|list view' test/panel.test.mjs`.
- [ ] 2.2 Complete responsive labels and workflows. At the same fake SDK host seam, pin native
      compact badges and passive overflow, narrow labels beneath names, More present wide and absent
      narrow, stage/profile-aware primary actions and their existing destination dispatch, including
      Apply's new-worktree destination. Pin stale/unavailable messages and disabled actions,
      archived rows without actions, and complete secondary workflows in Change. Keep cards
      unchanged and document the narrow-list More trade-off in the Board tour. Verify the focused
      `list view` cases after rebuilding, without submitting a real session or worktree.
- [ ] 2.3 Preserve accessible layout and retained interaction. At the fake SDK host seam, pin full
      accessible names, progress/state descriptions with tooltips disabled, retained applicable
      controls/focus on ordinary updates, and focus transfer when a presentation-specific control is
      hidden. Pin 320px and enlarged-text layouts without page overflow, native touch targets,
      toolbar wrapping and primary destination reachability. Implement only the needed presentation
      changes. Synchronise viewport checks with iframe resize and reveal retained views for theme
      assertions. Verify the focused `list view|list indicator` cases after rebuilding.
- [ ] 2.4 Build and update/restart the extension in the loopback development host using AGENTS.md.
      Obtain manual review of the real board/list toggle and combined indicator on desktop and phone
      layouts in light and dark themes, including taskless, long-name and busy rows. During
      feedback, rebuild/deploy before rerunning tests. Record acceptance or stop to revise the
      visual direction; do not copy an unaccepted indicator into Work Status. Ask before any check
      creates real sessions or worktrees.

## 3. Retained Work Status presentation

- [ ] 3.1 Reuse the indicator in Work Status without changing its tracking or release availability.
      At the existing fake SDK host's `?status` frame, add non-skipped `status list rows`
      presentation cases for taskless/taskful rows, activity, exact accessible counts, visible
      `Last known` with disabled Open during pending/failed reads, native geometry, long names,
      auto-height, retained focus and no extra metadata reads. Update relevant old linear-progress
      assertions without taking on the separate tracking redesign. Keep the indicator informational
      and preserve Open. Verify after `npm run build:panel` and `npm run build:status` with
      `node --test --test-name-pattern='status list rows' test/panel.test.mjs`; a release-flag skip
      is not a passing result.
- [ ] 3.2 In a disposable development installation only, enable the retained status contribution for
      manual comparison with the accepted list rows. Verify light/dark desktop/phone appearance,
      native gutters and Open without treating its existing tracking as accepted. Keep the release
      checkout's flag false and contribution absent. During feedback, rebuild/deploy before
      rerunning tests. Record the result and any unavailable device coverage; ask before creating
      sessions or worktrees.

## 4. Integration and release readiness

- [ ] 4.1 After visual acceptance, run `npm run check` and confirm the rebuilt tracked panel and
      status bundles contain the accepted presentation. Verify the release flag and manifest still
      omit Work Status, the README does not advertise it as available, and no CLI, permissions,
      tracking semantics or unrelated files changed. Record commands and results; do not bump a
      version, tag, push or publish a release as part of this task.
- [ ] 4.2 Run the existing panel, integration and document suites in Chromium, Firefox and WebKit
      after the required builds and browser installation. Use `OPENSPEC_TEST_BROWSER` and the
      existing test files, with no new coverage seam; follow AGENTS.md for platform constraints and
      disposable CLI homes. Confirm the focused list and non-skipped status presentation cases
      execute in each browser. Record failures, named skips and unavailable coverage explicitly
      rather than claiming release acceptance from the 1.5.0 target label.
