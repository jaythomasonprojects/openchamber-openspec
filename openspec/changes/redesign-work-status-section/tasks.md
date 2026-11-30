# Tasks

## 1.3.0 release validation

- [x] 19.1 Migrate existing panel/contracts/service/integration coverage to automatic listing-only
      tracking and read-only compact rows. Verify scoped Open, taskless progress, live activity
      focus, stale/context guards, sentence case and no legacy tracking writes.
- [ ] 19.2 Deploy and lead-check the matching candidate. Automated WebKit coverage is recorded
      below; it does not substitute for this manual sign-off.
- [x] 19.3 Treat a confirmed absent OpenSpec root as the normal empty Work Status state. Observe RED
      on the unwanted toast and GREEN at the existing panel seam for initial and tracked contexts,
      preserving broken-root and genuine-read error feedback.

The absent-root regression failed on the native error toast before the guard and passed afterwards.
All four focused status tests passed, including ordinary listing and session-metadata failures. The
live board finding confirmed its setup alert and Settings button without panel closure; the Work
Status bundle still needs matching live acceptance after this fix.

The locked Playwright 1.63.0 Docker image resolves the local WebKit library blocker. With the
detail-panel CSS fix, the full WebKit panel passed 181 tests with 17 authoring skips, integration
passed 2/2 and document passed 6/6 on CLI 2.1.0. CLI 2.0 WebKit integration passed 2/2. Docker and
local Chromium full checks each passed 278 tests with 17 skips; affected Firefox checks passed 5/5.
Task 19.2 remains open for matching-bundle deployment and manual review, not missing libraries.

The reviewed RC full check passed 276 tests with 17 authoring skips; Firefox panel passed 179 with
17 skips. The preceding sequential Firefox integration/document suites passed 2/2 and 6/6, and the
CLI 2.0 service/contracts/integration matrix passed 81/81. The later CLI 2.0 service run passed
70/70. Strict validation passed. Earlier checked tasks describe historical implementations, not the
removed manual-tracking, workflow or summary surfaces.

Lead approval and the subsequent authorised test runs satisfy the automated gates below. Manual
items stay open without individual sign-off. Historical Track/picker review criteria are replaced by
the compact read-only design; task 19.2 still requires acceptance of the matching current bundle.

## Round-eleven sentence-case gate

- [ ] 18.1 Manually review New change/Open board/Refresh/Open labels, tooltips and accessible names,
      retaining literal change names, automatic tracking, storage and scoped mailbox action values.
- [x] 18.2 After approval, adapt existing copy/accessibility assertions and run agreed regressions.

## Round-nine progress text and row-gap gate

- [ ] 17.1 Manually compare card, Work Status and Change Tasks-tab captions/percentages using the
      SDK default `0.75rem`. Confirm no custom progress text size remains, with taskless progress
      still hidden and the thin status bar retained.
- [ ] 17.2 Compare long-name ellipsis and Open spacing with Context sources: native row gap 8px on
      desktop / 12px on touch, without added button margins or moving the shared right edge.
- [x] 17.3 After approval, adapt existing assertions and run agreed regressions.

## Round-eight native body-inset review gate

- [ ] 16.1 Manually compare Context sources and OpenSpec bodies on desktop and touch: total side
      insets 4px/10px, host-owned touch card/tint/2px vertical padding, one shared pair of content
      edges and no progress indent. Check populated, taskless, loading and unavailable states.
- [x] 16.2 Confirm retained native control geometry, row minima, taskless progress, header
      navigation, automatic tracking/coverage checks and auto-height through the existing browser
      assertions, then run the agreed regressions after approval.

## Round-7b compact controls and header restoration gate

This gate supersedes round seven's removal of header navigation and native 28px row Open sizing.
Manual tracking, row workflows and the summary projection remain removed.

- [ ] 15.1 Manually review every right-side control against Context sources: 13px glyph, 2px desktop
      padding, 8px coarse-pointer padding, shared right edge and vertical centring, header gap 4px,
      accessible names and keyboard focus. Confirm progress geometry and auto-height remain intact.
- [ ] 15.2 Manually review restored New change/Open board/Refresh behaviour, including empty
      automatic tracking, scoped create claims, context changes and no board reload or automatic
      create.
- [x] 15.3 After approval, adapt affected existing assertions and run agreed regressions.

- [ ] 15.4 Manually review taskless rows showing only activity/name/Open, with no progress text,
      percentage or bar; confirm a scoped update with the first task reveals the whole progress
      block without remounting the row or adding refresh triggers.

## Round-seven read-only rows and review gate

Round seven supersedes the earlier expansion, workflow and manual-tracking requirements below.
Earlier checkmarks and proof records describe their baseline only, not this redesign. Automated
verification followed the later approval; the remaining unchecked items are manual acceptance.

- [ ] 14.1 Manually review non-expandable Subagents-style rows: live activity icon, stable name,
      compact ghost Open, compact task text/percentage, 100% check and thin bar. Confirm no
      workflow, Track/Untrack, inline creation form or expansion controls remain in Work Status.
- [ ] 14.2 Manually review automatic scoped item/worktree tracking, exact-directory coverage, active
      filtering, ignored legacy saved lists, labelled stale counts and disabled cached Open. Confirm
      main-panel navigation uses the existing scoped SDK/mailbox path without a board reload.
- [x] 14.3 After approval, adapt the existing panel/contracts/service/integration assertions for
      removed summary contracts, restored scaffold handoff, no manual storage access, listing-only
      progress, live state updates, late reads/handoffs and retained native geometry. Run the agreed
      regressions.

## Round-six Layout A boundary

- [ ] 13.1 Manually review Work Status alongside Layout A. Its tracking, native vertical rhythm, hit
      targets, host gutters and auto-height are outside this presentation change and retained.
- [x] 13.2 After approval, run affected regressions.

## Round-five manual review gate

- [ ] 12.1 Manually inspect native vertical rhythm: section header/row minima and spacing, full text
      line-height, compact Open alignment/hit targets, 4px host margins and auto-height.
- [x] 12.2 After approval, run affected regressions.

## Round-four manual review gate

- [ ] 11.1 Manually compare the frozen candidate with native Context sources: text/icons, aligned
      compact Open controls, host 4px margins, auto-height, status-only gutter fix and separate New
      change/Open board navigation without any manual Track control.
- [x] 11.2 After approval, run affected Work Status regressions.

## Round-three manual review gate

- [ ] 10.1 Manually inspect Work Status toast feedback, retained stale progress and header Refresh
      recovery, without local error paragraphs or row-specific retry panels.
- [x] 10.2 After approval, adapt affected assertions and run Work Status regressions.

## Round-two manual review gate

- [ ] 9.1 Manually inspect the rebuilt Work Status alongside the main-panel presentation
      refinements.
- [x] 9.2 After approval, run affected Work Status regressions. Earlier verification records remain
      baseline evidence.

## Approved native consolidation

- [x] 8.1 Remove the status-only permanent scrollbar reservation and redundant inline session
      instruction. Prove populated widths and separate New change/tracking semantics in the harness;
      final native geometry acceptance is owned separately by the parent.

Spec: specs/session-change-section/spec.md. Contracts, SDK evidence and shared ownership: design.md.
Implemented against the consolidated restructure and service foundations. Integration 6.4 and final
checks 7.1 and 7.2 remain lead-owned.

Agreed seams: existing `test/panel.test.mjs`, `test/service.test.mjs`, `test/contracts.test.mjs`,
`test/integration.test.mjs`. Extend their fixtures in place; add no test/helper files. For each
slice, confirm the test fails for the expected reason, implement, then run its focused verification
before checking it off.

Build the bundle each focused test reads: panel tests need `npm run build:panel` and
`npm run build:status`; service tests need `npm run build:service`; integration needs
`npm run build`. Contracts tests bundle their source. Filter directly with
`node --test --test-name-pattern='<pattern>' test/<existing-file>.test.mjs`.

## 1. Supported entry and packaging

The implementation checklist below records the historical baseline. Manual tracking, row workflows
and summary projections in that baseline are superseded by the read-only release scope and its
tests, not requirements to restore them.

- [x] 1.1 Coordinate the shared dependency update, then pin SDK 2.7.3, declare OpenChamber
      `>=2.7.3`, add the project-gated status entry and phone rail opt-in, and pin the development
      host to 2.7.3. At the service seam, extend the existing manifest test to assert that parsing
      retains the section entry, floor and unchanged capability set, rather than only checking parse
      success. Verify the focused service test and typecheck pass.
- [x] 1.2 Add the section HTML/TypeScript entry and status build script; include it in aggregate
      build/test, version staging, clean and HTML-format paths. At the panel seam, extend the
      existing server/host to serve a status frame, simulate resizing and verify theme-before-paint,
      project gating and an empty section. Add README usage/host-floor notes and update AGENTS.md
      focused-build guidance. Verify focused panel tests, build scripts, lint and format checks.

## 2. Scoped tracked-only reads

- [x] 2.1 Implement the tracked-only summary projection and its client decoder described in
      design.md. At the contracts seam, pin valid fields, invalid goal/artefact/spec-presence data
      and mismatched change/root/planning identities. At the service seam with the real CLI on a
      disposable root, pin counts remaining listing-owned and written versus missing/skipped spec
      deltas. Verify focused contracts and service tests pass.
- [x] 2.2 Apply existing request deadlines, input/output bounds, active-change and metadata
      containment checks to the new read. At the service seam, pin escaped metadata/output paths,
      rootless CLI error reconciliation and changed planning targets. Preserve the existing board
      batch-read assertion. Verify focused service tests and the existing board batch panel test.

## 3. Tracking and context lifecycle

- [x] 3.1 Add full project/checkout/root/planning/session tracking identity and instance-storage
      persistence. At the fake-host panel seam, pin saved ordering, explicit empty precedence,
      matching extension item then exact worktree fallback, bulk-archive exclusion, active-list
      filtering, ready session coverage and long-path hashed keys with identity validation. Verify
      focused panel tests pass.
- [x] 3.2 Implement the picker and explicit track/untrack writes, seeding the first write from
      inferred tracking. At the panel seam, pin progress-group ordering, append/remove, reload and
      second-client restore, disabled fresh-chat tracking, malformed storage, rejected writes and
      stale write responses after session/project replacement. Verify focused panel tests pass.
- [x] 3.3 Implement coalesced reads and disposal. At the panel seam, pin one mount read despite
      overlapping initial signals, at most one queued refresh, one read for the shown session's
      completed turn, none for initial idle or other sessions, and session-snapshot reads only when
      inferred tracking changes. Pin late results discarded after scope replacement and no
      polling/visibility reads or lifecycle-driven board reload. Pin two tracked changes among many
      requesting only their summaries, no tasks and no board batch. Verify focused panel tests pass.

## 4. Compact rows and current-chat workflows

- [x] 4.1 Mount the top bar and keyed collapsed rows with native controls. At the panel seam, pin
      exact summary/control names, always-present new-change control, chevron/dot/name/count,
      taskless count omission, ellipsis, stage theme colours and per-row read errors. Implement the
      corresponding layout. Verify focused panel tests pass.
- [x] 4.2 Add detail strips and retained expanded state. At the panel seam, pin task bars,
      artefact-only progress, two-line goal, both link-style controls and absence of task/workflow
      content in the strip. Pin retained DOM/focus/expansion during reads and themes, and collapse
      on context replacement. Verify focused panel tests pass.
- [x] 4.3 Derive main/alternate workflows from the board's shared stage sets and add the in-flow
      arrow list. At the panel seam, pin every stage, no configured-profile read, written-spec-only
      sync, validate last, no destination choices, mutual exclusion with the picker, frame growth
      and focus restoration on selection, Escape or arrow toggle. Verify focused panel tests pass.
- [x] 4.4 Reuse board prompt builders and attachment identity; add sync and validate-and-fix
      builders. At the panel seam, pin shared skill names and semantics, replacement unsent drafts,
      one change attachment, planning-only sync/validation guidance, no validation service call, no
      send/session/worktree/file effects, and rejected/stale composition without replay. Verify
      focused panel tests and typecheck pass.

## 5. Display cache and responsive preferences

- [x] 5.1 Add the bounded display-only cache. At the panel seam, pin stale names/counts/stages
      restored after scope confirmation on return, at most 50 exact session contexts, device feature
      gating, size trimming, unsupported/failed storage without instance fallback, cached actions
      disabled, complete old snapshots retained on a row/list failure and no cross-scope reuse.
      Verify focused panel tests.
- [x] 5.2 Reuse the tooltip preference/helper and propagate saved preference changes through the
      authenticated notification operation and SDK service events. At service/contracts seams, pin
      the allowed preference notification, invalid keys and delivery failures. At the panel seam,
      pin that the board setting updates the mounted section without status reads, survives remount,
      removes tooltips but retains accessible names and focus, and a delivery failure does not undo
      the saved choice. Verify focused panel, service and contracts tests pass.
- [x] 5.3 Complete the 320px layout without control-height overrides. At the panel seam, pin two
      long-name rows, top bar, open menu/picker and expanded strip without horizontal overflow on
      fine and coarse pointers; default-scale touch buttons retain native 36px height. Verify
      focused panel tests pass and inspect the section at sidebar width.

## 6. Scoped board handoffs

- [x] 6.1 Implement the scoped set/claim/cancel mailbox and SDK callback notifications from
      design.md, held by the service instance. At service/contracts seams, pin action decoding,
      fresh context/active-target checks, consume-once, latest-wins, request-id cancellation,
      expiry, the 32-request bound and notifier failures without redispatch. Inject notification
      through existing service test setup. Verify focused service and contracts tests pass.
- [x] 6.2 Wire rail opening, selection and scaffold-dialogue requests in the section and board
      controller. At the panel seam with two frames, pin already-mounted and initially closed
      boards, event-before-initial-load, plain open preserving the current view, change selection
      without board-wide reload, stale/unavailable targets requiring Refresh, and new-change opening
      the existing dialogue with no write until submission. Verify focused panel tests.
- [x] 6.3 Pin failure and disposal paths at the panel seam: root/session/planning replacement,
      duplicate events, page frames not claiming, failed/unsupported opener, request cancellation,
      lost replies without automatic retry and phone-style section unmount after opening the rail.
      Implement corresponding guards. Verify focused panel tests and existing create-dialogue
      cancellation/uncertain-outcome tests pass.
- [x] 6.4 Extend the existing integration test with the status entry and SDK event bridge to the
      real service. Pin tracking a fixture change, reading only its status, opening it on the rail
      and opening/cancelling the shared scaffold dialogue without a new scaffold or session. Verify
      the focused integration test after rebuilding all three bundles.

## 7. Lead-owned combined verification

- [x] 7.1 With all three implementation changes consolidated, rebuild installable bundles and run
      `npm run check`. Verify the existing panel suite in Chromium, Firefox and WebKit through the
      agreed harness, including affected board regressions from the SDK upgrade. Record commands,
      results and unavailable coverage; generated entries must match source.
- [x] 7.2 In the Docker development host, verify fresh/update installation, the host floor and
      combined model re-approval, then update/reinstall, Disable/Enable and confirm Enabled. Check
      tracking persistence, empty state, completed-turn refresh, row/menu/strip, tooltips, 320px
      touch sizing, rail selection and shared creation dialogue. Keep session/worktree creation
      within the user's authorised disposable checks. Stop every host started for these checks and
      report remaining coverage gaps. Do not require a persistent LAN host.

Combined verification and coverage limits:
[foundation verification record](../restructure-board-layout-and-project-page/tasks.md#consolidated-verification).

## Consolidation evidence

- Full central Chromium panel suite: 168/168 passed after `npm run build`. Native SDK sizing and
  width-stable loading controls are verified on fine/coarse pointers and at 14px/18px host interface
  sizes.
- The original feature and incremental review delta are merged with project actions. The three
  delivered review regressions retain active-row focus while removing unlisted rows immediately,
  reject obsolete held actions and handoffs, and wake pending coverage only on resolution.
- Central combined project/status/settings/SDK selection: 49/49 passed. Scoped service checks passed
  9/9, including the native SDK callback and manifest; contracts passed 9/9.
- A cross-feature two-frame regression failed before explicit change navigation closed the project
  view, then passed. Plain rail opening preserves that view without a listing reload.
- All three bundles were rebuilt centrally and independently reproduced byte-for-byte. Lint,
  typecheck, formatting, strict change validation and runtime dependency audit passed.
- Tasks 6.4, 7.1 and 7.2 remain lead-owned. No full matrix, live checks or real model generation was
  performed during consolidation.
