# Design

## Context

See `proposal.md` for motivation and scope.

- The host-popover presenter serves `primary-action.ts` (More), `workflow-button.ts` (destination
  arrow) and `board-view.ts` (view/section overflow). Board and `detail-view.ts` share primary
  actions, and gated `project-view.ts` authoring reuses the split button. Board More already uses
  the verified desktop dropdown and host-popover split. Reuse that seam for the other Board and
  Change menus, with explicit caller scope so shared controls in Work Status and Project stay
  host-backed.
- `label-filter.ts` owns the Board filter and `metadata-view.ts` owns Change label editing. Both
  compose `label-selector.ts`, which renders search, selected chips and suggestions.
- `controller.ts` already captures scope, epoch and session generation for composition and launches.
  It owns workflow availability, pending launches and partial/uncertain outcomes. Preserve it.
- `src/panel.ts` selects the popover renderer or normal controller from the host-ready surface.
  Desktop dropdowns stay in the already mounted main-panel frame.
- The installed SDK's `API.md`, Anchored popovers, documents `openPopover`, `features.popovers`,
  `surface: "popover"`, fresh opening IDs, host dismissal and phone bottom sheets. The SDK UI source
  shows that `mountMenu` owns an iframe-local popup, whereas `mountPopoverAnchor` is a hover/focus
  preview helper, not a click-only action menu.
- `createClient`, the authenticated service and `host.onServiceEvent` already carry settings
  notifications. `createHostedService` connects its notification callback to public `host.emit`. The
  documented popover API has no direct selection callback to its owner.
- The separate `improve-change-tracking` design owns Work Status menus and planned shared-action
  changes. Its files are not outputs of this change.

## Goals / Non-Goals

**Goals:** Share ordered action descriptors and live selection guards across both main-panel menu
presentations. Preserve the host opening lifecycle for menus assigned to it. Keep filter state and
metadata edits with their existing inline owners.

**Non-Goals:** A generic event bus, persisted menu state, another workflow dispatcher, independent
child-controller data loading, custom overlays, hover previews or a capability-based fallback. Keep
Work Status menus host-backed and leave dialogs and both Labels controls unchanged. Do not enable
Project authoring or Work Status or alter tracking semantics.

## Decisions

### Separate presentation from existing action authority

Present the existing ordered action descriptors and their captured selection callback through the
chosen surface. Share availability, enabled state, groups and separators, including any existing
non-workflow choices. Presenters do not calculate stages, launch sessions or decide whether tracking
actions are offered.

Keep the workflow main button and destination arrow as two adjacent controls with their existing
variants, sizes, label, chevron, tooltips and joined geometry. Anchor the dropdown to the arrow
without introducing another visible control, a gap or a change to the primary hit target. Keep
More's single horizontal-dot trigger and the Board toolbar's existing direct and compact
arrangements. The toolbar overflow keeps its horizontal-dot trigger and five unmarked rows; Labels
and its condition selector remain outside it. Selecting a toolbar action uses the Board's existing
presentation or section callback even without a resolved OpenSpec root.

Keep each caller's update/dispose ownership. Reuse the primary strip's keyboard reveal and
scroll-event synchronisation for both presentations. Ordinary updates that leave the captured
identity valid need not discard mounted triggers or recreate the normal view.

Alternative: implement a separate popover for every caller. That duplicates lifecycle and keyboard
work. A generic menu/workflow framework adds configuration without serving this small fixed set.

### Select main-panel menu presentation from the host form factor

Use the latest `ready.device?.formFactor` already received by the main-panel controller. Only
`desktop` selects the pinned SDK's public `mountMenu`, including in a narrow desktop rail and with a
coarse pointer. Use the existing host popover for `phone`, `tablet` and unknown form factor. Iframe
width and pointer type still inform layout and interaction where applicable; neither selects the
menu surface. A narrow touch-enabled outer web window can switch the host runtime to mobile. Follow
the resulting host report; do not infer or override it from the panel's dimensions or input.

Pass the presentation choice to per-change More and destination arrows in Board Card, Compact and
List and in Change, and to Board's `View and section options`. Keep Work Status on its existing host
path on all devices, including its combined menu. Deferred Project authoring keeps the shared
control's host path if separately enabled. A desktop selection runs directly through its live owner,
without loading a child frame or using the service relay. The host branch retains that relay. Both
branches check the captured opening, applicable owner, context, stage, visibility, enabled choice
and pending state before synchronously consuming a valid selection once. Opening and dismissal have
no action authority.

Capture the owning view and arrangement, reported device form factor and applicable action context
at opening. On view, arrangement, form-factor or context changes, retire or dispose the old opening
before accepting another, even if the new form factor uses the same surface. Apply the same
invalidation when a trigger is hidden or removed or the offered/disabled state changes. Late desktop
callbacks and late host selections or closes must not dispatch or affect replacements. Leave valid
mounted controls alone during unrelated renders.

Use the SDK dropdown's anchoring and keyboard interaction inside the main-panel iframe. The pinned
SDK 2.9.0 placement flips the popup without shrinking it when neither side can fit the whole menu.
Reuse Board More's fit treatment for short frames: bound the menu to usable frame space, capping
height to the room available on the larger side before placement so the choices can scroll. Keep
native placement and interaction in narrow panes. Reveal a panned List trigger before opening
without dismissing that first opening on the strip's own reveal scroll. Restore focus on Escape to
the still-applicable trigger or to its visible equivalent when replaced; leave focus at an outside
destination on ordinary dismissal. Use the supported menu handle and existing focus/reveal seams
rather than custom positioning, a second overlay or private SDK internals.

Using width or pointer would put a narrow desktop rail on the phone path or a wide tablet on the
desktop path. Using the host path on desktop would forgo the pinned SDK dropdown in the panel.

### Render only the requested content in the popover surface

Wait for the first host-ready snapshot in `src/panel.ts` and apply its theme. For
`surface === "popover"`, mount only the renderer named by the validated opening payload; otherwise
mount the normal controller for supported main-panel surfaces. Keep one `connectHost()` per frame,
not a second connection in an existing frame. Later ready/theme updates update the mounted surface
without rerunning its initialisation.

An action-list child validates a bounded payload from `ready.popover.data` and renders public SDK
ghost buttons and separators. Use public `navigationKey` and `moveListSelection` for enabled-item
navigation, with menu/menuitem semantics, appropriate focus and Enter/Space activation. Preserve
existing first/last navigation and dismissal, without importing private SDK UI internals. Disable
all selection controls after the first selection attempt.

Use `applyHostReady` and native SDK metrics, colours and touch targets. Scope only the layout needed
for a vertical list and remove `panel/index.html`'s whole-page minimum-height assumptions on the
popover surface. Report measured content height with `setHeight`; allow content scrolling within the
host limit. Do not copy desktop menu pixels or implement a second phone sheet.

Alternative: render another `mountMenu` inside the host popover. That adds a redundant trigger and
another clipped popup. The host popover is the container, not a prebuilt action-menu renderer.

### Use explicit activation and per-opening lifecycle

Gate host-popover opening on `ready.features.popovers`. On explicit activation, focus the source
trigger and use `host.openPopover` with `focus: true`, bottom-side preference and a fresh opening ID
within the SDK's documented format. The host flips/shifts desktop placement and chooses the phone
bottom sheet. Keep the opening payload within its documented JSON limit.

Track only one active opening per owning panel, with a fresh random owner identity per mount and an
opening identity per activation. Subscribe before opening. Reject an obsolete ready/open result and
match close events by opening ID. Dispose source-frame listeners on retirement. Observe captured
scroll/resize, trigger removal/hiding and relevant view/context changes; close and invalidate the
matching opening. Report anchor activity through the public API as needed for pointer/focus travel.
Do not let a stale result or close event retire a newer opening.

Use host dismissal and forwarding for Escape/outside interaction. Restore focus on keyboard
dismissal or completed selection only when the captured owner/trigger remains applicable; do not
steal focus after outside interaction or unrelated navigation. Retain the existing
visible-equivalent focus rules when toolbar controls switch between direct and compact arrangements.

Alternative: use `mountPopoverAnchor` unmodified. Its hover and focus opening changes action-menu
behaviour. Use low-level public popover calls with the small lifecycle required for explicit menus,
not a wrapper that intercepts or undoes the helper's preview events.

### Relay selection through the existing private service

Retain the authenticated `POST /action-menu/select` route and `action-menu-selection` service topic.
The request contains only bounded `ownerId`, `openingId` and `itemId` strings. Decode the same shape
in `src/contracts.ts`, `client.ts`, the service and the owner event consumer. Reject malformed data
and unknown fields; the endpoint accepts no executable workflow, prompt, filesystem path or URL.

Handle this notification-only route after authentication/body bounds but before the service's
mandatory `directory` validation. Unlike filesystem/CLI routes it needs no OpenSpec root or selected
directory. This preserves presentation-only toolbar choices even without a resolved project/root.
All existing filesystem routes retain their validation. The route emits once through the existing
callback and runs no CLI or filesystem operation.

For host popovers, the owner matches the random owner/opening identities to its live captured
opening and allowed item set. It consumes that opening synchronously before any await,
disables/retires the menu, requests close and invokes the existing callback only while its captured
context remains valid. The child does not close itself ahead of owner acceptance: otherwise a close
event could invalidate a legitimate selection still travelling through the service. It makes one
delivery attempt and shows a relevant failure without retrying; a successful HTTP response means
notification publication, not proof that a workflow ran. The owner alone reports the action's actual
outcome.

For workflows, preserve exact captured installation, project, chat, directory, root, planning
target, active collection/change, stage, allowed destinations, availability and pending-state
checks, including existing scope/session generations around asynchronous work. Capture identity when
the menu opens, not by rebuilding a closure for whichever context happens to receive the event.
Toolbar selections also require the original owner, context/view generation and visible applicable
trigger, but do not require an active workflow target.

Other frames may receive the service event; unmatched owners ignore it. No replay, storage, mailbox,
polling or service-side action execution is needed: a removed owner must not act. The scoped
callback is the authority, not child-supplied presentation data.

Alternative: dispatch from the child. That duplicates workflow machinery and cannot safely apply
toolbar actions to the original mounted board. Direct sibling-frame access and internal browser HTTP
bypass documented boundaries. A durable mailbox adds recovery that is actively unwanted for obsolete
menu selections.

### Keep both label controls inline

Jay rejected the host-popover presentation and interaction for both label controls during visual
review. Use the pre-migration controls at `a6f242bb` as the design reference. Both label controls
stay inline and are independent of how action menus are presented.

`label-filter.ts` owns the Board dropdown anchored to its Labels trigger inside the panel. Reuse its
viewport bounds, stock condition select, search, removable chips and Clear. Apply condition and
selection changes immediately from the Board's complete loaded active and archived catalogue, with
no additional reads or writes. Dismissal clears choice search and retains the applied filter in the
current planning context. Escape closes the condition menu first, then the outer dropdown; outside
dismissal leaves the destination's focus alone. Touch users enter search explicitly. Refresh retains
applied selections even when a selected label disappears from the loaded catalogue.

`metadata-view.ts` owns the Change Labels composite, including saved and draft chips, the mounted
Add label input and suggestions from loaded active and archived changes. Tapping the field or
tabbing to the input reveals the editor. Selecting a suggestion or Add, pressing Enter in the input,
or removing a chip updates the draft. Movement within the composite keeps the draft open. Leaving
the composite saves a changed draft through the existing scoped metadata path; Escape discards it.
Opening or leaving an unchanged editor does not write. There is no separate Add label trigger or
explicit Save/Cancel pair.

Keep context, active-change and pending-operation guards before writing; stale or read-only contexts
cannot save, and pending saves do not submit again. Preserve the prior value and host error feedback
on failure, and reconcile an unknown outcome with a fresh read without retrying the write. Goal
editing, Small Model generation and archived read-only presentation keep their own existing
behaviour.

Both inline owners reuse `label-selector.ts`. After restoring them, confirm there are no remaining
consumers before removing the picker child renderer, entry branch and label-only notification
contract, client call, service route and tests. The action-menu presenter, lifecycle and selection
relay remain in use.

### Require popover support for host-backed menus

For menus assigned to the host, give explicit unavailable/error feedback when support is absent or
opening fails. Keep direct primary-button behaviour intact. Do not fall back to `mountMenu`, change
manifest permissions or upgrade the SDK/host. Desktop Board and Change dropdowns and inline label
controls do not use a host popover capability check.

Use capability advertisement rather than claiming an unverified minimum host version. Document this
compatibility limitation when implementing. A fallback would keep two menu lifecycles and lose the
agreed phone presentation on unsupported hosts.

### Keep the changes independently owned

This change owns the main-panel action-menu presentation by reported layout, its host selection
relay, and the scoped return of Board and Change Labels to inline controls.
`improve-change-tracking` owns the Work Status layout and combines its destination and More choices
under one trigger using the same popover lifecycle. The main-panel split-button contract does not
apply to that surface. Keep non-workflow choices separate from workflow intents.

Before modifying overlapping implementation files, reconcile the current shared-control interfaces
with the other change's accepted implementation. Reuse compatible small presentation/relay pieces
where they exist, rather than duplicating them or modifying the other change's planning artifacts.
The main-panel spec delta modifies the entire existing destination requirement; when both changes
sync, retain both sets of accepted behaviour rather than replacing tracking additions with an older
copy of a shared requirement.

## Risks / Trade-offs

- Separate child-frame loading adds cold-open latency: keep the payload small and do not load change
  data or mount another controller.
- Public popovers supply a container rather than a menu: a small renderer and keyboard binding earn
  their cost by preserving accessibility and using native controls.
- Notification delivery can race close/context changes: consume once in the live owner, close only
  after acceptance and recheck before action dispatch. Never retry uncertain launches.
- Unsupported hosts lose dropdown-only destinations: explain the approved limitation; do not claim
  the existing manifest floor proves popover support.
- The desktop SDK menu stays inside the iframe. Verify reachability in the desktop rail rather than
  assuming that the host popover's placement or clipping behaviour applies to it.
- Shared files and requirement blocks overlap Work Status: preserve its independently accepted
  behaviour and keep its planning files untouched.
- Existing Docker screenshots demonstrate a disposable demo, not this implementation. Chromium touch
  emulation is not physical-phone acceptance or Firefox/WebKit evidence.

## Migration Plan

The initial migration, inline Labels restoration and desktop Board More split are complete. Extend
the existing panel tests and fake host at the presentation and dispatch seams for the remaining
main-panel menus, retaining Board More as regression coverage. The service protocol and its existing
coverage stay in place. Keep workflow semantics and all feature flags unchanged. Rebuild the
affected tracked bundles using the linked-dependency build flags from `AGENTS.md` where applicable.

Typecheck and autonomously verify the exact served candidate on the existing isolated Docker preview
before running suites. Update/reinstall and disable/enable the extension per `AGENTS.md`, preserving
the existing single SDK connection and Docker configuration. Check the Board toolbar, Card, Compact,
List and Change in wide, narrow and short desktop panes. Check the phone-emulated native sheet and a
narrow touch-enabled outer web window, observing the host's reported form factor before judging
presentation. Record bundle fingerprints, observations and any coverage gaps before suites run. Use
read-only or ephemeral checks that do not save metadata, submit prompts or create sessions or
worktrees. Proceed to the focused panel and applicable release checks in Chromium, Firefox and
WebKit after recording that evidence; this plan has no separate manual approval gate.

Rollback restores the previous matched extension bundles. There is no persisted menu-state
migration. Rollback does not undo saved label edits or remove sessions/worktrees created by
intentional workflow actions.
