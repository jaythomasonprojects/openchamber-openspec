# Proposal

## Why

Fixed workflow sets offer Verify and report a missing skill to correctly configured core-profile
users, while configured Fast-forward and Continue workflows are unreachable. Adopt Daniel's
[PR #14](https://github.com/jaythomasonprojects/openchamber-openspec/pull/14), which addresses
[issue #13](https://github.com/jaythomasonprojects/openchamber-openspec/issues/13).

## What Changes

- Target 1.4.0 using the PR's `offer-profile-workflows` change name, not a second overlapping plan.
- Read the server account's OpenSpec profile with the existing installed-skills read. Offer each
  stage's candidates when configured by the profile or supplied by an installed skill.
- Add Fast-forward and Continue for existing Planning changes. Preserve unsent current-chat
  preparation, new-chat launch, Apply-only worktrees and current scope/stale-action guards.
- Retain the PR's fixed-set fallback while the profile is unknown, when the CLI rejects the read or
  reports no profile, and when filtering would leave a stage empty. Genuine read failures and
  malformed used fields remain errors.
- Show the read-only Workflows property on Project and warn only about missing skills for actions
  actually offered. Hide More when only one workflow is available.
- Leave profile editing, skill synchronisation buttons and installers outside this change.
  `explore-skill-management` remains a separate unscheduled idea.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `change-workflows`: profile-aware stage actions, Fast-forward/Continue and accurate skill
  guidance.
- `project-overview`: read-only profile/workflow property and profile-aware missing-skills alert.
- `viewer-layout`: include Workflows in Project's existing scrolling property group.

## Impact

Reuse the PR's service, contracts, panel and existing test-file changes. Its additional CLI process
is `openspec config list --json` during each skills read, without another board request or polling.
Profiles arrived in OpenSpec 1.2; the contributor's null-profile fallback preserves the existing
action sets for CLIs unable to report them. No manifest capability or dependency upgrade is needed.

The reviewed head is `e0b25bce7211b01e99928c75594be4fa63f98282`. Windows CI passed; macOS failed the
Project-tab retained-read assertion. Diagnose that result without assuming it is a flake. The
contributor's browser/live-host acceptance task remains open. Imported checked tasks are not
evidence that the integrated release candidate passes; the local integration checklist starts
unchecked. Preserve this planning when resolving the PR's same-path planning files.
