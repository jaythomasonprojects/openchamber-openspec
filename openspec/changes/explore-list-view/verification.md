# Verification

## Board implementation

Base: `33f02df9d3da5053c93360c54660d94ba0433cc4`, branch `feature/explore-list-view`.

- Tasks 1.1–2.3 each demonstrated an expected failing regression before implementation at the
  existing fake SDK seam in `test/panel.test.mjs`.
- `npm run build:panel`, then
  `node --test --test-name-pattern='list view|list indicator' test/panel.test.mjs`: 15 passed, zero
  failed or skipped.
- The affected Board/card/toolbar/release-flag cases together with the list cases: 26 passed, zero
  failed or skipped.
- `npm run typecheck` and `npm run lint`: passed.
- Prettier check on all changed source, test, HTML and README files: passed.
- All three bundles rebuilt from source. In this worktree, append `-- --preserve-symlinks` to each
  build script to retain dependency module names when `node_modules` links to the main checkout.
  This avoids unrelated generated path changes; it does not modify dependencies or build scripts.

Fake-host screenshots are under `/tmp/opencode/list-view-{list,board}-{1000,360}-{light,dark}.png`.
They include taskless, long-name and waiting-session rows. These are evidence for review, not user
visual approval or physical-phone acceptance.

## Remaining gates

Task 2.4 requires real loopback-host review and explicit user acceptance of the toggle and combined
indicator before Work Status reuse. Tasks 3.1, 3.2 and the post-acceptance full/browser checks
remain pending. Work Status remains disabled and absent from the manifest.
