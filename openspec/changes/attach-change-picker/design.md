# Design

## Context

rc.2 links a chat to a change through an extension item on the session record:
`changeItem(scope, change)` in `src/panel/prompts.ts`, with `data.collection: "active"`. Board
workflows attach it to the composer or pass it to `startSession`. `src/panel/tracked-change.ts` and
`src/panel/activity.ts` read these items from the sessions snapshot.

## Host evidence

Checked against OpenChamber source at `dd70d9fc8` (`~/src/openchamber`) and SDK 2.7.3, which this
extension pins.

- Manifest: `contributes.attach` accepts `{ mode: "dialog", entry }`. `entry` follows
  `panel.entry`'s path rules. At install, `packages/web/server/lib/guests/catalog.ts` checks that
  the page exists (`resolveGuestAssetPath`) and that its relative scripts are built
  (`guestBuiltScriptsReady`). The catalog row then carries `attachEntry` for dialog mode only. SDK
  2.7.3 exports `resolveAttachEntry`, and its own tests cover `panel/attach.html`.
- Attach: in the dialog, `host.attach` reaches `PluginPane`'s `attach` effect, which sets the
  composer's `pendingGuestIssue` (`components/layout/PluginPane.tsx`). `useComposerReferenceActions`
  passes it to `handleGuestAttach` (`useComposerReferenceDrafts.ts`), which adds a `guest` composer
  reference with `data`, and closes the dialog itself. `host.close()` afterwards is harmless.
- Send: `useComposerSubmission.ts` calls `recordLinkedReferences` for the target session.
  `toLinkedIssue` (`composerReferences.ts`) turns the guest reference into
  `buildLinkedGuestIssue({ providerId, identifier: id, …, data })`, which `addLinkedIssues` stores
  in the session's `openchamber.linked_issues`.
- Snapshot: `lib/guests/workspace.ts` builds each session's `items` from linked issues of kind
  `guest` whose `providerId` is this extension, as `{ id: identifier, data }`. That is exactly the
  shape `inferredTracking` and `activity.ts` read. After the send, the chat links the change, and
  Work Status applies rc.2's existing rule: it shows the first valid link, or the worktree name
  without one.
- Phone: `renderComposerDialogs.tsx` lists attach guests in the mobile attach sheet, and
  `useComposerReferenceActions.ts` opens a dialog-mode guest in the attach dialog. The SDK's
  `DOCUMENTATION.md` says the sheet lists guests whose panel opts into the phone, and a dialog opens
  full screen there. rc.2 sets `panel.mobile: true`.
- The SDK adds `kind: "issue"` to every attach request, so the stored link has an issue thread.

## Decisions

### Attach the board's own change item

The picker calls `host.attach(changeItem(scope, change))` with rc.2's function. Nothing new reads
the item, and the board, Work Status and activity treat it like a workflow's chip. The user can
remove the chip before sending, and the link afterwards from context sources.

Alternative: `host.sessionLink` writes the link at once, but it shows its own toast, gives no review
before the send and leaves out a new chat that has no session yet.

### Candidates

`linkedChanges` reads the current chat's items with Work Status's identity checks: same project,
session, directory, OpenSpec root and planning target, `collection: "active"` and the item id equal
to the change. It returns `null` until that directory's session coverage is ready.
`attachCandidates` removes linked changes, matches a trimmed, case-insensitive name substring and
orders by task progress: partly done, not started, taskless, then complete.

Without a session (a new chat draft), nothing is linked yet, so every active change is a choice. The
chip then links the new session when it is sent.

### Reads and picking

The page reads once when it opens, and again when the directory or session changes: one scoped
listing, then the project and its sessions snapshot. It does not subscribe or poll. Choices exist
only after a read succeeds with ready coverage. A failed read or unready coverage shows a message
and **Try again**. Picking is ignored while a pick is in flight. If the attach fails, an error toast
reports it and the dialog stays open, with no retry.

### Keyboard and layout

Opening focuses the search field, or the list without one. Arrow Down moves from the search field
into the list, and Enter picks. Escape clears a non-empty search, wherever focus is, and otherwise
closes the dialog. The page fills the dialog: search on top, then a list that scrolls on its own. On
coarse pointers, rows are 44px high and the search text is 16px, so iOS does not zoom.

## Risks

- A second change attached to a chat that already links another is linked, and board activity shows
  it, but rc.2's Work Status still shows only the first valid link. Upstream's open
  `improve-change-tracking` change shows every link; this change waits for it rather than changing
  Work Status.
- The branch does not commit the generated `panel/attach.js`. The host refuses to install a package
  whose attach page scripts are not built (`missing-build`), so install from the preview branch,
  which commits the bundles, or run `npm run build` first.
- Upstream's `standardise-release-feature-flags` hides Work Status in 1.3.0 by omitting its section
  contribution. The attach contribution is separate and stays: the link it creates still drives the
  board's and change view's session activity (`activity.ts`), whose button opens the linked chat. If
  the attach dialog should follow a release flag too, that change's manifest step would omit
  `contributes.attach` the same way.
- The host closes its attach window when it receives the chip. If a host version did not,
  `host.close()` still closes it.
- The listing is read when the dialog opens. A change created while it is open appears after **Try
  again** or reopening.
- The link appears in context sources under the extension's name, with the change as its title.
