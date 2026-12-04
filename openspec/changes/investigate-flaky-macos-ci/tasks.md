# Tasks

Sections 1–3 record investigation evidence and the proposed use of an existing correction. The
user's post-RC2 request authorises section 4: temporary CI branches and pushes to reproduce and fix
the native failures, then integration on `dev`. It does not authorise tags, releases, stable `main`
promotion or acceptance of task 2.1 on Jay's behalf.

## 1. Establish guidance-test causality at the existing seam

- [x] 1.1 Separate RC1's guidance/menu failures and historical setup response from the archived
      Project-tab baseline fix. Verify exact run/job/revision and assertion lines against retained
      logs and read-only GitHub metadata; retain the original capture unchanged.
- [x] 1.2 In disposable RC1 and dev snapshots, control the existing fake-SDK receipt ordering.
      Record the original baseline, exact delayed paths and before-theme count; confirm two
      17-versus-15 failures per revision without modifying the original assertion.
- [x] 1.3 Inspect profile-workflows commit `7e018a3a3fcae80574578a749e5494b6aa56bf02` read-only.
      Verify its unchanged adapted test passes, delayed initial receipt passes twice, removing only
      the Project receipt barrier fails, and one extra receipt for either delayed path still fails
      the no-extra-request assertion. Preserve logs, exact diagnostic diffs and dependency/source
      audit in `evidence/reproduction/`.
- [x] 1.4 Run one unchanged focused workflow-menu invocation on each original RC1/dev snapshot,
      retaining both pointer/touch iterations and Escape sequence. Record both passes as Linux
      non-reproductions, not as an explanation or native acceptance.

## 2. Review and adopt the existing correction

- [x] 2.1 Obtain Jay's decision on accepting the existing profile-workflows test barriers as the
      guidance correction, with no duplicate patch. Verify that the retained-read equality, exact
      initial receipt counts and applied-theme wait survive the selected integration revision. Jay
      accepted the existing checks from `7e018a3` without a second patch.
- [x] 2.2 After separately authorised feature integration, rerun the existing guidance test in the
      supported Chromium, Firefox and WebKit suites at the selected revision. Record results and
      unavailable coverage with the feature's acceptance evidence; do not treat this focused Linux
      Chromium report as whole-feature or release acceptance.

## 3. Unresolved native symptoms

- [x] 3.1 Obtain separately authorised native failing-menu evidence identifying the failing
      pointer/touch iteration and menu/item lifecycle, focus, resize, scroll and immediate page
      errors while retaining the original interaction sequence. Select no correction until that
      evidence distinguishes the cause.
- [x] 3.2 Capture a failing setup response with HTTP status, structured error/outcome and
      per-command timing before selecting a correction. Retain root, installed-skill and physical
      path assertions; leave the archived identity task 2.1 unresolved meanwhile.

## 4. Native reproduction, correction and integration

- [x] 4.1 Reproduce the workflow-menu failure on GitHub Actions macOS with the unchanged test and
      normal `npm test`, from a temporary CI branch. Record run, job and revision.
- [x] 4.2 Implement the correction 3.1's evidence selects, retaining the original interaction
      sequence and assertions. Show a controlled failure without it and a pass with it at the same
      seam; no sleeps, retries or longer timeouts.
- [x] 4.3 Prove the correction natively: repeated macOS runs of normal `npm test` and focused menu
      repeats, and Windows runs, with npm and standalone launcher checks passing on both platforms.
      Windows `ERR_NO_BUFFER_SPACE` obstructs reliable CI: apply the narrow same-browser
      network-feature workaround once a native A/B supports it and normal CI passes, keeping the
      locked Playwright browsers; record it as an upstream-documented mitigation unless a causal
      contrast is run.
- [x] 4.4 Restore the permanent `dev`/`main` workflow filters, land the correction on `dev` and
      confirm the resulting `dev` run.
- [x] 4.5 Determine the cause of native touch contexts measuring fine-pointer sizes (the menu test's
      `28 !== 44`, and listed buttons at 28 px in "coarse narrow typography retains targets") from a
      failing sample taken inside the original measurement, and correct it at the layer it
      implicates, keeping the exact touch-target assertions and without polling for the expected
      size. If native runs yield no failing sample, record an explicit limited disposition with the
      observed rates instead of a cause.

## Workflow follow-up

- Exact-candidate native Windows/macOS and launcher coverage remains a separately authorised release
  gate. The earlier candidate pass and instrumented diagnostic pass do not establish it for a later
  integrated revision.
- Keep archived acceptance historical. Add any later reconciliation with its exact revision and
  evidence rather than relabelling incomplete checks as passed.
- Archive only after the selected scope and unresolved symptoms have an explicit disposition.
