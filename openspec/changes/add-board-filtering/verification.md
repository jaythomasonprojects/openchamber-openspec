# Candidate verification

Implementation starts from `33f02df9d3da5053c93360c54660d94ba0433cc4` on
`feature/add-board-filtering`. Board filtering remains disabled in the release flag. Work Status,
the manifest, service/protocol and dependencies are unchanged.

## Automated evidence

All coverage extends `test/panel.test.mjs` and its existing fake SDK host. The enabled candidate is
built with a test-local flag override, without changing the release flag or installable bundle.

- Six new tests fail against an isolated copy of the exact base: five lack the Labels entry point;
  the metadata regression lacks the extracted shared selector. See
  `/tmp/opencode/filtering-red-base.log`.
- The affected run passes 32 tests in Chromium and Firefox, and 32 in WebKit inside the locked
  `mcr.microsoft.com/playwright:v1.63.0-noble` image. Native WebKit cannot start because this
  machine lacks `libevent-2.1.so.7`. The Docker checkout copy has separate dependencies and isolated
  home/XDG directories; it does not use the shared development host.
- The run includes metadata editing/generation/blur/cancellation/failure regressions, literal
  labels, disabled/read-only behaviour, collapse preferences, archive scope, no extra operations,
  retained input/caret, keyboard interaction and 320px coarse-pointer geometry in both themes.
- `npm run check` passes: 429 tests, 376 passed, 53 release-gated skips and zero failures, plus
  lint, formatting, type checking and all bundle builds. See
  `/tmp/opencode/filtering-check-final.log`.

Commands used:

```sh
npm run build:panel
node --test --test-name-pattern='board filtering|metadata|approved stacked|release flags|collapse storage|archive all|board card labels fit|approved archived|affected areas are|archived cards' test/panel.test.mjs
```

Firefox and WebKit set `OPENSPEC_TEST_BROWSER` to their engine. Logs:
`/tmp/opencode/filtering-{chromium,firefox,webkit}-final.log`.

The worktree shares `node_modules` through a symlink. Final installable bundles are regenerated with
`npm run build:panel -- --preserve-symlinks` (and the equivalent status/service build commands) to
retain canonical dependency paths instead of worktree-specific module names. Status/service bundles
then match the base byte-for-byte.

## Existing WebKit card overflow

The original document-wide overflow assertion failed with the 35-label card at 320px. On the exact
base, the same locked WebKit fixture measures document width 2755px in both themes. Its existing
`.area-count-text` ends at 2755.390625px, although the viewport is 320px.

Before and after opening filtering, selecting three labels and changing themes, document width stays
2755px. The picker spans x=16 to x=304, wraps chips, scrolls choices and has no internal horizontal
overflow. Evidence: `/tmp/opencode/filtering-webkit-baseline.log` and
`/tmp/opencode/filtering-webkit-feature-geometry.log`.

The final assertion checks the picker's own bounds/scroll width and that filtering does not increase
the fixture's pre-existing document width. Card-badge CSS is not changed; document-wide overflow is
not fixed by this change.

## Visual evidence and remaining gates

Fake-host screenshots are evidence for review, not user approval:

- `/tmp/opencode/filtering-chromium-dark-wide.png`
- `/tmp/opencode/filtering-chromium-empty-wide.png`
- `/tmp/opencode/filtering-chromium-light-320.png`
- `/tmp/opencode/filtering-chromium-dark-320.png`

Tasks 4.1 and 4.2 remain unchecked. The shared loopback host is allocated by the lead. The candidate
still needs installation/restart verification and user review at wide/phone widths, including
multiple selections/removals, every condition, search and Change editing. No real sessions or
worktrees have been created by these checks. Release enablement and the post-acceptance full check
remain pending.
