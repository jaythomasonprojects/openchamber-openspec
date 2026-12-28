# Design

## Context

`src/panel/controller.ts` issues a success toast after Archive all reports a session and sent
prompt without a link failure. `src/panel/workflow-dispatch.ts` also emits a success or partial
confirmation for ordinary launches, may reconcile the link in a new worktree, and separately
navigates to the new session. `src/panel/tracked-change.ts` already omits the Track success toast
and confirms Untrack after readback. `node_modules/@openchamber/sdk/API.md` describes what
`startSession`, `openSession`, `sessionLink` and `sessionUnlink` do and what results they return.
Those responses alone are not evidence of the toasts visible in OpenChamber 2.9.0.

## Goals / Non-Goals

- Keep request and result handling in the existing action-specific paths so partial results stay
  intelligible.
- Do not change host code, capability grants, navigation, prompt text, link ownership or retry
  policy.

## Decisions

- For Archive all, remove only the clean-success notification from `startArchive`. A response
  with `sent: "sent"` and `linked: false` remains a separate informational outcome. Keep the
  existing failure and uncertainty branches, including cases with a retained session. Do not
  send a second RPC in order to replace the host toast.
- For New chat and New worktree, compare the actual host toast's meaning with the extension's
  confirmation. Session creation, first-message submission, worktree creation, linking, and
  navigation are separate outcomes. Change existing notifications only where the same outcome
  is confirmed twice. Do not add a shared toast suppressor or infer what a host displayed from an
  SDK response, including after the worktree follow-up link operations.
- For Track and Untrack, pair each link mutation and authoritative readback with its own visible
  feedback. Leave the already host-only Track branch alone if confirmed. Keep the Untrack
  confirmation if the host stays silent. A host confirmation for one link must not be mistaken
  for evidence that another action succeeded.
- Use fake-host assertions for extension requests and outcome branches, and a separate passive
  inspection of the real host for the toast count and copy. If the pinned host itself produces
  multiple notifications, record their distinct causes; do not suppress host UI or remove a
  needed request to hide a toast.

## Risks / Trade-offs

- A host toast can report a created chat even when sending or linking fails → Verify the persisted
  first message and link independently; keep distinct extension feedback even when a host toast
  is also visible.
- Live successful paths can create resources and submit work → Use the matching, loopback-only
  development host and disposable project after Jay approves those actions. Preserve the
  repository's session-link and passive SDK inspection safeguards.
