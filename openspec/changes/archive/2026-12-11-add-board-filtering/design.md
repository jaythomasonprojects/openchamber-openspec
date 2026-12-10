# Design

## Context

See `proposal.md` for motivation and `specs/` for the agreed behaviour.

`src/panel/controller.ts` owns search and loaded active/archived changes. `src/panel/board-view.ts`
matches cards locally, updates section counts and temporarily expands search matches. Its header
tally and archive eligibility come from unfiltered controller state. Labels and goals already arrive
through summaries and the archived listing.

`src/panel/metadata-view.ts` embeds selected chips, a text input and remaining-label choices in a
larger metadata editor. That editor also creates labels, generates values and saves on blur. Only
selection presentation is common with filtering.

The SDK's `API.md` and `dist/ui/index.d.ts` expose buttons, badges, text fields and a single-value
select. `dist/ui/select.js` closes its popup on selection. This API shape, not a missing service
capability, is why the multi-selector remains a small composition of existing primitives.
`mountPopoverAnchor` opens a host-managed surface and is unnecessary for a panel-local picker.
`src/release-features.json` enables Board filtering after the recorded visual approval.

## Goals / Non-Goals

**Goals:** Share the existing selector interaction without sharing mutation state; add one local
label condition alongside search; preserve retained DOM, native controls and existing failure
handling.

**Non-Goals:** A filter builder, nested conditions, matching-all switch, classification of release
labels, activity/progress filters, storage, new reads, a host popover or another controller. Do not
implement the separately planned List presentation in this change.

## Decisions

### Extract only the label-selection UI

Move the chip/input/choice composition into one panel-local selector used by metadata editing and
the Board. Its inputs are selected values, available labels and a selection callback, with label
creation enabled only for the metadata editor. Keep goal editing, generation, normalisation,
save-on-blur, pending writes and error reporting in `metadata-view.ts`.

The Board accepts recorded labels exactly as offered. Typing only filters suggestions; it cannot
create an arbitrary label or save metadata. Preserve the Change editor's existing creation and save
behaviour rather than changing its contract to suit filtering.

Alternatives: duplicating the whole editor retains irrelevant save state; passing Board filtering
through metadata callbacks risks writes. Replacing the input with checkboxes loses the agreed
interaction. A configurable selection framework adds no value for two consumers.

### Keep applied state in the existing controller

Add a condition and selected labels alongside controller search. The mounted picker owns only its
open state and transient choice-search text. Refresh and Change/Project navigation retain applied
values; replacing directory/root/planning or disposing the panel resets them.

Keep selected labels when refreshed data no longer offers them, so Refresh does not silently widen
the result. Switching to an empty condition hides the selector without discarding selected values.
Clear returns to Contains and an empty selection; dismissal clears only the picker query.

No preference key, storage call, subscription or second state controller is needed. Persistent
filters would require additional scoping and could hide work on a later visit.

### Compose native controls within one panel-local boundary

Mount the existing filter in `.board-label-filter`, between search and the paired momentary
Collapse/Expand controls. The exclusive Board/List group remains in the heading. Use a native
icon-only `Labels` trigger with a compact selected-count badge (a dot for a unary condition) and a
preference-aware tooltip and accessible condition/count description. Retain 44px coarse targets;
search stays inline at reference scale down to 320px. Enlarged text may wrap intact groups. Position
the picker within the panel gutter even though its trigger precedes the section controls.

Use SDK buttons, badges and text input for the shared selector and an SDK select for the four
conditions. Reuse the existing input/badge/option styling from `panel/index.html`; do not add custom
colours, fixed typography or pixel-matching of the mock-up.

Keep the dropdown and condition select inside one retained interaction boundary. Use ordinary panel
DOM for the outer container rather than importing the SDK's private popup helper or creating a host
popover. Bound its width and choice scroll area to the panel, and dispose its UI handles and
listeners with the view. The trigger indicates the selection count or unary condition; there is no
separate summary/chip row.

Selecting/removing labels updates the selector and cards without remounting the dropdown or input.
Do not infer outside interaction from a click target after its option has been removed: classify the
original pointer/event path against the retained boundary. Focus returning from a choice to the
input is internal movement, not blur dismissal. Closing the condition select must not close the
outer picker. Escape is handled by the innermost open control first.

Provide named controls, normal keyboard activation and deliberate focus return. Escape/toggle
returns to the trigger; outside pointer/focus movement keeps the destination focus. Closing the
picker before navigation or a context reset prevents a hidden view retaining an open dropdown.

### Match once and reuse existing presentation paths

Combine existing text search with one exact-label predicate and use the resulting cards for both
mounting/removal and section counts. Contains uses any selected value, Does not contain uses none;
either is inactive when selection is empty. Unary conditions inspect label-list length.

Derive unique, deterministically sorted label choices from the complete loaded active/archived
arrays before filtering, including retained stale cards. Case-insensitive suggestion matching does
not alter literal label identity. Do not infer labels for failed summaries.

Apply search's temporary section-expansion rule when either restriction is active. Header totals,
stage derivation, action eligibility, archive confirmation and archive prompts continue to use the
unfiltered state. Filtering never writes collapse preferences or initiates data reads.

## Risks / Trade-offs

- Shared selector changes can affect Change editing: keep its save lifecycle outside the shared part
  and cover existing creation, removal, blur saving and error behaviour at the panel seam.
- Option replacement can trigger accidental dismissal: pin repeated pointer/keyboard selection and
  removal, condition-menu interaction and outside/Escape dismissal at the same seam.
- Loaded or stale labels can differ from disk: preserve current Refresh and stale/error semantics,
  rather than introducing revalidation or claiming filtering is a fresh read.
- Archive all includes hidden completed changes: retain its board-wide confirmation and test
  independence from label conditions, rather than silently changing the mutation's scope.

## Verification and Availability

Extend only `test/panel.test.mjs` and its existing fake host. Verify the selector, matching, section
counts, unchanged totals/actions, state lifetime and absence of extra reads/writes there. Keep
focus/caret, literal-label rendering, narrow/coarse sizing and Change-editor regressions at that
same seam. No helper/test file, service seam or real CLI behaviour is added.

Build the panel before each focused run. Keep the release flag false until a loopback development
host review of the candidate passes, including selecting multiple labels without dismissal. Use a
temporary local candidate flag override for that review, not a separate flag framework. After
acceptance, enable Board filtering, rebuild the tracked installable bundle and verify Chromium,
Firefox and WebKit plus the release checks. Planning alone changes no flag or bundle. Disabling the
existing flag and rebuilding is the rollback; there is no stored filter data or metadata migration
to undo.
