# Design

## Context

See proposal.md for motivation and the recorded native run.

cross-spawn 7.1.0 deliberately rejects CR/LF when Windows commands require cmd.exe. Both product
creation and multiline integration fixtures encounter that security boundary. Preserve the security
fix, not newline escaping or a dependency downgrade.

The macOS stale-menu root cause remains unknown. The test posts a session replacement without first
establishing guest processing; product dispatch already checks captured session identity and
generation. The separate label test expects Apply where the documented keyboard order requires More
first.

The SDK runs services with the host runtime, potentially Electron
(`node_modules/@openchamber/sdk/GUEST_SERVICES.md`). Its API already provides persistent error
toasts and URL opening, so no new reporting capability is needed.

## Goals / Non-Goals

**Goals:**

- Recognise a bounded set of stock npm wrappers and retain intended command, interpreter, argument
  and project-context semantics.
- Reuse existing bounded process supervision.
- Distinguish trusted pre-spawn rejection from uncertain mutation outcomes.
- Establish evidence before changing product stale-selection guards.

**Non-Goals:**

- Interpret arbitrary shell programs, flatten Goals or bypass custom logic.
- Search for another installation, substitute the host runtime, invoke npm during requests, require
  reinstall or retry creation automatically.
- Add a reporting subsystem, test framework, sleeps or speculative guards.
- Change goal editing, release feature flags or manifest permissions.

## Decisions

### Recognise whole stock npm templates

Keep the boundary in `src/service/cli.ts`. Match the complete wrapper text against two literal,
versioned npm Node templates:

- `npm-node-legacy`: cmd-shim 6.0.3, upstream revision `6283211cbd16527bbd575f6d1ce12b92333d696b`,
  plain Node wrapper, with .JS removal from PATHEXT inside the PATH-interpreter branch.
- `npm-node-current`: cmd-shim 9.0.2, inspected upstream revision
  `7667c245e7d9259b5f88b77fb71b497ffcc26976`, plain Node wrapper, with .JS removal from PATHEXT on
  the final invocation.

Capture the relative entry path only in the template's designated target position. Require every
other byte to match, allowing only LF/CRLF line-ending normalisation and the template's documented
final-newline variation. Repeated target/interpreter positions must agree. Additional commands,
environment assignments, flags or edits make a wrapper unrecognised.

Keep literal specimens in the existing `test/service.test.mjs`; identify both upstream revisions.
These forms are proposed support until native tests pass, not evidence of support already verified.

The selected target must agree with `@fission-ai/openspec` package metadata and its declared
`bin.openspec`, and use the plain `#!/usr/bin/env node` shebang. Resolve relative targets from the
selected shim directory; linked packages are permitted when resolved metadata/bin identity agrees.

Whole-template matching supplies the target and proves the bounded wrapper shape. Do not add
read-cmd-shim solely for regex target extraction: that alone, package identity and shebang do not
establish stock semantics. A general batch parser and cross-spawn private APIs are excluded. Declare
any directly imported transitive dependency explicitly, but do not add a dependency without need.

### Preserve command and interpreter selection

Resolve Windows commands relative to the requested cwd, without process-wide chdir. Preserve:

- The case-aware PATH key selected from the actual environment.
- Requested-cwd-first lookup and PATH order.
- Quoted, empty and relative PATH entries resolved against that cwd.
- PATHEXT order, explicit command paths and cross-spawn's second extensionless lookup only after the
  first lookup fails.

Do not pass a constructed PATH to which and assume equivalence: which also consults process.cwd().
Use absolute per-directory candidates with explicit extension handling, and verify parity at the
existing service-test seam.

For a recognised wrapper, preserve sibling `node.exe` first, otherwise its environment-selected
`node`. Do not skip an earlier selected interpreter to find another native executable. Reproduce the
matched template's exact .JS-removal behaviour in a copied child environment, including its effect
on interpreter selection and inherited PATHEXT. Never mutate the service environment. If selection
cannot be reproduced safely, retain the original wrapper route.

For the qualified native Windows interpreter, use native `child_process.spawn` with the entry and
original argument array, shell disabled, under existing process supervision. This avoids invoking
cross-spawn's cwd-changing resolver again. Keep security-fixed cross-spawn for the fallback and
non-Windows paths. The fallback retains cross-spawn's own internal behaviour, including its internal
cwd handling; the extension introduces no process-wide cwd mutation.

Apply recognised resolution consistently to Windows npm operations, not only Goals with line breaks,
and retain the existing JSON-argument policy. Standalone execution remains independent of npm
package layout. No alternate installation search, host-runtime substitution or fallback after launch
is allowed.

### Preserve security and execution bounds

Start one absolute deadline before resolution. Race asynchronous resolution against it, settle on
expiry, and prevent the losing continuation from spawning. Check expiry immediately before the
single spawn; execution receives only the remaining budget.

A post-resolution clock check alone is insufficient: stalled filesystem work must not keep a request
waiting indefinitely. Consume late resolution failures without unhandled rejections. Do not
introduce synchronous filesystem resolution.

Keep stdout/stderr byte limits, JSON decoding, process error handling, SIGTERM/SIGKILL escalation
and settle-once behaviour. Native Node is the directly supervised CLI process, not a batch
intermediary. Native cleanup is acceptance evidence to obtain, not an assumed guarantee.

Convert synchronous launch failures into structured runner results. No failed spawn or mutation is
retried through another route. HTTP bearer authentication, body/response limits, root/context checks
and the SDK service bridge stay unchanged. No panel-side execution or new manifest permission is
introduced.

### Report unsupported transport through existing error handling

When the selected fallback cannot securely carry CR/LF, reject before spawning with
`CLI_UNSUPPORTED_LAUNCHER` and a fixed actionable message. Do not include arguments, Goal text, raw
exception text or subprocess diagnostics.

Suggested message:

> This Windows launcher cannot safely pass a multiline Goal. OpenSpec was not started for this
> attempt. Use a recognised standard npm launcher or standalone OpenSpec, or deliberately submit a
> single-line Goal. Report this limitation via Settings > About > OpenChamber OpenSpec extension on
> GitHub > Issues. Include the diagnostic summary below, not your Goal or environment.

Use the existing persistent error toast and Settings GitHub link. Add brief bounded-support and
reporting guidance to README.md. No reporting endpoint, automatic submission, diagnostic collector
or new reporter is needed.

Allowlisted diagnostic summary:

- Fixed error code and reason.
- Extension version.
- Platform and architecture.
- Service-runtime version, labelled as such.
- Wrapper/template classification.
- Interpreter-source classification.
- Validated OpenSpec package version, if already available, otherwise unknown.

Versions must be validated version strings; classifications are fixed enums, never input-derived
free text. Exclude filenames/full paths, usernames, project/change identifiers, Goal content or
hashes, arguments, environment values/dumps, tokens, raw wrapper contents and raw stderr. Do not
invoke another CLI to collect diagnostics.

Carry trusted in-process proof that this rejection occurred before spawn through the creation
adapter and HTTP error handling. Do not infer proof merely from an error-code string supplied by a
client or an absence of output.

`src/service/openspec.ts` and `src/service/http.ts` both mark post-dispatch creation failures
unknown. Preserve only the narrow proven-pre-spawn rejection without that wrapping, so the existing
dialogue displays its message and returns to editing with its draft retained. Actual launched
failures, transport loss, timeouts and uncertain mutations retain existing reconciliation. Neither
path implies rollback or automatic creation retry.

### Reuse resolution for fixtures without substituting fixture evidence

Expose narrow command resolution through the existing service bundle for
`test/helpers/openspec.mjs`. Retain the helper's own timeout, output collection and cleanup. Product
coverage must continue to invoke `runOpenSpec` directly; fixture-only success is not launcher
acceptance.

### Establish panel evidence before changing guards

At the existing fake-host seam in `test/panel.test.mjs`, retain replacement-iteration and unexpected
compose/session request diagnostics. Establish guest processing of the replacement before invoking
the retained selection.

If synchronisation resolves the case, correct test ordering only. If it still dispatches, preserve
the failing reproduction and make the smallest product guard correction supported by that evidence.
Do not assert a macOS product root cause in advance or add sleeps/new machinery without proof.

The accepted historical proof scope relies on current native Windows/macOS CI regression and
security evidence. The original macOS extra-dispatch cause remains unknown, and the pre-fix native
Windows product-launcher rejection was not captured. Record those limits explicitly; do not require
retrospective attribution or physical machines to replace the accepted CI evidence. Keep all current
product-launcher, injection, qualification, deadline, cleanup and independent standalone checks.

Correct the independent label assertion to expect More before Apply, retaining non-focusable
label/count and no-dispatch checks. No layout or keyboard product change is justified by that
obsolete assertion.

### Consolidate release acceptance

Use focused affected tests and independent review during implementation. Section 4 of tasks.md owns
one integrated release gate for this change and `allow-changes-without-a-goal`: full local checks,
required browsers, CLI 2.0 floor, native testing-branch evidence and isolated-host acceptance. Do
not duplicate those full runs in each worker. Leave acceptance unchecked until proved; publishing,
real sessions and worktrees require separate authorisation.

## Risks / Trade-offs

- npm wrapper changes: exact template matching deliberately limits support; unknown/custom wrappers
  retain secure fallback rather than guessed semantics.
- Custom multiline wrappers: clear alternatives and safe reporting replace universal multiline
  promises, not injection protection.
- Interpreter mismatch: preserve sibling/PATH selection and template-specific PATHEXT behaviour, or
  retain the original route.
- Resolution or installation replacement races: do not claim atomic filesystem identity or stronger
  race protection than the implementation provides.
- Native differences: require candidate-revision Windows/macOS npm, standalone and cleanup results.
  The recorded failing run is not acceptance evidence.
- macOS stale-menu cause: synchronised reproduction determines whether only the test or also a
  product guard needs correction.

## Migration Plan

Rebuild tracked installable bundles and update/restart the extension for isolated acceptance. No
user-data migration or OpenSpec reinstall is needed. Any rollback must retain security-fixed
cross-spawn.
