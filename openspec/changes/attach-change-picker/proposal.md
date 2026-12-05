# Proposal

## Why

A chat is linked to a change only when a board workflow links it. A chat started without a
workflow, such as one where the user describes the work in their own words, has no link, so the
board's session activity never shows it on the change's card, and Work Status falls back to the
worktree name at best. The host already has an attach flow for linking items to a chat, like GitHub
issues, which also lets the user remove the link later. The link matters with Work Status hidden by
a release flag too: board activity and its button to open the chat read the same link.

## What Changes

- Contribute an attach dialog (`contributes.attach`, `mode: "dialog"`) with its own page,
  `panel/attach.html`. The composer's attach menu then lists OpenSpec, on the desktop and in the
  phone's attach sheet.
- The page lists the active changes in the current context that the current chat does not already
  link. It offers search when there is more than one choice, and supports the keyboard.
- Choosing a change attaches the board's own change item to the composer and closes the dialog. When
  the user sends the message, the host links the change to the chat. Board activity and Work Status
  read the link without changes. Work Status keeps rc.2's rule of showing the first valid link, so a
  second linked change appears there only once upstream's `improve-change-tracking` lands.
- Fix rc.2's change item, which every in-current-chat workflow attaches as well: give it text
  naming the change, its folder and `openspec status --change <id>`, and a url that names the change.
  Before, the agent saw only `Attached openspec-board <id>` and the OpenSpec quickstart link, and
  answered about the quickstart.
- Claim the change link (`contributes.links`), so clicking an attached change's chip, its link in a
  message or its Context sources row opens that change on the board. The link is
  `https://github.com/jaythomasonprojects/openchamber-openspec?change=<id>`, the extension's
  repository, not a documentation page, and the item's title is
  `OpenSpec change`, so Context sources no longer repeats the name. The claim adds the `links`
  capability, which the user approves once.
- Work Status gains no tracking controls. The user removes a link with the host's own control in the
  chat's context sources.

## Capabilities

### New Capabilities

- `change-attach-picker`: the attach dialog that links an active change to the chat.

### Modified Capabilities

- `session-activity`: the attach picker is another way to attach the change item.
- `session-change-section`: linking happens outside the section, including through the attach
  picker.

## Impact

- New page `panel/attach.html` and bundle `panel/attach.js`, built like `panel/status.js`.
- Manifest: `contributes.attach`. No new capability: `attach` and `close` need none, and the session
  read uses the existing `sessions` grant.
- The phone shows the row because `panel.mobile` is already true.
- The host lists the link under the extension's name in the chat's context sources.
