# Design

## Context

See `proposal.md` for motivation and the three delta specs for acceptance criteria. The approved
mockup establishes spacing and sizing, not runtime evidence.

Both document views call `mountLayout`, but `detail-view.ts` creates a nested scroller containing
metadata and sticky tabs, while `project-view.ts` puts its properties and tabs in the fixed header.
Both already use SDK tabs and `mountDocumentPanel`. `.artifact-tabs .oc-sdk-tabs` removes the SDK's
track padding; its surrounding wrapper also clips overflow.

`mountPrimaryAction` owns workflow groups, but only its card caller supplies a flex-gap class. The
Change footer's gap applies outside the unstyled group container. Work Status mounts its own extra
small buttons and overrides their dimensions in `panel/status.html`; the panel already has a shared
`mountIconButton` using SDK small ghost buttons.

The SDK drawing kit supplies controls, not document-screen layouts. The geometry overrides belong to
this extension, and native sticky positioning is sufficient. SDK 2.7.3 has a confirmed focus-style
conflict: its selected tracked-tab background resets the generic keyboard-focus fill. The tab-focus
adaptation below addresses that conflict without changing native geometry or the SDK.

## Goals / Non-Goals

**Goals:** Give necessary custom layout one owner and prefer SDK control geometry. Preserve mounted
DOM, tab-specific state and existing resource lifetimes.

**Non-Goals:** A configurable screen framework, merged view controllers, new SDK calls, new test
infrastructure, unrelated dialogue redesign or a broader stylesheet tidy-up.

## Decisions

### Extend the existing layout module with one document composition

Add a small document-layout constructor beside `mountLayout` in `src/panel/layout.ts`. It composes
the existing shell and returns concrete elements for title, notices/properties, scroller, toolbar,
tab-panel content and footer. Both document views append their existing mounted controls into those
elements. Keep the existing generic layout available for Board and other callers.

The composition owns structural classes, the single scroller, sticky background and shared property
spacing. It takes no behaviour callbacks, loading state, slot configuration or tab-selection model.
Views retain their existing data reads, selected tabs, per-tab scroll bookkeeping and SDK handles.
Keep Change's controlled panel identity and extend the same tab/panel linking pattern to Project.

A direct Project-only move would be smaller initially but leave the evidenced layout drift in place.
A generic view framework would add configuration without removing view-specific state. The small
composition shares only the structure that has already diverged.

### Remove overrides before adding tab styling

Restore the SDK's tab-track padding in both views. Keep SDK borders, shadows and radii. Retain outer
overflow clipping only if it is necessary after the padded track is checked. Preserve horizontal
track scrolling and keyboard feedback.

The existing Change short-document minimum-height calculation assumes a zero-padding toolbar.
Account for the restored track padding in the shared layout's declarative sizing and verify
short/loading tab switches in both views. Do not add measurement observers or scroll synchronisers.
If the border remains clipped, pause for visual inspection before adding further CSS; the identified
cause is provisional.

For keyboard focus, keep the SDK's native hover-coloured gradient fill through one narrowly scoped
selected-tab `:focus-visible` rule in `panel/index.html`, shared by Change and Project. Its
specificity must exceed the SDK's selected tracked-tab background rule. Preserve tab padding,
borders, shadows, radii and horizontal scrolling. This adapts the confirmed SDK cascade conflict; it
does not introduce another focus design.

At the existing `withPanel` seam, compare the selected tab's rendered appearance before and after
keyboard focus in both views, including light/dark themes, narrow widths and larger text. Matching
`:focus-visible` alone is insufficient: the focus fill must visibly differ from the unfocused
selected state. Build/typecheck and deploy the candidate for visual approval before automated
follow-up runs; obtain baseline-failure and candidate-pass evidence after approval.

### Let shared parent groups own field and section spacing

Use two small CSS classes in the panel stylesheet: `.field-group` is a grid with an 8px gap;
`.section-stack` is a grid with a 16px gap. Apply them to the containers that own those
relationships instead of adding margins to individual fields or changing the SDK's field rules.

Change metadata, Project properties, Settings preferences and version fields, and New change's
fields use `.field-group`. Dialogue headings, field groups, notices and footers use `.section-stack`
where they form separate sections. Settings About's heading, optional warning and version group use
the same section rule. Keep SDK label/input spacing, descriptions and label-row actions unchanged.

The shared document composition groups notices and property fields into one section stack before the
toolbar. Keep its 16px following space and retain the existing single scroller, sticky toolbar and
per-tab scroll bookkeeping. A hidden notice is excluded from grid layout, so it leaves no gap. This
restores separation between Project's warning and Planning root without a caller-specific margin or
a global gap between the sticky toolbar and its document.

Use existing DOM wrappers where possible and add only the grouping New change and the document
composition need. No configurable stack component, new layout module or measurement logic is
required.

### Let the workflow component own group spacing

`mountPrimaryAction` applies a shared wrapping row class to its root, so cards and Change use the
same rule. Keep each `mountWorkflowButton` split pair intact. Use a footer-scoped narrow override
for the agreed 4px gap; keep card gaps at 6px. Existing footer horizontal metrics and action
ordering remain unchanged. No new action component is needed.

### Reuse the existing icon-button helper in Work Status

Replace the local button construction with `mountIconButton`. Remove status-only height, minimum
height, padding, border and control-glyph sizing overrides that defeat the helper's SDK geometry.
Retain status-specific row/activity styling, theme colour, tooltip preference and alignment.

The SDK button API accepts a text label but has no icon-only option. The extension's existing
`button-icon.ts` helper therefore supplies the glyph and marks empty-label controls. Keep that
adaptation shared: both entries need the same minimal treatment for the empty label slot and icon
size. Consolidate the existing icon-only rules with that helper rather than copying another
status-specific dimensions rule or creating a general stylesheet subsystem.

`src/status.ts` already observes content height and calls `host.setHeight`; retain that mechanism.
The larger section is intentional. Keep keyed row handles and disposal unchanged.

### Keep test-label cleanup mechanical

Remove release identifiers from descriptive test names, including embedded wording such as
`status 1.3.0 review ...`, and from authoring skip messages in the existing test files. Keep
constants, causal skip explanations, enabled/skipped status, fixture data and version assertions. Do
not pin cleanup to the stale counts in the original candidate proposal.

## Risks / Trade-offs

- Shared structure can change focus, scroll or ARIA ownership: use the existing `withPanel` fake SDK
  host in `test/panel.test.mjs`, which already mounts both panel and status frames. Extend its
  existing cases, not a new fixture/helper or integration seam.
- Sticky offsets and tab padding vary across browsers: focused document-layout checks run in
  Chromium, Firefox and WebKit, including short/loading content and horizontally overflowing tabs.
- Gaps can break the narrow three-workflow footer: retain its 360px reference-scale contract and
  check wrapping at larger text scales rather than shrinking touch heights.
- Work Status targets grow from custom sizes to SDK sizes: update geometry expectations in the
  existing browser tests, retaining focus, truncation, tooltip and auto-height assertions.
- The mockup cannot prove border or focus rendering: use screenshots/visual inspection and a
  loopback development-host review in addition to geometry assertions.

## Migration Plan

No persisted data or public API migration. Rebuild `panel/main.js` and `panel/status.js` during
implementation, then update/reinstall and disable/enable the extension in the development host
before inspection. No new real sessions or worktrees are needed for the visual checks; ask before
any check that would create them. Rolling back means restoring the prior code and its matching
bundles through the normal Git workflow.
