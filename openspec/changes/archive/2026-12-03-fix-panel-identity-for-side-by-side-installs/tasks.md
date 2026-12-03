# Tasks

Target 1.4.0. This records PR #12 integration, not release authorisation. Mark tasks complete only
for the named evidence on the tested implementation revision.

## 1. Manifest-derived identity

- [x] 1.1 At the existing `test/panel.test.mjs` seam, adapt PR #12's alternate-manifest build test
      and confirm it fails because the current panel/status bundles still contain the release ID.
      Integrate the constant and all four reference/navigation consumers from the pinned PR, then
      confirm both alternate builds pass and the unchanged manifest retains the default identity.
      Keep the contributor's side-by-side README instructions consistent with the actual build.
- [x] 1.2 Rebuild with `npm run build` and run focused existing workflow, bulk-archive and identity
      panel cases. Inspect generated references and the diff to confirm unchanged scope data,
      prompts and destinations, no new permission and no enabled Work Status/authoring/filter flag.
      Verify with `npm run typecheck`, targeted lint/format checks and `git diff --check`.

## 2. Contributor check reconciliation

- [ ] 2.1 Inspect the PR's failed macOS setup check, including the actual setup response missing its
      expected root. Compare against the same baseline if needed and fix only an evidenced product
      or fixture defect within its existing test file. Verify the affected case and retain its
      setup/path assertions. Record cause, commands and results; do not dismiss it as unrelated.

## 3. Combined 1.4.0 release acceptance

The tested five-bug candidate contains identity,
[Project-tab baseline](../2026-12-03-fix-project-tab-read-baseline/tasks.md),
[navigation focus](../2026-12-03-avoid-mobile-search-focus-after-navigation/tasks.md),
[keyboard overlap](../2026-12-03-fix-mobile-dialog-keyboard-overlap/tasks.md), and
[touch targets/safe areas](../2026-12-03-improve-mobile-touch-targets-and-safe-areas/tasks.md).
Profile workflows are outside this candidate. Their shared-checklist reference requires the
applicable gates to be rerun after profiles are integrated; these results do not accept that
feature.

- [x] 3.1 Rebuild matching panel/status/service bundles and run `npm run check` on the combined
      candidate. Validate all five changes with
      `openspec validate <change> --strict --no-interactive`. Inspect the combined diff and confirm
      the three release flags remain false, no Settings management or attach picker was imported,
      and main/the dogfooded 1.3.0 candidate were not moved.
- [x] 3.2 Run the existing panel, integration and document suites in Chromium, Firefox and WebKit
      with their documented build prerequisites. Run the documented local CLI 2.0 floor check.
      Record exact revisions, commands, results and unavailable coverage; do not add browser
      runners, test helpers or all-on feature builds to complete this gate.
- [x] 3.3 Update/reinstall the combined candidate in the loopback-only development host and Disable/
      Enable it. Verify Enabled, the renamed-build identity and Project guidance, touch Delete/Back
      focus, New change keyboard layout, 44px controls, safe-area footer spacing and retained
      documents at narrow widths. Ask before creating real sessions/worktrees. Distinguish desktop
      browser emulation from any physical-device evidence and record limitations.
- [ ] 3.4 Obtain approval before pushing a temporary testing branch for the complete candidate.
      Follow AGENTS.md's exact-branch workflow procedure and require passing Windows/macOS checks,
      including existing standalone/launcher coverage. Retest evidenced fixes and remove the
      temporary trigger from the permanent workflow. Record the final native run and revision.
- [x] 3.5 Review implementation against all five plans and inspect fresh generated bundles, release
      labels and acceptance evidence. Resolve gaps, confirm every applicable gate is passed or
      explicitly reported blocked, and present the candidate for user dogfooding without tagging,
      publishing, merging PRs or moving main without separate authority.

## Combined evidence and remaining limits

- Tested implementation: `9158040499dfeb3d626d2ca34ac574eeda52d0d6`, based on released 1.3.0
  `adf986bc050cb0d2eb2083a793eef8cfc06ed489`. `npm run check` passed with 313 passes, zero failures
  and 53 disabled-feature skips. All three tracked bundles matched source builds; the three release
  flags stayed false, with no new permission, Settings management or attach picker.
- After the documented builds,
  `OPENSPEC_TEST_BROWSER=firefox node --test test/panel.test.mjs test/integration.test.mjs test/document.test.mjs`
  and the same command with `OPENSPEC_TEST_BROWSER=webkit` each passed 211 tests, with zero failures
  and 53 skips. WebKit ran in `mcr.microsoft.com/playwright:v1.63.0-noble`. With an isolated
  OpenSpec 2.0.0 executable selected on PATH,
  `OPENSPEC_TEST_INSTALL=npm node --test test/service.test.mjs test/integration.test.mjs test/harness.test.mjs`
  passed 92 tests, with zero failures and two skips. Each of these five bug changes passed
  `openspec validate <change> --strict --no-interactive`.
- [Native run 46982275725](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46982275725)
  tested `961719c153c6a41aa1b7345ea33daa923ec088a8`: its only difference from the implementation
  revision was the temporary testing-branch trigger. Windows and macOS each passed `npm test` with
  313 passes, zero failures and 53 skips. Each also passed the existing
  `node --test --test-name-pattern="CLI launches installed OpenSpec" test/service.test.mjs` once for
  npm and once for checksum-verified standalone OpenSpec 2.1.0 (1/1 each). The permanent workflow
  retains only dev/main triggers. No post-push dev CI result is established.
- The loopback host installed and restarted default and renamed builds, confirmed Enabled, and
  verified scoped references plus persisted public-SDK links without sending a prompt. Chromium
  phone emulation passed navigation focus, intentional Search, 44px targets, 320px/390px retention,
  the two-read Project baseline and theme updates. Its actual keyboard and inset reports were zero.
  This is not submitted-composer URL proof, physical-keyboard/notch/home-indicator evidence or
  nonzero keyboard/inset acceptance. Android inset duplication and the bounded keyboard geometry/
  close-ordering limitations remain. No credentialed Sol/Terra provider or Small Model was
  configured; model-backed generation/activity, New chat/New worktree sends and Archive all
  submission were not run. Disabled Work Status/Project authoring and profile workflows were not
  accepted.
- Supporting reports: `/tmp/opencode/mobile-rc-candidate/report.md`,
  `/tmp/opencode/mobile-rc-native/report.md`, `/tmp/opencode/live-9158040/evidence/README.md`.
  Historical setup cause 2.1 remains unknown; partial host coverage, post-push dev CI and final
  acceptance left 3.3/3.4/3.5 unchecked at the first four-bug archive. Identity was retained active
  with its three deltas unsynced until the manual acceptance recorded below.

## Archive validation

The first navigation sync attempt paused before any move because
`openspec validate --specs --strict --no-interactive` reported 14 passes and six failures: 18
existing warnings saying "Requirement text is very long (>500 characters)." The affected
capabilities are affected-area-badges (1), change-deletion (2), change-loading (2), change-workflows
(8), document-rendering (2) and shared-planning (3). All six files are byte-identical to tested
implementation revision `9158040499dfeb3d626d2ca34ac574eeda52d0d6`.

The resumed archive uses the agreed strict check for the changed capability,
`openspec validate viewer-layout --type spec --strict --no-interactive`, and the sync workflow's
normal whole-spec check, `openspec validate --specs --no-interactive` (20 passes, zero failures, the
same 18 warnings). No project rule requires global strict archive success. The earlier global strict
failure is retained, not relabelled as a pass; unrelated requirements and validation rules are
unchanged.

The four linked archives retain their spec-driven metadata and completed task counts (baseline 1/1,
navigation 4/4, keyboard 5/5, touch 5/5). Their strict change checks passed before moving; post-move
checks confirmed intact artefacts, non-nested destinations and resolving checklist links. The three
mobile deltas were synced inline in navigation, keyboard, touch order: five added and three modified
viewer-layout requirements, with its title, Purpose and unrelated content preserved. All 19 other
main specs, the eight other active change trees and every tracked file outside `openspec/` remain
byte-identical to the tested implementation. Scoped Prettier and diff checks passed. Identity was
retained active at 4/8 at that archive; no identity delta was synced then.

## Manual acceptance and final archive preparation

On Thursday 3 December, the user confirmed that both installed instances independently track changes
and successfully run workflows. Touch Delete, ordinary mobile New change, physical-phone portrait
Create/Cancel reachability and bottom-action clearance above Android navigation after Cancel passed.
The existing implementation review, source/bundle proof and this dogfooding support 3.3 and 3.5.

Landscape rotation with the keyboard open remains cramped and not fully usable in the small
viewport. The user explicitly accepted dismissing the keyboard as the workaround and requested no
further implementation fix or retest. Screenshots: `Screenshot_20261203-115738.png` and
`Screenshot_20261203-115722-2.png`. This does not establish individual New worktree, Archive all,
submitted-composer URL or Small Model generation coverage; the earlier isolated-host observations
remain distinct from the user's manual evidence.

The user approved syncing the three installation-identity additions and archiving at 6/8, as an
explicit exception to the combined-acceptance prerequisite below. Task 2.1 remains open because the
historical setup cause is unknown. Task 3.4 remains open at archive because exact post-push dev CI
is still required before the approved RC publication. The accepted landscape limitation and other
unverified variants remain reported rather than treated as passing checks.

Final identity sync added one requirement each to change-workflows, session-activity and
session-change-section, preserving every existing main-spec byte before the appended requirement.
Strict identity-delta and session main-spec checks passed. Normal whole-spec validation passed all
20 specs with the same 18 baseline warnings; change-workflows' strict check retained its eight
existing long-description warnings and gained none. Archive metadata, 6/8 task counts, non-nesting
and repaired checklist links were verified.

## Workflow follow-up

- Reconcile shared spec deltas sequentially during spec sync; one change's replacement block must
  not remove another accepted change's requirements.
- Archive only after the relevant implementation and combined acceptance are established.
- Preserve the separate approved 1.3.0 candidate while dev progresses. Release/main publication is a
  separately authorised operation, not part of applying these planning artefacts.
