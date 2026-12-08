# Tasks

Completed investigation scope. [README.md](README.md) records the final verification and limits.

## 1. Establish guidance-test causality

- [x] 1.1 Separate guidance/menu failures, historical setup behaviour and the Project-tab baseline
      fix.
- [x] 1.2 Reproduce the guidance request-count failure through controlled initial receipt ordering.
- [x] 1.3 Verify the existing profile-workflows barrier passes and still detects extra requests.
- [x] 1.4 Record unchanged Linux menu passes as non-reproductions, not native acceptance.

## 2. Adopt the existing correction

- [x] 2.1 Obtain Jay's acceptance of the existing guidance barriers without a duplicate patch.
- [x] 2.2 Verify the focused guidance/menu checks in Chromium, Firefox and WebKit at recorded
      revisions.

## 3. Capture native failures

- [x] 3.1 Capture failing native menu lifecycles and identify delayed panel resize as the closing
      event.
- [x] 3.2 Capture the setup timeout control and distinguish it from the unattributed historical
      failure.

## 4. Correct and integrate

- [x] 4.1 Reproduce the unchanged menu failure inside native macOS CI.
- [x] 4.2 Prove the resize correction with controlled failure/pass comparisons and unchanged
      assertions.
- [x] 4.3 Verify repeated native suites and launchers; record the Windows workaround as a compatible
      upstream mitigation, not a locally proven cause.
- [x] 4.4 Restore permanent workflow filters, integrate on `dev` and confirm its native CI run.
- [x] 4.5 Capture lost touch emulation and verify harness restoration and pre-measurement guards
      without polling for geometry or weakening touch assertions.

## Workflow follow-up

- Run exact-candidate native checks for later releases; these results do not transfer automatically.
- Preserve historical acceptance records rather than relabelling earlier incomplete checks as
  passed.
