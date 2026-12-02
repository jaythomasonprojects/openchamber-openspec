# Tasks

## 1. Optional goal creation

- [ ] 1.1 At the existing `test/service.test.mjs` seam, add failing cases for empty and
      whitespace-only creation goals, supplied multiline goals, and missing or non-string goal
      payloads. Accept empty strings on the creation route only, remove the adapter's required-goal
      gate, and conditionally append the CLI flag. Verify exact arguments, preserved inner text,
      invalid-type rejection, unchanged shared required-string validation and existing context
      guards with focused service tests, failing for the expected reason before the fix and passing
      after.
- [ ] 1.2 At the existing fake-SDK `test/panel.test.mjs` seam, add failing cases for name-only and
      whitespace-only creation, supplied-goal preservation and invalid-name rejection. Remove the
      dialogue's required-goal gate, retaining the field and string payload. Verify one scoped
      request, successful close and originating-board refresh with focused panel tests before and
      after the fix.

## 2. Focused integration and review

- [ ] 2.1 Rebuild the panel and service bundles, then run focused existing creation,
      context-replacement, uncertain-outcome and Propose goal-preservation tests. Confirm name-only
      creation does not weaken scoped writes or reconciliation and does not change metadata or
      prompt behaviour. Record exact commands, results and any coverage limits.
- [ ] 2.2 Obtain independent review of the scoped diff against this design and spec. Resolve
      findings and rerun only affected focused checks; record the review result and confirm tracked
      bundles match the reviewed source.

Release acceptance is tracked once in `../investigate-native-rc-failures/tasks.md`, section 4,
against the combined candidate. It includes `npm run check`, Chromium/Firefox/WebKit, CLI 2.0 floor,
native testing-branch CI and isolated-host checks for both changes. Do not duplicate those full runs
in this worker or treat this planning checklist as evidence that they passed.
