# RC1 macOS diagnostic: passed, cause inconclusive

Publication remains stopped. This observational pass does not establish a baseline flake, exclude
a product regression, or justify changing the Escape interaction. No retry or fix was made.

## Native result

- Run: https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47020999988
- Job: https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47020999988/job/143962366712
- One push run, attempt 1, exactly one `Native (macos-latest)` job. No Windows job.
- Job started Thursday 3 December 2026 at 02:36:02 UTC and completed successfully at 02:40:21 UTC.
- Full suite: 366 tests, 313 passed, 0 failed, 53 skipped, 0 cancelled, 222563.41175 ms.
- Installed npm launcher: 1 passed, 0 failed, 0 skipped, 752.464292 ms.
- Pinned standalone installation and checksum verification: successful.
- Installed standalone launcher: 1 passed, 0 failed, 0 skipped, 631.117875 ms.
- Target workflow test: passed in 3500.227917 ms.
- 193 compact diagnostic events, neither iteration reached the event cap, no immediate page errors.

## What was observed

Both iterations ended at a 360 × 700 viewport after the 20px font update. The existing
`menu.focus()`, `menu.press("Enter")`, `New chat.waitFor()` and `New chat.press("Escape")` all
completed. Browser timestamps below are monotonic milliseconds within each panel document.

For `hasTouch=false`, the last panel resize was at 1639.4 and the root font update was at 1659.9.
Enter keydown occurred at 1683.9. The menu was added at 1685.5, visible, with one New chat item and
box `[214, 546, 138, 98]`. After the visible-wait completion marker, focus moved from the popup to
its menu item within the SDK wrapper at 1696.3–1696.5. Escape keydown occurred at 1697.5, the menu
removal was observed at 1698.1 and the Escape-completion marker followed.

For `hasTouch=true`, the last panel resize was at 1429.7 and the root font update was at 1441.9.
Enter keydown occurred at 1459.1. The menu was added at 1460.7, visible, with one New chat item and
box `[214, 529, 138, 104]`. After the visible-wait completion marker, focus moved from the popup to
its menu item within the SDK wrapper at 1472.2–1472.4. Escape keydown occurred at 1473.6, the menu
removal was observed at 1474.7 and the Escape-completion marker followed.

Neither iteration recorded a resize, outside scroll or focus leaving the wrapper between final
menu creation and Escape keydown. The null-related-target focusout happened after Escape keydown
as the menu closed, not as a demonstrated cause of an earlier dismissal.

This proves only that these two native observed sequences completed. The original failed
`locator.press("Escape")` resolution was not reproduced. SDK dismissal mechanisms remain
compatible hypotheses, not causal findings.

## Source and scope proof

- Immutable RC1 commit: `a51939afebb0700de6a3c26bc991ec3b0463c423`.
- Annotated RC1 tag object: `ecba241dd1c7a90c8b591cfff841fc30ef36b509`, peeling to that commit.
- Diagnostic child commit: `a0f7aadcf06e5133106f0c2ecae2e77ccd221f7b`.
- Branch: `ci/rc1-macos-menu-observation`, clean, committed and retained locally/remotely.
- Only changed paths: `test/panel.test.mjs` and `.github/workflows/verify.yml`.
- Source, runtime HTML, all three installable bundles, assets, manifests, dependency lock and
  development-host files byte-match RC1.
- Removing only observational code reproduces the original test source after normalisation.
  Assertions, action order, waits and timeouts are unchanged.
- Workflow changes are only the exact temporary push filter and macOS-only matrix. All original
  actions, pins, npm test concurrency, setup and installation steps are unchanged.
- The temporary branch must never merge. Permanent dev/main workflow filters were not changed.
- Local focused preflight completed with one passed test and both iterations observed. An initial
  one-second shell deadline interrupted a prior local invocation after its TAP header; the
  interruption and successful completed preflight are both retained. This was not a CI rerun.
- No dependency/global CLI install or mutation was made locally. All installed package versions
  matched the lock. Local builds used `--preserve-symlinks` and produced byte-identical bundles.

Remote dev remains `a51939afebb0700de6a3c26bc991ec3b0463c423`; main remains
`adf986bc050cb0d2eb2083a793eef8cfc06ed489`. The RC1 tag object and peeled commit are unchanged.
Latest remains `v1.3.0`. The RC1 GitHub Release endpoint still returns 404.

## Limitations and hand-off

The observer adds passive listeners, console traffic, mutation callbacks and synchronous
style/geometry reads. Its single extra awaited setup call occurs before navigation, with no added
awaited evaluation around the menu actions. Observation overhead can mask a timing-sensitive
failure. Mutation removal timestamps are microtask observations, not instruction timestamps.

No native device-ready report or native keyboard-overlap acceptance was exercised by `hasTouch`.
No unsupported baseline-flake or product-cause classification is warranted. There is no
evidence-backed minimal fix to recommend from this non-reproduction. In particular, do not replace
the locator Escape call with global keyboard input just to make CI pass.

Return to the lead for a new decision. No version, tag, dev/main push, Release, PR, comment, merge,
label, host, Docker, Tailscale or provider change was made. The completion monitor has finished.

## Evidence

All files are under `/tmp/opencode/rc1-macos-observation/`:

- `result.json`, `run-final.json`, `run-final-api.json`, `runs-final.json`
- `native-full.log`, `native-failed.log` (empty on success), `watch.log`
- `native-events.json`, `native-final-menu-mouse.json`, `native-final-menu-touch.json`
- `diagnostic.diff`, `diagnostic-commit.txt`, `prepush-audit.json`
- `assertion-equivalence.json`, `local-preflight.json`, `local-focused.log`
- `local-focused-interrupted.log`, three `build-*.log` files
- `baseline.json`, `push-checks.json`, `push.json`, `collection-commands.json`, `commands.md`
- `remote-final.txt`, `releases-final.json`, `rc-release-final.json`,
  `worktree-status-final.txt`
