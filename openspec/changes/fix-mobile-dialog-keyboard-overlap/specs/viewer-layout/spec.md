# Spec Delta

## ADDED Requirements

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
