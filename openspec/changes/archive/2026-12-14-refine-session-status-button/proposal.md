# Proposal

## Why

The ghost session button leaves visually unexplained padding beside a change name; the reviewed
Docker spike makes that footprint a recognisable native outline button, with a dash selected for
idle. List also separates names and labels into fixed allocations, truncating names while labels
retain space instead of following the name and yielding to it. The Labels filter panel also blends
into the cards beneath it because it lacks the native dropdown's floating edge and shadow treatment.

## What Changes

- Use the SDK's native small outline button for session activity.
- On active Board, Compact and List items without qualifying activity, retain that button with a
  horizontal dash and the SDK's disabled state. Do not add custom disabled styling.
- Preserve running, waiting and failed icons, theme-based status colours and representative-session
  navigation. Change view keeps its existing placement and hides activity when idle.
- Give List names their natural width before allocating labels, with labels immediately following
  each name rather than lining up in a fixed column. After native controls fit, labels fold into
  whole badges and passive `+N`, then yield to zero before names truncate.
- Make List label visibility capacity-driven at every width, including archived rows, replacing the
  fixed name budget and blanket narrow-width cutoff. Restore previews when space returns.
- Retain List's native trailing actions and single-line accessible name navigation, and leave
  Card/Compact layouts and label folding unchanged.
- Give the outer Labels filter panel the same floating border and shadow treatment as native
  dropdown menus, without changing its dimensions, placement, radius or interaction.
- Leave More buttons, progress bars, their colours, Work Status and data-loading behaviour
  unchanged.
- Verify manually in the Docker development host only, as selected by the user.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-activity`: replace the passive hollow idle cue and ghost activity button with native
  outline activity controls and a disabled idle dash.
- `change-list-view`: align List's idle semantics with that control and replace fixed name/label
  allocations with name-first, remaining-space label previews.
- `affected-area-badges`: reconcile List's label allocation and visibility with name-first sizing at
  every width, retaining existing ordered folding, complete-count fallback and recovery.
- `board-filtering`: distinguish the outer filter panel from underlying cards through native
  floating-surface styling, retaining existing filtering and accessibility behaviour.

## Impact

- Update the existing activity renderer and idle SVG in `src/panel/`, remove the obsolete passive
  slot styling in `panel/index.html`, and rebuild `panel/main.js`.
- Adjust List's name/label allocation in `panel/index.html` with a small retained name/labels
  wrapper in `src/panel/board-view.ts`, reusing the existing badge renderer and its capacity updates
  rather than adding a sizing engine.
- Reuse the existing SDK variant and disabled property. No dependency, manifest permission,
  service/protocol, CLI compatibility or session-linking changes are needed.
- Add the filter treatment only in `panel/index.html`, reusing the pinned SDK's floating edge and
  shadow properties rather than copying shadow constants or introducing another popup component.
  These internal styling properties need checking on SDK upgrades.
- The uncommitted dash and flexible List implementation has been visually approved. That baseline
  approval does not cover the additional filter-panel styling, which still needs implementation and
  Docker review.
- Existing panel tests explicitly expect the passive cue, protected 28ch name allocation and
  narrow-width label cutoff. Automated test edits and execution are outside this agreed change, so
  Docker acceptance will not establish a passing automated suite.
- Classification: improvement. Intended release target: 1.5.0, not release or publication approval.
