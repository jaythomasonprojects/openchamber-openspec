# Design

## Context

See `proposal.md` for motivation. `src/panel/board-view.ts` retains mode-selected card controls,
full-width two-row Card labels and one native phase bar. Roomy List already allocates remaining
width to labels through its named inline-size container `change-list`. Narrow List's
6-reference-unit padding and 4-unit grid gaps differ from Card/Compact's 12px padding and 8px
identity gap.

`area-badges.ts` already measures an ordered prefix with passive `+N`. Its capacity must stay
independent of which badges are visible. `src/model.ts` already derives applicable artefact totals
from the apply-required dependency closure, counting `done` and `skipped` as satisfied.

SDK 2.7.3 `dist/ui/progress.js` renders label, percentage and track when `label` is provided.
Omitting it hides the whole caption and removes the track's accessible label. `badge.d.ts` and
`progress.d.ts` support neutral/primary/status tones, not a secondary tone. `theme.js` exposes
public primary and muted-foreground tokens; secondary buttons use a muted surface, not a second
accent. The SDK's untoned 100% progress uses success styling. `progress.d.ts` exposes only `value`,
`tone` and `label`; there is no independent public track-colour prop or token. In
`dist/ui/style.js`, `.oc-sdk-progress-track` uses a 6% foreground/transparent mix. Changing the
public foreground token would affect more than the track and would not reproduce an exact muted
fill.

## Goals / Non-Goals

**Goals:** one-line scanning in List, explicit full Board and Compact modes, exact accessible
task/artefact meaning and native session/workflow interaction.

**Non-Goals:** a separate size setting, custom progress controls, activity borders, SDK patches or
upgrades, model-count changes, new reads or enabling Work Status. The only approved SDK-internal
styling dependency is the locally scoped task-phase track selector described below.

## Decisions

### Protect List names before spending remaining row width on labels

Keep the existing retained DOM and named `change-list` inline-size container. At container widths
above 640px, rows with labels use intrinsic activity/actions, a name track budgeted at 28ch and a
remaining-space label track. Native CSS grid allocation, conceptually
`auto minmax(0, 28ch) minmax(0, 1fr) auto`, gives spare width to labels rather than a fixed
percentage or capped preview. The 28ch budget is a practical allowance for three or four typical
words, not a promise that every four-word name fits. Preserve the existing roomy gaps and padding.

At or below 640px container width, hide the entire label group including its counter and remove its
track/gap, retaining the name-first phone composition. Do not classify devices or add another larger
breakpoint. Rows with no recorded labels keep the original remaining-space name track, not an empty
label allocation. Archived rows omit the action track and its gap, plus the empty activity track/gap
when activity is absent. Keep label capacity independent of the badges the fitter happens to show.

Names keep ellipsis and their full accessible identity. Long names can truncate earlier to fund
labels; larger typography increases the text-relative budget and native action widths, reducing
label capacity. Activity/workflow controls take precedence if the budget cannot fit: optional labels
yield before the name is further constrained, without reducing those targets or overflowing the row
or page. Only the constrained action strip has the local-overflow exception below. Do not wrap the
name, any button caption or controls onto another row or restore a lower-action fallback. At 311px,
panel gutters and any scrollbar further reduce row width, so long names truncate substantially. Keep
exact task completion or `No tasks` in the Change target's accessible description, not visible
progress.

Keep More and the primary destination arrow available at every width when offered; the label cutoff
does not hide workflows. Reuse the existing stage/profile menu and captured guards. Archived rows
have no workflow/session targets or empty action track. Preserve existing stale/unavailable
disclosures without converting a failed read into taskless data. Keep their visible disclosure in
the same row, with the full message accessible; it may use name space, not a second metadata/action
row or a reintroduced progress block. Search still matches hidden goals and recorded labels, and the
external Labels filter is unchanged.

### Match List to Compact without changing Card or Compact geometry

Use Compact as the reference: List has 12px horizontal card padding and an 8px activity-to-name gap.
Leave Card/Compact padding, body alignment, identity gap, activity-button metrics and glyphs alone.
The current-bundle coarse-pointer fixture at 14px root text measures the reference slot left at 13px
from the card border box, centre at 35px and title start at 65px, including the 1px border. Idle and
active play share those positions. At 24px root text both reference slots grow to about 60.28px wide
with the title at 81.28px. These are evidence, not new fixed slot dimensions.

Remove List's empty archived activity track rather than compensating with another left margin.
Archived names start at the same 12px content inset as Compact when no activity is present. Do not
insert a passive session cue or workflow targets on archived rows. Keep the roomy name/label tracks,
including the 28ch budget and 640px label-container cutoff, unchanged.

### Let constrained names yield, then scroll only unavoidable action overflow

The user's priority is one List line, labelled buttons kept, name yielding first. In constrained
List at or below the existing 640px container boundary, remove the name button's minimum inline
width, including its inherited 44px coarse-pointer width floor, while keeping ellipsis, full
accessible name, exact task description, keyboard activation and retained focus. This is a narrow
name-target exception, not permission to shrink activity, More, primary or destination touch
targets. A zero-width or nearly invisible name is not claimed to be readable or a 44px touch target.

Keep existing public `sm` workflow sizing outside constrained List. Within constrained List use
public `xs` for the workflow controls to avoid unnecessary action overflow: the finite-label probe
shows `sm` with 4px padding also overflows Continue at 311px/24px, whereas `xs` fits all seven
non-Fast-forward labels at the agreed sizes. Use the public size prop, not a font override or a
dataset mutation that an SDK update would reset. Retain native font scaling/heights and at least
44×44px actual coarse-pointer activity/workflow targets. Do not change the activity slot or glyph.

Apply only 4px horizontal padding to the More, primary and destination native buttons in constrained
List, through extension-owned classes such as `.workflow-main` and equally local More/destination
markers. Exclude popup menu items, SDK-internal classes and broad descendant-button overrides. Card,
Compact, Change, toolbar overflow and roomy List retain their ordinary button metrics. Keep the 8px
activity-to-name gap, removing only the optional name-to-actions gap. Preserve the existing positive
6px More-to-primary gap from Card/Compact at every width and text size, including while scrolling.
The primary/arrow stays joined without a gap. A zero grid gap plus 8px spacing on the activity
wrapper can preserve that identity boundary without changing the native control.

The lead selected native local action scrolling under the user's delegated autonomy after the
all-visible fit limit was established. This is not a claimed user selection from the rejected
caption card. Names yield first; when intrinsic actions alone still exceed the remaining width, not
all buttons need be visible simultaneously. Keep every caption exactly unchanged and on one line,
including Fast-forward. No caption wrapping, renamed alias, icon-only primary, text clipping, font
cap, reduced target, hidden More/arrow or whole-row/page scrolling is authorised.

Use the existing action container as the native horizontal scrollport, with `overflow-x: auto`,
`min-inline-size: 0`, a constrained grid action track such as `minmax(0, max-content)` and
non-shrinking, non-wrapping action children. Keep the name track `minmax(0, 1fr)` so it yields
before the action viewport is constrained. The strip's contents start at its scroll origin rather
than unsafe end alignment; grid placement still puts the action allocation at the trailing edge.
Intrinsic layout determines whether scrolling is necessary, not a special label/viewport check.
Preserve native panning and scrollbar behaviour. Do not hide overflow without a scroll route or
extend this exception to Card/Compact, the toolbar, the identity slot or roomy label allocations.

WebKit can retain extra intrinsic grid-row height after font/width changes. Stretch the constrained
scrollport to that row and centre its native controls within it, preserving their alignment with the
name rather than accepting a 3px vertical offset. This stays List-local.

Add scoped focus reveal because CSS alone does not guarantee it. At the existing card/action seam,
reveal the focused More, primary or destination button fully within its own action scrollport on
focus entry, forward/reverse Tab, and existing resize/typography/presentation reconciliation. Adjust
only that scrollport by the necessary horizontal delta; do not scroll the page, activate a workflow
or move focus merely to perform reveal. Reuse retained handles and the existing layout lifecycle,
dispose local listeners with the view, and target the three owned native trigger elements only, not
focused menu items. No new observer, polling, timeout, measurement framework, global scroll
suppression or automatic menu reopening is needed.

SDK 2.7.3 `menu.js` mounts its popup below the trigger wrapper, but `popup.js` positions it fixed
and dismisses it on outside scroll/resize. In the owned fixture, native More and destination menus
escaped the scrollport's clipping and all item centres remained hit-testable. Keep that behaviour,
existing captured-context/availability/disabled/pending guards and native dismissal; do not add a
portal, patch popup internals or invent a second menu lifecycle.

If focus reveal queues an actual scroll of the owned action strip, prevent that queued SDK-dismissal
event from closing a newly opened menu: defer only the user's first trigger activation until the
strip's own scroll event has occurred. Recheck the captured control/context identity, retained
focus, connection and disabled/pending state before continuing that activation; discard it after a
context, mode or focus change makes it obsolete. Do not defer when no reveal scroll is pending,
suppress global scroll events, reopen a dismissed menu or use a timeout/frame-count guess. Dispose
any local pending activation/listener with its view. This is scoped event-driven coordination, not
another popup framework.

`Workflow` and `actionLabel()` define exactly eight primary captions: Propose, Fast-forward,
Continue, Explore, Apply, Update, Verify and Archive. Profiles select among that finite inventory;
they do not create arbitrary action labels. The historical zero-inter-action-gap 48-case Chromium
probe covered those labels at 311/320/360px frames, 14/24px root text and coarse pointer. In that
probe, `xs` with 4px padding needed scrolling only for Fast-forward at 311/320px and 24px root.
Those fit results exclude the required 6px More-to-primary gap. With that gap preserved, Continue
can also need local scrolling at 311px/24px. Actual intrinsic overflow determines scrolling for all
eight labels, never a workflow-specific rule. The probe's native action fonts measured 10.5px/18px,
not fixed implementation font sizes.

In the initial zero-inter-action-gap probe, at 311px/24px the 247px content width contains the
unchanged 60.28px activity slot and 8px identity gap, leaving a 178.72px action viewport and zero
name width. The full action content is 207.59px, about 29px of native scrolling. At 320px the
viewport is 187.72px, about 20px of scrolling. Native panning revealed the full arrow while partly
hiding More. All controls stayed at least 44px wide and 61.70px high without row growth from
scrolling. Both menus escaped clipping. Tab reached the arrow but did not reveal it even after
layout settled. Those probe figures exclude the restored 6px More-to-primary separation and are not
acceptance of the corrected strip. Keyboard reveal remains implementation work, not a passed probe.
Native touch-device and three-browser acceptance also remain unverified; the bounded fixture
evidence is not proof for arbitrary strings or unlimited zoom.

### Reuse the existing activity control

Use the existing SDK-backed `mountActivity` control beside names in List, Board and Compact. Keep
its play/pause/filled-square icons, accessible session identity, tooltip, ordinary fine-pointer size
and 44px coarse targets. Replace the invisible idle placeholder with the approved hollow neutral
cue, as passive content with no button, handler or tab stop. It means no current session activity,
not no tasks. Keep `observeActivity` scope, representative-session urgency and live updates
unchanged.

Limit the passive-cue/placement change to Board/List/Compact: use an explicit mounting option or
equally narrow ownership boundary rather than changing Change's title row or Work Status. Keep
archived rows non-interactive. `status-controller.ts` retains its shared indicator and disabled
release flag. Reuse mounted active controls through activity/theme updates and retain More focus
through mode/width changes while applicable. Back from Change still identifies the originating name
target.

### Select content explicitly within one retained card family

Extend the existing presentation value to `board`, `list` and `compact`. Use that selection, not the
42rem width rule, to control card content. Keep the toolbar's independent 48rem arrangement
boundary. Full Board must retain its full content at 311/320/360px; Compact must retain its compact
content at 1000px. Resizing changes available layout space, never mode or saved preference.

Retain one renderer with mode-specific placement. Compact keeps identity and its native phase bar
above its one-row labels/actions area with the existing gap, no goal, and no visible progress
counts, captions, percentages or type words (`Tasks`/`Artefacts`). Full Card (`board`) places its
full-width label block directly below the goal, or title if the goal is absent. Allow two horizontal
label rows before folding to passive `+N`; place progress and actions below that block, never
alongside it. Full Card retains native captions, percentages and More before the primary action at
every width. Keep its two-line title and three-line goal bounds, natural height, top-aligned cards
and footer bottom padding. Absent content reserves no empty rows; narrow frames retain native
control targets.

Compact retains More before its primary action at every width when secondary workflows exist. Reuse
the existing menu handle rather than duplicate it. Its lower-row label allocation yields additional
space to actions through the existing fitter, preserving the 12-reference-unit gap and whole-preview
recovery. A profile with no secondary workflows still has no More; archived rows have neither More
nor a primary action.

### Extend the native device-local presentation preference

`src/panel/controller.ts` already chooses the default once in the first `onReady`, reads
`presentation:changes` with `{ scope: "device" }`, guards late reads with `presentationSelection`,
and serialises explicit writes through `presentationWrites`. Retain that seam and accept all three
values. A host-reported phone initially uses Compact only when no valid saved choice is accepted;
desktop or absent/unknown device reports use Board and tablets retain List. Existing saved
`board`/`list` values win unchanged, as does saved `compact`.

Apply explicit choices immediately, even without storage support or after a failed write. Invalid,
missing or failed reads leave the initial default or newer explicit choice usable; never substitute
instance storage. Defaults and resizing write nothing, late reads cannot replace a newer selection,
and later host updates do not recompute the first default. No new SDK call, key or migration is
needed; the SDK's public device-storage feature gate and failure behaviour remain authoritative.

The two spec capabilities owning these approved exceptions are `change-presentation` and
`session-activity`. `affected-area-badges` owns folding/wrapping; `change-list-view` owns the
separate scanning surface. Toolbar wording and horizontal ellipsis belong to
`simplify-responsive-toolbar`.

### Use one native artefacts-first phase bar

Retain one SDK progress handle per card and derive its phase from already-loaded counts on render,
not a second persisted state machine. Replace the pair of visible metrics with this priority:

1. If applicable artefacts are unfinished, show their satisfied/required proportion even if tasks
   have already progressed or completed.
2. Otherwise, a positive task total selects completed/total task progress, including zero completed.
3. Otherwise, a positive applicable artefact total retains the full completed-planning bar.
4. With neither total, hide the bar and caption. Never invent 0/0 or unknown progress.

Artefact applicability remains the model's apply-required dependency closure, with `done` and
`skipped` satisfied and optional non-required artefacts excluded. A skipped requirement is not proof
its output file exists. Do not change stage derivation: satisfied planning can accompany Ready, In
progress or Complete according to existing task counts. A 2-of-4 planning summary with 2-of-5 tasks
shows only 50% artefacts; once planning is satisfied it shows 40% tasks. Percentages describe only
the named phase, never a weighted total. No overlap, transition timer, synthetic intermediate 100%
frame or new read is needed.

Full Card labels are exactly `X of Y artefacts complete` or `X of Y tasks complete` for the selected
phase, with native percentage/track and default caption metrics. Compact omits the SDK label,
retaining bar-only presentation. Explicitly restore the exact active-phase accessible name on the
native progressbar after every SDK update, including with tooltips off. Group descriptions and name
targets retain their applicable exact meanings. List hides all progress. Change and Work Status
retain their existing progress presentation.

### Match the task track to the muted planning fill through one scoped exception

The artefact phase uses supported `tone: "primary"` with wrapper-local public `--primary` and
`--primary-text` mapped to `--surface-muted-foreground` (matching `--oc-muted`). Its track keeps the
SDK's normal dark/light themed groove. Explicit tone keeps completed planning muted, not green.

The task phase removes those local primary-token overrides and explicit fill tone, preserving native
primary fill and SDK success green at task completion. Set only its track background to that same
public muted colour through one extension-wrapper-scoped internal selector, for example
`.card-phase-progress[data-phase="tasks"] .oc-sdk-progress-track`. This is an approved narrow
exception to avoiding SDK-internal styling, not a public track hook. Do not set the global
foreground, override the fill selector, patch `node_modules`, introduce raw colours or draw a custom
bar.

With zero completed tasks and a positive total, the zero-width task fill exposes the full muted
track, while the caption/name and native value correctly report `0 of Y tasks complete` and 0%. With
no tasks but positive satisfied artefacts, retain the full muted artefact fill and its completed
artefact caption/name. With no applicable artefacts but a positive task total, use task progress
directly without fabricating an artefact ratio.

The upstream limitation is SDK 2.7.3's missing independent track-colour API. Pin the local coupling
at the existing panel seam: one bar, exact track/fill token colours in both themes, native success
at 100% tasks and preserved semantic names through phase/mode changes. The scoped selector must not
affect Change, Work Status or unrelated native progress. Revisit that selector when upgrading the
SDK; no adapter framework or dependency upgrade is part of this change.

### Allocate card labels independently of visible badge content

In Compact's lower row, use a remaining-space label track and max-content actions with a
12-reference-unit gap between them. Capacity must not depend on which badges are hidden. On archived
cards, reserve no absent action track. Full Card instead allocates labels the entire card content
width, independent of action width, directly below the goal. Fit the longest metadata-ordered prefix
of complete badges into two horizontal rows, reserving space for the complete passive `+N` when
needed. Never show a third row or clip a badge/count. Progress and actions follow below. Roomy List
uses its separately allocated remaining-space one-row track; detail remains the full-label route.

### Extend the retained folding helper only at its smallest boundary

Keep metadata order, whole-badge measurement, exact passive `+N` text, retained handles and existing
resize/font scheduling. Apply whole-preview yield to Compact and roomy List when their complete
count cannot fit. Keep the allocation mounted and independent so font, reveal and width changes
recover it without a self-sustaining zero-width state or resize feedback. No new observer, polling
or read is needed. Reuse its one-row fitting for roomy List and its two-row capacity for full Card;
do not add a parallel folding framework. Reconcile selected modes even when labels and allocation
dimensions are unchanged: Compact-to-Card restores up to two rows and the correct remaining `+N`,
not unlimited labels. `+N` is not a popup or action; Change remains the full-label route. Detail
stays unchanged.

## Risks / Trade-offs

- List's 28ch budget can truncate longer names earlier: preserve accessible names/counts and native
  destinations, and verify real phone/enlarged-text geometry rather than promise four words fit.
- Constrained List names can be almost wholly truncated: preserve full accessible identity and
  keyboard focus without claiming readable text or a full-width touch target. Only activity/workflow
  targets retain the 44px width floor there.
- Exceptional action scrolling means controls are not all visible simultaneously: retain native
  panning, fully reveal each focused trigger in both keyboard directions and verify native menus
  outside the clip. Keep the exception local rather than weakening page-overflow checks.
- A queued reveal scroll can dismiss a menu opened before it settles: coordinate the first user
  activation with the owned strip's actual scroll event and reject obsolete deferred activation.
- The bounded eight-label matrix is not arbitrary-string or unlimited-zoom acceptance: verify the
  supported profile labels at the agreed widths/fonts in the actual implementation and all browsers.
- A full muted task track can look like completed planning at zero tasks: retain the exact active
  phase caption/name and native value, without implying combined progress or changing stage.
- The SDK track selector is internal: keep the single override wrapper-scoped and verify its
  computed theme colour and isolation at the existing panel seam.
- Intrinsic labels can reintroduce measurement feedback: keep bounded, parent-defined capacity and
  extend the existing label-capacity regression test.
- Labels can have no usable width: yield the full optional preview, not a clipped count; verify
  restoration and full detail access.
- Shared progress/activity helpers also serve Change and Work Status: scope the new presentation
  locally and retain their existing regression cases.
- `fix-label-filter-focus` owns opt-in search and a separate Android keyboard-transition diagnosis.
  Coordinate the combined panel without changing that plan or treating a fake touch viewport as
  actual Android acceptance.

## Migration Plan

No data, session or CLI migration or presentation-key replacement. Implement against the retained
candidate, preserving unrelated Settings/badge work. Coordinate toolbar and filter changes through
the sole code owner. Rollback is reverting this change's panel source/bundles without altering saved
state or Work Status.

Use existing `test/panel.test.mjs` activity, List, label-overflow and refresh/focus cases. No new
test file/helper or service/CLI seam is planned. Run the combined full check and source/spec
verification after focused slices and three-browser coverage. For visible acceptance coordinate a
loopback development host under `AGENTS.md`; do not stop/reinstall over a user-owned preview or use
the installed host. Android evidence remains the separate focus plan's explicit acceptance gate.
