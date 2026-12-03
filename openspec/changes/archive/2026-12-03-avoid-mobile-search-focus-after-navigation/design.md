# Design

## Context

See proposal.md for the fork revision and issue. `controller.ts` explicitly focuses Search after
deletion and after Back without a return card. The existing Project and specs chevron is a non-text
focus target; the controller already uses it when leaving Project. Device reports arrive on the
existing ready handler.

The design is included to settle shared device integration and keep the contributor's broader
autofocus policy out of this narrower fix.

## Goals / Non-Goals

**Goal:** share one board-return focus choice for the two reported paths.

**Non-goals:** a global autofocus framework, New change initial-focus changes, metadata editor
changes, keyboard layout or a new stored preference.

## Decisions

- Adapt only the navigation portion of Daniel's `v2/no-touch-autofocus` commit. Keep a
  controller-local touch flag from `ready.device`: coarse pointer or phone means touch; absence
  means the existing non-touch behaviour. No new SDK listener or browser feature probing is needed.
- Add one narrow board-focus function: choose the Project and specs control on touch and Search
  otherwise. Use it after deletion and only when Back has no available card. Keep the existing queue
  timing and current-context guards.
- Do not copy the fork's generic `autoFocus` policy or its `src/panel/device.ts`. The keyboard
  change owns that module for layout, and a global text-field interception would broaden issue #8.
  Two branches both introducing a file named device.ts are not a shared API.
- Extend `test/panel.test.mjs`'s ready fixture with device reports and adapt the contributor's
  fine/coarse Delete/Back cases. Assert activeElement, unchanged Search text and the available-card
  path. Keep direct Search interaction covered.

## Risks / Trade-offs

- Focus on a text input can raise a phone keyboard, but a headless focus assertion cannot prove a
  physical OS keyboard stayed closed. Report emulation and device observations separately.
- The Project control is available in the normal resolved-board return context. Preserve existing
  context invalidation rather than focus a stale or hidden control after project replacement.
- Hybrid-device form factor is only as accurate as the host report. This small fix follows the SDK's
  signal without persisting its interpretation.

## Migration Plan

Adapt the pinned controller/test changes to current dev; do not merge the donor's rc.2 branch. No
private protocol, service, permission or stored-data change is needed. Rebuild the panel and review
touch and keyboard navigation in the loopback host. Reverting this focus choice restores the Search
fallback without changing data. Combined release acceptance is owned by the panel-identity tasks.
