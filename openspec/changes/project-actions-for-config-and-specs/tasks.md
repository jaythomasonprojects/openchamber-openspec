# Tasks

## 1.3.0 release deferral

Authoring entry points are not mounted while `SHOW_PROJECT_AUTHORING_ACTIONS` is false in
`src/panel/release-features.ts`. Historical checked implementation tasks do not establish release
readiness for the hidden workflows.

- [x] 12.1 Verify read-only Config/Specs and absence of config/spec authoring controls for 1.3.0.
- [ ] 12.2 Complete authoring review and entry-point-dependent verification before enabling
      `SHOW_PROJECT_AUTHORING_ACTIONS`. These tasks remain open beyond 1.3.0.

The reviewed RC full check passed 276 tests with 17 authoring skips; Firefox panel passed 179 with
17 skips, and CLI 2.0 service passed 70/70. Coverage includes absence of authoring controls,
retained read-only Config/Specs and reference restoration. The same-root planning replacement test
runs read-only checks for page closure, retained search/focus and a fresh scoped Config document
read. Config-presence reads are gated off with authoring; their held-read test remains skipped for
that reason. The locked Playwright 1.63.0 Docker image subsequently passed the full WebKit panel
(181 passed, 17 authoring skips), integration (2/2) and document (6/6) suites on CLI 2.1.0, plus CLI
2.0 WebKit integration (2/2). Docker and local Chromium full checks each passed 278 tests with 17
skips after the detail-panel CSS fix. Deployment/manual review and hidden-authoring acceptance
remain outstanding; historical authoring checks do not establish release readiness.

## Round-eleven display-copy and spacing gate

- [ ] 11.1 Manually review Create config/Update config/Generate specs and their matching menu names
      and accessible labels. Confirm lowercase callbacks/identities, commands, prompts, file names
      and literal document content are unchanged.
- [ ] 11.2 Review the Project header-to-content gap reducing from 32px to one 16px gap, using the
      shared Board/Project scroller rule, without changing read/focus/scroll behaviour.
- [ ] 11.3 After authoring review and re-enable approval, run the deferred authoring
      copy/accessibility regressions. Read-only release checks do not complete this gate.

## Round-six Layout A review gate

- [ ] 10.1 Manually inspect Project's disabled stacked Planning root and Skills fields at SDK
      defaults, retaining Config/Specs, focus/scroll, lazy scoped reads and project action guards.
- [ ] 10.2 After authoring review and re-enable approval, adapt the remaining entry-point assertions
      and run their regressions; read-only scope/focus coverage is already part of task 12.1.

## Round-five manual review gate

- [ ] 9.1 Manually inspect Config before Specs: shared document rendering, missing-config empty
      state, retained tab panels/scroll, refresh reads and unchanged config action guards.
- [x] 9.2 After approval, adapt affected assertions and verify the read-only config endpoint,
      protocol pairs, path/root/planning guards and 240,000-byte cap.

## Round-four manual review gate

- [ ] 8.1 Manually inspect the stacked SDK fields and header/icon buttons on Project, retaining its
      read/scope guards, shared Specs panel and action semantics.
- [ ] 8.2 After authoring review and re-enable approval, run the deferred authoring regressions.

## Round-three manual review gate

- [ ] 7.1 Manually inspect the frozen candidate's Project skills-only banner, toast read feedback,
      stacked SDK fields and shared counted Specs tab/document panel with retained focus/scroll.
- [ ] 7.2 After authoring review and re-enable approval, adapt and run the remaining Project action
      regressions. The retained read-only view is covered separately.

## Round-two manual review gate

- [ ] 6.1 Manually inspect the foundation's shared Project alerts, top-aligned properties, back
      button and destination-menu corners with the frozen round-two candidate.
- [ ] 6.2 After authoring review and re-enable approval, run focused Project action regressions.
      Historical verification records are not acceptance of the re-enabled controls.

## Approved native consolidation

- [x] 5.1 Move custom/core skill guidance into the Project shared optional top alert, preserve
      available draft actions and all context/pending guards, and verify their regressions.

Implement only after `restructure-board-layout-and-project-page` supplies the project view, shared
split control, project read retention and destination launcher. This change replaces its conditional
placeholder control and assertion, not its other project-page behaviour. Extend existing files and
helpers only. For each added test, observe the expected failure before implementing its behaviour,
then run the focused verification named below before checking it off.

## 1. Scoped config presence and project controls

The implementation checklist below records the earlier authoring baseline. Its checked items do not
certify the hidden workflows for this RC; current release checks and the open re-enable gate are
recorded above.

- [x] 1.1 Extend `src/contracts.ts` and `src/panel/client.ts` with the scoped config-presence
      response and `/project/config` call. Extend `test/contracts.test.mjs` to reject malformed
      config values and context fields, retaining valid absence and `.yml` values. Verify
      `node --test test/contracts.test.mjs`.
- [x] 1.2 Implement the read-only route through `src/service/http.ts` and `src/service/openspec.ts`,
      including primary/fallback precedence, canonical boundary checks and existing root/planning
      validation. Extend `test/service.test.mjs` for absence, both filenames, shared planning,
      retargeting, dangling or escaped links and non-file candidates. Verify after
      `npm run build:service` with
      `node --test --test-name-pattern='project config' test/service.test.mjs`.
- [x] 1.3 Extend existing project read retention and controller/view state with the config result.
      Replace the foundation's inert assertion in `test/panel.test.mjs` with config then specs
      footer controls, correct labels, keyboard menu dismissal, pending/error isolation, scoped
      retry, reopen reuse, Refresh invalidation and late-context rejection. Verify after
      `npm run build:panel` with
      `node --test --test-name-pattern='project actions|project config' test/panel.test.mjs`.

## 2. Grounded agent prompts and skill warnings

- [x] 2.1 Add config prompt branches to the foundation's `src/panel/prompts.ts` and wire
      current-chat preparation. Extend `test/panel.test.mjs` through the fake SDK host to pin
      create/update skill mapping, fresh config reassessment, rethink routing, policy clarification,
      preserved user YAML and editable unsent replacement, including fresh chats. Add concise README
      guidance for config authoring. Verify after the panel build with
      `node --test --test-name-pattern='project config prompt' test/panel.test.mjs`.
- [x] 2.2 Add the custom specs prompt and wire current-chat preparation. Extend
      `test/panel.test.mjs` to pin read-only `openspec-explore` discovery, code/test/doc evidence,
      existing-spec preservation, explicit named-file agreement and exit from explore before
      baseline authoring, strict validation and final gaps report. Assert no unavailable skill,
      feature scaffold, implementation, send or direct extension filesystem-write request. Document
      this two-phase workflow in README. Verify after the panel build with
      `node --test --test-name-pattern='project specs prompt' test/panel.test.mjs`.
- [x] 2.3 Extend the existing skill scan with the two config skills, preserving core discovery and
      Project-only warnings. Extend `test/service.test.mjs` at the filesystem-backed service seam
      and `test/panel.test.mjs` at the fake-host seam for project/global/missing config skills,
      selected-workflow warnings and honest unavailable-skill prompts. Verify after affected builds
      with
      `node --test --test-name-pattern='project authoring skills' test/service.test.mjs test/panel.test.mjs`;
      confirm the manifest grants are unchanged by this change.

## 3. Project-scoped destination launches

- [x] 3.1 Extend the existing launcher target with a project discriminant, bounded scoped item
      identity and project-view restoration. Extend `test/panel.test.mjs` using the fake SDK host to
      pin no selected-change dependency, no fabricated current-chat change attachment,
      matching-context restoration, scope-size failure before dispatch and exclusion from change
      activity even when names overlap. Verify after the panel build with
      `node --test --test-name-pattern='project workflow identity' test/panel.test.mjs`.
- [x] 3.2 Wire both workflows' `New chat` and `New worktree` handlers through the shared launcher,
      preserving selected-worktree routing and deterministic `project-config`/`project-specs` names
      with host-owned base/setup. Extend `test/panel.test.mjs` to assert one automatic first-message
      request, unchanged original draft, no direct file writes, no custom Git/setup and session
      opening only after confirmed submission. Update README destination guidance. Verify after the
      panel build with
      `node --test --test-name-pattern='project workflow destinations' test/panel.test.mjs`.
- [x] 3.3 Reuse guarded pending, collision and partial-outcome handling for project targets. Extend
      `test/panel.test.mjs` to pin repeated-click suppression, stale project/planning/session
      rejection, late-navigation suppression, missing owning project, collisions, retained bootstrap
      failures, no-model/failed send, unlinked references and uncertain outcomes without retry.
      Verify after the panel build with
      `node --test --test-name-pattern='project workflow outcomes' test/panel.test.mjs`.

## 4. Integration and consolidated acceptance

- [x] 4.1 Extend `test/integration.test.mjs`'s existing temporary local/shared projects and fake SDK
      bridge to cover project-page config reads, `.yml` fallback, current-chat config/spec prompts,
      explicit Refresh after external config creation and unchanged config/spec bytes from extension
      dispatch alone. Verify `npm run build` then
      `node --test --test-name-pattern='project authoring' test/integration.test.mjs`.
- [x] 4.2 Rebuild installable bundles, run `npm run lint` and `npm run typecheck`, and strictly
      validate this change with
      `openspec validate project-actions-for-config-and-specs --type change --strict --no-interactive`.
      Inspect the diff for only intended source/tests/docs/bundles and no added grants,
      dependencies, upstream skill edits or new test files/helpers. Record focused verification
      results and limits.
- [x] 4.3 Lead-owned consolidated acceptance: run `npm run check`, verify the integrated controls in
      Chromium, Firefox and WebKit, and follow AGENTS.md for the development-host extension reload
      and authorised live checks. Ask before creating real sessions/worktrees. Record browser and
      host evidence, explicitly naming unavailable coverage; this planning subagent does not run
      those checks.

Combined verification and coverage limits:
[foundation verification record](../restructure-board-layout-and-project-page/tasks.md#consolidated-verification).

## Consolidation evidence

- Full central Chromium panel suite: 168/168 passed after `npm run build`. Foundation scenarios
  remain covered; only the conditional inert-action assertion is replaced by active project
  controls.
- The isolated feature's 21 focused panel tests and five red-to-green review regressions were
  delivered by its owner. The feature delta is merged with the final foundation and Work Status,
  retaining initial reference restoration, explicit repeat activation, theme replay guards and
  session generations.
- Central combined project/status/settings/SDK selection: 49/49 passed. Scoped service checks passed
  9/9 and contracts passed 9/9, including project presence and custom skill discovery.
- All three installable bundles were rebuilt centrally and independently reproduced byte-for-byte.
  Lint, typecheck, format checks and strict change validation passed. Runtime dependency audit found
  no vulnerabilities.
- Integration, the full combined check, Firefox/WebKit and live-host acceptance remain lead-owned.
  Small Model generation was declined and remains unverified. No commits, staging or release
  actions.
