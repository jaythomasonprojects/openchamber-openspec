## MODIFIED Requirements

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
