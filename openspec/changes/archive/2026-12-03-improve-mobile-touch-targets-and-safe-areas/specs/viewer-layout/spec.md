# Spec Delta

## ADDED Requirements

### Requirement: Coarse-pointer controls have usable touch targets

On coarse pointers, extension-owned buttons, split arrows, text inputs, tabs, disclosures, switches
and menu or choice items SHALL have visible interactive targets at least 44 CSS pixels high and
wide. Fine-pointer sizing SHALL remain unchanged. Larger user text SHALL not be constrained to a
fixed 44px height.

#### Scenario: Inspect phone views

- **WHEN** Board, Change, Project or their dialogues are shown at 390×844 with a coarse pointer and
  14px root text
- **THEN** their visible interactive controls meet the 44×44px minimum
- **AND** split arrows and adjacent primary buttons remain separate usable targets

#### Scenario: Reveal menus and disclosures

- **WHEN** a touch user opens More, a destination menu or a document disclosure
- **THEN** its interactive targets also meet the minimum
- **AND** closed or deliberately collapsed content is not treated as a visible target

#### Scenario: Partially clipped target

- **WHEN** a non-scrolling ancestor clips part of a control
- **THEN** the remaining interactive area, not its unclipped box, must meet the minimum
- **AND** the implementation does not hide a failing target to satisfy the check

#### Scenario: Larger text and narrow width

- **WHEN** root text grows above the reference size or the viewport narrows to 320px
- **THEN** controls can grow and footer groups can wrap without clipping or horizontal page overflow
- **AND** every tab, menu destination and document end remains reachable

#### Scenario: Fine-pointer presentation

- **WHEN** the same view uses a fine pointer
- **THEN** existing compact sizing and text scaling remain unchanged

### Requirement: Bottom controls reserve the reported safe area

When the keyboard is closed, bottom bars SHALL add the reported bottom safe-area inset to their
ordinary bottom spacing. An absent or zero inset SHALL add no space. When the keyboard is open, the
safe-area inset SHALL not be added again above it. Safe-area updates SHALL retain mounted controls,
scroll and focus.

#### Scenario: Phone home indicator

- **WHEN** the host reports a 34px bottom inset with the keyboard closed
- **THEN** the bar reserves that inset beneath its ordinary 12px bottom control spacing
- **AND** no bottom action occupies the reported home-indicator region

#### Scenario: Keyboard replaces the indicator region

- **WHEN** the keyboard opens while the host still reports a bottom inset
- **THEN** keyboard layout does not also add the closed-keyboard safe-area padding

#### Scenario: Rotate or return to desktop

- **WHEN** a later report changes the bottom inset or reports zero
- **THEN** spacing updates to that value without remounting controls or reading board data

## MODIFIED Requirements

### Requirement: Bottom bars put utilities left and actions right

Each bottom bar SHALL place utility controls at its left end and action controls at its right end.

#### Scenario: Apply the bottom bars put utilities left and actions right constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The board SHALL show settings, help and refresh at the left, and Archive all then New change at the
right. Change SHALL show delete, refresh, then a muted absolute refresh date/time at the left, and
workflows at the right with the primary last. Project SHALL show refresh at the left; its right-side
authoring controls SHALL remain absent while their release constant is false.

At Board/Change widths up to 640 CSS pixels, the refresh time SHALL be hidden, restoring above that
width without a read. Compact horizontal metrics and 4px group gaps SHALL remain. Fine-pointer
controls SHALL retain the one-row 360px reference layout. Coarse-pointer controls SHALL preserve the
44px minimum, wrapping groups when necessary rather than shrinking hit areas. Labels, keyboard
focus, action order and all arrow-menu destinations SHALL remain. Larger text or smaller widths
SHALL wrap rather than clip.

#### Scenario: Narrow Change footer

- **WHEN** Change is 360px wide at the reference text scale
- **THEN** its timestamp is hidden and fine-pointer utilities and actions retain their one-row
  layout
- **AND** touch controls wrap if necessary to retain their minimum targets
- **WHEN** the panel grows beyond 640px
- **THEN** the retained refresh time is visible again without another read

#### Scenario: Compare the board and change view

- **WHEN** a user opens a change from the board
- **THEN** Refresh stays bottom left and the bottom-right actions switch from Archive all and New
  change to the change's workflows

#### Scenario: Open the project page

- **WHEN** the user opens Project
- **THEN** its bottom bar shows Refresh at the left and no deferred authoring controls

### Requirement: Bottom bar controls have equal vertical spacing

Every bottom bar SHALL leave 12 CSS pixels above its control row and 12px below it, plus the
applicable bottom safe-area reservation. A one-pixel separator SHALL remain immediately above the
bar without adding height to it.

#### Scenario: Show one control row

- **WHEN** the bar has one control row and no applicable safe-area inset
- **THEN** its controls have equal 12px top and bottom spacing and the separator remains visible

#### Scenario: Wrap controls at narrow widths

- **WHEN** controls wrap at a narrow viewport width
- **THEN** the first row has 12px above it and the last row has 12px plus the applicable safe area
  below it
- **AND** all controls remain reachable without horizontal page overflow

### Requirement: Workflow groups share consistent gaps

Workflow groups on cards and in the Change footer SHALL have 6 CSS pixels between groups. Footers at
widths up to 640px SHALL use 4px. Each split button SHALL remain joined to its own dropdown.
Existing ordering and keyboard access SHALL remain; coarse-pointer minimum targets SHALL take
precedence over retaining one footer row.

#### Scenario: Compare card and Change workflows

- **WHEN** a card and a Change footer wider than 640px show multiple workflow groups
- **THEN** groups have 6px gaps and there is no gap inside a split button

#### Scenario: Fit the narrow footer

- **WHEN** a 360px Change view shows its workflow groups at the reference text scale
- **THEN** groups have 4px gaps and fine-pointer controls fit beside utilities on one row
- **AND** touch controls, larger text or smaller widths wrap as needed without reducing targets or
  clipping controls
