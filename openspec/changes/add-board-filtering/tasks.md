# Tasks

Automated coverage stays in `test/panel.test.mjs` through its existing fake SDK host. Build with
`npm run build:panel` before focused `node --test --test-name-pattern='…' test/panel.test.mjs` runs.
For each added behaviour test, confirm the expected failure before implementing it and rerun the
focused case before marking the task complete. Do not add test files, helpers or service seams.

## 1. Shared label selection

- [ ] 1.1 Extract the chip/input/remaining-choice UI from metadata editing into a small shared
      selector, keeping label creation, normalisation, generation and save-on-blur owned by the
      Change editor. At the existing panel seam, extend/run metadata-editor regression coverage for
      adding an existing/new label, removing a chip, blur saving, cancelled editing and failed
      saves. Verify existing literal-label rendering and disabled/read-only behaviour remain intact.

## 2. Working Board label filter

- [ ] 2.1 Replace the gated inert filter with the Labels dropdown, condition control and shared
      selector without creation or saving. Add fake-host panel tests and implement selection,
      repeated pointer/keyboard selection and chip removal without dropdown dismissal; include
      choice search, unknown text, all four conditions, clear, outside/focus/toggle dismissal and
      inner-menu-first Escape. Verify no Any/All switch, checkboxes, Done button, generation wand or
      separate chip row appears. Use the candidate flag override locally without committing feature
      enablement before visual review.
- [ ] 2.2 Add fake-host panel tests and implement exact Contains-any, Does-not-contain-none and
      empty/non-empty matching over loaded active and archived cards, combined with Board search.
      Pin choices from the full loaded label union, unchanged header totals and stage/actions,
      board-wide Archive all, matching section counts and temporary section expansion with no
      collapse-preference writes. Verify filtering makes no extra reads, writes or session/composer
      calls and retains stale-card/error behaviour.

## 3. Context lifetime and retained interaction

- [ ] 3.1 Add fake-host panel tests and implement retaining condition/selection through same-context
      Refresh and Change/Project navigation, including a selected label disappearing from refreshed
      choices. Reset on directory/root/planning replacement and panel reopening without storage.
      Verify closing clears only choice-search text, unary conditions retain hidden selections, and
      navigation/context replacement closes the dropdown.
- [ ] 3.2 Add fake-host panel tests and implement accessible names, keyboard operation, focus
      return, retained input/caret across ordinary updates/themes, wrapping chips and a bounded
      scrollable dropdown. Verify 320px layout, light/dark themes and existing coarse-pointer target
      sizes without overriding SDK typography or remounting the input.

## 4. Visual acceptance and availability

- [ ] 4.1 Build the candidate and perform the loopback development-host check in `AGENTS.md`, using
      the temporary local flag override to expose filtering. Update/reinstall then Disable/Enable
      the extension and confirm Enabled. Review the agreed layout at wide and phone widths, multiple
      selections/removals without dismissal, each condition, search and Change-editor behaviour with
      the user before enabling the release flag. Record observations and any unavailable checks; do
      not create real sessions or worktrees without separate permission.
- [ ] 4.2 After visual acceptance, enable only Board filtering in the existing release flag and
      rebuild the tracked panel bundle. Verify the disabled contribution remains absent when gated
      off and the enabled contribution works through the agreed panel seam. Run `npm run check` and
      the affected panel suite in Chromium, Firefox and WebKit with `OPENSPEC_TEST_BROWSER`; report
      results and unavailable browser coverage explicitly. Confirm no service/protocol/manifest
      change, new dependency or persisted filter data was introduced.
