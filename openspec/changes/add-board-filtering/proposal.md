# Proposal

## Why

Board filtering was deferred from the board redesign, which defines only an inert placeholder and
excludes filter options. Capture the unfinished work separately so consolidating the redesign does
not lose it or imply that filtering is implemented or accepted.

## What Changes

- Record Filter as blocked planning, as explicitly chosen by the user. This proposal is
  intentionally partial and is not ready for implementation.
- Carry forward the original unchecked task 24.2 from
  `restructure-board-layout-and-project-page/tasks.md`: “Finish and review Filter before enabling
  `SHOW_BOARD_FILTER`; this remains outside 1.3.0.” It remains outstanding; this capture neither
  completes that work nor enables the flag.
- Preserve the observed baseline: `src/panel/release-features.ts` sets `SHOW_BOARD_FILTER` to false,
  so `src/panel/board-view.ts` does not mount Filter. Its conditional placeholder has accessible
  name `Filter`, tooltip `Filter (coming in a later change)` and no effect on activation. This is
  not implemented filtering.
- Capture provenance from commit `f074592`,
  `openspec/changes/restructure-board-layout-and-project-page/specs/viewer-layout/spec.md`: “The
  filter button is a placeholder” specified a shown, focusable but inert control only when its
  release constant is enabled; activation left the board, search text and sections unchanged. That
  deferred placeholder requirement is absent from the consolidated board delta; its evidence belongs
  to this blocked proposal. The board delta retains the hidden Filter release contract.
- Leave specs, design and implementation tasks pending until the behaviour questions below are
  answered. Future filtering affects observable behaviour, so this is not a specs-skipped change.

### Decisions needed before completing the plan

1. What problem should filtering solve beyond the existing search, and which criteria and options
   should it expose?
2. How should selections combine with one another and with search?
3. Which active or archived cards, section counts, board totals and bulk actions should filtering
   affect? Existing search does not narrow Archive all; any proposed change to that contract needs
   an explicit decision.
4. How should selections be cleared, retained or reset during Refresh, navigation, project/context
   changes and panel reopening? Is persistence wanted?
5. What interaction, accessible behaviour and acceptance criteria should govern the working Filter
   control, and when should it become available?

Once these decisions are recorded, agree the test seams and assess compatibility before drafting the
remaining artifacts. Existing search and collapse behaviour provide a simpler baseline to compare
against the requested outcome, not an assumed filtering design.

## Capabilities

### New Capabilities

Pending behaviour decisions. No filtering capability or requirements are declared in this partial
proposal.

### Modified Capabilities

Pending behaviour decisions. The source board delta owns `viewer-layout`, including the hidden
Filter release contract, search and collapse behaviour. The existing `change-workflows` spec keeps
Archive all independent of search. These are constraints to reconcile, not approved modifications.

## Impact

- Planning only: the CLI-created `.openspec.yaml` and this proposal in `add-board-filtering/`.
  Existing changes, code, tests, flags and configuration are untouched by this capture.
- Observed implementation seams are `src/panel/board-view.ts` and `src/panel/release-features.ts`.
  No implementation approach, service/API changes, permissions, dependencies or new CLI requirements
  have been selected.
- `test/panel.test.mjs` covers Filter's absence and the retained search/collapse controls, search
  caret retention, and collapse storage unaffected by search. Those tests establish the baseline;
  they do not verify working filtering or supply acceptance of it. Future coverage remains pending
  agreement.
