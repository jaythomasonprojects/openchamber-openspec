# Proposal

## Why

A deliberately renamed installation still creates session items for the release panel and opens that
panel from Work Status. Use Daniel's existing fix for issue
[#11](https://github.com/jaythomasonprojects/openchamber-openspec/issues/11) rather than implement
the same correction independently.

## What Changes

- Target 1.4.0 and integrate
  [PR #12](https://github.com/jaythomasonprojects/openchamber-openspec/pull/12).
- Resolve the panel identity from the extension manifest at build time for change, project and
  bulk-workflow session items and board navigation.
- Preserve the default identity and all workflow destinations, prompts and scope checks.
- Keep Work Status disabled. Correcting its retained navigation does not accept or enable its UI.
- Document the contributor's separate-copy build procedure without replacing the isolated dev host.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `session-activity`: extension items use their installation's declared panel identity.
- `change-workflows`: project and bulk workflow session references use that same identity.
- `session-change-section`: enabled Work Status navigation targets its own installation.

## Impact

The source changes are the small manifest-derived constant and its consumers in panel prompts,
controller and status controller. Reuse PR #12's existing panel-file build test. There is no new CLI
call, dependency, permission or default-install identity change. Generated bundles must be rebuilt
after integration.

The reviewed head is `3a961a639d48d37b5a684a33bc310d7bd0e3d176`. Windows CI passed; macOS failed the
existing service setup test. Its cause is not established by this plan. Inspect and resolve or
establish the baseline before accepting integration; do not treat an unrelated file as proof that
the failure is harmless. Planning does not approve a merge, publish or release.
