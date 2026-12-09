# Proposal

## Why

The label filter repeatedly focuses its search input, bringing up the Android keyboard over the
available labels. Opening the condition menu while that input is focused also makes the menu appear
briefly and disappear, disrupting filtering.

## What Changes

- Make label search opt-in: opening, selecting, removing and clearing do not move focus into the
  search input. Preserve input focus when the user is already typing.
- Keep repeated selection and keyboard operation working, using a stable non-text focus fallback
  when an activated label control disappears.
- Reproduce the focused-input-to-condition-menu transition and fix its premature dismissal
  separately. Removing autofocus alone does not satisfy this case.
- Use the same focus policy on desktop and mobile. Keep the existing selector and SDK condition
  select unless the reproduced cause demonstrates that a further change is necessary.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `board-filtering`: Replace mandatory input focus after selection/removal with explicit search
  entry and preserved existing focus; require the condition menu to remain usable when opened from
  the focused search input during mobile keyboard dismissal.

## Impact

The primary implementation boundary is the panel's label filter and its existing fake-host panel
tests. The shared selector's metadata-editing behaviour, filter matching, state lifetime and service
calls remain unchanged.

This intentionally replaces the existing specification's input-focus requirement. Users who want to
search enter the text field explicitly; keyboard users retain normal navigation and activation. SDK
resize/scroll dismissal is a suspected upstream cause, not a confirmed diagnosis or approval for a
dependency change. No new permissions, CLI requirements or persistence are planned.

Classification: `bug`, targeted for `1.5.0`. This target does not claim implementation, acceptance
or release.
