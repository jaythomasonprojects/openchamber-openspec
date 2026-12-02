# Tasks

## 1. Establish panel failure evidence

- [ ] 1.1 At the existing `test/panel.test.mjs` fake-host seam, identify the stale-menu replacement
      iteration and unexpected request, then establish guest processing before invoking the retained
      selection. Verify the synchronised case on native macOS. Correct test ordering if that
      resolves it; change product guards only if the synchronised reproduction still dispatches,
      demonstrating failure before that correction and success afterwards. Record the evidenced
      cause without sleeps or speculative guard machinery.
- [ ] 1.2 Correct the label test to expect More before Apply while retaining passive-label/count and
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
- [ ] 2.2 At the same existing service-test seam, pin requested-cwd command selection with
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

- [ ] 3.1 At the existing service and panel fake-host seams, add failing cases for trusted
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
- [ ] 3.3 Obtain independent review of the launcher/security/error-boundary and panel-test diffs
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
