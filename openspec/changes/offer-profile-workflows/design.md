# Design

## Context

See proposal.md for PR #14 and the latest reviewed checks. `workflow.ts` provides fixed stage sets;
`primary-action.ts` ignores the discovered skills. `skills()` in `src/service/openspec.ts` discovers
project/global files but reports no profile. The Project view consumes that same board-load result.
The change crosses the private service contract, workflow selection and visible Project properties.

## Goals / Non-Goals

**Goal:** adopt the contributor's configured-or-installed availability rule consistently.

**Non-goals:** profile editing, skills installation/synchronisation, a second workflow preference,
new load triggers, Work Status or changing Apply-only worktree destinations.

## Decisions

- Use PR #14's additional `profile: { name, workflows } | null` in the `/project/skills` reply. Read
  it with `openspec config list --json` through the existing CLI adapter. Add the two planning skill
  names to discovery. Do not add another browser request, file-system config parser or standalone
  profile resource.
- Treat core as the CLI's core set (`propose, explore, apply, update, sync, archive`), not the
  stored custom list. The panel's `availableWorkflows` unions configured workflows with installed
  known skills; `stageWorkflows` filters ordered candidates and retains defaults if a stage is
  empty. Sync remains profile information, not a new per-change board action.
- Preserve the contributor's null fallback for a rejected command or absent profile. Missing CLI,
  timeout and malformed used data fail the existing skills read. This is compatibility behaviour
  explicitly chosen with PR #14, not permission for other service fields to default silently.
- Cards, detail, More, the controller dispatch guard and `offeredSkills` share the selection rule.
  Remove empty More controls, keep destination guards and retain ordinary current-chat composition.
  Fast-forward names the existing scaffold, starts from status and skips new-change instructions;
  Continue requests one ready artefact and stops.
- Project adds a disabled Workflows field to its existing properties. Retain fields, lazy document
  panels, scroll/focus and warning spacing. Reconcile both project-overview and viewer-layout
  deltas; the contributor's Project delta alone omits the latter's ordered property contract.
- Keep this CLI-created `offer-profile-workflows` as the canonical local plan. Resolve the
  contribution's same-path planning files against it without duplicating the change or treating
  donor checked tasks as integrated evidence. `explore-skill-management` holds the separate,
  unscheduled UI-management idea.

## Risks / Trade-offs

- The extra CLI process adds load time. Defaults may briefly appear before a first profile read;
  that is part of the accepted contributor behaviour, not a reason to add loading gates or polling.
  Refresh keeps the prior profile until replacement.
- A configured workflow can be offered before its skill is installed. Project names the missing
  skill; the extension does not install it or promise invocation succeeded.
- The macOS Project-tab test saw two document requests after a zero-request baseline. Diagnose
  whether initial reads were still pending or the product reread data. Preserve lazy reads and fix
  only an evidenced product or synchronisation defect; do not erase the assertion.
- CLI configuration belongs to the OpenChamber server account, not each client's desktop account.
  Real-profile tests must use disposable home/config locations, never alter the developer's profile.

## Migration Plan

Integrate after panel identity, preserving that manifest-derived constant in prompts/controller.
Rebuild panel, status and service together because the private reply shape changes. No public
capability, dependency or user-data migration is needed. Reversion requires matching source and
bundles, not removal of installed skills.

Use existing panel/service/contracts/integration tests. Real CLI coverage is for the new profile
output only; the integration fixture pins its profile so it is independent of personal setup.
Browser and loopback-host acceptance join the combined gate in
`../archive/2026-12-03-fix-panel-identity-for-side-by-side-installs/tasks.md`.
