# Tasks

## Scope and completion

This remains the standalone config/spec authoring change. The authoring entry points and their
config-presence reads are hidden by `SHOW_PROJECT_AUTHORING_ACTIONS`. Existing implementation is a
baseline, not acceptance of the deferred workflows.

Read-only Project layout and document presentation acceptance belongs to
`restructure-board-layout-and-project-page`. This change does not block that redesign or
`redesign-work-status-section`. Board filtering belongs to `add-board-filtering`.

Checked items consolidate recorded implementation and verification only. All authoring review,
re-enable and current acceptance work remains unchecked. Approval to consolidate planning is not
approval to enable the feature.

## 1. Recorded implementation baseline

- [x] 1.1 Implement scoped config presence and separate bounded read-only config documents. Existing
      contracts/service/panel tests verify filename precedence, absence, safe paths, root/planning
      identity, the 240,000-byte document cap and retained read-only Config/Specs.
- [x] 1.2 Implement config skill mapping and the custom two-phase baseline-spec prompt, with
      Project-only missing-skill guidance. Historical fake-host tests verified fresh config
      reassessment, policy clarification, preserved YAML/specs, named-file agreement, exit from
      explore before authoring, strict validation and editable unsent current-chat drafts.
- [x] 1.3 Implement distinct project launch identity and guarded chat/worktree destinations using
      the shared launcher. Historical panel coverage verified project restoration, no fabricated
      change attachment/activity, selected-worktree routing, first-message submission,
      collision/partial outcomes and stale-context/pending guards.
- [x] 1.4 Complete the historical authoring integration, bundle/static and combined browser/host
      checks recorded in the foundation. These establish an earlier baseline only, before the
      authoring entry points were deferred.
- [x] 1.5 Verify the hidden-authoring release scope and retained read-only behaviour. Recorded
      release tests verify no authoring controls or config-presence reads, scoped Config documents,
      same-root planning replacement and reference restoration. Authoring-dependent coverage remains
      explicitly skipped rather than counted as passing.

## 2. Deferred authoring review and re-enable

- [ ] 2.1 Review Create config/Update config/Generate specs and both destination menus with the
      user, including sentence-case labels/accessibility, native controls, shared alert placement
      and pending/read guards. Record the agreed review outcome and any fixes without treating
      earlier frozen-candidate reviews as acceptance.
- [ ] 2.2 Obtain explicit user approval to re-enable authoring for validation. In a separately
      authorised implementation pass, restore the entry points and config-presence reads together
      with the explicitly skipped authoring tests and affected hidden-release assertions. Verify
      that the flag change alone cannot leave authoring regressions silently skipped.
- [ ] 2.3 At the existing panel fake-host seam, adapt and run the restored config/spec prompt,
      copy/accessibility, presence-read, scope/focus, identity, destination and partial-outcome
      regressions. Verify remaining fixes with RED-then-GREEN evidence at the already agreed seams.
      Retain service/contracts safe-path coverage and extend the existing real local/shared
      integration cases to exercise enabled authoring, not just read-only Project.
- [ ] 2.4 Verify the re-enabled candidate with `npm run check`, Chromium, Firefox and WebKit, and
      the OpenSpec 2.0 floor. Record commands, passes, skips and unavailable coverage; strictly
      validate this change and check rebuilt installable bundles match the reviewed source.
- [ ] 2.5 Deploy the matching re-enabled candidate following AGENTS.md and obtain the user's
      explicit acceptance of config/spec authoring, unsent current-chat preparation and guarded
      destination launches. Ask separately before creating real sessions/worktrees. Record candidate
      identity, confirmed review criteria and remaining gaps; do not infer acceptance from tests.

## Verification evidence

These are retained records, not fresh tests performed during planning consolidation. Combined
historical browser and live evidence:
[foundation verification](../archive/2026-12-01-restructure-board-layout-and-project-page/tasks.md#consolidated-verification).

- Historical authoring coverage included 21 focused panel tests, five RED-then-GREEN regressions and
  combined panel/service/contracts checks. Earlier integration and live fixture checks exercised
  config/spec workflows and first-message destinations before deferral.
- The hidden-authoring release's latest recorded local and Docker Chromium checks passed 278 tests
  with 17 authoring skips. Locked Playwright 1.63.0 Docker WebKit passed panel 181 with 17 skips,
  integration 2/2 and document 6/6 on CLI 2.1.0; CLI 2.0 WebKit integration passed 2/2.
- The preceding Firefox panel passed 179 with 17 skips; sequential integration/document suites
  passed 2/2 and 6/6. Affected Firefox checks later passed 5/5. CLI 2.0 service passed 70/70.
- Current read-only integration checks are not evidence of enabled authoring. Config-presence held
  reads cannot occur with authoring hidden, and their tests remain skipped for that reason.
- Historical Small Model generation evidence concerns Goal/Labels editing in the foundation, not
  config/spec authoring. No model generation is required by these prompt-based workflows.

## Superseded review gates

Former authoring gates 6.2, 7.2, 8.2, 10.2, 11.1, 11.3 and 12.2 are consolidated into group 2.
Former read-only presentation gates 6.1, 7.1, 8.1, 9.1, 10.1 and 11.2 are covered by the
foundation's confirmed current-candidate acceptance task, retaining applicable Config/Specs,
native-field, spacing, alert, focus and scroll criteria. Obsolete property-grid criteria are
retired.

Detailed pre-consolidation tasks and evidence are available in this file at commit `f074592`. No
unchecked review has been converted into acceptance.

## Workflow follow-up

- Keep authoring disabled until its explicit re-enable approval and verification pass are performed.
- Consider archiving only after the user explicitly confirms task 2.5.
