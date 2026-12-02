# Tasks

Target 1.4.0. Reuse only the issue #8 portion of Daniel's `v2/no-touch-autofocus` commit recorded in
proposal.md; do not import its broader New change/metadata focus sweep.

## 1. Navigation focus

- [ ] 1.1 At the fake-SDK `test/panel.test.mjs` seam, adapt the contributor's fine/coarse Delete and
      missing-card Back regressions. Confirm current code focuses Search on touch, then implement
      the controller-local device flag and shared board-return choice. Verify touch focuses Project
      and specs, fine/absent reports retain Search, and a present card retains its existing focus
      target. Keep Search text and scoped deletion/refresh behaviour unchanged.
- [ ] 1.2 In the same panel seam, retain direct Search input and context-replacement coverage while
      verifying the two navigation paths. Confirm intentional touch Search still accepts input,
      stale contexts receive no late focus, and no generic autofocus helper, metadata change or
      initial-focus policy is introduced. Add only a missing assertion for these scoped behaviours.

## 2. Focused integration

- [ ] 2.1 Rebuild the panel and run focused Delete/Back, in-place detail focus and direct Search
      tests. Run targeted lint/format, `npm run typecheck`, `git diff --check` and
      `openspec validate avoid-mobile-search-focus-after-navigation --strict --no-interactive`.
      Record commands, activeElement observations and the physical-keyboard coverage limitation.
- [ ] 2.2 Integrate with the other mobile slices and inspect the diff to confirm the keyboard change
      alone owns the layout module and this slice adds no service call or metric listener. Verify
      the combined narrow-panel focus cases after the touch sizing changes.

Full acceptance, including `npm run check`, Chromium/Firefox/WebKit, native CI and the loopback
host, is tracked once in `../fix-panel-identity-for-side-by-side-installs/tasks.md`, section 3. Do
not claim physical-phone keyboard acceptance from headless focus assertions.

## Workflow follow-up

- Review against the proposal/specs and combined acceptance before spec sync or archive.
- Keep the donor's additional focus behaviour outside this change unless separately requested.
