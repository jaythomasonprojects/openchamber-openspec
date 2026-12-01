# Tasks

All UI regression work uses the existing `withPanel` fake-host seam in `test/panel.test.mjs`,
including its status entry. Build the relevant panel/status bundle before browser runs. For each
changed behaviour, confirm the focused assertion fails for the expected reason before implementing
the fix, then passes. Preserve existing coverage unless this change deliberately replaces its
contract. Ask before adding another test seam, file or helper.

## 1. Shared document layout and property spacing

- [x] 1.1 Extend the existing panel browser cases to pin Change/Project field gaps of 8px,
      properties-to-tabs gaps of 16px, fixed title/footer and Project properties scrolling beneath
      its title. Implement the small shared document composition in `src/panel/layout.ts` and adopt
      it in both views, separating property-group styling from `.dialog-body`. Verify these focused
      cases after `npm run build:panel`; retain dialogue spacing, lazy-read counts, tab/panel ARIA
      links and mounted focus/scroll on theme updates and reopening.
- [x] 1.2 Extend the existing document-layout browser cases to cover long Project Config/spec
      content and long Change metadata at 360×640, then adapt per-tab scroll targets to the shared
      scroller. Verify sticky toolbars are flush once reached, document endings remain reachable,
      returning to tabs retains their existing scroll behaviour and no inner Goal cap or nested
      document scroller is introduced.

## 2. Standard tab geometry

- [x] 2.1 Extend the existing panel browser tab cases to pin standard track padding, reachable
      overflowing tabs, focus feedback and short/loading content beneath sticky toolbars in both
      views. Restore SDK track padding and account for it in declarative short-content sizing;
      remove outer clipping only if unnecessary. Verify focused cases at 320px and larger text
      scales, and visually inspect selected corners and keyboard feedback using screenshots from the
      same fixture. If borders remain clipped, pause for visual review before adding CSS.

## 3. Shared workflow-group spacing

- [x] 3.1 Extend existing card/footer browser cases to assert 6px between workflow groups, 4px in
      footers at widths up to 640px, and joined split-button halves. Make `mountPrimaryAction` own
      the shared wrapping row class and remove the caller-only gap ownership. Verify focused cases
      preserve action order, keyboard/menu access and touch heights; Ready's three workflow groups
      and utilities fit at 360px at the reference text scale, while larger text wraps without
      horizontal overflow.

## 4. SDK-sized Work Status controls

- [x] 4.1 Extend the existing status geometry/focus browser cases to assert all four controls use
      28px desktop / 36px touch heights at the reference text scale. Reuse `mountIconButton`,
      consolidate necessary icon-only styling with the existing icon helper, and remove
      status-specific shrinking overrides. Verify focused cases after building panel and status
      bundles: rows fit the controls, long names truncate, right edges align, frame height grows,
      tooltip preferences and accessible names survive, and refresh/theme/activity updates retain
      keyed controls and focus. Preserve zero-task progress hiding and existing touch gutters.

## 5. Release-independent test labels

- [x] 5.1 Remove release identifiers from descriptive test names and authoring skip reasons in the
      existing panel, service and contracts tests, retaining useful skip explanations. Verify with a
      scoped text search and diff review that descriptive version labels are gone and that this task
      changes no assertions, fixture data, skip conditions or test bodies.

## 6. Integrated verification and visual acceptance

- [x] 6.1 Rebuild the tracked panel and status bundles, run typecheck and affected lint/format
      checks, then run the affected panel browser cases in Chromium, Firefox and WebKit using
      `OPENSPEC_TEST_BROWSER`. Recheck retained focus/scroll, tab overflow, larger text, narrow
      footer fit, light/dark themes and status targets together. Record exact commands, results,
      bundle changes and any unavailable browser coverage. Do not run the full suite as part of this
      non-release change unless requested.
- [x] 6.2 Update/reinstall the extension in the loopback development host, disable and enable it,
      and confirm Enabled before checking Change, Project and Work Status with Playwright. Inspect
      spacing, sticky tabs, selected corners and click targets against the approved mockup, and
      present the live result for user acceptance before archive. Record evidence and limitations.
      These checks do not authorise creating real sessions/worktrees; ask first if either becomes
      necessary.

## 7. Uniform field groups and warning separation

This follow-up replaces task 1.1's dialogue field-spacing exception. Dialogue section spacing and
SDK field internals remain unchanged.

- [x] 7.1 Extend the existing `withPanel` cases in `test/panel.test.mjs` to pin 8px gaps for
      Change/Project properties, Settings preferences/version fields and New change's name/goal,
      plus 16px section and visible-warning gaps. Confirm failures before implementing shared
      `.field-group` and `.section-stack` containers, including the document notices/properties
      group. Verify warning removal leaves no phantom gap, SDK field internals remain unchanged,
      ordinary updates/reopening retain mounted controls and focus, and document sticky tabs,
      lazy-read counts and scroll retention still pass. Build the panel before focused checks.
- [x] 7.2 Rebuild the tracked panel bundle, run typecheck and affected lint/format checks, and run
      the affected existing panel cases in Chromium, Firefox and WebKit at narrow widths and larger
      text sizes. Update the loopback review host's extension, disable/enable it and confirm
      Enabled, then inspect Project's warning and Settings/New change spacing using Playwright
      without creating sessions or worktrees. Refresh the verification record and screenshots,
      record limitations, and leave the review instance on port 57126 available for user testing.
      Keep other review instances untouched and do not run the full suite for this non-release
      follow-up.

## 8. Review follow-up: visible selected-tab focus

- [x] 8.1 Extend the existing grouped-tab `withPanel` case in `test/panel.test.mjs` to compare
      selected tabs' unfocused and keyboard-focused appearance in Change and Project. Implement the
      narrow selected-tab focus rule from the design, retaining SDK tab geometry, horizontal
      scrolling and mounted focus. Build/typecheck, then update/reinstall and disable/enable the
      extension in an isolated loopback host and confirm Enabled. Show the focus treatment for
      explicit visual approval before automated runs. After approval, confirm the appearance
      assertion fails on the baseline for the missing focus fill and passes on the candidate.
- [x] 8.2 After visual approval, run the affected existing tab/workflow cases in Chromium, Firefox
      and WebKit at narrow widths, larger text sizes and both themes. Include
      `standardise-board-cards` task 3.1's corrected long-custom-tab case and run the complete
      Chromium panel suite to confirm the release-blocking failure is gone. Record commands,
      results, baseline evidence and unavailable coverage in the verification record. Rebuild the
      tracked panel bundle, run typecheck and changed-file lint/format checks, and leave unrelated
      source, services and review hosts untouched. This is not a full release check.
