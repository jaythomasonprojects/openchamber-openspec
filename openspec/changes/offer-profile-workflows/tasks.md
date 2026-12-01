# Tasks

## 1. Service

- [x] 1.1 Add `profile` to the `/project/skills` reply from `openspec config list --json`; `null`
      when the command fails, `BAD_CLI_OUTPUT` when malformed. Seam: `test/service.test.mjs`, real
      CLI in a disposable home (core ignores `workflows`; custom reports its list) and an injected
      runner (failure and malformed output).
- [x] 1.2 Decode `profile` in `contracts.ts` and discover `openspec-ff-change` and
      `openspec-continue-change`. Seam: `test/contracts.test.mjs`.

## 2. Panel

- [x] 2.1 Add `availableWorkflows` and `stageWorkflows`; use them for card, `More`, detail and the
      controller's stale-click guard. Seam: `test/panel.test.mjs`, plain-data test of the rule.
- [x] 2.2 Add `ff` and `continue` prompts and the `Fast-forward` label; remove an empty `More`.
      Seam: `test/panel.test.mjs`, fake host with a custom profile.
- [x] 2.3 Show `Workflows` on the Project page and limit the missing-skills alert to offered
      workflows.

## 3. Release

- [x] 3.1 `npm run check`.
- [ ] 3.2 Verify in Chromium, Firefox and WebKit, and on a live host with `core` and custom
      profiles.
