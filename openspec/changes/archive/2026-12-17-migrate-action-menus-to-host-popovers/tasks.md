# Tasks

## 1. Selection boundary and popover surface

- [x] 1.1 Implement the bounded selection decoder, client call and authenticated notification-only
      relay described in design.md. Extend `test/contracts.test.mjs` and `test/service.test.mjs` at
      the protocol/service seams to pin accepted and malformed input, authentication, one
      notification, delivery failure and no CLI/filesystem work; preserve existing filesystem-route
      validation and allow presentation-only notifications without workflow context. Verify the
      focused cases fail before implementation and pass afterwards; rebuild the service bundle
      before its tests.
- [x] 1.2 Implement the small action-list renderer and surface-aware panel entry with one SDK client
      per frame. Extend the existing fake host in `test/panel.test.mjs`, without a new helper/file,
      to mount a genuine separate popover entry and pin named menu/items, public SDK
      control/navigation behaviour, disabled choices, content-height reporting, theme retention and
      no board/controller reads from the child. Verify the focused cases fail first and pass after
      rebuilding the panel.

## 2. Workflow menu migration

- [x] 2.1 Replace More and destination dropdowns through the shared presenter, retaining existing
      split-button layout and guarded action callbacks. Extend `test/panel.test.mjs` at the
      fake-host menu/dispatch seam to pin click/touch/keyboard-only opening, workflow/destination
      parity across Card, Compact, List and opened changes, unchanged unsent current-chat
      composition and existing explicit-launch behaviour. Keep Project authoring disabled while
      updating its shared control wiring. Verify failing-first focused cases pass after the panel
      rebuild.
- [x] 2.2 Implement the per-opening lifecycle and live-owner selection checks in design.md. Extend
      `test/panel.test.mjs` at the fake-host race/lifecycle seam to pin consume-once selection,
      wrong-owner/unknown/duplicate selections, stale close/open responses, chat/context/stage and
      availability changes, pending launches, owner removal/hiding, scroll/resize dismissal,
      keyboard focus recovery and constrained-strip reveal before first opening. Include a delayed
      selection delivery to prove the child does not close ahead of owner acceptance. Verify
      failing-first focused cases pass without automatic opening or launch retries.

## 3. Remaining action menu and compatibility

- [x] 3.1 Migrate View and section options through the same presenter and preserve its existing five
      unmarked actions and separator. Extend `test/panel.test.mjs` at the toolbar/fake-host seam to
      pin presentation and collapse/expand actions, an unresolved OpenSpec root, responsive trigger
      replacement and focus recovery, no selection on dismissal, and unchanged search, Labels and
      operation counts. Verify failing-first focused cases pass after rebuilding the panel; inspect
      the main-panel source to confirm no simple action dropdown call remains.
- [x] 3.2 Implement explicit unsupported/open/delivery-failure feedback without the old dropdown,
      custom sheet or dependency upgrade. Extend `test/panel.test.mjs` at the fake-host
      capability/error seam to pin honest relevant feedback, unchanged direct primary actions and no
      automatic retry. Update the concise README menu/compatibility guidance in this slice and
      verify it matches the passing focused cases and capability-gated behaviour.

## 4. Integrated verification

- [x] 4.1 Reconcile overlapping shared-control implementation and modified requirement blocks with
      the current accepted Work Status work, preserving both scopes without editing its planning
      artifacts or enabling its release flag. Verify the final diff contains this migration only,
      retains Labels/form controls and deferred Project authoring, and preserves the separately
      accepted non-workflow menu choices wherever shared interfaces are used.
- [x] 4.2 Rebuild the tracked panel and service bundles using `AGENTS.md`'s linked-dependency flags
      where applicable, then run the agreed focused protocol/service/panel checks, lint, format
      check and typecheck. Verify generated bundles match the implemented protocol and report exact
      results.
- [x] 4.3 Update/reinstall and disable/enable the extension in the existing loopback development
      host, without changing Docker configuration. Verify real desktop anchored menus and
      phone-emulated bottom sheets, keyboard selection/dismissal, theme/typography, usable touch
      targets and responsive retirement using presentation-only toolbar choices. Record
      browser/device evidence and any gaps; do not create real sessions/worktrees or submit prompts
      without separate approval.
- [x] 4.4 Before 1.6.0 inclusion, run `npm run check` and the existing panel checks in Chromium,
      Firefox and WebKit. Verify no regression in workflow guards, excluded controls or deferred
      features, and report unavailable browser or physical-device coverage explicitly rather than
      treating the demo screenshots or touch emulation as acceptance.

## 5. Superseded label-picker migration

Sections 1–4 record the completed action-menu migration. Tasks 5.1–5.3 record the completed
label-host-popover work for the earlier candidate. The decision to restore Board Labels and Change
Labels inline supersedes that work and its verification for those two controls.

- [x] 5.1 Move Board Labels to the shared host popover lifecycle. Keep the stock condition select,
      search, chips, Clear, live Board updates and the existing trigger badge. Use only loaded label
      data and retain accessible focus, including explicit search focus on touch. Verify that
      applied labels survive host dismissal, obsolete openings cannot change the Board and large
      catalogues remain searchable without new change reads.
- [x] 5.2 Move Add label into a host popover with an editable chip draft and explicit Save and
      Cancel. Keep suggestions, Enter and Add for staging a new label, and the existing scoped save
      path. Verify one save for the intended active change, no writes from dismissal or stale
      openings, and unchanged Goal editing, label generation and archived read-only behaviour.
- [x] 5.3 Rebuild the affected installable bundles and preview both pickers on the loopback Docker
      host before running suites. After visual review, cover the changed host-frame interactions and
      notification validation in existing tests, with no new test file or helper. Verify keyboard
      focus and Escape, mobile sheet and keyboard behaviour, unsupported-host feedback and no
      regression in the one-shot workflow menus. Run the applicable project checks and strict
      OpenSpec validation; record browser and device coverage.

## 6. Restore both inline label controls

- [x] 6.1 Restore the Board Labels dropdown from the pre-migration implementation. Retain the
      anchored placement, condition select, full loaded-catalogue search, chips, Clear, trigger
      badge, inner-before-outer Escape and touch behaviour. Apply the filter locally, keep its
      context and retention rules, and introduce no additional reads or writes.
- [x] 6.2 Restore the Change Labels inline composite. Save changed labels when focus leaves the
      editor, keep internal focus changes in the draft and cancel on Escape. Retain the scoped save,
      pending and failure guards, and preserve Goal, Small Model generation and archived read-only
      behaviour.
- [x] 6.3 Check callers and remove only unused label-picker child-frame and relay code, styles and
      protocol coverage. Reconcile the affected expectations in existing test files. Retain the
      shared label selector, action menus and their selection relay.
- [x] 6.4 Rebuild the affected tracked bundles, typecheck and preview the exact served revision on
      the existing loopback Docker host. Check both inline controls on desktop and with phone
      emulation, then show Jay the preview before running suites. Use read-only or ephemeral checks
      without saving metadata, submitting prompts or creating sessions or worktrees.
- [x] 6.5 After Jay's preview review, run the focused panel, contract and service checks for
      position, keyboard and touch behaviour, local filtering, save-on-blur and Escape cancellation,
      context and pending guards, and unchanged action-menu dispatch. Record the exact results and
      gaps.
- [x] 6.6 Run the applicable release checks, including `npm run check`, the existing panel checks in
      Chromium, Firefox and WebKit, and strict OpenSpec validation. Record coverage for the revised
      candidate.

## 7. Use the SDK dropdown for Board More on desktop

- [x] 7.1 Route per-change More in Card, Compact and List to the pinned SDK dropdown only when the
      host reports desktop. Keep the host path on phone, tablet and unknown form factor. Share the
      existing choices, ordering, separators and guarded selection callback. Preserve the trigger,
      List reveal, keyboard and focus behaviour. Retire stale openings on presentation, form factor
      or context changes. Keep Change and Work Status More, workflow arrows, Board toolbar menus and
      both Labels controls on their existing paths.
- [x] 7.2 Rebuild the affected tracked bundles and typecheck. Before running suites, autonomously
      review the exact served build in the existing isolated Docker preview. Check anchoring,
      reachability and Escape focus in a narrow desktop rail across Card, Compact and List,
      including a panned List action strip. Check the native sheet and dismissal with phone
      emulation. Record served bundle hashes, observations and coverage gaps without saving
      metadata, submitting prompts or creating sessions or worktrees. Proceed after recording the
      review without a separate manual approval gate.
- [x] 7.3 Extend focused coverage in `test/panel.test.mjs` using the existing fake host and browser
      checks. Cover all three Board presentations, desktop independent of width and pointer,
      phone/tablet/unknown host routing, unsupported-host behaviour, bounds and keyboard/focus.
      Verify item parity, disabled and pending guards, one dispatch through the live owner, no relay
      on desktop, and no stale selection after presentation, device or context changes. Keep
      existing coverage for the menus and Labels controls outside this split.
- [x] 7.4 Run the applicable repo release checks on the previewed candidate: `npm run check`
      (including Chromium), the existing Firefox and WebKit panel suites, and the OpenSpec 2.0.0 npm
      floor checks when qualifying the release, using `AGENTS.md`. Record exact commands, results
      and any coverage gaps. Refresh preview evidence before suites if the tested build changes.
- [x] 7.5 Strictly validate both changes. Verify the Board More implementation and evidence against
      the revised proposal, design, specs and tasks, including unchanged companion tracking and
      inline Labels behaviour. Record the final Apply state and candidate hashes.

## 8. Use the desktop dropdown for the remaining Board and Change action menus

- [x] 8.1 Extend the verified Board More routing to destination arrows in Board Card, Compact and
      List and in Change, and to Change More. Use the reported host form factor, share existing
      rows, once-only live-owner guards and dispatch, and retain the host relay for phone, tablet
      and unknown form factor. Preserve split-button geometry, trigger labels and tooltips, menu fit
      and focus, List reveal, Work Status's host path and deferred Project authoring. Extend the
      existing fake-host menu and dispatch cases in `test/panel.test.mjs` to pin these behaviours at
      the affected controls.
- [x] 8.2 Route Board's `View and section options` through the same layout choice. Retain its five
      unmarked rows and separator, the two toolbar arrangements and their focus recovery, and
      support presentation-only selection without an OpenSpec root. Extend the existing toolbar
      cases in `test/panel.test.mjs` to pin row parity, guarded selection, no action on dismissal or
      resize, and retained Search, inline Labels and condition state. Verify both inline Labels
      controls, form selects and dialogs retain their existing behaviour.
- [x] 8.3 Rebuild affected tracked bundles and typecheck, then verify the exact served candidate in
      the existing isolated Docker preview before running suites. Check toolbar overflow, Card,
      Compact, a panned List strip and Change in wide, narrow and short desktop panes. Check the
      phone-emulated host sheet and a narrow touch-enabled outer web window against the host's
      reported form factor. Record served bundle hashes, reachability, split geometry, dismissal,
      focus and coverage gaps without saving metadata, submitting prompts or creating sessions or
      worktrees. Proceed after recording the review without a separate manual approval gate.
- [x] 8.4 Run the targeted panel checks after the preview. Verify desktop routing independent of
      iframe width and pointer, the host path on phone/tablet/unknown, and explicit feedback when
      that path is unsupported or fails. Pin that desktop does not need popover support or use the
      relay; a valid choice reaches its live owner once and dismissal, disabled choices and stale
      openings do not dispatch. Cover view, layout, context, stage, availability and pending-state
      invalidation, unchanged Labels and dialogs, and host-backed Work Status on desktop and mobile.
      Use the existing panel test file and fake host and record exact results and gaps.
- [x] 8.5 Run the applicable release checks on the previewed candidate: `npm run check` (including
      Chromium), the existing Firefox and WebKit panel suites, and the OpenSpec 2.0.0 npm floor
      checks when qualifying the release, using `AGENTS.md`. Record exact results and coverage gaps,
      distinguishing emulation from physical-device coverage. Refresh preview evidence before suites
      if the served candidate changes.
- [x] 8.6 Strictly validate this change and run OpenSpec Verify against the revised proposal,
      design, specs and tasks. Reconcile the implementation and recorded evidence with the unchanged
      companion Work Status behaviour and inline Labels contracts. Record the final Apply state,
      candidate hashes and any remaining coverage gaps.
