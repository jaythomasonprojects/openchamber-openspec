# Tasks

## 1. Safe-area ownership

- [x] 1.1 At the existing pure-layout seam in `test/panel.test.mjs`, demonstrate that an
      already-reserved inset incorrectly adds footer space, then extend the calculation to suppress
      only that inset. Verify non-reserved, absent, zero and keyboard-open metrics and unchanged
      keyboard compensation.
- [x] 1.2 At the existing fake-SDK-host seam in `test/panel.test.mjs`, reproduce the Android gap in
      a host-padded frame, then wire the approved Android phone/tablet panel check into device
      updates. Verify Board/Change/Project, iOS padding, page/desktop exclusions, changing/absent
      metrics, retained controls/focus/scroll, no additional board reads and existing touch targets.
      Keep the upstream ownership constraint documented beside the workaround.

## 2. Integration verification

- [x] 2.1 Rebuild tracked bundles, run `npm run check`, focused safe-area, keyboard and touch checks
      in Firefox and WebKit as well as Chromium, strict OpenSpec validation and `git diff --check`.
      Review implementation against every delta scenario and record exact evidence and limits.
- [x] 2.2 Update and disable/enable the extension in the loopback development host, confirm Enabled,
      and inspect panel behaviour without creating sessions/worktrees. Record what live metrics are
      available; browser emulation is not Android acceptance.

## 3. Next-RC device acceptance

- [x] 3.1 With the next planned RC installed, verify on the Android app that Board/Change/Project
      have no duplicate bottom gap and controls remain clear of system navigation with the keyboard
      open/closed. Record the device and result before archive. Blocked until an Android host is
      available.

## Workflow follow-up

- Do not publish a standalone RC for this fix or archive before task 3.1 passes.
- Include the change in the next planned 1.4.0 RC alongside other work. Release tagging, pushing and
  publication require their own approval.

## Verification evidence

- RED: the pure reserved-inset check returned 34px instead of zero. Both Android fake-host cases
  failed waiting for a zero inset; the iOS case passed.
- GREEN: `npm run build:panel` followed by
  `node --test --test-name-pattern='safe-area|keyboard|coarse pointers|footer keeps equal' test/panel.test.mjs`
  passed all 30 selected checks. The same selection passed 30/30 with
  `OPENSPEC_TEST_BROWSER=firefox`.
- Native WebKit could not start because `libevent-2.1.so.7` is unavailable. The same 30 checks
  passed in the matching `mcr.microsoft.com/playwright:v1.63.0-noble` image, with a checkout copy,
  isolated HOME and `npm ci`.
- `npm run check` passed lint, formatting, type checking, tests (317 passed, 53 existing
  feature-disabled skips, zero failed) and all bundle builds.
- `openspec validate fix-android-footer-safe-area --strict --no-interactive` and `git diff --check`
  passed. Review mapped all six delta scenarios to the pure-layout and rendered Android/iOS tests;
  no implementation divergence was found.
- Logs: `/tmp/opencode/android-footer-check.log`, `/tmp/opencode/android-footer-firefox.log` and
  `/tmp/opencode/android-footer-webkit-docker.log`. Emulated user agents and fake host padding are
  not physical-device evidence.
- Loopback host: reinstalled the checkout's installable files from
  `/home/node/openspec-android-footer` in the existing disposable development container, then
  disabled/enabled OpenSpec and confirmed Enabled. The served panel bundle's SHA-256 matched the
  checkout. Board smoke check: 12px footer bottom padding, zero inset and keyboard compensation,
  footer flush with its 623px frame. Fresh SDK reports were `panel`, `desktop`, `fine`, all-zero
  insets and keyboard. No sessions/worktrees were created; native Android and nonzero live
  inset/keyboard behaviour were not verified.
- Archive remains blocked by task 3.1. No release was tagged or published.

## RC2 physical Android acceptance

On 4 December 2026, Jay confirmed the fix on a Google Pixel 9a running Android 17, with the
published 1.4.0-rc.2 installed. Board, Change and Project had no duplicate bottom gap, and controls
remained clear of system navigation with the keyboard both open and closed.

This completes task 3.1 and resolves the device-acceptance archive blocker recorded above. This
acceptance is Jay's physical-device observation; no additional automated checks were run.
