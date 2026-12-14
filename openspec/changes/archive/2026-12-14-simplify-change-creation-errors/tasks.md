# Tasks

## 1. Simplify failed creation in vertical slices

- [x] 1.1 At the existing fake-host panel seam in `test/panel.test.mjs`, pin a known rejection:
      persistent original error, exact retained name/goal, editable fields, only Cancel and Create,
      no reconciliation read and no automatic retry. Confirm the test fails for the recovery-control
      behaviour, then remove the extra controls and settle known failures back to editing in
      `src/panel/create-dialog.ts`. Rebuild the panel and verify the focused case passes.
- [x] 1.2 At that same panel seam, replace the inspection/failed-read recovery assertions with
      match, no-match, failed-listing and malformed-reply cases. Add duplicate rejection to the
      existing fixture with no write and an existing matching name; verify the original duplicate
      error survives. Confirm the changed expectations fail, then implement one captured-scope fresh
      check per uncertain attempt, honest error feedback and return to editing for every settled
      outcome. Remove the inspection callback and its exclusive controller state without changing
      ordinary selection or refresh scheduling. Rebuild and pass the focused cases, checking one
      creation request, one reconciliation read and no automatic navigation or retry.
- [x] 1.3 At that same panel seam, pin Cancel/Escape and reopen retention, edited explicit retry,
      repeated identical error notification, held creation/check double-submit protection and
      original-context checking after directory/root/planning replacement. Adapt the existing
      pending-summary case to verify failure settlement does not depend on board summaries or
      initiate inspection. Confirm each new expectation fails before implementing its draft,
      notification or async guard changes. Rebuild and pass the focused cases, including confirmed
      success after an explicit corrected retry and no cross-context submission or replacement-board
      success refresh.

For each slice, use the bundle prerequisite and focused runner from `AGENTS.md`. Keep the changed
cases discoverable with a creation-related test name. Use:

```sh
npm run build:panel
node --test --test-name-pattern='creation|unsupported launcher|numeric-prefixed' test/panel.test.mjs
```

If dependencies are linked, use the documented `--preserve-symlinks` build variant. Keep the
unsupported-launcher and normal success/name-validation regressions in this focused run. No new test
file, helper, service/CLI seam or host SDK call is authorised by this plan.

## 2. Verify the integrated visible flow

- [x] 2.1 Run `npm run lint`, `npm run format:check` and `npm run typecheck`, then rebuild the
      panel/status prerequisites and run `node --test test/panel.test.mjs` for the wider panel
      regression check. Inspect the diff for the tracked panel bundle and confirm the service
      protocol, service bundle and manifest remain unchanged. Record results and any unavailable
      coverage. This is implementation verification, not release preparation; reserve
      `npm run check` and release-wide browser verification for separately requested release work.
- [x] 2.2 Follow `AGENTS.md` to update/reinstall and disable/enable the extension on the
      loopback-only development host. In a disposable project, reject an existing name and verify a
      useful error, preserved editable fields and only Cancel/Create; edit the name and confirm
      successful creation. Check same-context Cancel/Escape retention and keyboard reachability.
      Record the browser, observed results and any unavailable live coverage. Do not create real
      sessions or worktrees for this check.
