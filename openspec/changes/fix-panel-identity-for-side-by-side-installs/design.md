# Design

## Context

See proposal.md for the issue and pinned PR revision. The manifest declares the panel ID, but
`src/panel/prompts.ts`, `controller.ts` and `status-controller.ts` duplicate the release value.
`settings-view.ts` already imports the manifest and esbuild can inline the same source for identity.
This design covers multiple consumers and the integration order with other contributor work.

## Goals / Non-Goals

**Goal:** one build-time identity shared by all installation references.

**Non-goals:** runtime renaming, migration of stored session links, new settings, enabling retained
features or replacing the Docker development host.

## Decisions

- Adopt PR #12's `src/panel/panel-id.ts` constant from `openchamber.contributes.panel.id`. Importing
  the manifest is smaller than esbuild defines, injected runtime settings or a new identity
  protocol.
- Use that constant for change items, project workflow items, Archive all and
  `openSurface("plugin:<id>")` in the retained status controller. Do not change change IDs or
  directory/root/planning data. Existing installed/default builds retain `openspec-board`.
- Integrate the identity change before profile actions so their shared prompt/controller imports
  have a clear baseline. PR #16 is a 1.6.0 input: its hard-coded IDs must adopt this constant when
  that later work is integrated, not through extra 1.4.0 code.
- Reuse the contributor's build substitution in `test/panel.test.mjs`, bundling panel and status in
  memory with another manifest ID. It exercises disabled retained source without enabling Work
  Status or adding an all-on build. Pin default identity and existing launch coverage as well.
- Rebuild tracked bundles after source integration; do not hand-merge generated JavaScript.

## Risks / Trade-offs

- Existing stored items retain their original installation identity. This fix applies to new
  references; renaming an installed extension is not a data migration promise.
- The latest reviewed macOS check failed in service setup, outside the source diff. Inspect its
  actual response and compare the same baseline when integrating. Do not weaken the assertion or
  dismiss the failure based only on its file.
- This test compiles two extra in-memory bundles. Reuse the existing esbuild dependency and test
  file rather than introduce a new build/test harness.

## Migration Plan

Integrate the narrow PR source and test changes on dev, resolve imports against current source and
rebuild. Use a renamed disposable copy in the loopback host for navigation/installation review; ask
before checks create real sessions. The default installation needs no new permission.

The tasks' combined release gate owns one full acceptance run after all five 1.4.0 changes.
Reverting the source and rebuilt bundles restores release-ID behaviour without deleting user data.
No merge, push, version, tag or main-branch movement is authorised by this plan.
