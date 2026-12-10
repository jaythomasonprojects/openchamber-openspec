# Proposal

## Why

Settings inherits a longstanding 440px dialog width even when its workflows and host text size need
more room. I want it to size naturally within a reasonable ceiling, without changing every dialog or
describing an unconfirmed regression as a bug.

## What Changes

- Let Settings size to its contents, capped at 520 CSS pixels and the available viewport width.
- Keep the existing 16px side gutters, keyboard-aware scrolling, native controls and stacked About
  fields.
- Let workflow columns follow available space and typography without fixed column counts.
- Leave New change, Delete and Archive dialog sizing unchanged.
- Leave CLI update checks unchanged: the reported warning cleared and its cause was not confirmed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `extension-settings`: bound content-sized Settings without imposing a fixed width.

## Impact

Settings-specific CSS and existing fake-SDK panel tests. No SDK upgrade, dependency, host
capability, CLI call, service protocol or saved preference change. The `1.5.0` label is release
intent, not implementation or acceptance evidence.
