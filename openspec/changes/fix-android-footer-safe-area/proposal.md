# Proposal

## Why

The OpenChamber Android app shows excess blank space below the OpenSpec footer in 1.4.0-rc.1, unlike
1.3.0. Both the host drawer and the extension reserve the same bottom inset
([#17](https://github.com/jaythomasonprojects/openchamber-openspec/issues/17)).

## What Changes

- Avoid the extension's second bottom-inset reservation on Android.
- Keep iOS home-indicator protection, ordinary 12px footer spacing, larger touch targets and
  existing keyboard compensation.
- Use an explicitly approved Android platform check because the SDK does not distinguish
  host-reserved space from space still covered inside the frame.
- Target the next 1.4.0 RC alongside other work, not a separate release. Physical Android acceptance
  remains pending until that RC and must precede archive.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `viewer-layout`: bottom controls reserve only the safe area not already reserved by the Android
  host.

## Impact

The device-layout owner, existing panel tests and generated main-panel bundle. No new dependency,
manifest capability, CLI call or service protocol change. The platform workaround relies on current
host behaviour and must be revisited if the host changes ownership of Android safe-area padding.
