# Tasks

Use the existing manifest/service, fake-host panel and local/shared integration test files. No new
test file, helper or runner is planned. For each added or changed behavioural regression, record its
expected failure before implementing its slice, then confirm it passes. Keep already-passing safety
checks; a source relocation or skip conversion need not manufacture a behavioural failure.

Build the required bundles before focused tests as documented in `AGENTS.md`. Use the Node test
runner directly with a narrow name pattern during development. Do not enable unfinished features or
create an all-on build profile to verify this release.

## 1. Shared release selection and existing panel gates

- [x] 1.1 Introduce the three false booleans in `src/release-features.json`, adopt them in Board and
      Project, and remove the superseded panel-local constant file. At the existing fake-host seam
      in `test/panel.test.mjs`, adapt the hidden-entry-point regression to the shared flags and
      verify absent Filter/authoring UI, retained search/collapse controls and read-only
      Config/Specs, and no authoring-presence reads. Rebuild the panel, run the focused regression
      and typecheck; confirm there is only one source of release decisions.
- [x] 1.2 In the same panel test file, replace fixed authoring skips with named conditions derived
      from the shared authoring flag. Keep test bodies and independent read-only Project/reference
      restoration cases. Separate mixed hidden-state and shared assertions where necessary so future
      activation does not skip read-only coverage. Run focused Project/release tests and inspect
      their results: disabled authoring cases are skipped, shared and hidden-state cases pass, and
      each conditional skip becomes false when its feature is enabled.
- [x] 1.3 Add a short README maintainer note pointing to the shared flags, true/false semantics,
      rebuild requirements and review-before-re-enable policy. Verify it describes source-controlled
      release selection rather than runtime preferences or automatic version activation, and that no
      dependency, runtime loader, back-end gate or unrelated planning change was introduced.

## 2. Static Work Status omission and retained test coverage

- [x] 2.1 At the existing manifest test in `test/service.test.mjs`, import the shared flags and
      check Work Status contribution absence when false and the valid object form when true, in both
      raw and SDK-parsed manifests. Confirm the false flag plus current contribution fails for the
      expected mismatch, then remove only that contribution from `package.json` and confirm the
      focused test passes. Keep this check unconditional. Update the README workflow/tour to stop
      advertising Work Status in this release and explain the manual contribution restore step;
      inspect the diff for unchanged grants, other contributions and retained status files.
- [x] 2.2 At the existing panel fake-host seam, retain Work Status-dependent tests with named skips
      derived from its shared flag, including status-to-board and rail-only mailbox handoff cases.
      Classify cases by their dependency, not a broad name regex. Run focused status, handoff,
      activity and workflow cases; confirm UI-dependent cases report skips while shared activity,
      session links, normal workflows and disabled-state checks remain active. Leave retained
      service/contract safety tests, dispatch, mailbox work and status implementation unchanged.
- [x] 2.3 In `test/integration.test.mjs`, place only each local/shared case's status iframe and
      handoff portion in a named flag-conditioned subtest. Keep board, creation, deletion,
      archived-document and read-only Project coverage active; keep request counts appropriate to
      executed portions. Rebuild all bundles and run this existing integration suite. Verify both
      parent cases pass with explicit Work Status subtest skips, not whole-suite skips, and no
      status iframe is created while disabled.

## 3. Integrated acceptance and release evidence

- [x] 3.1 Rebuild the tracked installable bundles and run lint, format checking, typecheck and the
      affected manifest/panel/integration cases. Inspect the final source, documentation, test and
      bundle diff for the agreed UI-only scope and all three false flags. Record commands, pass/
      skip counts and any unavailable evidence. Confirm no deferred-feature redesign, OpenSpec
      config, other change, archived evidence or workflow file was altered.
- [x] 3.2 Perform the loopback development-host check in `AGENTS.md` after updating/reinstalling and
      disabling/enabling the extension. Verify that the OpenSpec section is absent from both Work
      Status and its chooser, Filter/authoring UI is absent, and the board, normal workflows,
      session activity and read-only Project remain available. Use existing disposable context; ask
      separately before any check creates real sessions or worktrees. Record observed behaviour and
      candidate identity, distinguishing host evidence from fake-host assertions.
- [x] 3.3 Before the 1.3.0 release, run `npm run check`, the existing panel/integration/document
      suites in Chromium, Firefox and WebKit, and the local OpenSpec CLI 2.0 floor verification
      required by `AGENTS.md`. Retain the existing native CI requirements without changing its
      workflow. Report passes, feature skips, failures and unavailable coverage explicitly, then run
      `openspec validate standardise-release-feature-flags --strict --no-interactive`.
      Disabled-feature skips are not acceptance of their implementations. The authorised
      backend-only cleared-Goal correction retains the recorded Firefox/WebKit runs when frontend
      source/bundles are byte-identical, with corrected Chromium and affected CLI floor reruns.

## Workflow follow-up

- Review and verify this implementation before synchronising its spec deltas and archiving it.
- Keep later activation in the owning feature changes. Reconcile their old constant/skip references
  and preserve this release gate when applying the tracking delta; require fresh enabled tests and
  explicit visible acceptance. No target version alone authorises enabling a feature.

## Implementation verification

Verified on Node 22.22.1, OpenSpec CLI 2.1.0 and Chromium, from base
`e63a9d88b01c4e6ba5613a2476b58ae80ba9f8f1` on `release/1.3.0-feature-flags`.

- `npm run build:service && node --test --test-name-pattern='manifest declares' test/service.test.mjs`
  failed as expected with `Work Status is disabled; omit its host contribution` while the original
  contribution remained. After removing only that contribution, the same focused manifest test
  passed (1 pass, no skips). It checks raw and SDK-parsed manifests unconditionally.
- `npm run build:panel && node --test --test-name-pattern='release flags retain' test/panel.test.mjs && npm run typecheck`
  passed (4 test/subtest passes, no skips).
- `npm run build` rebuilt all three tracked installable bundles.
- `node --test --test-name-pattern='release flags retain|[Pp]roject|workflow outcomes reject|shared bars|^status |^compact status|handoff|mailbox request|activity|session icons|workflows retain|Apply native menu|one board load|panel harness rejects' test/panel.test.mjs`
  passed: 26 passes, 51 named skips, no failures. Skips name `Project authoring is disabled` (17
  cases) or `Work Status is disabled` (34 cases, including both rail-only handoffs). Read-only
  Project/reference restoration, hidden-state checks, shared harness safety, activity, session
  links, normal workflows and change-context replacement still run. The skip expressions use the
  imported flags directly; enabling the corresponding flag makes its disabled reason false.
- `node --test test/integration.test.mjs` passed: 4 parent/subtest passes, 2 named Work Status
  skips, no failures. Both local/shared parents ran board, metadata, read-only Project, creation,
  deletion and archived-document coverage. Neither created a status iframe. Each executed 84 CLI
  calls and retained one initial mailbox claim, without disabling the mailbox implementation.
- `npm run lint && npm run format:check && npm run typecheck` passed.
- `git diff --check` and
  `openspec validate standardise-release-feature-flags --strict --no-interactive` passed.
- Independent `general` review using `openai/gpt-6.1-terra`: approved, no material findings. Review
  inspected source, manifest and retained coverage without duplicating test runs.

The source diff is UI-only: all three flags are false; service operations, dispatch, mailbox,
contracts, permissions, dependencies, CLI calls and other changes remain untouched. Prettier
reindents retained status test bodies around their added options. The rebuilt status and service
bundles are identical to the base after normalising shared-node_modules attribution paths; the lead
will regenerate integrated bundles.

Tasks 3.2 and 3.3 remain pending for integrated acceptance: no live-host check, full
`npm run check`, three-browser matrix, CLI 2.0 floor or new native CI run was performed here. Strict
validation alone does not complete 3.3. Disabled-feature skips do not accept their retained
implementations.

## Integrated local acceptance

The main checkout fast-forwarded to `ef8109243714a87f399ca13755a01209c12eb831` and regenerated all
three bundles from combined source. Consolidated commands, versions, bundle hashes, browser totals,
CLI floor and failure/replacement details are recorded once in
`../2026-12-02-investigate-native-rc-failures/tasks.md`, under Three-change local release evidence.
Chromium's full check passed 284 tests with 53 named feature skips; Firefox and Docker WebKit each
passed 184 with 53 skips. The isolated global npm CLI 2.0 floor passed 90 with two Work Status
subtest skips. All three strict change validations passed.

The passwordless loopback development host was rebuilt with the host UID/GID and inspected before
use. It exposed only `127.0.0.1:57124`, with OpenChamber 2.7.3, Node 24.23.0 and OpenSpec 2.0.0.
Settings installed the local `/extension` folder, then Disable and Enable were exercised and Enabled
confirmed. The installed version remains `1.3.0-rc.2`; its source is the candidate above with the
recorded main-checkout bundle regeneration, not a version bump.

Playwright in its own Chromium browser observed:

- No Filter control; search remains mounted and both collapse controls work.
- Read-only Config and an expanded disposable Spec remain readable, with no authoring controls.
- No OpenSpec Work Status section, chooser entry or status iframe. The live host catalog reports
  `/extension` enabled and omits `statusSection`.
- Normal change workflows remain visible. Current-chat Propose prepares the actual unsent
  missing-goal discovery/clarification prompt without creating a real session or worktree.
- Name-only creation and later Goal editing passed at a 620px guest width; whitespace-only creation
  and later Goal editing passed at 300px using the host's sidebar and Expand panel controls.
  Resizing the desktop viewport alone first left the rail outside the viewport; that failed
  interaction is not counted as acceptance.

The uniquely owned context is `dev-host/workspace/release-130-acceptance-20261202`. Existing
workspace content was preserved; an existing baseline board was only read. No real session, message
submission or worktree creation was performed. The host was stopped after checks, without removing
its data volumes or the disposable proof context. Scripts, logs and screenshots remain under
`/tmp/opencode/release-130-host-*`.

Task 3.2 remains unchecked: the existing disposable sessions did not supply an observed eligible
running/waiting/failed activity state, so live activity rendering/transitions are not proved. Shared
activity/session-link safety cases remain active and pass in all three browser suites; this is
distinct from live-host evidence. At this local checkpoint, task 3.3 awaited final native CI. The
separate Goal-clearing failure was corrected through the explicitly authorised serializer extension
in `allow-changes-without-a-goal`, with both-version real-CLI and normal/narrow host proof. The
corrected full local gate passes 286 tests with 53 named skips; prior Firefox/WebKit results remain
attributed to the pre-correction candidate and unchanged frontend bundles, as recorded in the native
change. Disabled-feature skips do not accept retained implementations.

## Final native acceptance

Task 3.3 is complete with the authorised backend-only browser-coverage qualification above. The
complete source candidate is `1c9a48f7f47169a30dd2d674a71873457a260286`; exact tested SHA
`c3a6ef87983cbb7e6ddcc95bafc91ee1acba5bfb` adds only the temporary testing-branch push trigger. Both
native jobs and every installation/test step succeeded in
https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/46796572947. Each full
suite passed 286 tests with 53 named feature-disabled skips and no failures or cancellations; each
independent npm and standalone product-launcher step passed 1/1.

The unconditional raw/SDK manifest guard, hidden-state/read-only checks, active shared
activity/session-link cases and both integration parents passed with all three flags false.
Disabled-feature skips remain 17 Project authoring, 34 Work Status panel and two Work Status
integration subtests, not enabled-feature acceptance. Exact job URLs, cleanup and product-launcher
coverage, versions, logs, restored-trigger correspondence and owned remote-branch deletion are
recorded in `../2026-12-02-investigate-native-rc-failures/tasks.md`, under Final three-change native
acceptance. Strict validation was repeated after this evidence update.

Task 3.2 remains unchecked for the separate live eligible activity evidence gap. The shared release
gate also remains unchecked for that gap and the resulting dev run. No real session, message or
worktree was created to manufacture activity evidence, and no release publication was performed.

## Authorised live activity attempt: model unavailable

I authorised exactly one disposable real session and one short harmless prompt, using
`openai/gpt-6.1-terra` if available, to prove genuine eligible activity on the board and change
view. The required mechanism is the normal extension change item, with matching
directory/root/planning/ change/active-collection data. Observers must be in place before
submission; title-only matching, fabricated busy events, extra prompts and additional sessions are
not acceptance evidence.

The passwordless development host started with only `127.0.0.1:57124` published. The preserved owned
disposable project was opened without changing its content. The mounted `/extension` still reports
version `1.3.0-rc.2`, no Work Status contribution and service SHA-256
`9cfa1a17dad157b43609da961551320e84b2a94bdab68a29c606f897ccd0bea6`, identical to native-tested
source `1c9a48f` and documentation-only candidate `a640adb`. No reinstall was needed for these
unchanged product bytes.

Preflight stopped before execution: the host's actual model picker offered DeepSeek and OpenCode Zen
models, not the approved Terra model. Searching `terra` showed **No models found**, with zero
matching options. The default was DeepSeek V4.1 Flash 1017; it was not selected as a substitute or
executed. Provider availability/authentication was not tested by sending a prompt.

Actual real-session creation count: **0**. Actual submitted-prompt count: **0**. No model was run,
no activity state was injected, no worktree was created, and no existing session was changed or
archived. The one-run permission boundary was preserved rather than creating an idle session that
could not prove activity. The host was stopped and its data volumes/workspace preserved.

Read-only Playwright evidence is in `/tmp/opencode/live-activity-model-inspect.log` and
`live-activity-terra-search.log`, with start/stop records under the same prefix. Task 3.2 remains
unchecked: running activity, accessible session state/title, correct-session activation and live
transition/removal without board Refresh are still unverified. The approved model must be made
available in this isolated host, or an alternative explicitly authorised, before the single live
execution can proceed. No installed-user-host credentials or configuration were copied.

Independent `openai/gpt-6.1-terra` review found no material findings in the blocked-attempt evidence
or accepted historical-scope edits. It confirmed that live activity is not proved, no fallback is
authorised and product/security contracts remain intact. This is not release approval.

## Authorised optional DeepSeek environment setup

I authorised `deepseek/deepseek-flash` as the alternative for the single harmless live fixture
prompt, separate from the Sol/Terra implementation and independent-review models. Optional
`DEEPSEEK_API_KEY` runtime forwarding in `dev-host/compose.yaml` uses OpenCode's native environment
credential support without a new provider config or credential store. The existing dev-host README
documents private environment use, recreation, saved-account precedence and secret boundaries. An
unset key remains optional. The Dockerfile, pins, loopback/LAN boundaries and UID/GID/workspace
behaviour are unchanged.

This preparation does not run a provider or establish live activity evidence. No key was supplied,
no real session or prompt was created/submitted, and the host remains stopped for private startup by
the release lead. The one-session/one-prompt permission remains unused; task 3.2 is unchecked.

Preparation checks used no secret: base Compose validation passed with `DEEPSEEK_API_KEY` unset and
an empty environment file; affected formatting and diff checks passed. A network-disabled,
fresh-home check of pinned OpenCode 2.3.0 with an empty key returned No authenticated integrations.
Pinned OpenChamber 2.7.3's managed-server launcher inherits its process environment, and the pinned
OpenCode binary recognises `DEEPSEEK_API_KEY`. The native
[V2 environment authentication contract](https://opencode.ai/docs/cli/providers#environment) and the
DeepSeek entry in [the provider catalogue](https://models.dev/api.json) establish the environment
mechanism and key name. Valid-key authentication and live execution remain untested.

Independent Terra review found no material findings in the optional runtime mapping, secret
boundaries and preparation-only record. No product or provider inference tests were run for this
dev-host/documentation-only change.

## Single authorised DeepSeek live attempt

After private runtime-key startup by the release lead, the one authorised attempt created session
`ses_dcb2e1bd3ffetPhd651TnLm4LJ` and submitted exactly one prompt through the normal composer:

> Reply exactly "Activity check complete". Do not use tools, read or change files, or do other work.

The normal current-chat Propose action issued its real `openspec-board` / `whitespace-only`
attachment request, using the extension's actual directory/root/planning/change/active-collection
data. Its generated draft was replaced with only the harmless prompt. Board and change-view
observers were installed before Send, listening to real SDK workspace/session messages and DOM
activity controls. No busy state or session item was fabricated. The UI selected DeepSeek V4.1 Flash
1017; a bounded owned-session read after capture confirmed the actual model reference
`deepseek/deepseek-flash`.

One session-creation request and one prompt request both returned HTTP 200. That transport success
did not establish model success: bounded owned-session message metadata reported provider status
401, and no expected reply or completion was observed within the 180-second observation window. No
credential value/source, raw provider error, environment or provider configuration was read or
printed. The rejection does not establish which credential source was used or explain every missing
UI observation. No retry, additional submission, alternative provider or extra session was
attempted.

Neither view observed a matching scoped SDK session item or visible eligible activity, so persisted
linkage also remains unverified. No activity button activation/open-session handoff was captured.
The board selected the newly created session normally after Send, but that is not proof of the
activity button's activation. `/changes` stayed at one request in each view; without an observed
activity transition, this is not acceptance of live transition/removal without Refresh. Task 3.2
remains unchecked for all missing live criteria.

Sanitised evidence is retained under `/tmp/opencode/live-activity-real-proof.json`,
`live-activity-owned-session-status.log` and `live-activity-post-capture-summary.json`. The session
API's legacy-shaped directory/title projection is not treated as a validated context mismatch; the
accepted findings are the actual model reference, 401 metadata, exact request counts and absence of
the required activity observations.

The one-session/one-prompt permission has been used: counts are **1 / 1**, not an unused allowance.
The owned failed session is retained in the isolated host's data volumes for review, not archived or
resubmitted. Normal `docker compose down` with the key absent removed this project's containers and
network without `-v`; no stopped container retains the runtime key configuration. The three named
data volumes and workspace remain. No provider account or saved tool secret was changed or deleted.
Further credential decisions or another live submission remain with the release lead.

Independent Terra review found no material findings in this failed-attempt record. Affected
formatting, diff checks and strict validation of all three release changes passed. Product source,
tests, installable bundles, package files and the verification workflow remain identical to
native-tested `1c9a48f`. This documentation-only record is not release approval.

## Bounded runtime diagnosis after the 401

The release lead confirmed the supplied key with a separate non-inference official models read: HTTP
200, two models and no boundary whitespace. One further harmless prompt was then authorised
conditionally, in the existing owned session only, after an evidence-backed correction.

Read-only Docker comparison found two stopped acceptance containers, `openspec-review-fixes` and
`openspec-v2-upgrade-baseline-openchamber-1`. Both have OpenChamber 2.7.3 and OpenCode 2.3.0,
ordinary non-internal bridge networks, default DNS and no proxy environment. Neither declares a
DeepSeek key in its container environment. Neither is a demonstrated working provider baseline; both
remained stopped and unchanged.

After private startup confirmation, the owned host remained loopback-only. Its managed OpenCode
process had the same non-empty DeepSeek key as the container runtime, no proxy environment and no
saved OpenChamber environment overlay. OpenCode's saved service environment was empty. A single
non-inference GET from inside this container resolved `api.deepseek.com`, established verified TLS
and returned HTTP 200 with two models. An internet-access or environment-inheritance fault was not
reproduced.

The effective native DeepSeek provider reported `https://api.deepseek.com/`, package
`@opencode/ai/providers/deepseek` and integration `deepseek`. Its connections listed a saved key
account before `DEEPSEEK_API_KEY`. Pinned OpenCode's `integration.ts` selects that first connection;
`model-resolver.ts` gives its credential priority over configured API-key settings. This confirms a
saved-account precedence obstacle to using the supplied runtime key, not a proven key-value mismatch
or the exact historical responder behind the stored 401. The host returned 403 for the
credential-value read. That refusal was not bypassed, no credential values were returned or copied,
and the unknown saved account was not altered or removed.

No correction or further prompt was applied. Using the existing native provider with only the
environment connection would require an explicitly approved saved-account change. A separate
environment-only native provider alias could preserve that account, but changes provider identity
and has not been approved or implemented. The existing README already documents saved-account
precedence; there is no demonstrated Compose wiring fix to record as working.

Sanitised diagnosis is retained at `/tmp/opencode/live-activity-host-diagnosis.json`. Own-host
`docker compose down` removed its containers and network without `-v`, preserving all three named
volumes and the workspace. The other acceptance containers remained stopped. Total real counts
remain **one session / one prompt**; the conditionally authorised additional prompt is unused. Task
3.2 and shared gate 4.1 remain unchecked.

Independent Terra review found no material findings in this diagnosis record. Affected formatting,
diff checks and all three strict change validations passed; product files remain identical to
native-tested `1c9a48f`. No release approval is implied.

## Authorised local disconnect and single retry

After explicit approval to disconnect only the obsolete saved DeepSeek connection in this isolated
host, the release lead privately restarted the same pinned host with the runtime key. Scoped mount
metadata confirmed the three `openspec-dev-host` volumes and loopback-only port. The normal UI path
**Settings > Providers > DeepSeek > Accounts > account actions > Remove** issued one local
`DELETE /api/credential/{local-account}` with HTTP 204. No credential-value read, account export,
direct database edit, permission bypass, upstream-account operation or other-provider change was
performed.

A fresh scoped integration read then listed only the `DEEPSEEK_API_KEY` environment connection.
Provider ID `deepseek`, integration `deepseek`, native package `@opencode/ai/providers/deepseek` and
the official `https://api.deepseek.com` endpoint were preserved. No alias, config override, version
change or network workaround was added. The README records this approved native switch without
credential details.

Exactly one further harmless prompt was submitted in existing session
`ses_dcb2e1bd3ffetPhd651TnLm4LJ`, using `deepseek/deepseek-flash`. The single submission returned
HTTP 200 and the expected reply was visible. Post-run native metadata reported outcome `succeeded`,
latest assistant finish `stop`, no latest assistant error and two user messages in total. The old
401 remains historical evidence, not the retry's result. Total real usage is **one session / two
prompts**. The extra prompt permission is consumed; no third prompt or new session is authorised.

Before Send, real SDK observers and DOM observers were installed in separate visible board and
change-view pages. A third normal page submitted the existing session's prompt without hiding those
views. The extension's actual current-chat Propose action issued its normal scoped attachment; only
its composer draft text was replaced. A request guard blocked new session creation and any
additional prompt submission; neither guard needed to block a request.

Both views captured the actual session's `running` state followed by `idle` / `completed`, with its
title changing to Activity check. However, the captured SDK session items had no candidate matching
`whitespace-only`, and neither view showed eligible activity. No activity-button accessible label,
activation or open-session acknowledgement was captured. `/changes` remained one request in each
view, but without a visible activity transition this does not prove icon removal without Refresh. No
SDK state or session linkage was fabricated to fill this gap. Task 3.2 remains unchecked for the
unverified persisted linkage, visible activity, accessibility and activation evidence. The
integration gap is reported, not fixed or waived; shared gate 4.1 also remains unchecked.

Sanitised proof is retained under `/tmp/opencode/` in
`live-activity-deepseek-disconnect-proof.json`, `live-activity-retry-proof.json` and
`live-activity-retry-post-status.json`. The exclusive retry marker prevents resubmission. Own-host
`docker compose down` removed its container and network without `-v`, preserving the three named
volumes and workspace. The other two acceptance containers remained stopped and untouched. The
privately saved runtime key was not deleted or changed.

Independent Terra review qualified the linkage wording: no matching scoped item was observed, rather
than proving linkage was never persisted. That wording is corrected; no other material findings were
raised. Affected formatting, diff checks and all three strict change validations passed. Product
files remain identical to native-tested `1c9a48f`; this is not release approval.

## Corrected persisted-link fixture and completed live acceptance

The follow-up root finding corrected the fixture, not the product. Replacing the Propose draft with
the harmless prompt removed its reference URL; pinned host 2.7.3 filters composer guest references
by URL presence at Send. The earlier filtered item observations therefore did not establish a
product regression or scope mismatch. No controller attachment behaviour was changed. I authorised
one public SDK `sessionLink` write and one further prompt in the same owned session, with an exact
persisted-item guard before Send.

The installed SDK documents `attach` as a composer chip and `sessionLink` as a snapshot write on the
current existing session without creating one (`node_modules/@openchamber/sdk/API.md`, Actions).
Pinned host
[linkGuestSession](https://github.com/openchamber/openchamber/blob/cf18602cc77146f35e26e103dbee1ab8e218b663/packages/ui/src/lib/guests/start-session.ts#L275-L292)
uses normal session linkage. Its native key is `guest:openspec-board:whitespace-only`; the public
[workspace projection](https://github.com/openchamber/openchamber/blob/cf18602cc77146f35e26e103dbee1ab8e218b663/packages/ui/src/lib/guests/workspace.ts#L101-L107)
exposes item ID `whitespace-only` and its data to that guest.

Independent Terra pre-flight review required stronger pre-write, context-invalidation and post-Send
observation guards before approving execution. Read-only preparation created no session, linkage
write or prompt. The temporary driver used the installed unmodified public SDK and actual extension
`changeItem` / `createClient` functions. Only its registered guest frame's entrypoint was fulfilled
inside the browser; the separately observed board and change-view pages loaded the unchanged product
bundle. No private database or manual metadata write was used.

One `host.sessionLink` call was acknowledged and freshly read back in the original scope. The
unfiltered public item list contained exactly one matching ID and directory/root/planning/change/
active-collection tuple, plus the expected quickstart URL and item title. Both ordinary product
views independently passed fresh ready/coverage/current-session/model/item guards before Send.
Missing, different or null session/context updates invalidated those guards rather than retaining an
older match. The native provider remained `deepseek`, selected only the environment connection and
used the official endpoint. No further authentication or account operation was performed.

The one additional prompt in `ses_dcb2e1bd3ffetPhd651TnLm4LJ` used `deepseek/deepseek-flash`,
forbade tools, browsing and file access/changes, and requested 24 short numbered lines. Submission
returned HTTP 200; the new turn completed with native outcome `succeeded`, assistant finish `stop`,
no assistant error and exactly the expected 24 lines. New-turn content contained only
reasoning/text, with zero tool messages or tool content. Total real usage is **one session / three
prompts**. Both exclusive action markers are retained; no further prompt, session or automatic
linkage retry is authorised.

In both visible product views, real SDK records retained the exact scoped item while running. Each
actual icon became visible with accessible name **Running: Activity check**. Activating each real
button issued an acknowledged open-session request for the same existing session, and the host's
current session remained that ID. This proves correct-session handoff, not a visible switch from
another session. Both views then observed `idle` / `completed` and the activity control became
hidden. `/changes` counts stayed **1 → 1** in each view, without Refresh, polling or manufactured
activity. All explicit live acceptance criteria passed. Combined with the earlier retained host
checks, task 3.2 is complete. Shared gate 4.1 still awaits the resulting dev run.

Sanitised proof is retained under `/tmp/opencode/` in `activity-linked-proof.json`,
`activity-linked-content-metadata.json`, `activity-linked-run.log` and
`activity-linked-teardown.json`. Own-host `docker compose down` removed its container and network
without `-v`; the three named volumes, workspace and privately saved key remain. The other two
acceptance containers remained stopped and untouched. The persisted-item guard and composer-URL
gotcha are recorded in `AGENTS.md` under Live-host checks, with a pointer from the dev-host README.

Separate final Terra review found no material issue in the proof or documentation and supported
completing task 3.2. Pre-flight and final reviews are not release approval. Affected formatting,
diff checks and all three strict change validations passed; product source, tests, bundles, package
files and the verification workflow remain identical to native-tested `1c9a48f`.
