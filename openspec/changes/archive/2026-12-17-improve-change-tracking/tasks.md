# Tasks

Target **1.6.0**. Work Status requires implementation and acceptance. New tracking uses the approved
OpenChamber 2.9.0 contract; older item formats stay untouched and are outside tracking.

Use the existing fake SDK host in `test/panel.test.mjs` for panel/host behaviour and the existing
`test/service.test.mjs` for selected summaries and manifest consistency. Do not add a test file or
helper. Capture the expected pre-fix failure for each behavioural regression, implement its vertical
slice and verify the focused test passes. Retain existing safety coverage.

Build the panel/status bundles before panel tests and the service bundle before service tests. Use
the test runner directly with a narrow name pattern, following `AGENTS.md`; do not pass flags
through `npm test`. Real CLI tests and ad hoc CLI checks require isolated disposable home variables.
Follow the project's heavy-job admission guidance before builds and test runs.

## 1. Resolve the unlink dependency

- [x] 1.1 Identify and document the actual supported public host/SDK contract for removing exactly
      this installation's matching change item from the current existing chat without sending or
      interrupting work, including a busy chat. Verify it against pinned documentation or primary
      source and record its version, permissions and consumer implications. Obtain approval before
      any required dependency or manifest upgrade. If no contract is available, report the blocker
      and leave Untrack and feature completion unfinished; do not invent an API or local workaround.

## 2. Current-chat Work Status membership

- [x] 2.1 In the existing fake-host panel seam, replace first-link-wins/worktree-fallback
      expectations with all matching current-chat active links, deduplicated in listing order.
      Restore the Work Status flag and manifest contribution together during this 1.6.0
      implementation so its tests run rather than skip. Implement projection in `tracked-change.ts`,
      retaining current-chat identity. Verify multiple links, chat switches, exact scope/coverage,
      exclusion of other chats/worktrees and project references, and absence of worktree-name
      inference or legacy manual-storage access. Run the existing service manifest-consistency
      check. Update the README to describe all linked changes in the current chat, not a
      checkout-wide overview.
- [x] 2.2 In the same panel seam, pin and implement live current-chat activity and current-chat
      completed-turn refresh during ordinary work. Verify every linked row reflects the same
      session, running/waiting/failed and neutral transitions, idle retaining membership, no
      activity-only change-data reads, no reads for another chat's completion, coalesced initial and
      queued refreshes, and rejection of stale reads/snapshots after chat or planning-context
      replacement. Preserve the main board's existing multi-session activity rules and read policy.

## 3. Prompt-free Track

- [x] 3.1 In the fake-host panel seam, pin and implement Track in the main panel's inactive
      Card/Compact/List slot with a neutral outline pin, accessible name and preference-aware
      tooltip `Track in this chat`, using the documented current-session linking operation and
      existing installation-aware change item. Verify linking while idle before work, adopting a
      busy unlinked chat, idempotent matching links, ordinary-chat activity afterwards, preserved
      composer text and the same owned link from current-chat draft preparation. Preserve
      active-session icon/navigation and native outline/disabled styling. Assert no compose, send,
      session/worktree creation, navigation or interruption request. Update the README's Track
      description.
- [x] 3.2 In the same panel seam, pin unavailable coverage, pending/repeated activation, stale menu
      and context replacement around Track, including late results after a chat switch. Implement
      authoritative original-context membership reconciliation for uncertain outcomes without an
      automatic mutation retry or false success in a replacement context. Verify cached display data
      and unavailable/archived changes cannot authorise linking.

## 4. Selected workflow reads

- [x] 4.1 In the existing service seam, pin and implement optional explicit selection on the
      summaries request through its private request/client/adapter path. Reuse existing per-change
      status/summary machinery rather than all-change status followed by filtering. Verify only
      selected changes' planning/metadata is read, empty selects none, invalid input fails, existing
      root/path/planning checks remain, per-change errors survive and the omitted-selection main
      board batch path retains its output and behaviour. Use existing CLI commands/output without a
      new CLI feature requirement.
- [x] 4.2 In the fake-host panel seam, pin and implement Work Status's linked-listed-only summary
      selection and normal skills/profile read. Verify listing counts remain authoritative,
      summary/profile errors do not invent stages or workflow readiness, summaries never widen to
      unlinked changes, no task/document or main-board read is added, and pending/failed refreshes
      retain display-only `Last known` data. Keep current-chat cache identity/bounds and optional
      device-storage behaviour; late reads and cache restoration must respect current membership.

## 5. Borderless Work Status rows, workflows and host popovers

- [x] 5.1 In the fake-host panel seam, pin and implement borderless Work Status rows without labels
      or per-change containers: compact passive status glyph, clickable name and inline full
      primary/destination/More controls, with a slim native-themed progress bar underneath. Reuse
      the main board's task/planning-artefact progress meaning and accessible exact counts. Verify
      no visible task/tracked-count captions, progress rings, expansion toggles or separate Open
      buttons; taskless progress must not be invented. Put New change, Open board and Refresh in a
      body footer, including empty state, without a header toolbar or duplicated host surface.
      Verify native targets/theme defaults, narrow-screen local action scrolling, keyboard reveal,
      retained focus, existing host gutters and auto-height for rows/progress/footer. Preserve main
      List's counts-only progress, labels and geometry except the agreed Track/Untrack changes.
      Update the README's row/control description without changing separate visual-refinement
      artefacts.
- [x] 5.2 In the same panel seam, pin and implement shared guarded per-change workflow dispatch and
      native More controls for Work Status. Verify stage/profile availability, exact captions,
      workflow/destination ordering, editable unsent current-chat prompts with Track after compose
      acknowledgement, and no composer link attachment. Verify independent compose/link failures,
      draft discard, repeated preparation and existing exact links. Verify explicit New chat and
      Apply-only New worktree launches, destination-owned automatic linkage, partial/uncertain
      outcomes and cancellation across stale stage/chat/context changes. Preserve installation-aware
      name/create navigation and consume-once handoff cancellation without reloading an already
      loaded matching board. Reuse the existing small seams rather than mounting another board or
      introducing a generic workflow framework.
- [x] 5.3 Extend the existing fake SDK host in the same panel seam for Work Status's public popover
      calls and implement host-popover destination/More menus. Branch the status entry for
      popover-only native SDK content without mounting another status controller or reading changes.
      Verify fresh opening IDs, explicit trigger activation, permitted-intent and exact
      originating-context guards, at-most-once selection, theme and fitted-height updates,
      accessible keyboard navigation, dismissal/focus recovery, retired-owner cleanup and late
      selection/replacement rejection. Cover desktop anchored and mobile-sheet requests, and honest
      unsupported/error behaviour without a clipped dropdown fallback. Opening/dismissal must not
      mutate links, compose, launch or cause data reads. Leave main-panel menu transport and the
      custom Labels filter unchanged. Use no new test file or helper.

## 6. Current-chat Untrack

- [x] 6.1 Against task 1.1's actual approved public contract, use the fake-host panel seam to pin
      and implement Untrack in this chat as a separate non-workflow More entry, including profiles
      with only one workflow. Verify actual current-chat item removal, disappearing Work Status
      membership, preserved other changes/chats and composer text, no send/interruption request,
      archived exclusion and re-tracking via Track or by preparing another draft. Keep workflow
      groups/order and destinations unchanged. Update the README's Untrack description.
- [x] 6.2 In the same panel seam, pin stale menus, pending activation, missing support/coverage,
      context replacement and uncertain unlink results. Implement original-context reconciliation
      without mutation retry or replacement-chat mutation. Verify cached/late reads cannot restore
      the removed row, focus moves to an appropriate retained control without dispatching an action,
      failures remain honest and no hidden-changes list or host-private storage is introduced.

## 7. Integrated acceptance

- [x] 7.1 Build the affected installable panel/status/service bundles and run lint, format checks,
      typecheck and focused panel/service tests. Record commands/results and inspect the diff
      without reverting unrelated dirty work. Verify the agreed private protocol and Work Status
      flag/contribution changes, with no upstream dependency/permission change unless separately
      approved. Confirm the intended Work Status tests actually ran, rather than counting skips as
      evidence.
- [x] 7.2 Perform the loopback development-host check from `AGENTS.md` after updating/reinstalling
      and disabling/enabling the extension. Ask before real session/worktree creation or prompt
      submission. Verify Track before work and during a running chat, ordinary-chat activity,
      multiple links, current-chat draft preparation and discard, automatic links from both new
      destinations, current-chat switching and actual supported Untrack preserving other chats.
      Inspect borderless rows, progress, no visible counts, inline actions, body-footer utilities
      and pin controls under native themes. Verify Work Status menus escape its frame on desktop and
      open as native bottom sheets from mobile Work Status, with selection, dismissal, keyboard and
      stale-context behaviour. Distinguish mobile emulation from physical-device evidence; the
      disposable menu preview is feasibility evidence, not implementation acceptance. Observe the
      existing SDK stream passively, without a second connection in the iframe. Record observed
      behaviour and unavailable evidence; fake-host unlink tests do not substitute for real
      supported-link removal.
- [x] 7.3 Before release inclusion, run `npm run check`, browser verification in Chromium, Firefox
      and WebKit using the existing suites/prerequisites, and
      `openspec validate improve-change-tracking --strict --no-interactive`. Report each browser's
      evidence and any unavailable coverage explicitly. Do not declare completion while the unlink
      dependency or required acceptance remains unresolved.

## 8. Compact controls after the Docker preview

This section supersedes the pin and three-control Work Status layout recorded in the completed tasks
above. Tracking, launch and popover safeguards still apply.

- [x] 8.1 Replace the inactive Track icon with a chain link. Give Work Status a labelled primary
      action and one More popover, with the primary's alternate destinations, existing secondary
      groups and separate Untrack entry. Use stock SDK `xs` desktop controls, ghost More and footer
      icons, and keep the existing touch targets. Preserve the main-panel split buttons and scoped
      dispatch. Update the affected UI expectations in the existing panel suite.
- [x] 8.2 Rebuild the affected panel/status bundles and show the refreshed Docker preview for
      acceptance. Inspect desktop and phone-emulated targets, narrow rows, empty-state height and
      refresh feedback. After visual acceptance, run focused panel checks for menu order, disabled
      and stale contexts, keyboard and focus recovery, and main-panel split-button parity. Use the
      existing release checks for the accepted revision.

## 9. Coherent Work Status loading and unclipped actions

- [x] 9.1 In the existing fake-host panel seam, seed a counts-only snapshot and hold selected
      summaries and skills separately. Pin and implement one initial reveal with current-chat
      activity, applicable actions and actual task or artefact progress, including no invented bar
      for a taskless row. Cover eligible `Last known` fallback on failure, exact-context guards and
      no additional reads. Extend the held-refresh check through pending summaries and skills:
      retained rows, progress and footer keep their geometry while stale actions remain gated.
- [x] 9.2 In the same panel seam, pin fitting desktop and touch widths and a width that requires
      local action scrolling. Verify the final primary's visible edge, Tab and Shift+Tab reveal,
      retained focus on resize, native target sizes and no page overflow. Implement Work Status
      paint clearance and the corresponding focus reveal, preserving More-before-primary order, host
      gutters and the 6px/12px/6px reference spacing.
- [x] 9.3 After implementation is authorised, inspect the exact loopback revision on narrow desktop
      and in phone emulation. Run the focused browser regressions and use the existing release
      checks for the accepted revision.

## Workflow follow-up

- Review and verify the implementation against the revised artefacts before synchronising specs and
  archiving this change.
- Release inclusion requires explicit acceptance, not merely the 1.6.0 label or a restored flag.
- Keep release publication, the separate visual change, main-panel menu migration, custom Labels
  filter changes and any upstream implementation outside this change's implementation authorisation.
