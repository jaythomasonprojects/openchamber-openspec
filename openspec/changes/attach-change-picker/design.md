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

### Give the change item model-facing text and a claimed change link

rc.2's `changeItem()` sent only `providerId`, `id`, `title`, `url: https://openspec.dev/docs/quickstart`
and `data`. Without `text`, the host builds the model-facing context part as
`Attached ${providerId} ${id}${title === id ? '' : …}\n${url}` (`packages/ui/src/lib/guests/attach-text.ts:3`,
used by `useComposerReferenceDrafts.ts:49`, sent by `buildOutgoingMessage.ts:180-193`). On attach
the composer also inserts the item's url at the caret as an inline mention
(`useComposerReferenceActions.ts:169-183`, `referenceTextLink`, `referenceLinks.ts:85-86`), which
reaches the agent as plain text. A user who attached `add-guide-studio` and wrote around the mention
sent the agent `Attached openspec-board add-guide-studio` / `https://openspec.dev/docs/quickstart`
and `Is https://openspec.dev/docs/quickstart what …`, and the agent answered about the quickstart
guide. This affects rc.2's in-current-chat board workflows as well as the picker.

`changeItem()` now sets `text`, which the host forwards verbatim as the context part (clamped to
16,000 characters by `clampAttachRequest`, SDK `contract.ts:459-490`): the change name, its folder
`openspec/changes/<id>/` under the OpenSpec root, `openspec status --change <id>` for the current
stage, and a note that the link in the message stands for the change. The stage itself is left to
the command: the text is stored with the message, and the picker's listing carries task counts
but no artefact status.

The url stays required, and it stays in the message: the host bridge refuses an attach whose url
is not http or https (`packages/ui/src/lib/guests/host-bridge.ts:315-318`), the composer inserts it
at the caret on attach (`useComposerReferenceActions.ts:169-183`), and the send keeps only items
whose url is still in the text (`useComposerSubmission.ts:469-483`). No attach option skips it.

The url is `https://github.com/jaythomasonprojects/openchamber-openspec?change=<id>`, the
extension's repository, and the manifest claims it with `contributes.links: { action: "open", urls:
{ origin: "https://github.com", identifier: "short-code", item:
["/jaythomasonprojects/openchamber-openspec?change={id}"] } }`. A claim routes a click on a
matching https link to the extension instead of the browser: in the user's and the agent's messages
(`MarkdownLink.tsx`, `guestLinkClick.ts`) and in Work Status's Context sources
(`useOpenTrackerItem`, `openTrackerItem.ts:136-151`). The host's GitHub handling does not take it
first: its built-in patterns need `/pull/<n>`, `/issues/<n>` or `/commit/<sha>`
(`web/src/api/source-control-providers.ts:48-50`, `isBuiltInLink` in `guestLinkClick.ts:21-25`), so
a repository root with a query is neither a repository chip nor a repository context source, and
nothing reads GitHub for it. Outside OpenChamber the link opens the repository, which explains it;
the change name reaches GitHub in the request, as it would reach any claimed site.

A dialog-mode extension gets every claimed link and chip click in the attach window
(`openGuestWithItem`, `lib/guests/dialog-store.ts:37-40`; `useComposerReferenceActions.ts:124-131`),
which the host draws with its own title and description (`GuestAttachDialog.tsx:75-89`). The page
then shows nothing (`#root[data-handoff]`), skips the picker's session read, lists the change once
alongside the project lookup, and hands it to the board through the service's board-request
mailbox with `precheck: false`: the board's claim checks the context and the change again, so the
service skips its own `openspec` calls for the request. It then opens the board's rail panel and
closes. Each skipped CLI call (about 0.4 s) is time the host's dialog stays on screen; removing the
dialog itself needs a host route for links to the panel. The host delivers the item with the
dialog's context and again on its own, with every context push (`PluginPane.tsx:445-453`), so the
page handles an item once, and ignores a click that failed or was dropped until a different item
arrives. A click belongs to the chat it was made in: a change of directory or session during the
handoff drops it with a message, withdraws any board request it made, and shows the picker, since a
link names only the change. The claim matches the repository path as a prefix
(`extension-descriptor.ts:53-59`), so a repository subpage that carries `?change=` goes back to the
browser (`openUrl`), once; the host has already removed its other query parameters and fragment
(`ui/src/lib/guests/links.ts:98-111`). A change that is no
longer active, or an item from another OpenSpec root or planning target, shows the picker with an
error, as does a failed close. The host's
`short-code` identifier is at most 64 characters (`extension-descriptor.ts:8-12`), so a link to a
longer change name stays an ordinary link to the repository; its composer chip still opens the
board.

Other urls considered:

- The change folder on the repository's web host: real only once the folder is committed and the
  branch pushed, which an in-progress change usually is not; the service may run only `openspec`
  (`service.permissions.exec`), each host spells tree paths differently, and a repository without
  a remote has none. A claim takes one origin.
- An address of OpenChamber itself: no route opens an extension or hands it an item
  (`lib/router/parseRoute.ts`), a frame cannot learn the host's origin (`HostReadyContext`,
  sandboxed frame), the origin differs per client (`openchamber-ui://app` on the desktop,
  `http://127.0.0.1:<port>`, `capacitor:`, relayed browsers), and a claim cannot name http,
  `localhost` or an IP address (`isLinkOrigin`, SDK `parse.ts:119-123,654-655`).
- `https://openspec.dev/?change=<id>` (rc.2-dre.3): claimable, but it sends the change name to the
  OpenSpec site, which this extension does not speak for, and lands on its home page.
  `/changes/<id>` answers 404 there.
- A fragment (`#change=<id>`), which a browser would not send: link templates name `{id}` only in
  the path or the query (`sdk/src/manifest.ts:348-360`), and the claimed url keeps no fragment
  (`ui/src/lib/guests/links.ts:98-112`).

The item's title is `OpenSpec change`. Context sources draws an extension item as `<id> · <title>`
and the composer chip as `<id> <title>` (`WorkStatusContextSection.tsx:381-390`,
`referenceLinkChip.ts:21-36`); the live status beside a pull request's number (`liveLookOf`) exists
only for tracker and repository items. The id must stay the change name: the host keys the item as
`guest:<providerId>:<id>` and the board matches `item.id` to `data.change`. Task progress in the
title would be frozen at attach time, so the title names what the id is instead.

Workflow sessions started in a new chat or worktree pass their prompt as `text` after the item, so
the prompt still wins there. `projectItem` and Archive all keep the quickstart url: they do not name
a change and are not attached to the composer.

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
