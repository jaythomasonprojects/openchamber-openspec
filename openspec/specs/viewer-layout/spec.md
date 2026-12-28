# viewer-layout Specification

## Purpose

Give every viewer screen the same fixed top and bottom bars, so identity sits at the top, utilities
sit at the bottom left and actions sit at the bottom right wherever the user is.

## Requirements

### Requirement: Field groups flow into columns

Field groups in Change, Project, Settings and New change SHALL place their fields in as many equal
columns as fit, each at least 260 CSS pixels wide, in reading order, and use one column when
narrower. Each field SHALL keep its own label above its control, fields in a row SHALL align to the
top, and columns and rows SHALL be 8 CSS pixels apart.

#### Scenario: Wide Change view

- **WHEN** Change is wider than two 260px columns plus their gap
- **THEN** Goal and Labels sit side by side, top-aligned, each with its own label
- **AND** a multi-line goal does not stretch Labels or move the artefact toolbar above the taller
  field

#### Scenario: Phone width

- **WHEN** Change is 360px wide
- **THEN** Goal and Labels stack in one column as before, without horizontal overflow

#### Scenario: Dialogs at their default width

- **WHEN** Settings About or New change opens at its default dialog width
- **THEN** its fields stay in one column because two 260px columns do not fit

### Requirement: Hide the unfinished filter in 1.3.0

For 1.3.0, the Board SHALL NOT mount the Filter button or an associated entry point. Search,
Collapse all and Expand all SHALL remain available. Working filtering belongs to the separate
`add-board-filtering` change and is not required to complete this redesign.

#### Scenario: Inspect release navigation

- **WHEN** the Board is opened in 1.3.0
- **THEN** no Filter control is present in the DOM or accessibility tree
- **AND** search and both collapse controls remain usable

### Requirement: UI actions use sentence case without changing identifiers

Every extension-owned button/menu label, tooltip and matching accessible name SHALL use sentence
case in its source display string, without CSS case transformation. Workflow and Project action
identifiers SHALL remain separate from their capitalised display labels. Commands, prompts,
protocol/storage values, change names, label values, file/spec names and rendered code SHALL retain
their original spelling. Literal data choices SHALL not be rewritten as UI prose.

#### Scenario: Display a workflow without recasing its command

- **WHEN** a workflow action is displayed and activated
- **THEN** its label and matching accessible name use sentence case
- **AND** its lowercase dispatch identifier and prompt text remain unchanged

### Requirement: Every view has fixed top and bottom bars

The board, change view and project page SHALL each show a top bar and a bottom bar that stay visible
while the content between them scrolls.

#### Scenario: Apply the every view has fixed top and bottom bars constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

The bars SHALL fill the viewport width, and the content SHALL scroll without horizontal page
overflow. Opening a modal dialog SHALL dim the bars with the rest of the viewport.

In Change, the order SHALL be title row, Goal, Labels, artefact tabs, then document/tasks content.
In Project, the order SHALL be title row, optional notices, Planning root, artefact tabs, then
document content. In both document views, only the title row and footer SHALL remain outside the
shared scroller. Each toolbar SHALL follow the properties and stick to the scroller's top once
reached, with an opaque panel background. The tablist SHALL be outside the document/tasks region
carrying `role="tabpanel"` and its controlled id. Tabs and that panel SHALL retain their reciprocal
ARIA links, keyboard focus and ordinary-render scroll retention.

Board, Change and Project SHALL use one 16px gap from the fixed header's content edge to the first
scrolling row, supplied by header bottom padding alone. Scroller top padding and the Change body top
margin SHALL be zero. Sticky tabs SHALL use `top: 0` without a gap above them; properties-to-tabs
spacing SHALL be 16px. Horizontal/bottom padding and fixed footer behaviour SHALL remain unchanged.

#### Scenario: Scroll a long board

- **WHEN** the board's content is taller than the viewport and the user scrolls it
- **THEN** the top bar and bottom bar stay in place and every card and section stays reachable

#### Scenario: Scroll a long document

- **WHEN** the user scrolls a long document in the change view
- **THEN** the change name and bottom bar stay fixed, and the artefact tabs stick above file content
  once their toolbar reaches the scroller top

#### Scenario: Long uncapped metadata on a phone

- **WHEN** a 360×640 Change view shows a goal of several hundred characters
- **THEN** the full Goal/Labels scroll with document/task content in the existing content region
- **AND** the title and footer stay visible, and every document remains reachable
- **AND** artefact tabs follow Labels in the scroller and become sticky when reached
- **AND** no inner goal-height cap is introduced

#### Scenario: Scroll a long project document

- **WHEN** the user scrolls a long Config document or an expanded project spec
- **THEN** Project's properties scroll away while the project title and footer remain visible
- **AND** Config/Specs tabs stick flush to the scroller's top once reached
- **AND** the document's final content remains reachable

#### Scenario: Switch tabs after scrolling

- **WHEN** the user switches artefact tabs after scrolling beyond the properties in either view
- **THEN** the selected content remains reachable beneath the sticky toolbar, including short or
  loading documents
- **AND** switching tabs in either document view aligns the selected document immediately beneath
  tabs pinned flush to the scroller top, including returning to the initial tab
- **AND** a saved whole-page tab offset does not bring properties back above the toolbar
- **AND** theme changes and ordinary updates preserve mounted focus and scroll

#### Scenario: Enter a document view before choosing another tab

- **WHEN** the user first enters Project or Change in a context
- **THEN** properties are visible above the tabs
- **AND** selecting another tab and returning to the initial tab uses the same pinned document-start
  position in both views, including short, empty or loading content
- **AND** the tablist and controlled panel keep their accessibility links and keyboard focus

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

### Requirement: The board top bar shows identity, counts and the search row

The board heading SHALL show project identity and change/task counts. Below it, Search and the
available Labels trigger SHALL remain directly accessible. At comfortable widths, Card/Compact/List
and paired Collapse/Expand controls SHALL join that search row. At constrained widths, a horizontal
three-dot overflow trigger SHALL replace those two groups with a native list menu. Mode choices
SHALL NOT occupy the heading's top-right corner.

#### Scenario: Open the board

- **WHEN** the board loads for a project with changes
- **THEN** project identity and counts occupy the heading without presentation controls
- **AND** the search row contains Search, the available Labels trigger and the controls appropriate
  to its available width
- **AND** the filter is not mounted as a disconnected placeholder when filtering is unavailable
- **AND** settings, help, refresh, `Archive all` and `New change` appear only in the bottom bar

#### Scenario: Keep an unfinished filter hidden

- **WHEN** Board filtering is disabled
- **THEN** no Labels filter trigger or filter dropdown is mounted in the DOM or accessibility tree
- **AND** Search, Card/Compact/List and both section actions remain usable through the current
  arrangement

#### Scenario: Select a presentation by keyboard

- **WHEN** the user activates Card view, Compact view or List view through the visible controls or
  compact menu
- **THEN** that mode is selected through the shared state without a width-dependent replacement
- **AND** direct presentation buttons convey their exclusive pressed state while compact menu rows
  remain unmarked actions
- **AND** the existing presentation selection and device-local persistence behaviour apply
- **AND** Search is not replaced or cleared
- **AND** Collapse/Expand remain momentary actions rather than presentation choices

#### Scenario: Fit the toolbar on a phone

- **WHEN** the panel is 311px, 320px, 360px or 640px wide at reference text scale
- **THEN** Search, the available Labels trigger and overflow trigger remain directly reachable
  without horizontal overflow
- **AND** Card/Compact/List and Collapse/Expand are offered by the compact menu rather than a
  stranded additional toolbar row
- **AND** coarse-pointer targets remain at least 44×44px
- **AND** compact Search says `Search` with accessible name `Search changes`
- **AND** long project identity truncates with ellipsis without displacing toolbar controls
- **AND** counts, full accessible identity and all footer actions remain available

#### Scenario: Filter state and icon meanings

- **WHEN** filtering is available and two labels are selected
- **THEN** its directly accessible icon trigger shows a compact `2` badge, without a visible label
- **AND** its tooltip and accessible description convey the active label count
- **AND** all icon controls retain accessible names and preference-aware tooltips
- **AND** placement does not alter filtering choices, matching, retained state or operation counts

#### Scenario: Enlarged interface text

- **WHEN** enlarged text cannot fit the reference inline layout
- **THEN** controls retain reachability without horizontal page overflow or smaller targets
- **AND** exceptional wrapping is allowed rather than clipping
- **AND** resizing or typography changes do not select a different presentation

#### Scenario: Comfortable desktop toolbar

- **WHEN** the frame has sufficient width for the complete toolbar at the host text scale
- **THEN** Search, Labels when available, Card/Compact/List and paired Collapse/Expand share the
  search row
- **AND** the compact overflow trigger is absent from keyboard navigation and the accessibility tree
- **AND** the wide choices are named and ordered Card view, Compact view, List view

### Requirement: An absent-root setup alert directs the user to Settings

An absent-root setup alert MAY precede the board's identity and search rows. When shown, the alert
SHALL direct the user to Settings.

#### Scenario: Show setup guidance before the board rows

- **WHEN** an absent-root setup alert is shown
- **THEN** it MAY precede the identity and search rows
- **AND** it directs the user to Settings

### Requirement: Archive all drops its label at phone widths

When the viewport is narrower than 480 CSS pixels, `Archive all` SHALL show only its icon, keeping
its accessible name and tooltip. Other labelled bar controls SHALL keep their labels.

#### Scenario: Open the board on a phone

- **WHEN** the board is shown in a viewport 390 CSS pixels wide
- **THEN** `Archive all` shows only its archive icon and keeps the accessible name `Archive all`
- **AND** `New change` keeps its label

### Requirement: Stage sections collapse and expand

Each board section heading SHALL be a disclosure control that collapses or expands its section and
reports its state to assistive technology. A collapsed section SHALL keep its heading and count.
`Collapse all` SHALL collapse every section and `Expand all` SHALL expand every section, Archived
included. Without saved state, Planning, Ready, In progress and Complete SHALL start expanded and
Archived SHALL start collapsed.

#### Scenario: Collapse a section

- **WHEN** the user activates the In progress heading
- **THEN** its cards hide, its heading and count stay visible, and the heading reports collapsed

#### Scenario: Collapse and expand everything

- **WHEN** the user activates `Collapse all` and then `Expand all`
- **THEN** every section collapses, then every section, Archived included, expands

### Requirement: Persistent warnings use banners and transient feedback uses toasts

Alerts SHALL share one SDK banner treatment.

#### Scenario: Apply the persistent warnings use banners and transient feedback uses toasts constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Warnings SHALL prefix their title with a warning icon; errors SHALL prefix it with a stop icon and
use the semantic error background. Commands SHALL appear as inline code nodes. All alert colours
SHALL come from theme tokens. Card goals SHALL use the same text size as artefact counts, with the
shared small set of SDK-aligned text sizes.

Banners SHALL be reserved for missing or unusable project setup, missing skills, outdated OpenSpec
versions and failed version checks. Missing-skills guidance SHALL appear only in Project, not the
Board. Board's project caret and the header back buttons SHALL use the same helper, ghost variant
and muted semantic colour. Board listing, summary, archived, task, document and Change refresh
failures SHALL use host-native error toasts, not per-view error panels or field warnings, except
when the Board reports missing or unusable project setup inline. Save confirmations and
uncertain-save feedback SHALL use the same channel. Existing Refresh controls SHALL remain available
after content is hidden or unavailable. A successful change summary or archived-list read SHALL
update the footer's context-scoped refresh time; failed reads and ordinary renders SHALL NOT advance
it. Board SHALL use that same muted absolute-time element, advancing only after its primary listing
and summary batch complete without failures. Context replacement SHALL clear it; failed or partial
reads, metadata writes and ordinary renders SHALL NOT advance it. No polling or timer is required.

#### Scenario: Recover a failed read

- **WHEN** a board or change read fails for a reason other than missing or unusable setup and its
  retry succeeds
- **THEN** a native toast reports the failure and Refresh can recover without an error-panel gap

#### Scenario: Refresh while OpenSpec setup is still unusable

- **WHEN** repeated Board Refresh requests report the same unusable OpenSpec setup
- **THEN** the specific diagnostic remains visible in a single inline alert and the Board sends no
  toast for it

### Requirement: Collapse state is saved per project

The viewer SHALL save each section's collapse state in extension storage per project and OpenSpec
root whenever the user changes it, and restore it when the viewer enters that project's context,
including after reopening the panel or returning from another project. Refresh SHALL keep the
current state without reading storage again. Long project paths SHALL be supported. A failure to
read or save SHALL leave the board usable with the defaults or the current state.

#### Scenario: Refresh keeps collapse state

- **WHEN** the user collapses Planning and then activates refresh
- **THEN** Planning stays collapsed after the board reloads

#### Scenario: Project with a long path

- **WHEN** the project's directory and root paths together exceed 128 characters and the user
  collapses Ready, then reopens the panel
- **THEN** Ready is still collapsed

#### Scenario: Return to a project

- **WHEN** the user collapses Ready in project A, opens project B, then returns to project A
- **THEN** project B shows its own saved or default state, and project A shows Ready collapsed

### Requirement: Search shows matching sections without changing saved state

Search SHALL match cards by name, goal and labels. While search has non-whitespace text or an active
label filter applies, each section with matching cards SHALL show expanded and each section without
matches SHALL show collapsed with a count of zero. Matches SHALL satisfy both search and the label
condition. Clearing both restrictions SHALL restore every section to its saved state. Neither search
nor label filtering SHALL change the saved state.

#### Scenario: Search reaches a collapsed section

- **WHEN** Archived is collapsed and the user types part of an archived change's name
- **THEN** Archived shows expanded with the matching card
- **AND** clearing search collapses Archived again if no label filter remains active

#### Scenario: A label filter reaches a collapsed section

- **WHEN** Archived is saved as collapsed and the user selects a label recorded by an archived card
- **THEN** Archived expands with matching cards and its matching count
- **AND** sections without combined search/label matches show collapsed with a count of zero
- **AND** clearing the label filter restores saved state if Board search is empty

#### Scenario: Clear one restriction while another remains

- **WHEN** search and a label filter are both active and the user clears only one
- **THEN** sections continue using the remaining restriction
- **AND** no collapse preference is saved by either restriction

### Requirement: Field rows use compact shared spacing

Change, Project, Settings and New change SHALL use 8 CSS pixel gaps within field groups and 16 CSS
pixel gaps between sections, including visible warnings and following fields. Hidden warnings SHALL
leave no extra gap. Document properties SHALL retain 16 CSS pixels before the artefact toolbar. SDK
field internals SHALL remain unchanged.

#### Scenario: Compare property groups

- **WHEN** Change shows Goal and Labels and Project shows Planning root
- **THEN** both groups have 8px field gaps and a 16px gap before their artefact toolbar
- **AND** SDK spacing inside each field remains unchanged

#### Scenario: Compare dialogue field groups

- **WHEN** Settings shows its preferences and About version fields, and New change shows name and
  goal
- **THEN** consecutive rows within each field group have an 8px gap
- **AND** headings, groups and footer sections remain separated by 16px
- **AND** SDK label/input spacing and descriptions remain unchanged

#### Scenario: Distinguish Settings heading levels without extra gaps

- **WHEN** Settings shows Extension, OpenSpec and About beneath its root title
- **THEN** the root retains native dialog-title styling and the peer section headings use consistent
  section styling rather than browser-default heading sizing or margins
- **AND** section headings and following groups keep the shared 16px spacing without extra heading
  gaps
- **AND** field groups retain their 8px spacing and ordinary updates retain mounted controls and
  focus

#### Scenario: Show and hide a warning above fields

- **WHEN** Project or Settings About shows a warning above a field group
- **THEN** the warning and field group have a 16px gap
- **AND** hiding the warning removes its layout space without doubling the remaining section gap

#### Scenario: Retain spacing through ordinary updates

- **WHEN** these field groups receive theme or data updates, or their view is reopened
- **THEN** the 8px field gaps and 16px section gaps remain
- **AND** ordinary updates retain mounted controls and keyboard focus

### Requirement: Artefact tabs retain visible edges and focus feedback

Change and Project artefact tabs SHALL show complete selected borders and visible keyboard focus
feedback without clipping their corners. Tab tracks SHALL retain standard padding and horizontal
scrolling, with every tab reachable at narrow widths and larger user text scales.

#### Scenario: Inspect the first selected tab

- **WHEN** the first artefact tab is selected in either document view
- **THEN** its border and corner treatment are visible on all sides

#### Scenario: Navigate an overflowing tab strip

- **WHEN** keyboard navigation selects tabs in a strip wider than the available space
- **THEN** selected tabs remain reachable with visible focus feedback
- **AND** the strip scrolls horizontally without horizontal page overflow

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

### Requirement: Touch navigation returns focus without entering Search

On a touch device, successful deletion and Back from a Change view with no available return card
SHALL focus the existing Project and specs control instead of Search changes. Touch SHALL mean a
host-reported coarse pointer or phone. Without a device report, existing focus behaviour SHALL
remain unchanged.

#### Scenario: Delete on a touch device

- **WHEN** a user confirms deletion and the board returns on a touch device
- **THEN** focus moves to Project and specs without focusing Search
- **AND** the originating board's search text and normal post-delete refresh remain unchanged

#### Scenario: Back when the card has left the board

- **WHEN** a touch user leaves Change and its card is no longer available
- **THEN** focus moves to Project and specs instead of Search

#### Scenario: Return to an available card

- **WHEN** the return card remains available
- **THEN** Back restores that card's focus on touch and non-touch devices

#### Scenario: Fine pointer or absent report

- **WHEN** deletion succeeds or Back has no available card on a fine-pointer device or without a
  device report
- **THEN** Search receives focus as before

#### Scenario: Intentionally search

- **WHEN** a touch user activates Search directly
- **THEN** it receives focus and accepts input normally

### Requirement: Modal dialogues fit above the keyboard

An open native modal dialogue SHALL fit within the frame region not covered by the on-screen
keyboard. When its contents exceed that region, they SHALL scroll so inputs and actions remain
reachable. New change SHALL retain its content, focus policy, validation, Cancel, Escape and scoped
creation behaviour.

#### Scenario: Full-height phone frame

- **WHEN** a 390×844 frame stays full height with New change open and a reported 336px keyboard
- **THEN** the dialogue's visible lower edge stays at or above y 508
- **AND** Create and Cancel remain reachable by scrolling within the dialogue if required

#### Scenario: Short visible region

- **WHEN** the visible region cannot contain all dialogue content at the user's text size
- **THEN** the dialogue scrolls rather than placing its actions permanently under the keyboard
- **AND** focusing or typing does not create a change

#### Scenario: Close the keyboard

- **WHEN** the keyboard closes
- **THEN** the dialogue returns to ordinary available-height layout without losing its draft

### Requirement: Keyboard compensation excludes host-resized space

Keyboard compensation SHALL exclude the space already removed by the host shrinking the frame at the
same width. A fully keyboard-resized frame SHALL receive no second lift. Device reports and frame
resizes SHALL both update the layout, regardless of their arrival order.

#### Scenario: Report before resize

- **WHEN** the host reports a 336px keyboard over a 390×844 frame and then resizes it to 390×508
- **THEN** the resulting keyboard compensation is zero and the dialogue is not compressed twice

#### Scenario: Resize before report

- **WHEN** the host resizes a 390×844 frame to 390×508 before reporting its 336px keyboard
- **THEN** the resulting compensation is also zero

#### Scenario: Partial resize after the report

- **WHEN** a keyboard covers 336px and the host has removed only 100px through resizing
- **THEN** the remaining 236px is treated as covered

#### Scenario: Smaller closed frame

- **WHEN** a non-keyboard layout change reduces the closed frame by less than the later keyboard
  height and the keyboard then covers that full frame
- **THEN** the smaller closed size is used and the full reported overlap is compensated

#### Scenario: Unknown closed size

- **WHEN** the frame opens with the keyboard up or changes width while the keyboard is up
- **THEN** the reported overlap is treated as covering the frame until comparable size evidence
  exists
- **AND** content remains scrollable rather than assuming the keyboard covers nothing

#### Scenario: Device report absent

- **WHEN** the host supplies no device metrics
- **THEN** ordinary dialogue layout is preserved without inferred keyboard offsets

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

With the keyboard closed, bottom bars SHALL add the reported bottom inset to ordinary spacing unless
the Android phone/tablet panel host already reserves it. Absent or zero insets SHALL add no space.
An open keyboard SHALL suppress the extra inset. Updates SHALL retain mounted controls, scroll and
focus.

#### Scenario: Phone home indicator

- **WHEN** a non-Android host reports a 34px bottom inset with the keyboard closed
- **THEN** the bar reserves that inset beneath its ordinary 12px bottom spacing
- **AND** no bottom action occupies the reported home-indicator region

#### Scenario: Android panel drawer already reserves the inset

- **WHEN** an Android phone or tablet panel host reserves and reports a bottom inset
- **THEN** Board, Change and Project retain ordinary 12px footer bottom spacing
- **AND** the extension does not reserve the same inset again

#### Scenario: Android page or desktop context

- **WHEN** an Android browser opens a page surface or the host reports a desktop context
- **THEN** a reported bottom inset retains its ordinary safe-area handling
- **AND** the panel-drawer exception does not apply

#### Scenario: Keyboard replaces the indicator region

- **WHEN** the keyboard opens while the host still reports a bottom inset
- **THEN** keyboard layout does not also add the closed-keyboard safe-area padding

#### Scenario: Rotate or return to desktop

- **WHEN** a later report changes the bottom inset or reports zero
- **THEN** spacing updates without remounting controls or reading board data
- **AND** Android panels keep ordinary spacing while non-Android bars reserve the new inset

#### Scenario: Device report absent

- **WHEN** the host supplies no device metrics
- **THEN** footer bottom spacing remains 12px without an inferred inset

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
