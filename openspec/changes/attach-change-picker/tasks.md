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

## 3. Change item text

- [x] 3.1 Give `changeItem()` model-facing `text` (change name, folder, `openspec status --change`)
      and a change-specific url. Fake-host seam: the picker's attach body pins the item, and the
      in-current-chat workflow test pins its url and folder.
- [x] 3.2 Replace the docs url with the claimed
      `https://github.com/jaythomasonprojects/openchamber-openspec?change=<id>` link
      (`contributes.links`, action `open`) and title the item `OpenSpec change`, so Context sources
      reads `<id> · OpenSpec change`.
- [x] 3.3 Open the change on the board when the host reopens the dialog for an attached chip or a
      claimed link: board-request mailbox, `openSurface`, close. An inactive change, or an item from
      another root or planning target, keeps the picker with an error. Fake-host tests for both
      items and both errors; manifest test for the claim.
- [x] 3.4 Show nothing in the host's dialog during that handoff and keep it short: no session
      read, one listing, `precheck: false` on the board request (service test: the claim still
      rejects an inactive change). Handle a repeated item once, drop a click when the chat changes,
      send claimed repository subpages back to the browser, and never leave the page hidden without
      a project; a fake-host test for each.

## 4. Tests and documentation

- [x] 4.1 Fake-host tests: pick attaches `changeItem` then closes; no choices until coverage is
      ready; Escape clears the search before closing; phone-sized layout.
- [x] 4.2 Assert the manifest's attach contribution.
- [x] 4.3 Record the host evidence in `design.md` and update the README.
- [x] 4.4 Run `openspec validate attach-change-picker --strict` and `npm run check`.
