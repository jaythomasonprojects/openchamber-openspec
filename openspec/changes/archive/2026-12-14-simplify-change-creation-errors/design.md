# Design

## Context

See `proposal.md` for motivation and `specs/change-workflows/spec.md` for the changed contract.

`src/panel/create-dialog.ts` owns both the draft and a six-mode recovery flow. Its extra buttons
disable editing when an uncertain result matches an existing change or its reconciliation read
fails. Even a known rejection leaves an attempt object that exposes Dismiss attempt.

`src/service/openspec.ts` conservatively marks failures after dispatch as unknown, including CLI
rejections. `src/panel/client.ts` also marks malformed mutation replies and transport failures as
unknown. This design preserves those boundaries instead of parsing error prose to distinguish
duplicate names.

The controller's create-specific inspection callback drives `pendingInspection` and a board reload.
The current main spec explicitly requires that inspection route and a failed-read lockout. The delta
intentionally replaces both.

## Goals / Non-Goals

**Goals**

- Reduce the dialogue to an ordinary draft plus one in-flight attempt, with an internal checking
  phase where required.
- Settle each failed attempt back to editing without using retained data as proof of its outcome.
- Keep original-context protection and async disposal guards despite removing recovery states.

**Non-Goals**

- Change service error classification, the mutation protocol, CLI invocation or upstream skills.
- Add duplicate-name preflight reads, polling, read retries, rollback or automatic navigation.
- Change deletion, worktree/session recovery, board-refresh policy, toast components or permissions.

## Decisions

### Keep the simplification in the panel

Remove Retry read, Inspect change and Dismiss attempt and their handles. Replace persistent
`read-failed` and `observed-existing` modes with ordinary editing after the pending attempt settles.
Keep submitting and internal checking distinguishable only as needed for busy state. Success can use
its existing notification and reset path without being a durable recovery state.

An alternative is to recognise duplicate errors in the service and keep the recovery flow for other
failures. That fixes only one symptom, keeps the extra controls and adds service-level
classification work. The user chose the simpler interaction for all failed creation attempts. There
is no upstream prompt or SDK defect to work around; the recovery UI is extension-owned.

### Check uncertainty once, then release the attempt

The create-specific client catch replaces even validated unknown-outcome service errors with a
generic message. Preserve those structured errors and timeout messages so the dialogue can show the
original failure. Keep malformed-reply and transport failures classified as unknown.

Capture scope, submitted values and the available creation error for the attempt. A known rejection
goes directly to the shared failure-settlement path. An unknown outcome makes one direct fresh
`client.list` call with the captured directory, root and planning identity.

Use that read only to describe a matching name, no matching name or a failed check. A matching name
does not prove attribution; an absent name does not prove rollback. Preserve the original error in
the final persistent toast instead of replacing a duplicate-name explanation with generic
uncertainty. On failed checks, add that the outcome could not be checked and advise manual
inspection before retrying.

All three read outcomes clear the settled attempt and return to editing. Do not keep an unresolved
recovery record or schedule another read. Disable fields and Create while creation or checking is
pending, and keep Cancel and native Escape available. Closing does not abort or undo the request. If
closed while pending, finish the captured attempt without reopening the dialogue.

This keeps the fresh-read safeguard but deliberately removes the failed-read submission lockout.
Another Create is a new user-authorised attempt, never a replay of the old one.

### Preserve the draft independently of the attempt

Retain the exact entered name and goal after failure, not their trimmed request versions. Bind the
draft to its original scope even after clearing the attempt. Closing and reopening in that scope
preserves both fields; opening a settled draft in a different context follows the existing
discard-on-context-change behaviour. While an attempt is pending, its scope remains authoritative.

Keep generation/disposal checks around async results. A late result must not reset a replacement
draft, navigate to an existing change or refresh the replacement board as a success. Only confirmed
success invokes `created`, closes the dialogue and clears the draft through the existing path.

Emit error feedback per settled attempt rather than deduplicating solely by message text. Submitting
the same invalid name twice must report the error twice. Routine repainting must not reissue the
notification.

### Remove the inspection-only controller integration

Remove the create-dialog `inspect` callback and the `pendingInspection` state and branches that
exist only for that callback, including its deletion-cleanup reference. Preserve normal selection,
board-operation and summary scheduling guards. Internal reconciliation must not invoke `created` or
trigger an additional board-wide reload; ordinary Refresh remains available outside the form.

### Reuse the agreed verification seam

Extend `test/panel.test.mjs` through its existing fake host. The fixture already supports malformed
creation replies, unknown outcomes, held creation/listing responses, listing failures and context
changes. Add a duplicate-rejection reply mode within that fixture rather than a new helper or test
file. Rework the existing recovery-control tests into editable-draft assertions while retaining
their request-count and original-scope checks.

Reuse `createNotifier` and the current SDK buttons and fields without new SDK calls. The installed
SDK reference documents persistent toasts as host-owned notifications with an OK dismissal button;
that ordinary toast dismissal is separate from the dialogue recovery controls being removed. The
agreed live check uses the loopback-only development host as described in `AGENTS.md`.

## Risks / Trade-offs

- An uncertain creation may exist already, and a failed check no longer blocks explicit retry. This
  is the agreed trade-off: report uncertainty, advise manual inspection, retain the fresh check and
  require explicit Create. Do not add overwrite or reuse behaviour.
- Duplicate rejections still pass through uncertainty checking when the service classifies them that
  way. Retain the useful original error; changing service classification is outside scope.
- Removing inspection-driven controller state could disturb unrelated selection guards. Limit the
  removal to its exclusive references and retain the existing panel regression coverage.
- Late results and repeat errors can expose draft or notification regressions. Cover these at the
  agreed fake-host panel seam rather than adding service or CLI tests.

## Migration Plan

No persisted-data or public-API migration is needed. Rebuild the tracked `panel/main.js` and
`panel/status.js` bundles because both include the shared client. Do not alter the service bundle or
manifest for an unchanged protocol. The 1.5.0 label schedules the improvement; version changes and
publication remain separate work.
