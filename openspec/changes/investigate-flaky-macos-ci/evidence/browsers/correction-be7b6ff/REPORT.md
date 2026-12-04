# Resize-barrier portability: first-invocation results

Both focused tests passed on Chromium, Firefox and WebKit. All six separate commands
exited 0 on the first invocation, with 0 failed, cancelled, skipped or retried.

| Engine and runtime                         | Menu test | Guidance test, including its child | TAP logs                                     |
| ------------------------------------------ | --------- | ---------------------------------- | -------------------------------------------- |
| Chromium 153.0.8010.12, Linux Node 22.22.1 | 1 passed  | 2 passed                           | `chromium-menu.log`, `chromium-guidance.log` |
| Firefox 155.0, Linux Node 22.22.1          | 1 passed  | 2 passed                           | `firefox-menu.log`, `firefox-guidance.log`   |
| WebKit 26.6, Noble Docker Node 24.20.0     | 1 passed  | 2 passed                           | `webkit-menu.log`, `webkit-guidance.log`     |

Selected `be7b6ff2827570b84958cec883f78d20dd8b579b`, the resize correction on
`fix/flaky-macos-ci`. Follow-up `c294a690aac23e116fccc1adde79e61ebfc50d9c` differs
only under `openspec/changes/investigate-flaky-macos-ci/evidence/`. The corrected
test, harness, source, dependencies and tracked bundles are identical at both SHAs.

Each environment received a private `git archive` of the selected revision and installed
the lockfile into its own `node_modules` with `npm ci`. The original package build,
`npm run build`, preceded the tests. `candidate.sha256` records the 54 paths checked
against Git blobs and against each rebuild, including all source and bundles.
`git-identities.txt` gives the object IDs; `docker-image.txt` records the digest
of `mcr.microsoft.com/playwright:v1.63.0-noble`. WebKit ran with a private `HOME`
and the CI-pinned OpenSpec CLI 2.1.0. Neither panel test calls the real CLI.

| Input                                         | Identity                                                                   |
| --------------------------------------------- | -------------------------------------------------------------------------- |
| Entire `src/` tree                            | Git `c1976f84af25e46733b3049a832aa447c31b08ac`                             |
| `test/panel.test.mjs` including the fake host | SHA-256 `0590907e9827b9494f0681aafb457ef533c14499df32146a93349921a2b49318` |
| Corrected menu test body                      | SHA-256 `3d97e605ae38e235c01a645b92dd9bed100cf3e2ba2b67c1f5d3612b2d68ca66` |
| Existing guidance test body                   | SHA-256 `46af36e221f3da9495174d4c279e22ccb9ef18f72dd45a5c500814ace2bf7654` |
| Served `panel/main.js`                        | SHA-256 `5c4b0854d63fd02fc7692f4529dc3d53a49fdde876ffe6f194f6c170ebd736db` |
| Served `panel/index.html`                     | SHA-256 `12bbce62cab8150e53bd755b5023cae6de66577bb72ab1a63e087105ecaf58f1` |
| `package-lock.json`                           | SHA-256 `f04ee8b96f0d6a5fed0ac5c21bd41a1b316e86e24891c5ab881b038a95625f05` |

`correction.diff` is the clean diff from `8158839`: a resize recorder before either
iteration's first viewport change and a wait for the recorded size after each viewport
change. The original two pointer configurations, three viewport widths, exact 44/28
geometry assertions and keyboard sequence are retained. `guidance-test.txt` matches
the earlier verified guidance test body exactly.

`run-engine.sh` calls these separately, once per engine (`chromium`, `firefox`, `webkit`),
with each exact command, TAP and exit status written to its own log:

```sh
OPENSPEC_TEST_BROWSER="$engine" node --test --test-reporter=tap \
  --test-name-pattern='^workflows retain current and new-chat launches with worktrees only for Apply$' test/panel.test.mjs
OPENSPEC_TEST_BROWSER="$engine" node --test --test-reporter=tap \
  --test-name-pattern='^Project alone shows native skills guidance without per-button warnings$' test/panel.test.mjs
```

This is Linux browser-engine coverage at the selected correction. It cannot resolve the
intermittent native macOS geometry signature. A later harness or source revision needs
fresh executions for an exact-final-candidate claim.
