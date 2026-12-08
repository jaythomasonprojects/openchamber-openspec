# Native CI investigation outcome

## Corrections

- Guidance request counts: adopt the existing profile-workflows receipt and applied-theme barriers
  from `7e018a3`, without a duplicate patch.
- Menus disappearing on macOS: wait for the panel's own resize before opening SDK menus. Native
  traces identified a delayed resize closing the popup.
- Touch geometry: restore lost Chromium touch emulation in the test harness, including before the
  three affected measurements. The panel CSS was correct; the trigger for losing emulation remains
  unknown.
- Windows `ERR_NO_BUFFER_SPACE`: backport upstream's `TcpPortRandomizationWin` mitigation to the
  locked browser. The local A/B had no failures in either arm, so it establishes compatibility, not
  causality.
- Setup: pin CI to OpenSpec 2.1.1, which stages skills locally instead of cloning from GitHub. A
  blocked-clone control reproduced the earlier timeout signature, not the historical failure's exact
  cause.

Assertions, keyboard sequences and touch thresholds remain intact. No timeout increases, sleeps or
assertion retries were used. The candidate retained the locked Playwright 1.63 browsers.

## Verification

Selected source: `5377f85649bea7beccf4de1d2de9f9a6ca724b64`.

- [Native candidate run 47300128680](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680):
  all six Windows/macOS jobs passed, including npm and checksum-verified standalone launchers. All
  12 full suites passed; 120 menu and 120 touch invocations passed on macOS.
- Focused guidance/menu checks passed in Chromium, Firefox and WebKit at that source. Local
  `npm run check` passed with the same executable inputs: 366 passed, 0 failed, 53 skipped.
- [Integrated dev run 47304745825](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47304745825):
  Windows and macOS passed. The permanent workflow filters contain only `dev` and `main`.

## Limits

These results cover the recorded inputs, not later release candidates. Disabled Work Status and
Project authoring cases were skipped. Focused Firefox/WebKit checks do not establish native
Windows/macOS coverage for those engines. Historical release exceptions and incomplete acceptance
records remain historical; this archive does not mark them passed.

Raw logs, captures and diagnostic scripts are omitted from this archive. They remain in Git history
under `openspec/changes/investigate-flaky-macos-ci/`.
