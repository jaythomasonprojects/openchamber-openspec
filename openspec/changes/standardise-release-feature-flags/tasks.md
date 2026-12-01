# Tasks

Use the existing manifest/service, fake-host panel and local/shared integration test files. No new
test file, helper or runner is planned. For each added or changed behavioural regression, record its
expected failure before implementing its slice, then confirm it passes. Keep already-passing safety
checks; a source relocation or skip conversion need not manufacture a behavioural failure.

Build the required bundles before focused tests as documented in `AGENTS.md`. Use the Node test
runner directly with a narrow name pattern during development. Do not enable unfinished features or
create an all-on build profile to verify this release.

## 1. Shared release selection and existing panel gates

- [ ] 1.1 Introduce the three false booleans in `src/release-features.json`, adopt them in Board and
      Project, and remove the superseded panel-local constant file. At the existing fake-host seam
      in `test/panel.test.mjs`, adapt the hidden-entry-point regression to the shared flags and
      verify absent Filter/authoring UI, retained search/collapse controls and read-only
      Config/Specs, and no authoring-presence reads. Rebuild the panel, run the focused regression
      and typecheck; confirm there is only one source of release decisions.
- [ ] 1.2 In the same panel test file, replace fixed authoring skips with named conditions derived
      from the shared authoring flag. Keep test bodies and independent read-only Project/reference
      restoration cases. Separate mixed hidden-state and shared assertions where necessary so future
      activation does not skip read-only coverage. Run focused Project/release tests and inspect
      their results: disabled authoring cases are skipped, shared and hidden-state cases pass, and
      each conditional skip becomes false when its feature is enabled.
- [ ] 1.3 Add a short README maintainer note pointing to the shared flags, true/false semantics,
      rebuild requirements and review-before-re-enable policy. Verify it describes source-controlled
      release selection rather than runtime preferences or automatic version activation, and that no
      dependency, runtime loader, back-end gate or unrelated planning change was introduced.

## 2. Static Work Status omission and retained test coverage

- [ ] 2.1 At the existing manifest test in `test/service.test.mjs`, import the shared flags and
      check Work Status contribution absence when false and the valid object form when true, in both
      raw and SDK-parsed manifests. Confirm the false flag plus current contribution fails for the
      expected mismatch, then remove only that contribution from `package.json` and confirm the
      focused test passes. Keep this check unconditional. Update the README workflow/tour to stop
      advertising Work Status in this release and explain the manual contribution restore step;
      inspect the diff for unchanged grants, other contributions and retained status files.
- [ ] 2.2 At the existing panel fake-host seam, retain Work Status-dependent tests with named skips
      derived from its shared flag, including status-to-board and rail-only mailbox handoff cases.
      Classify cases by their dependency, not a broad name regex. Run focused status, handoff,
      activity and workflow cases; confirm UI-dependent cases report skips while shared activity,
      session links, normal workflows and disabled-state checks remain active. Leave retained
      service/contract safety tests, dispatch, mailbox work and status implementation unchanged.
- [ ] 2.3 In `test/integration.test.mjs`, place only each local/shared case's status iframe and
      handoff portion in a named flag-conditioned subtest. Keep board, creation, deletion,
      archived-document and read-only Project coverage active; keep request counts appropriate to
      executed portions. Rebuild all bundles and run this existing integration suite. Verify both
      parent cases pass with explicit Work Status subtest skips, not whole-suite skips, and no
      status iframe is created while disabled.

## 3. Integrated acceptance and release evidence

- [ ] 3.1 Rebuild the tracked installable bundles and run lint, format checking, typecheck and the
      affected manifest/panel/integration cases. Inspect the final source, documentation, test and
      bundle diff for the agreed UI-only scope and all three false flags. Record commands, pass/
      skip counts and any unavailable evidence. Confirm no deferred-feature redesign, OpenSpec
      config, other change, archived evidence or workflow file was altered.
- [ ] 3.2 Perform the loopback development-host check in `AGENTS.md` after updating/reinstalling and
      disabling/enabling the extension. Verify that the OpenSpec section is absent from both Work
      Status and its chooser, Filter/authoring UI is absent, and the board, normal workflows,
      session activity and read-only Project remain available. Use existing disposable context; ask
      separately before any check creates real sessions or worktrees. Record observed behaviour and
      candidate identity, distinguishing host evidence from fake-host assertions.
- [ ] 3.3 Before the 1.3.0 release, run `npm run check`, the existing panel/integration/document
      suites in Chromium, Firefox and WebKit, and the local OpenSpec CLI 2.0 floor verification
      required by `AGENTS.md`. Retain the existing native CI requirements without changing its
      workflow. Report passes, feature skips, failures and unavailable coverage explicitly, then run
      `openspec validate standardise-release-feature-flags --strict --no-interactive`.
      Disabled-feature skips are not acceptance of their implementations.

## Workflow follow-up

- Review and verify this implementation before synchronising its spec deltas and archiving it.
- Keep later activation in the owning feature changes. Reconcile their old constant/skip references
  and preserve this release gate when applying the tracking delta; require fresh enabled tests and
  explicit visible acceptance. No target version alone authorises enabling a feature.
