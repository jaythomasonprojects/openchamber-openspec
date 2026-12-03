# Proposal

## Why

On mobile frames that remain full height, the on-screen keyboard hides New change's Create and
Cancel buttons. Address
[issue #9](https://github.com/jaythomasonprojects/openchamber-openspec/issues/9) without applying a
second keyboard offset when the host already shrank the frame.

## What Changes

- Target 1.4.0. Keep New change's inputs and actions reachable in the visible region above the
  keyboard, allowing dialogue scrolling when content cannot fit.
- Consume host device metrics and frame resizes. Compensate only for overlap not already removed by
  the host, including when the resize arrives before its keyboard report.
- Apply layout to the existing native modal dialogue shell; preserve content, focus policy,
  optional-goal creation, cancellation and scoped mutation handling.
- Keep safe-area footer padding in `improve-mobile-touch-targets-and-safe-areas`. Share the device
  integration rather than introduce competing readers or offsets.
- Do not add polling, browser-specific host detection, new mobile modes or Work Status behaviour.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: keyboard-aware modal layout and resize/report ordering.

## Impact

Reuse Daniel's `v2/keyboard-insets` branch in `deinspanjer/openchamber-openspec-v2`, including
`54f80a7304642f0d2e6d21dc7c91b4c75823999e` and the ordering correction
`0b1376671bebef374244c7c54ea6c8b74db96949`. Do not copy its unrelated inline-editor scrolling or
footer changes into this slice. The main panel entry and its stylesheet own the integration.

SDK 2.7.3 already supplies the optional device report. With no report, retain ordinary layout. Use
existing fake-host panel tests for full-height, already-shrunk and reverse-order cases. No service,
protocol, capability or dependency change is required. Device emulation does not establish
acceptance on physical iOS Safari or native applications.
