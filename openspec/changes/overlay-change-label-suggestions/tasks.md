# Tasks

## 1. Keep suggestions above the tabs

- [x] 1.1 Scope the overlay to the Change detail label editor. Extend the existing metadata
  browser coverage in `test/panel.test.mjs` to hold the input row open, compare tab geometry with
  and without suggestions, and verify Tab, selection, Escape and one save on changed blur. Run the
  focused metadata and Board label filter cases after rebuilding the panel bundle.
- [x] 1.2 Check the live detail overlay at a narrow width with a long list of suggestions. Verify
  the focused option near the end is visible and reachable, the tabs do not shift, the footer
  remains usable, and the separate Board filter is unaffected.
