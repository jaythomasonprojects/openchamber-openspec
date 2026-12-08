# Candidate verification

Implementation starts from `33f02df9d3da5053c93360c54660d94ba0433cc4` on
`feature/add-board-filtering`. Board filtering remains disabled in the release flag. Work Status,
the manifest, service/protocol and dependencies are unchanged.

## Automated evidence

All coverage extends `test/panel.test.mjs` and its existing fake SDK host. Automated enabled
candidates use a test-local flag override. Live acceptance temporarily rebuilds the panel bundle
with filtering enabled, then restores the canonical flag-off bundle without changing the source
release flag.

- Five filtering behaviour tests fail against an isolated copy of the exact base because it lacks
  the Labels entry point. See `/tmp/opencode/filtering-red-base.log`. The metadata regression
  asserts editor behaviour rather than the selector's CSS class.
- The affected run passes 38 tests in Chromium and Firefox, and 38 in WebKit inside the locked
  `mcr.microsoft.com/playwright:v1.63.0-noble` image. Native WebKit cannot start because this
  machine lacks `libevent-2.1.so.7`. The Docker checkout copy has separate dependencies and isolated
  home/XDG directories; it does not use the shared development host.
- The run includes metadata editing/generation/blur/cancellation/failure regressions, literal
  labels, disabled/read-only behaviour, collapse preferences, archive scope, no extra operations,
  retained input/caret, keyboard interaction and 320px coarse-pointer geometry in both themes.
- `npm run check` passes: 431 tests, 378 passed, 53 release-gated skips and zero failures, plus
  lint, formatting, type checking and all bundle builds. See
  `/tmp/opencode/filtering-review-check.log`.
- A disposable flag-on checkout passes the full panel suite: 302 tests, 249 passed, 53 gated skips,
  zero failures. See `/tmp/opencode/filtering-review-flag-on-full.log`. The flag-on narrow-toolbar
  case also passes independently in Firefox and WebKit.

Commands used:

```sh
npm run build:panel
node --test --test-name-pattern='board filtering|metadata|Labels |approved stacked|release flags|collapse storage|archive all|board card labels fit|approved archived|affected areas are|archived cards' test/panel.test.mjs
```

Firefox and WebKit set `OPENSPEC_TEST_BROWSER` to their engine. Logs:
`/tmp/opencode/filtering-review-{chromium,firefox,webkit}.log`.

The worktree shares `node_modules` through a symlink. Final installable bundles are regenerated with
`npm run build:panel -- --preserve-symlinks` (and the equivalent status/service build commands) to
retain canonical dependency paths instead of worktree-specific module names. Status/service bundles
then match the base byte-for-byte.

## Independent-review fixes

`/tmp/opencode/filtering-review-red.log` captures expected behavioural failures for inside
non-focusable clicks dismissing the picker, twenty selected chips overlapping later controls, and
the editor offering uppercase `UI` for lowercase input.

The retained boundary prevents non-focusable inside pointer interaction from moving focus to the
body, while outside pointer/focus destinations retain focus. Popup content does not shrink through
its following rows; overflow scrolls within the available viewport height. At narrow widths search
uses its own row rather than truncating to make room for `Labels (20)`. Twenty-selection coverage
checks 320px width at 700px, 480px and 360px heights, including removal and Clear.

The shared selector preserves the editor's case-sensitive suggestion matching; filtering remains
case-insensitive. Metadata test locators target Change explicitly, and toolbar counts exclude
dropdown descendants. Coverage also pins zero section counts, independently clearing search and
labels, choice-search isolation and clicked outside focus. Empty-input Enter behaviour is unchanged.

Many-selection screenshots: `/tmp/opencode/filtering-many-chromium-320x{700,480,360}.png`.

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

## Corrected loopback-host evidence

The allocated `openspec-list-acceptance` host at `http://127.0.0.1:57124` preserves its existing
configuration/data volumes and original `list-review` project. Only `/extension` was rebound to this
exact worktree read-only. The native Extensions UI reinstalled `/extension`, disabled/enabled it and
confirmed Enabled: `/tmp/opencode/filtering-host-enabled.png`.

The separately approved standalone fixture at `/tmp/opencode/list-host-workspace/filtering-review`
was verified as a non-symlink outside another repository before Git initialisation. Its local
fixture commit is `8fa83b7`; it has no remotes. Existing list-review metadata was not edited.

Real-host captures use a 1076px desktop page frame and a 390px emulated-phone drawer, in light/dark
system modes. They exercise repeated selection/removal, each condition, unknown input, inside
padding/empty-message clicks, search composition, twenty selections and Change-editor
creation/removal/cancellation. All four viewport/theme runs record zero additional
SDK/service/storage operations during filtering and unchanged `3 changes · 7 of 12 tasks complete`.
No Send or SDK session/worktree creation was used. The read-only session listing reports zero
sessions; the fixture remains clean.

- `/tmp/opencode/filtering-real-host-{desktop,phone}-{light,dark}-{picker,active,empty,excludes,not-empty,search,many-input,many-chips}.png`
- Matching `-frame.png` crops, plus `-change-editor.png` captures.
- `/tmp/opencode/filtering-real-host-evidence.json` records geometry, operation counts and served
  hashes. The host's update notice was dismissed through its native Close control when it covered
  the phone Back button.

The candidate's browser-served, mounted and local panel hashes match:
`bb696eb749f577ef10aac0a0acf54addd231626ab01a514106b24a86e0d55397`. It is preserved at
`/tmp/opencode/filtering-acceptance-fixed-main.js`. The rejected pre-review candidate remains
separate at `/tmp/opencode/filtering-acceptance-main.js`.

Source hashes for the captured candidate:

- `src/panel/label-filter.ts`: `a8bc4ee99a7457aae65565f65b2ece5824dbd506fb9e938b3762290d4efe6b19`
- `src/panel/label-selector.ts`: `fa78d0180eae27ad11300196421b3a473da6e9f265339e77e0649dc05900b176`
- `panel/index.html`: `8714cf9b20d5214c16bed44be824ddf87cb9221fa0700dbf5709c4aff2555fd3`

The canonical flag-off panel was regenerated and its served hash verified as
`bea7a3ebcb3526a398b12d86082e93875540d820333923eceead86363c2bee06`, with no Labels contribution.
Code outside the release-feature literal is byte-identical to the candidate. Status/service remain
unchanged from the base, with hashes
`13476a7326e9c30ba808dc41f27571bec3dbae80d2568d0757d8f1d6a6298b4c` and
`b253efe6026d07e2013d136f351efb7f457bcc0dd539a95df8cfb46056e00ac4`. See
`/tmp/opencode/filtering-host-restored.log`. The disposable host remains running with the canonical
flag-off source; its allocation is released to the lead.

Tasks 4.1 and 4.2 remain unchecked: user visual acceptance, independent re-review and
post-acceptance enablement/checks are still pending. Captures are not approval or physical-device
coverage. Small Model generation was not invoked. Work Status stays disabled and absent from the
manifest.
