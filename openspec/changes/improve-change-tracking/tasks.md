# Tasks

Target **1.6.0**. Planning does not implement or enable Work Status. Untrack and complete feature
acceptance remain blocked until task 1.1 establishes a supported, approved upstream contract.

Use the existing fake SDK host in `test/panel.test.mjs` for panel/host behaviour and the existing
`test/service.test.mjs` for selected summaries and manifest consistency. Do not add a test file or
helper. Capture the expected pre-fix failure for each behavioural regression, implement its vertical
slice and verify the focused test passes. Retain existing safety coverage.

Build the panel/status bundles before panel tests and the service bundle before service tests. Use
the test runner directly with a narrow name pattern, following `AGENTS.md`; do not pass flags
through `npm test`. Real CLI tests and ad hoc CLI checks require isolated disposable home variables.
Follow the project's heavy-job admission guidance before builds and test runs.

## 1. Resolve the unlink dependency

- [ ] 1.1 Identify and document the actual supported public host/SDK contract for removing exactly
      this installation's matching change item from the current existing chat without sending or
      interrupting work, including a busy chat. Verify it against pinned documentation or primary
      source and record its version, permissions and consumer implications. Obtain approval before
      any required dependency or manifest upgrade. If no contract is available, report the blocker
      and leave Untrack and feature completion unfinished; do not invent an API or local workaround.

## 2. Current-chat Work Status membership

- [ ] 2.1 In the existing fake-host panel seam, replace first-link-wins/worktree-fallback
      expectations with all matching current-chat active links, deduplicated in listing order.
      Restore the Work Status flag and manifest contribution together during this 1.6.0
      implementation so its tests run rather than skip. Implement projection in `tracked-change.ts`,
      retaining current-chat identity. Verify multiple links, chat switches, exact scope/coverage,
      exclusion of other chats/worktrees and project references, and absence of worktree-name
      inference or legacy manual-storage access. Run the existing service manifest-consistency
      check. Update the README to describe all linked changes in the current chat, not a
      checkout-wide overview.
- [ ] 2.2 In the same panel seam, pin and implement live current-chat activity and current-chat
      completed-turn refresh during ordinary work. Verify every linked row reflects the same
      session, running/waiting/failed and neutral transitions, idle retaining membership, no
      activity-only change-data reads, no reads for another chat's completion, coalesced initial and
      queued refreshes, and rejection of stale reads/snapshots after chat or planning-context
      replacement. Preserve the main board's existing multi-session activity rules and read policy.

## 3. Prompt-free Track

- [ ] 3.1 In the fake-host panel seam, pin and implement Track in the main panel's inactive
      Card/Compact/List slot using the documented current-session linking operation and existing
      installation-aware change item. Verify linking while idle before work, adopting a busy
      unlinked chat, idempotent matching links, ordinary-chat activity afterwards, preserved
      composer text and automatic workflow linking. Assert no compose, send, session/worktree
      creation, navigation or interruption request. Update the README's Track description.
- [ ] 3.2 In the same panel seam, pin unavailable coverage, pending/repeated activation, stale menu
      and context replacement around Track, including late results after a chat switch. Implement
      authoritative original-context membership reconciliation for uncertain outcomes without an
      automatic mutation retry or false success in a replacement context. Verify cached display data
      and unavailable/archived changes cannot authorise linking.

## 4. Selected workflow reads

- [ ] 4.1 In the existing service seam, pin and implement optional explicit selection on the
      summaries request through its private request/client/adapter path. Reuse existing per-change
      status/summary machinery rather than all-change status followed by filtering. Verify only
      selected changes' planning/metadata is read, empty selects none, invalid input fails, existing
      root/path/planning checks remain, per-change errors survive and the omitted-selection main
      board batch path retains its output and behaviour. Use existing CLI commands/output without a
      new CLI feature requirement.
- [ ] 4.2 In the fake-host panel seam, pin and implement Work Status's linked-listed-only summary
      selection and normal skills/profile read. Verify listing counts remain authoritative,
      summary/profile errors do not invent stages or workflow readiness, summaries never widen to
      unlinked changes, no task/document or main-board read is added, and pending/failed refreshes
      retain display-only `Last known` data. Keep current-chat cache identity/bounds and optional
      device-storage behaviour; late reads and cache restoration must respect current membership.

## 5. Shared List rows and workflows

- [ ] 5.1 In the fake-host panel seam, pin and implement shared List-style Work Status rows without
      labels, using a compact passive status glyph, clickable name, full primary/destination
      controls and More rather than progress rings or a separate Open button. Verify accessible
      exact counts, no visible progress graphics, native targets, narrow-screen local action
      scrolling, keyboard reveal, retained focus, existing host gutters and auto-height behaviour.
      Preserve main-panel labels and geometry except the agreed Track/Untrack changes. Update the
      README's row/control description without changing the separate visual-refinement artefacts.
- [ ] 5.2 In the same panel seam, pin and implement shared guarded per-change workflow dispatch and
      native More controls for Work Status. Verify stage/profile availability, exact captions,
      workflow/destination ordering, editable unsent current-chat prompts, explicit New chat and
      Apply-only New worktree launches, installation-aware automatic linkage, partial/uncertain
      outcomes and cancellation across stale stage/chat/context changes. Preserve installation-aware
      name/create navigation and consume-once handoff cancellation without reloading an already
      loaded matching board. Reuse the existing small seams rather than mounting another board or
      introducing a generic workflow framework.

## 6. Current-chat Untrack, blocked by 1.1

- [ ] 6.1 Against task 1.1's actual approved public contract, use the fake-host panel seam to pin
      and implement Untrack in this chat as a separate non-workflow More entry, including profiles
      with only one workflow. Verify actual current-chat item removal, disappearing Work Status
      membership, preserved other changes/chats and composer text, no send/interruption request,
      archived exclusion and explicit re-tracking or normal workflow re-linking. Keep workflow
      groups/order and destinations unchanged. Update the README's Untrack description.
- [ ] 6.2 In the same panel seam, pin stale menus, pending activation, missing support/coverage,
      context replacement and uncertain unlink results. Implement original-context reconciliation
      without mutation retry or replacement-chat mutation. Verify cached/late reads cannot restore
      the removed row, focus moves to an appropriate retained control without dispatching an action,
      failures remain honest and no hidden-changes list or host-private storage is introduced.

## 7. Integrated acceptance

- [ ] 7.1 Build the affected installable panel/status/service bundles and run lint, format checks,
      typecheck and focused panel/service tests. Record commands/results and inspect the diff
      without reverting unrelated dirty work. Verify the agreed private protocol and Work Status
      flag/contribution changes, with no upstream dependency/permission change unless separately
      approved. Confirm the intended Work Status tests actually ran, rather than counting skips as
      evidence.
- [ ] 7.2 Perform the loopback development-host check from `AGENTS.md` after updating/reinstalling
      and disabling/enabling the extension. Ask before real session/worktree creation or prompt
      submission. Verify Track before work and during a running chat, ordinary-chat activity,
      multiple links, List workflows, current-chat switching and actual supported Untrack preserving
      other chats. Observe the existing SDK stream passively, without a second connection in the
      iframe. Record observed behaviour and unavailable evidence; fake-host unlink tests do not
      substitute for real supported-link removal.
- [ ] 7.3 Before release inclusion, run `npm run check`, browser verification in Chromium, Firefox
      and WebKit using the existing suites/prerequisites, and
      `openspec validate improve-change-tracking --strict --no-interactive`. Report each browser's
      evidence and any unavailable coverage explicitly. Do not declare completion while the unlink
      dependency or required acceptance remains unresolved.

## Workflow follow-up

- Review and verify the implementation against the revised artefacts before synchronising specs and
  archiving this change.
- Release inclusion requires explicit acceptance, not merely the 1.6.0 label or a restored flag.
- Keep release publication, the separate visual change and any upstream implementation outside this
  change's implementation authorisation.
