# Tasks

## 1. Stabilise the existing panel test

- [x] 1.1 At the panel/fake-SDK seam in the existing Project tab test, wait for both initial fixture
      requests before capturing the baseline in all six cases, assert the baseline is two, and
      retain the final no-extra-read assertion and held-config interactions. Before editing, confirm
      the recorded forced-order failure is the expected zero-to-two baseline race using the evidence
      summarised in `design.md`; reuse that proof rather than adding reproduction machinery. Verify
      the corrected named test passes three focused Chromium runs and one focused run each in
      Firefox and WebKit, retaining pointer, touch, keyboard, theme and mounted-panel checks. Check
      formatting with `npx prettier --check test/panel.test.mjs`, inspect the diff to confirm only
      this test changed outside planning, and report commands, results and unavailable browser
      coverage explicitly.

Focused command:
`node --test --test-name-pattern='Project tab changes pin the document start' test/panel.test.mjs`.
Select browsers with `OPENSPEC_TEST_BROWSER` using the existing runner. Prepare bundles only if
needed, following `AGENTS.md`; do not include generated-bundle changes in this test-only fix. Do not
add helpers, new tests, retries, delays, longer timeouts or CI changes.

## Workflow follow-up

- Combined full-suite, browser, CLI-floor, native macOS/Windows and partial live-host results are
  recorded in
  [shared acceptance](../2026-12-03-fix-panel-identity-for-side-by-side-installs/tasks.md), section
  3 and Combined evidence and remaining limits. Those results include this baseline fix;
  physical-device, model-backed and post-push dev CI limitations remain explicit. The release target
  does not authorise publication.
