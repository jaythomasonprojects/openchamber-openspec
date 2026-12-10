# Spec Delta

## ADDED Requirements

### Requirement: Settings sizes to content within a bounded viewport

Settings SHALL size to its content with a maximum outer width of 520 CSS pixels, not a forced 520px
width. It SHALL keep at least 16px on either side when the frame permits, fit the available width,
and retain keyboard-aware height and internal scrolling. This sizing SHALL apply only to Settings;
other dialogues SHALL keep their existing sizing.

#### Scenario: Comfortable frame

- **WHEN** Settings opens in a frame at least 720px wide
- **THEN** its width follows its contents without exceeding 520px
- **AND** increasing frame width does not make the dialog grow without bound

#### Scenario: Narrow frame or enlarged text

- **WHEN** Settings opens at 311px or 390px frame width, or the host increases text size
- **THEN** its content fits the available width within the side gutters without horizontal overflow
- **AND** content and Close remain reachable through existing vertical scrolling above the keyboard

#### Scenario: Other dialogues

- **WHEN** New change, Delete or Archive opens after the Settings sizing change
- **THEN** its width and existing interaction remain unchanged

### Requirement: Bounded Settings preserves native section layout

Settings SHALL retain native control metrics, its existing heading hierarchy and section spacing.
Workflow columns SHALL follow the available width and host text size. About version fields SHALL
remain stacked rather than becoming a side-by-side property grid.

#### Scenario: Larger host typography

- **WHEN** Settings shows its workflows with a 20px root font and sufficient frame width
- **THEN** the bounded content area can accommodate two workflow columns
- **AND** narrower space reduces column count rather than truncating labels or shrinking controls

#### Scenario: Inspect About

- **WHEN** Settings uses its maximum permitted width
- **THEN** CLI and extension fields remain stacked with their existing label-row GitHub buttons
- **AND** opening, closing or resizing Settings writes no preferences and changes no update checks
