# Guidance and workflow-menu compatibility at `5377f85`

All six independent commands passed on their first invocation at
`5377f85649bea7beccf4de1d2de9f9a6ca724b64` (panel test SHA-256
`2daf2f93939a68d1f042e6a3d9811d1b144a1120f6dc9c8c0eada6fb3349e238`).
For each engine, the workflow-menu test passed once and the guidance test passed both the
parent and its child. Zero failed, skipped or cancelled; no touch-restoration line was logged.
These are compatibility results, not observations of guard recovery on macOS.

| Environment                   | Locked browser                 |
| ----------------------------- | ------------------------------ |
| Linux, Node 22.22.1           | Chromium 153.0.8010.12 rev1243 |
| Linux, Node 22.22.1           | Firefox 155.0 rev1543          |
| Noble container, Node 24.20.0 | WebKit 26.6 rev2359            |

`engines.json` gives counts and individual TAP log digests. `run-engine.sh` records the exact
two test names. `inputs.sha256` matched all 57 Git inputs in each private archive and again
after each build. Both installations used Playwright 1.63.0, CLI 2.1.1, private dependencies,
and disposable HOME, USERPROFILE and XDG locations.

The corresponding native run is [47300128680](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680).
Workflow-only commit `421ab8c1a3635d9e9c9376d09a341c2c2e4eb1fd` has the selected source as its
direct parent. `source-identities.txt` and `proof-workflow.diff` record that identity separately.
