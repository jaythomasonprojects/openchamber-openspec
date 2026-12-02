# Tasks

## 1. Establish panel failure evidence

- [ ] 1.1 At the existing `test/panel.test.mjs` fake-host seam, identify the stale-menu replacement
      iteration and unexpected request, then establish guest processing before invoking the retained
      selection. Verify the synchronised case on native macOS. Correct test ordering if that
      resolves it; change product guards only if the synchronised reproduction still dispatches,
      demonstrating failure before that correction and success afterwards. Record the evidenced
      cause without sleeps or speculative guard machinery.
- [x] 1.2 Correct the label test to expect More before Apply while retaining passive-label/count and
      no-dispatch assertions. Verify the focused existing panel test fails for the obsolete
      expectation before correction and passes afterwards. Do not change product layout or keyboard
      behaviour.

## 2. Bounded Windows npm execution

- [ ] 2.1 At the existing `test/service.test.mjs` product-launcher seam, reproduce multiline
      rejection and implement whole-template recognition for pinned cmd-shim 6.0.3/plain Node and
      pinned-current/plain Node specimens, recording exact upstream revisions. Verify
      global/local/linked metadata/bin/shebang identity, exact LF/CRLF and special-character
      arguments, literal injection payloads, sibling/PATH interpreter selection, template-specific
      .JS removal and inherited PATHEXT, and customised-wrapper secure fallback. Confirm failure
      before correction and success afterwards on native Windows, retaining security-fixed
      cross-spawn and existing process supervision.
- [x] 2.2 At the same existing service-test seam, pin requested-cwd command selection with
      case-varied PATH keys, relative/empty/quoted entries, PATHEXT precedence, explicit command
      paths and extensionless fallback. Implement selection parity without extension-introduced
      process-wide chdir. Add failing deadline cases and race asynchronous resolution against the
      original absolute deadline: expiry must settle while filesystem work is held, and releasing or
      rejecting it later must not spawn or produce an unhandled rejection. Confirm focused cases
      fail for the expected reason before correction and pass after; retain output-bound,
      operation-failure and termination-cleanup coverage.
- [ ] 2.3 Extend the existing installed-launcher test, preserving its workflow name-pattern match,
      to create disposable changes through runOpenSpec and parse metadata for
      multiline/special-character preservation and no injected command execution. Implement any
      remaining launcher correction required by that reproduction. Verify focused native npm and
      independent standalone selection on Windows/macOS, including cleanup; fixture-only success is
      not product-launcher evidence. Record the pre-fix Windows rejection and post-fix results.

## 3. Actionable failures, launch-safe fixtures and review

- [x] 3.1 At the existing service and panel fake-host seams, add failing cases for trusted
      unsupported pre-spawn rejection across the runner, creation adapter and HTTP handling, then
      implement the narrow distinction from uncertain outcomes. Verify the existing persistent toast
      preserves the draft, offers alternatives and Settings GitHub reporting guidance, and never
      spawns or retries creation. Verify code strings alone cannot establish pre-spawn proof and
      actual launched, transport and timeout uncertainty still reconcile. Exercise validated
      versions and fixed diagnostic classifications with sensitive sentinels; confirm
      content/hashes, identifiers, arguments, paths, environment values, secrets, wrapper text and
      raw stderr are absent. Document bounded support and reporting in README.md. Rebuild affected
      bundles and verify focused failures before correction and passes afterwards.
- [ ] 3.2 Reuse narrow product launch resolution in the existing `test/helpers/openspec.mjs`,
      retaining fixture timeout/output/cleanup handling. At the existing local/shared integration
      and missing-browser harness seams, reproduce the blocked Windows setup then verify the
      intended outcomes after correction without flattening Goals or weakening assertions. Keep
      independent product multiline coverage and record focused commands/results.
- [x] 3.3 Obtain independent review of the launcher/security/error-boundary and panel-test diffs
      against the design and specs. Resolve findings and rerun affected focused checks. Verify
      dependency choices stay bounded, no private cross-spawn API or new reporter is added, and
      tracked bundles match source.

## 4. Single integrated release gate

- [ ] 4.1 Against one consolidated, reviewed candidate containing this change and
      `allow-changes-without-a-goal`, run the release gate once: `npm run check`, the required
      panel/integration/document suites in Chromium, Firefox and WebKit, the local CLI 2.0 floor run
      (including name-only creation), and strict OpenSpec validation. Obtain approval before
      testing-branch publication, then exercise native Windows/macOS CI and inspect exact-revision
      npm multiline/injection, complete-suite, independent standalone and cleanup outcomes. Follow
      AGENTS.md's temporary-branch process; restore permanent workflow triggers before integration
      and inspect the resulting dev run. Update/reinstall, disable and enable the extension in the
      isolated loopback development host; verify More-before-Apply order, name-only/whitespace-only
      creation and later goal editing at normal/narrow widths, unchanged Propose unsent missing-goal
      guidance, and unsupported-launcher error/reporting behaviour where available. Do not create
      real sessions/worktrees without separate approval. Confirm tracked bundles match the candidate
      and record commands, versions, exact revisions, browser/native/host results and any
      unavailable coverage. Keep this gate unchecked until proved; failed gates require correction
      and rerun, not waived acceptance. This task authorises no tag, release or other publishing.

## Implementation evidence

Environment: Linux, Node 22.22.1, global npm OpenSpec 2.1.0. The documented shared `node_modules`
link was present; no dependency installation or lockfile change was needed.

- `gh run view 46764720303 --log-failed` confirms the prior Windows local/shared fixture failures
  came from cross-spawn's deliberate cmd.exe line-break rejection. The macOS card stale-menu failure
  reports only an extra dispatch count, not its replacement iteration or request.
- The existing label test failed at its Apply-focus assertion before correction. It passes with More
  then Apply, preserving passive labels/counts and no-dispatch assertions.
- Session replacement delivery is awaited at the existing fake-host message seam. Retained
  selections report the replacement and unexpected requests on failure. Both stale-menu cases pass
  on Linux before and after synchronisation. No product guard changed; the native macOS cause and
  acceptance remain unproved.
- The new recognised-template product-runner test failed with `CLI_UNAVAILABLE` before resolution
  support. Both literal pinned templates subsequently preserve LF/CRLF, metacharacters, quotes and
  Unicode through a real native Node process on Linux. This simulated Windows selection is not
  native Windows execution proof.
- Qualification checks cover global/local/linked package identity, bin/shebang mismatches, wrapper
  edits, sibling/PATH selection and child PATHEXT. Legacy `endLocal` restores PATHEXT; the current
  final SET removes `.JS` and includes its trailing space. Native comparison remains pending.
- Independent review found a supplied-env/service-PATHEXT selection mismatch and insufficient
  late-spawn observation. Command selection uses cross-spawn's effective lookup environment;
  interpreter selection uses the template's child environment. A disagreement test pins the service
  PATHEXT precedence. The held-filesystem test observes native/cross-spawn process-launch attempts
  directly for late success and rejection.
- Review also confirmed Node's sorted duplicate child-environment keys can disagree with which's
  last-key PATH selection. Duplicate PATH or PATHEXT casing therefore retains the original secure
  route. The focused qualification case failed before this guard and covers both keys afterwards.
- Independent GPT-6.1 Terra review of the final source and bundle reported no remaining concrete
  safety or behaviour findings. Its final focused qualification, command-selection, rejection,
  deadline and creation-outcome run passed 5/5. Review did not establish native acceptance.
- A controlled negative check removed only the resolution deadline race. The existing service test
  failed with `request must settle before held filesystem work is released`; the race was restored.
  This is regression evidence, not a claimed historical native run.
- Trusted unsupported rejection initially failed the HTTP test with `outcome=unknown`. The runner's
  private in-process proof survives both adapters. A serialised error with the same code, an
  actually launched CLI failure, transport loss and timeout retain unknown-outcome handling.
- The unsupported-launcher panel case confirms one persistent error toast, actionable alternatives
  and Settings/GitHub guidance, retained editable draft, no reconciliation and no automatic retry.
  Safe diagnostic cases exercise fixed classifications, validated/invalid versions and sensitive
  sentinels without exposing request or wrapper content.

Focused commands and results:

```sh
npm run build:service
node --test --test-name-pattern='CLI recognised npm templates|CLI Windows selection|CLI npm qualification|CLI npm command qualification|CLI unsupported pre-spawn|CLI resolution deadline|CLI launches installed|CLI preserves argument|CLI bounds|creation distinguishes|creation timeout' test/service.test.mjs
# 11 passed, including installed product LF/CRLF metadata and literal-injection coverage.
node --test --test-name-pattern='board card labels fit|More retains launch guards|unsupported launcher uses|creation no-match|uncertain creation' test/panel.test.mjs
# 8 passed in Chromium on Linux.
npm run build
node --test --test-name-pattern='compiled panel reads and creates' test/integration.test.mjs
# 2 passed: local and shared planning, retaining multiline fixture Goals.
node --test test/harness.test.mjs
# 5 passed, including missing-browser cleanup, timeout and output bounds.
npm run lint
npm run typecheck
npx prettier --check src/service/cli.ts src/service/openspec.ts src/service/http.ts src/service.ts test/service.test.mjs test/panel.test.mjs test/helpers/openspec.mjs README.md
# Passed.
```

The installable service bundle contains the implementation. Panel/status rebuilds contain only
shared-worktree dependency-path comment changes, not product UI changes. A repeated `npm run build`
and SHA-256 comparison confirmed all three generated bundles were reproducible in this worktree.

Unchecked native tasks retain their required Windows/macOS, independent standalone and cleanup
evidence. Task 4.1 remains the single consolidated release gate, including strict spec validation,
CLI floor, browser matrix, native CI and isolated-host acceptance. Nothing was pushed or published.

## Combined integration evidence

The main-checkout integration combines optional-goal commit
`197847f5afc3daf1593bbced44128c2356944a38` and native-launcher commit
`a6a667059aae71815823e2338a5dbe8f700ca1f1`, preserving both histories from planning base
`36c482224c52df78762ac4dd71cceea15c841890`. The only textual conflict was overlapping service-test
imports; both sets of coverage are retained.

`npm run build` regenerated all three tracked bundles from the combined source in the main checkout,
removing shared-worktree attribution churn rather than hand-merging generated text. No dependency
installation was run.

Focused combined verification on Linux with default Chromium:

```sh
node --test --test-name-pattern='creat|invalid planning links|shared planning scope|CLI recognised npm templates|CLI Windows selection|CLI npm qualification|CLI npm command qualification|CLI unsupported pre-spawn|CLI resolution deadline|CLI launches installed|CLI preserves argument|CLI bounds' test/service.test.mjs
# 24 passed, including three nested subtests; no failures or skips.
node --test --test-name-pattern='creat|propose preserves goals|planning replacement closes|board card labels fit|More retains launch guards|unsupported launcher uses' test/panel.test.mjs
# 22 passed, one existing feature-disabled project-authoring skip; no failures.
node --test test/integration.test.mjs test/harness.test.mjs
# 7 passed: two local/shared integration cases and five harness cases.
npm run lint
npm run typecheck
npx prettier --check src/service/cli.ts src/service/openspec.ts src/service/http.ts src/service.ts src/panel/create-dialog.ts test/service.test.mjs test/panel.test.mjs test/helpers/openspec.mjs README.md
openspec validate allow-changes-without-a-goal --strict --json
openspec validate investigate-native-rc-failures --strict --json
git diff --check HEAD
# All passed; both strict validations returned valid=true with no issues.
```

The combined checks retain blank-goal argument omission, supplied multiline text, required-string
rejection, trusted pre-spawn reporting, uncertain-outcome and context handling. This is focused
integration evidence, not completion of tasks 1.1, 2.1, 2.3, 3.2 or the single release gate 4.1.
Native Windows/macOS, independent native standalone/cleanup, CLI 2.0 floor, full browser matrix and
isolated-host acceptance remain pending. The macOS stale-menu cause remains unproved.

Independent GPT-6.1 Terra integration review found no concrete findings in the combined source/diff
or the interaction between optional Goals and trusted pre-spawn reporting. The reviewer inspected
the reported proof without rerunning checks and retained all release/native coverage limits above.
