# Design

## Context

rc.2 reads installed skills once per board load (`/project/skills`) and passes them to the board and
detail, but `primary-action.ts` ignores them and offers `workflows[stage]`. OpenSpec stores the
profile in its global config. `openspec config list --json` reports `profile` and, for a custom
profile, `workflows`. For `core`, OpenSpec uses its fixed core list
(`propose, explore, apply, update, sync, archive`) whatever `workflows` holds.

## Decisions

- **One request.** The service adds `profile: { name, workflows } | null` to the `/project/skills`
  reply. The board keeps its request count and load points, with no polling or new reads; each
  skills read now runs one `openspec` process.
- **Configured or installed.** `availableWorkflows(skills)` is the profile's workflows plus any
  workflow whose skill is installed. A configured skill that `openspec update` has not installed yet
  is still offered, and the Project alert names it. An installed skill outside the profile, such as
  a project-local one, is offered because the agent can run it.
- **Defaults stay the fallback.** `stageWorkflows(stage, available)` returns the stage's candidates
  in order, filtered by `available`. With no profile, or an empty result, it returns rc.2's set.
  Planning candidates are `propose, ff, continue, explore`; other stages keep rc.2's lists.
- **Fail fast, except for old CLIs.** When `config list` exits with an error (`OPENSPEC_ERROR`, as
  an unknown command does) or reports no `profile` (OpenSpec before 1.2.0), the profile is `null`
  and the board keeps its defaults. A timeout, a missing CLI or malformed profile output fails the
  skills read, which shows its existing error toast.
- **One rule everywhere.** Card, `More`, detail, the stale-click guard in the controller and the
  Project alert all call `stageWorkflows`.
- `More` is removed when a stage offers one workflow, rather than opening an empty menu.
- `ff` is labelled `Fast-forward`.

## Risks

- The skills read now waits for one CLI call. On an initial or context load, cards show the default
  set until it returns, so a `core` user can briefly see `Verify`, and an ff-only user can see
  `Propose` before `Fast-forward`. A click in that window prepares the default prompt. Refresh keeps
  the previous profile, so this happens only on those loads.
- A profile change in another terminal shows after Refresh, as skills changes do today.
