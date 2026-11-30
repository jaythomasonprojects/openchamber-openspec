# Tasks

## Scope and completion

This change covers the implemented compact Work Status section: automatic tracking, activity,
listing-owned task progress and scoped main-panel navigation.

Config/spec authoring belongs to `project-actions-for-config-and-specs`, Board filtering to
`add-board-filtering`, and later tracking design to `improve-change-tracking`. None is a completion
dependency of this redesign.

Implementation and verification are complete. The user explicitly confirmed that the redesign is
verified, deployed and installed, and requested completion and archiving. Task 3.1 records that
confirmation; this archive pass does not claim a new deployment or test run. Superseded review
rounds remain retired rather than individually accepted.

## 1. Recorded implementation

- [x] 1.1 Package the project-gated status entry, mobile rail support and matched SDK/host 2.7.3
      floor without extra grants. Existing manifest and panel tests verify contribution parsing,
      theme-before-paint, frame sizing and absent-project gating.
- [x] 1.2 Infer one active change from the shown session's matching item, then its exact worktree
      name, using authoritative directory coverage. Existing panel coverage verifies full scoped
      identity, pending/failed coverage, active-list intersection and ignored legacy tracking
      storage.
- [x] 1.3 Implement keyed non-expandable activity/name/Open rows with listing-owned task progress,
      hidden taskless progress and shared SDK captions. Existing panel/contracts/service coverage
      verifies the compact surface, native geometry and removal of manual tracking, workflow
      controls, summary projections and section-only prompt builders.
- [x] 1.4 Implement coalesced context/completed-turn reads, persistent error toasts and bounded
      display-only caching. Existing panel coverage verifies no polling or board reload, stale
      captions/disabled Open, exact-context restoration, optional device storage and late-read
      guards.
- [x] 1.5 Implement scoped rail selection and shared New change dialogue handoffs through the
      bounded consume-once mailbox, plus shared tooltip preferences. Existing
      panel/service/contracts and integration coverage verifies current-context claims,
      cancellation, expiry, uncertain outcomes, phone disposal and preference updates without
      progress reads.
- [x] 1.6 Treat a confirmed absent OpenSpec root as the normal empty state while retaining genuine
      read/broken-root errors. The recorded regression failed on the unwanted toast before the
      guard; all four focused status tests passed afterwards.

## 2. Recorded combined verification

- [x] 2.1 Complete the recorded bundle/static, Chromium, Firefox, Docker WebKit, integration and
      CLI-floor checks. Evidence and limits are retained below and in the foundation's Consolidated
      verification record. Historical live checks do not accept the current compact candidate.

## 3. Current-candidate acceptance

- [x] 3.1 Deploy the matching status bundle following AGENTS.md and obtain the user's explicit
      confirmation. Record the candidate identity, reviewed criteria and any gaps: - Compact
      non-expandable activity/name/Open rows, taskless progress hidden, first-task updates,
      SDK-default task text/percentage, 100% check, thin bar and long-name truncation. - Context
      sources alignment on desktop and touch: shared left/right edges, native control padding and
      row gaps, total 4px/10px body insets, host-owned touch card and auto-height. Check populated,
      loading, taskless and unavailable states. - Sentence-case New change/Open board/Refresh/Open
      labels and accessible names; keyboard focus retained through activity/theme/read updates, with
      tooltip preferences honoured. - Automatic scoped tracking, exact-directory coverage, active
      filtering, ignored legacy lists, labelled stale counts and disabled cached Open. No manual
      tracking, workflow or expansion UI. - Open selects the matching Change view without reloading
      a mounted board. Header New change opens the existing dialogue without automatic creation;
      Open board remains plain navigation. - Empty and confirmed absent-root states, genuine errors
      and Refresh recovery, including the absent-root fix in the deployed bundle. Ask separately
      before any real session/worktree creation; ordinary navigation and dialogue cancellation
      require no such creation.

## Verification evidence

Current acceptance: the user confirmed that verification, deployment and installation are complete
and authorised archiving both redesigns. No installed version/hash was separately supplied, and no
deployment, browser, model or session checks were repeated for this confirmation.

These are retained implementation records, not fresh test runs by the checklist consolidation. Full
combined evidence and its historical live-check limits:
[foundation verification](../2026-12-01-restructure-board-layout-and-project-page/tasks.md#consolidated-verification).

- Latest recorded local and Docker Chromium full checks passed 278 tests with 17 deliberate
  Project-authoring skips, static gates and all three bundle builds.
- Locked Playwright 1.63.0 Docker WebKit on CLI 2.1.0 passed panel 181 with 17 authoring skips,
  integration 2/2 and document 6/6. CLI 2.0 WebKit integration passed 2/2. The missing local WebKit
  library is a resolved automated-coverage issue, not an outstanding task.
- Affected Firefox checks passed 5/5. The preceding full Firefox panel passed 179 with 17 skips,
  integration 2/2 and document 6/6. CLI 2.0 service/contracts/integration passed 81/81; the later
  service run passed 70/70. Strict change validation passed.
- Recorded regressions cover held listings, coverage resolution, activity focus, removed targets,
  stale handoffs, retained Project view navigation, theme sizing and preference synchronisation.
- Historical native-host checks covered installation, re-approval, rail selection, shared dialogue
  cancellation and 320px coarse-pointer emulation. They also exercised manual-tracking and expanded
  surfaces that are not part of this design; those results are not compact-row acceptance.
- The user's explicit confirmation closes current-candidate acceptance, including task 3.1.
  Automated passes and historical host checks alone were not treated as that confirmation.

## Superseded review gates

Task 3.1 consolidates former manual tasks 9.1 through 18.1 and 19.2. Former checked implementation
tasks describing saved manual lists, picker, expandable strips, row workflows and summary reads are
historical, not requirements to restore those features. Current specs define the replacement.

Detailed pre-consolidation tasks and evidence are available in this file at commit `f074592`.
Implementation, combined automated verification and current user acceptance are complete. No old
manual gate has been silently accepted.

## Workflow follow-up

- Archive with task 3.1 explicitly confirmed by the user.
- Keep later tracking enhancements in their separate change.
