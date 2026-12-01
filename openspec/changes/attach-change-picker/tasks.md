# Tasks

## 1. Dialog contribution and build

- [x] 1.1 Declare `contributes.attach` as `{ mode: "dialog", entry: "panel/attach.html" }`.
- [x] 1.2 Add `panel/attach.html`, `src/attach.ts` and `build:attach`, included in `build`, `test`,
      `version` and `clean`; update AGENTS.md's bundle notes.

## 2. Picker

- [x] 2.1 Add `linkedChanges` and `attachCandidates` in `src/panel/attach-candidates.ts`, with
      plain-data tests in `test/attach.test.mjs` (`build:attach:test`).
- [x] 2.2 Add `src/panel/attach-picker.ts`: read the scoped listing and sessions snapshot, show
      choices only after a successful read with ready coverage, search, keyboard navigation, Escape,
      Try again, and attach the board's change item before closing.
- [x] 2.3 Lay the page out to fill the dialog, with touch sizes on coarse pointers.

## 3. Tests and documentation

- [x] 3.1 Fake-host tests: pick attaches `changeItem` then closes; no choices until coverage is
      ready; Escape clears the search before closing; phone-sized layout.
- [x] 3.2 Assert the manifest's attach contribution.
- [x] 3.3 Record the host evidence in `design.md` and update the README.
- [x] 3.4 Run `openspec validate attach-change-picker --strict` and `npm run check`.
