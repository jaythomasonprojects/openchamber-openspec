# Spec Delta

## ADDED Requirements

### Requirement: Board and Change action menus follow the host layout

Per-change More and workflow destination arrows in Board Card, Compact and List and in Change, and
Board's `View and section options`, SHALL use the pinned SDK dropdown within the panel when the host
reports desktop. They SHALL use the existing host popover on phone, tablet or unknown form factor.
Iframe width and pointer type SHALL NOT select the surface.

#### Scenario: Open from each supported desktop panel presentation

- **WHEN** the host reports desktop and a user activates More, a destination arrow or Board toolbar
  overflow
- **THEN** an SDK dropdown opens beside its trigger within the panel, including in a narrow pane or
  with a coarse pointer
- **AND** the original trigger, name, icon, available choices, ordering and separators are retained
- **AND** the workflow main button and adjacent arrow retain their joined geometry, independent
  activation and existing tooltips
- **AND** opening or dismissing it performs no workflow or change-data read

#### Scenario: Reach all choices in a short desktop pane

- **WHEN** a desktop dropdown opens without enough room to show all its rows at once
- **THEN** the dropdown fits inside the panel and its rows remain reachable by scrolling and by
  keyboard

#### Scenario: Reveal a panned List trigger

- **WHEN** a user activates a panned More trigger or destination arrow in List
- **THEN** List reveals the trigger before opening and its reveal scroll does not dismiss that first
  opening

#### Scenario: Use the host path on tablet or when the form factor is unknown

- **WHEN** the host reports tablet or the form factor is unknown and an applicable Board or Change
  action-menu trigger is activated
- **THEN** the existing host popover opens with the same permitted choices, even in a wide panel or
  with a fine pointer

#### Scenario: Open an action menu on a phone

- **WHEN** the host reports phone and a user taps an applicable Board or Change action-menu trigger
- **THEN** the host presents its native bottom sheet with the same permitted choices
- **AND** selecting a choice closes that opening and dispatches its action at most once
- **AND** cancelling closes it without changing workflow, presentation or section state

#### Scenario: Follow a change in the outer web host layout

- **WHEN** the outer web host switches from desktop to mobile in a narrow touch-enabled window and
  reports phone or tablet
- **THEN** the next Board or Change action menu uses the reported host surface
- **AND** if the host still reports desktop, narrowing the window alone does not switch menus to
  host popovers

#### Scenario: Keep deferred Project controls deferred

- **WHEN** Project authoring is disabled
- **THEN** this migration does not mount or enable its controls or introduce authoring-only reads
- **WHEN** Project authoring is enabled through its separately authorised work
- **THEN** its shared destination arrows use host popovers without changing their destinations

### Requirement: Action menus retain native interaction and theme

Host popovers and desktop action dropdowns SHALL use native themes and controls. They SHALL open
only on explicit pointer, touch or keyboard activation and retain keyboard navigation, accessible
menu and item names, disabled choices and focus recovery to the applicable visible trigger.

#### Scenario: Navigate and dismiss by keyboard

- **WHEN** a user activates a host popover or desktop action dropdown using the keyboard
- **THEN** focus enters its named menu and enabled choices remain reachable by arrow keys and
  first/last navigation
- **AND** Enter or Space selects the active choice once
- **AND** Escape dismisses without acting and restores focus to the still-applicable trigger

#### Scenario: Retain native typography and touch targets

- **WHEN** an action menu opens with larger interface text or the host theme changes while it is
  open
- **THEN** its controls follow the native theme and text scaling and its content fits or scrolls
- **AND** theme updates neither remount the main panel nor repeat a selection or change-data read

- **WHEN** a host popover is shown with a coarse pointer
- **THEN** its controls retain at least 44×44 CSS pixel interactive targets

#### Scenario: Retire an obsolete opening

- **WHEN** its owner scrolls, resizes, hides or removes the trigger, changes context, or opens a
  replacement menu
- **THEN** the obsolete opening closes and its later selections cannot act
- **AND** dismissal does not automatically reopen the menu or steal focus from an outside target
- **AND** a late close event cannot close a replacement opening

#### Scenario: Retire a menu when its view, form factor or context changes

- **WHEN** an open Board or Change menu is made obsolete by a view, toolbar arrangement,
  host-reported form factor or context change
- **THEN** its opening is retired before a new opening can act, even when both form factors use the
  same menu surface
- **AND** a late callback, selection or close cannot dispatch or affect a replacement
- **AND** focus recovers to an applicable visible trigger when the old opening owned focus, while an
  outside destination keeps focus

### Requirement: Unsupported action popovers fail explicitly

Without advertised host-popover support, activation of a menu assigned to a host popover SHALL
report that it is unavailable. It SHALL NOT fall back to an iframe dropdown, simulate a phone sheet,
upgrade a dependency or dispatch an action. Failure to open or deliver a host selection SHALL NOT
automatically retry opening or action dispatch. Desktop Board and Change dropdowns SHALL work
without advertised popover support.

#### Scenario: Host does not support popovers

- **WHEN** a user activates a menu assigned to a host popover on a host without popover support
- **THEN** clear host-native feedback explains that the menu needs a supporting host
- **AND** no replacement dropdown, workflow launch or automatic upgrade occurs
- **AND** desktop Board and Change dropdowns, direct primary actions and other existing controls
  keep their normal behaviour

#### Scenario: Opening or selection delivery fails

- **WHEN** the host rejects opening or selection delivery is not confirmed
- **THEN** relevant feedback describes the failure without claiming successful action execution
- **AND** no menu opening, workflow creation or prompt submission is automatically repeated

### Requirement: Action-menu migration leaves other controls unchanged

The action-menu migration SHALL leave dialogs and form selects unchanged. Board Labels and its
condition selector and Change Labels SHALL remain inline and work without host popover support. Work
Status menus SHALL remain host-backed on every device. The migration SHALL NOT add polling,
visibility revalidation, whole-board prefetch or new manifest permissions.

#### Scenario: Use an unrelated form field

- **WHEN** a user opens a dialog, operates a form select or uses either Labels control
- **THEN** that control retains its existing presentation, state and interaction
- **AND** no action popover is substituted for it

#### Scenario: Keep Work Status separate

- **WHEN** Work Status is already enabled and a user opens its menu on any device
- **THEN** it uses the existing host popover and retains its separately defined choices
- **AND** the main-panel change does not itself enable Work Status or modify its scope

## MODIFIED Requirements

### Requirement: Compact toolbar overflow is a native action list

The compact toolbar SHALL use a native action list on the surface chosen for the reported host
layout, with a horizontal three-dot trigger named `View and section options`. Its rows SHALL be
exactly `Card view`, `Compact view`, `List view`, a separator, `Collapse all` and `Expand all`,
without icons, checks, `(current)` or another selection marker. The filter SHALL stay outside it.
Rows SHALL NOT contain embedded controls or submenus.

#### Scenario: Open the compact menu

- **WHEN** the user opens toolbar overflow with List selected
- **THEN** the menu shows `Card view`, `Compact view`, `List view`, a separator, `Collapse all` and
  `Expand all`
- **AND** the same unmarked row labels are used with Board or Compact selected
- **AND** opening or dismissing it performs no action and changes no saved state
- **AND** the trigger uses the same horizontal three-dot icon as secondary-workflow overflow

#### Scenario: Use native menu interaction

- **WHEN** the user navigates by keyboard, selects an action or dismisses with Escape
- **THEN** menu focus, selection and dismissal behaviour is retained on either surface
- **AND** selecting a row acts at most once while the Board owner, arrangement, trigger and choice
  still apply
- **AND** no custom icon rows, checkbox rows or filter picker are inserted into it

#### Scenario: Keep three explicit presentation modes

- **WHEN** available panel space changes with Board, List or Compact selected
- **THEN** the same three choices remain available through the appropriate toolbar arrangement
- **AND** resizing never changes the selected mode or saves a preference
- **AND** full Board keeps its full card content on phones and Compact remains compact on desktop

#### Scenario: Change presentation without an OpenSpec root

- **WHEN** the Board's existing view/section controls are available without a resolved OpenSpec root
- **THEN** its desktop dropdown or supported host popover remains usable without acquiring workflow
  authority or reading changes

### Requirement: Toolbar layout changes retain editing state and visible focus

Changing toolbar arrangement SHALL retain Search text, caret and focus when applicable, the applied
label filter and its inline editing state, presentation choice and section state. If a focused
control becomes hidden, focus SHALL move to a visible equivalent without activating it. Obsolete
action menus SHALL close on either surface. Layout changes SHALL NOT cause data reads, preference
writes or workflow dispatch.

#### Scenario: Cross a layout boundary with a control focused

- **WHEN** resizing hides a focused Card/Compact/List or section button
- **THEN** focus moves to the visible overflow trigger without selecting a view or changing sections
- **WHEN** resizing hides the focused overflow trigger
- **THEN** focus moves to the visible corresponding control or current presentation choice

#### Scenario: Resize while filtering

- **WHEN** the inline Labels dropdown is open and the toolbar changes arrangement
- **THEN** the Labels trigger remains visible and the dropdown stays anchored within the panel
- **AND** the applied condition and labels, query, input caret and nested-menu dismissal behaviour
  are retained
- **AND** no additional board reads or preference operations occur

#### Scenario: Resize an open overflow menu

- **WHEN** the expanded toolbar replaces an open compact menu
- **THEN** the menu closes and focus has a visible destination
- **AND** no stale hidden menu item dispatches a view or section action

#### Scenario: Resize within the compact arrangement

- **WHEN** an open compact overflow menu is dismissed by a resize that leaves its trigger visible
- **THEN** focus returns to that trigger without dispatching an action
