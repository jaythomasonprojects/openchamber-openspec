# Final-source guidance and menu checks

All six independent focused commands passed on their first invocation at
`8bca1e38d8391730f58bd70cc0ab3ccd316efe89`. None failed, skipped, cancelled or retried.
The guidance test includes one child case. The Linux Chromium menu test logged no touch restore.

| Runtime                                            | Menu   | Guidance |
| -------------------------------------------------- | ------ | -------- |
| Linux Chromium 153.0.8010.12 rev1243, Node 22.22.1 | 1 pass | 2 pass   |
| Linux Firefox 155.0 rev1543, Node 22.22.1          | 1 pass | 2 pass   |
| Noble container WebKit 26.6 rev2359, Node 24.20.0  | 1 pass | 2 pass   |

Both environments used a private `git archive`, private `npm ci` dependency directory, the
locked Playwright 1.63.0, OpenSpec 2.1.1 and disposable HOME, USERPROFILE and XDG locations.
Each archive matched all 57 SHA-256 Git inputs in `inputs.sha256`; all inputs matched again
after each `npm run build`. The container digest is in `docker-image.txt`. Test entry point
and individual TAP logs: `run-engine.sh`, `{chromium,firefox,webkit}-{menu,guidance}.log`.

`source-identities.txt` records the Git trees and direct parent of the native workflow commit.
The panel test SHA-256 is `f0d73c4c550e89bded026576227f703d5a79e9a622ee4c0d2d808cb2e2469187`.
The served panel bundle SHA-256 is `5c4b0854d63fd02fc7692f4529dc3d53a49fdde876ffe6f194f6c170ebd736db`.
