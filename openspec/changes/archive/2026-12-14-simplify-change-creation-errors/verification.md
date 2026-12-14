# Verification: simplify-change-creation-errors

## Outcome

Implementation verification passed. All five tasks are complete, the modified requirement is
implemented, and all ten scenarios have implementation and passing panel-test evidence. No
implementation, coverage or design-adherence issues remain.

| Dimension    | Result                                                                          |
| ------------ | ------------------------------------------------------------------------------- |
| Completeness | 5/5 tasks, 1/1 modified requirement implemented                                 |
| Correctness  | 10/10 scenarios covered at the agreed panel seam                                |
| Coherence    | Design followed; existing SDK controls, notifications and scope guards retained |

## Requirement and scenario evidence

`src/panel/create-dialog.ts:56-78` mounts only Cancel and Create. Its single pending attempt keeps
creation and checking non-repeatable; `:115-165` performs one scoped fresh check only for uncertain
outcomes, reports the original error with the check result and returns to editing on every settled
failure. `:82-113` and `:167-185` preserve context-bound drafts, dismissal and disposal handling.

`src/panel/client.ts:350-383` retains validated unknown-outcome errors and timeout messages rather
than replacing useful duplicate-name details. Malformed replies and transport loss remain unknown.
The create-specific inspection callback and its controller selection machinery are removed.

The following references are in `test/panel.test.mjs`:

| Spec scenario                               | Passing evidence                                                                              |
| ------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Creation outcome is unknown                 | `:16636`, `:16686`: scoped fresh read, editable draft, no extra write                         |
| Existing name is rejected                   | `:16796`: original duplicate error, unchanged existing goal, only Cancel/Create               |
| Known rejection returns directly to editing | `:16592`: persistent error, exact retained values, no listing                                 |
| Matching change is found                    | `:16636`, `:16796`: match reported without inspection or navigation                           |
| No matching change is found                 | `:16850`: no-match feedback, explicit resubmission only                                       |
| Internal check fails                        | `:16734`: uncertainty warning, editable retained draft, successful corrected retry            |
| Repeated activation while pending           | `:17113`: held creation and listing, disabled fields, duplicate submit ignored                |
| Dismiss and reopen a failed draft           | `:17044`: Cancel and Escape retain exact whitespace and do not reread                         |
| Retry after editing                         | `:17044`: repeated failures each notify; edited request succeeds and refreshes                |
| Context changes during an uncertain attempt | `:16986`, `:17184`: original directory/root/planning retained; replacement submission blocked |

The pending-summary regression at `:16947` also confirms settlement does not wait for board
summaries or initiate inspection.

## Executed checks

- Red/green for the known-rejection case: initially failed because Dismiss attempt remained, then
  passed after settling the attempt.
- Red/green for uncertain outcomes: match, malformed reply, failed listing and duplicate-name cases
  failed against the recovery flow. Draft dismissal, pending dismissal, pending summaries and
  context-replacement cases also failed on extra controls or disabled settled forms.
- The first integrated run exposed the create client's replacement of useful service errors.
  Preserving the structured error fixed the duplicate-name and timeout feedback assertions.
  Corrected two test expectations to match the existing scoped request payload and fallback message
  casing, without changing the protocol.
- `npm run build:panel` followed by
  `node --test --test-name-pattern='creation|unsupported launcher|numeric-prefixed' test/panel.test.mjs`:
  24 passed, 1 feature-gated skip, 0 failed.
- `npm run lint`, `npm run format:check`, `npm run typecheck`: passed.
- `npm run build:panel`, `npm run build:status`, then `node --test test/panel.test.mjs`: 292 passed,
  50 feature-gated skips, 0 failed (342 tests including nested cases). Log:
  `/tmp/opencode/simplify-change-creation-panel-suite.log`.
- `git diff --check`: passed. The shared-client delta is present in both tracked panel bundles; the
  service sources/bundle, contracts, manifest and dependency lock remain unchanged.
- `openspec instructions apply --change simplify-change-creation-errors --json`: `all_done`, 5/5
  complete. Every planning command used disposable HOME, USERPROFILE and XDG directories.
- `openspec validate simplify-change-creation-errors --strict`: passed without warnings. The
  modified requirement keeps one concise contract summary and all ten detailed scenarios, preserving
  the agreed behaviour without splitting the requirement.

### Current-worktree re-verification

- Re-read the current proposal, design, spec delta, tasks, implementation and scenario tests rather
  than treating checked boxes as completion evidence.
- Re-ran lint, formatting and type checking: all passed.
- Rebuilt both panel bundles and re-ran `node --test test/panel.test.mjs`: 292 passed, 50
  feature-gated skips, 0 failed. Log: `/tmp/opencode/simplify-change-creation-panel-reverify.log`.
- Re-ran the focused creation pattern with `OPENSPEC_TEST_BROWSER=firefox`: 24 passed, 1
  feature-gated skip, 0 failed. Log: `/tmp/opencode/simplify-creation-firefox-reverify.log`.
- The native WebKit attempt could not launch because the host lacks `libevent-2.1.so.7`. Re-ran the
  same focused tests successfully in the locked Playwright 1.63.0 Noble image, using a checkout
  copy, locked dependencies, isolated HOME/XDG directories, the documented GLib schema path and
  `--network none`: 24 passed, 1 feature-gated skip, 0 failed. Log:
  `/tmp/opencode/simplify-creation-webkit-docker-reverify.log`.
- Recorded and checked hashes of all three changed source files, the panel tests and both generated
  bundles. They remained unchanged throughout the verification runs:
  `/tmp/opencode/simplify-change-creation-verified-inputs.sha256`.
- Re-ran strict OpenSpec validation after resolving the requirement-length advisory: valid, no
  warnings.

## Live development-host check

Reinstalled `/extension`, disabled and enabled it, and confirmed Enabled on the loopback-only
development host. Used `/workspace/simplify-creation-errors-20261214`, a new disposable Git/OpenSpec
project seeded under an isolated CLI home. No sessions or worktrees were created.

In Chromium (Chrome 159 on Linux), creating `existing-change` produced the real CLI duplicate-name
error followed by the internal check's matching-name explanation. DOM assertions confirmed that both
entered values, including whitespace and the multiline goal, were unchanged and editable, and that
the dialogue contained only Cancel and Create.

Cancel/reopen and Escape/reopen retained the draft. Native Tab navigation reached Goal, Cancel and
Create in order. Changing the name to `corrected-change` created it, closed the dialogue and
refreshed the board. Filesystem readback confirmed the existing goal was unchanged and the new
change contained the trimmed submitted goal.

Evidence is retained locally at:

- `/tmp/opencode/simplify-creation-errors-live.png`
- `/tmp/opencode/simplify-creation-errors-live-snapshot.md`
- `/tmp/opencode/simplify-creation-errors-success-snapshot.md`

Repeated the live check against the rebuilt current bundles. The duplicate-name explanation,
editable exact draft values, Cancel/Escape retention and native keyboard order passed again. An
explicit retry with `corrected-reverified` succeeded and appeared on the board; filesystem readback
confirmed its goal and the unchanged existing goal. Additional evidence:

- `/tmp/opencode/simplify-creation-errors-reverified.json`
- `/tmp/opencode/simplify-creation-errors-reverified.png`
- `/tmp/opencode/simplify-creation-errors-reverified-snapshot.md`

The browser was closed and the development host stopped with `docker compose down`, retaining its
existing data volumes. The WebKit test containers exited and were removed automatically.

## Limits

The full panel suite and live-host check used Chromium; Firefox and WebKit ran the focused creation
checks at the same agreed panel seam. Feature-gated tests retain their existing skips. No
service/CLI test seam was added. Release-wide checks, `npm run check`, release preparation,
publication and archive are outside this change's implementation tasks.
