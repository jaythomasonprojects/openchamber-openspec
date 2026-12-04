# Task 2.2: integrated guidance test, selected base

`Project alone shows native skills guidance without per-button warnings` and its nested
`disabled Project authoring has no per-button warnings` passed on all three engines. Each TAP
log records 2 passed, 0 failed, 0 skipped; each test command exited 0 on its first invocation.

Opus selected `815883929ad952d8415c135b19504087ddd4ccd4` (`fix/flaky-macos-ci`), pending the
menu correction. `src`, `test`, `panel`, `service`, `package.json`, `package-lock.json` and
`tsconfig.json` match integrated `dev` `dc144d16bec7d038a5ae42b50b4f0e1bbf354b9e`.
These results cover the named test on Linux. They do not establish native macOS throughput,
menu or setup causality, whole-feature acceptance, or a subsequent revision's execution.

| Engine                  | Locked Playwright browser build | Environment                                  | Result log     |
| ----------------------- | ------------------------------- | -------------------------------------------- | -------------- |
| Chromium headless shell | 153.0.8010.12, rev 1243         | Ubuntu 26.04.1, Node 22.22.1                 | `chromium.log` |
| Firefox                 | 155.0, rev 1543                 | Ubuntu 26.04.1, Node 22.22.1                 | `firefox.log`  |
| WebKit                  | 26.6, rev 2359                  | Playwright 1.63.0 Noble Docker, Node 24.20.0 | `webkit.log`   |

The locked Playwright library version was 1.63.0 in both environments. The Docker image digest is
in `docker-image.txt`. Separate `git archive` copies, private `npm ci` installs and `npm run build`
supplied the exact tracked bundles for each environment. Docker used its own `HOME` and pinned
OpenSpec 2.1.0; the host had 2.3.0. This panel test uses the fake host, not a real CLI.

Command for each `engine` (`chromium`, `firefox`, `webkit`):

```sh
OPENSPEC_TEST_BROWSER="$engine" node --test --test-reporter=tap \
  --test-name-pattern='^Project alone shows native skills guidance without per-button warnings$' \
  test/panel.test.mjs
```

`git-identities.txt` records Git tree and blob IDs. `candidate.sha256` records 54 paths
verified against both their Git blobs at the selected SHA and both rebuilt checkout copies
(`host-built.sha256-check`, `docker-built.sha256-check`). No normalisation was applied.

- Full harness and tests, `test/panel.test.mjs`: SHA-256 `d1b06de6c4236e684402b41c8bc2211c96f32cb1a93357d1628743a5ad4b0059`.
- Selected test body, lines 14714 to 14800: `guidance-test.txt`, SHA-256 `46af36e221f3da9495174d4c279e22ccb9ef18f72dd45a5c500814ace2bf7654`.
- Entire `src/` Git tree: `c1976f84af25e46733b3049a832aa447c31b08ac`.
- Served `panel/index.html`: SHA-256 `12bbce62cab8150e53bd755b5023cae6de66577bb72ab1a63e087105ecaf58f1`.
- Served `panel/main.js`: SHA-256 `5c4b0854d63fd02fc7692f4529dc3d53a49fdde876ffe6f194f6c170ebd736db`.
- Dependency lock: SHA-256 `f04ee8b96f0d6a5fed0ac5c21bd41a1b316e86e24891c5ab881b038a95625f05`.

The feature-to-base guidance diff adds only `"openspec-sync-specs"` to the later fixture skills
list. The initial and refreshed board receipt counts, exact three Project receipts, applied-theme
wait and total-read equality are unchanged. No test edits, count changes or retry were used.

For a later revision, compare `candidate.sha256` and the source tree against that revision.
If the menu fix changes the shared `test/panel.test.mjs`, the full-file hash differs even if
`guidance-test.txt` does not. Run the named test afresh on all three engines to claim execution
on that revision. No task checkbox or repository file was changed for this proof.
