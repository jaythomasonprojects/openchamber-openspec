# Tasks

Target 1.4.0. This is an integration plan for PR #12, not merge authorisation. Keep all tasks
unchecked until the named evidence exists on the integrated revision.

## 1. Manifest-derived identity

- [ ] 1.1 At the existing `test/panel.test.mjs` seam, adapt PR #12's alternate-manifest build test
      and confirm it fails because the current panel/status bundles still contain the release ID.
      Integrate the constant and all four reference/navigation consumers from the pinned PR, then
      confirm both alternate builds pass and the unchanged manifest retains the default identity.
      Keep the contributor's side-by-side README instructions consistent with the actual build.
- [ ] 1.2 Rebuild with `npm run build` and run focused existing workflow, bulk-archive and identity
      panel cases. Inspect generated references and the diff to confirm unchanged scope data,
      prompts and destinations, no new permission and no enabled Work Status/authoring/filter flag.
      Verify with `npm run typecheck`, targeted lint/format checks and `git diff --check`.

## 2. Contributor check reconciliation

- [ ] 2.1 Inspect the PR's failed macOS setup check, including the actual setup response missing its
      expected root. Compare against the same baseline if needed and fix only an evidenced product
      or fixture defect within its existing test file. Verify the affected case and retain its
      setup/path assertions. Record cause, commands and results; do not dismiss it as unrelated.

## 3. Combined 1.4.0 release acceptance

Run this group once after all five changes are integrated: identity, profile workflows, mobile
navigation focus, keyboard overlap, and touch targets/safe areas. Other changes reference this group
instead of repeating full release runs.

- [ ] 3.1 Rebuild matching panel/status/service bundles and run `npm run check` on the combined
      candidate. Validate all five changes with
      `openspec validate <change> --strict --no-interactive`. Inspect the combined diff and confirm
      the three release flags remain false, no Settings management or attach picker was imported,
      and main/the dogfooded 1.3.0 candidate were not moved.
- [ ] 3.2 Run the existing panel, integration and document suites in Chromium, Firefox and WebKit
      with their documented build prerequisites. Run the documented local CLI 2.0 floor check.
      Record exact revisions, commands, results and unavailable coverage; do not add browser
      runners, test helpers or all-on feature builds to complete this gate.
- [ ] 3.3 Update/reinstall the combined candidate in the loopback-only development host and Disable/
      Enable it. Verify Enabled, the renamed-build identity, core/custom profile actions and Project
      guidance, touch Delete/Back focus, New change keyboard layout, 44px controls, safe-area footer
      spacing and retained documents at narrow widths. Ask before creating real sessions/worktrees.
      Distinguish desktop browser emulation from any physical-device evidence and record
      limitations.
- [ ] 3.4 Obtain approval before pushing a temporary testing branch for the complete candidate.
      Follow AGENTS.md's exact-branch workflow procedure and require passing Windows/macOS checks,
      including existing standalone/launcher coverage. Retest evidenced fixes and remove the
      temporary trigger from the permanent workflow. Record the final native run and revision.
- [ ] 3.5 Review implementation against all five plans and inspect fresh generated bundles, release
      labels and acceptance evidence. Resolve gaps, confirm every applicable gate is passed or
      explicitly reported blocked, and present the candidate for user dogfooding without tagging,
      publishing, merging PRs or moving main without separate authority.

## Workflow follow-up

- Reconcile shared spec deltas sequentially during spec sync; one change's replacement block must
  not remove another accepted change's requirements.
- Archive only after the relevant implementation and combined acceptance are established.
- Preserve the separate approved 1.3.0 candidate while dev progresses. Release/main publication is a
  separately authorised operation, not part of applying these planning artefacts.
