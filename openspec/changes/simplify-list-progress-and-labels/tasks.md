# Tasks

Use only the existing fake-SDK seam in `test/panel.test.mjs`, without a new test file or helper. For
each revised behaviour, demonstrate the expected focused failure before implementation, rebuild the
required panel/status bundles under `AGENTS.md`, then pass its focused case before checking it off.
Existing checked work and disposable probes are baseline evidence, not acceptance of restored More,
List alignment or local action scrolling. Reopened tasks require fresh proof. The lead chose the
local-overflow exception under delegated autonomy; it is not a user caption/scroll selection.

## 1. True one-line List and retained activity

- [x] 1.1 Revise List layout expectations at the existing `test/panel.test.mjs` seam and implement
      intrinsic activity/actions, a protected 28ch name budget and all remaining row width for
      labels above the existing List container's 640px cutoff. At/below that cutoff hide labels and
      `+N` with no reserved track/gap; no-label names retain all remaining width and archived rows
      reserve neither actions nor an absent activity track/gap. Match narrow List alone to Compact's
      12px inset and 8px identity gap, checking idle and active play at 14px/24px root text without
      changing Card/Compact body spacing, activity slots or glyphs. Remove the constrained name's
      minimum inline width, preserving full accessible identity, ellipsis where possible, keyboard
      focus and Change activation even at zero visual width. Verify both sides of the container
      boundary plus 311/320/360/640/720/1000px frames, real 16px panel gutters, short/long names and
      enlarged text. Keep a single row without whole-row/page overflow, goal or visible progress;
      local action scrolling belongs to 1.3. Activity/workflow targets remain at least 44px, with
      exact accessible zero/partial/full/taskless meaning and unchanged operation counts.
- [x] 1.2 Extend existing activity/navigation cases at that seam; implement the passive hollow cue
      in List, Board and Compact without an idle button/tab stop. Preserve running play, waiting
      pause, failed filled-square native controls, session urgency/identity, ordinary sizing and
      44px coarse targets. Verify independent taskless/idle states, live-only updates, retained
      focus, archived non-interaction, and unchanged Change/Work Status behaviour.
- [x] 1.3 Extend existing responsive/action/stale cases at that seam and implement all-width List
      More before primary, retaining availability and disabled/pending/captured-context guards.
      Implement native constrained-List action sizing/padding and zero optional name-to-actions gap,
      retaining Card/Compact's positive 6px More-to-primary gap and the joined split-button
      segments. Verify actual border-bounds gaps across all modes, labels, text sizes and scroll
      positions. Implement native action-strip-only scrolling after names yield, with non-shrinking
      controls and single-line unchanged captions. Verify all eight supported primary labels at
      311/320/360px, 14px/24px root text and coarse pointer, actual 44px targets, full caption text,
      no whole-row/page overflow, no needless strip scrolling when controls fit, and unchanged
      roomy/Card/Compact button metrics. Add and verify scoped full-button reveal on Tab/Shift+Tab
      and existing resize/typography/mode reconciliation, without page scrolling or activation;
      native Tab alone did not reveal the arrow in the probe. Verify native panning, unclipped More
      and destination menus, Escape/scroll/resize dismissal, current-chat/new-chat/new-worktree
      destinations and no automatic reopening. Pin the first menu activation during queued reveal
      scroll, then implement scoped deferral until the strip's actual scroll event, with captured
      identity/focus/connection/disabled/pending guards and disposal. Verify obsolete activation
      cannot dispatch or open a menu, with no global event suppression or timing guesses. Preserve
      absent More for no-secondary profiles, archived read-only navigation without empty
      activity/actions, search/collapse/preferences, Back focus and separate stale/unavailable
      disclosures without fake totals.

## 2. Explicit Board and Compact card modes

- [x] 2.1 Extend existing card/progress/focus cases at the panel seam for restored Compact More;
      retain one renderer with full Card identity/goal, then a full-width two-row label block, then
      progress/actions below. Keep Compact's existing hierarchy and mode-selected content unchanged.
      Verify Compact at 311/320/360/640/720/1000px has left-aligned names, one native bar without
      visible progress text, exact accessible types/counts, no goal and applicable More before
      primary; full Board at those same widths retains bounded goal/title, More, native
      captions/percentages/tracks and two-row labels. Verify natural height, Card
      labels-before-bar/actions and Compact bar-before-labels/actions, no extra empty progress row,
      visible focus and no preference writes on resize. Reuse existing native menu handles and
      guards; verify no More for a single offered workflow and neither primary nor More for archived
      cards. Keep Card/Compact identity geometry and native metrics unchanged; no List action-scroll
      policy leaks into those modes.
- [x] 2.2 Revise existing panel summary/progress cases and implement one retained native phase bar
      using existing apply-required dependency-closure and done-plus-skipped counts. Verify
      unfinished artefacts win even over partial/completed tasks, Planning 2-of-4 then execution
      2-of-5, custom/skipped/optional artefacts and unchanged counts/stages/reads. Verify zero task
      progress over a full muted track with `0 of Y tasks complete` and native 0%, positive
      satisfied artefacts without tasks retaining full muted planning progress, tasks without
      artefacts using their actual ratio, and neither total hiding the bar without 0/0 or invented
      progress. Pin one bar rather than overlap/combined percentages, exact active-phase Full Card
      captions and actual Compact progressbar names after updates with tooltips off. At this same
      seam verify muted artefact fill on the normal track, one wrapper-scoped SDK internal
      track-selector exception making the task track match that public muted token in both themes,
      native primary task fill and native green completion, no planning-success recolouring, and no
      Change/Work Status or unrelated progress styling changes. No SDK patch, custom bar, new helper
      or test file.
- [x] 2.3 At the existing label-capacity/overflow seam, reuse the retained one-row fitter for roomy
      List's independent remaining-space allocation, with ordered whole prefixes, reserved complete
      `+N`, exact hidden counts and no second label row. Verify narrow List hides the counter too,
      no-label names regain full width, archived rows reserve no actions, and tiny/zero allocations
      yield/recover across resize/font/reveal and same-width mode changes without feedback or
      remounting retained badges. Preserve full Card's two full-width rows directly below the goal,
      with its bar/actions below. Verify ordered whole-badge prefix, exact passive `+N` within two
      rows, no third row/clipping or action width restriction, same-width Compact-to-Card
      capacity/count restoration and full detail access. Preserve Compact's one-row allocation,
      12-reference-unit action gap and tiny/zero-width yield; verify resize/font/reveal recovery
      without feedback as restored More takes action space, native action priority, no empty
      archived action area or empty archived lower gap, literal labels at every width, List labels
      only when roomy and no new reads/metadata writes.
- [x] 2.4 At the existing fake-SDK presentation/preference seam in `test/panel.test.mjs`, extend
      defaults and storage cases and implement the existing controller seam's third value. Verify
      phone-without-accepted-preference Compact, unchanged desktop/unknown Board and tablet List,
      restoration of all three values including legacy Board/List, explicit full Board on phones and
      Compact on desktop, cross-project/reopen persistence, missing/invalid/failed/unsupported
      storage, no instance fallback, pending-read guards and serial rapid writes. Verify defaults,
      resizing and later host updates neither override selections nor write preferences.

## 3. Combined acceptance

- [x] 3.1 Run the affected existing panel cases for restored More, List spacing, local action
      scrolling/focus reveal, roomy List labels and the single artefacts-first phase bar in
      Chromium, Firefox and WebKit at reference and enlarged text, including 311px with real
      gutters, both sides of the List-container cutoff, all three selected modes at phone/desktop
      widths, all eight primary captions on one line, full-button keyboard reveal in both directions
      and after resize/mode changes, unclipped menus, no page overflow, unchanged two-row
      Card/Compact label geometry, toolbar integration and unchanged Settings/badge/Change/Work
      Status. Use the locked Playwright Docker procedure for WebKit if required. Record commands,
      actual geometry and any unavailable coverage without treating launch failures or static
      mockups as passes.
- [ ] 3.2 Perform the `AGENTS.md` loopback development-host check with the rebuilt extension
      reinstalled and Disable/Enable confirmed; inspect full Board and Compact at both widths,
      single-bar phase priority/empty states/captions, roomy List labels and narrow omission,
      all-width More, List/Compact identity alignment, passive/archived rows and native
      destinations. Inspect the finite primary-label inventory, local action panning, full keyboard
      focus reveal and native menus at enlarged text without launching workflows or creating real
      sessions/worktrees. Coordinate host ownership with the lead; do not alter a user-owned
      preview, protected configuration or installed host.
- [ ] 3.3 Run `npm run check` for the approved More/List-alignment/local-action-scroll revision,
      validate the affected change deltas and main specs under isolated CLI homes, and independently
      verify implementation against all approved scenarios and designs. Resolve findings and repeat
      affected verification before completing this task. Inspect the rebuilt bundles/diff for
      service/SDK/permissions/release-flag scope changes; record commands, results and
      browser/device limitations. Preserve the inherited long-requirement warning rather than
      splitting it for validation. Preserve the user-assisted Android acceptance and recorded causal
      limits in `fix-label-filter-focus`; leave any unevidenced work unchecked. Do not tag, push,
      archive, sync main specs or release.
