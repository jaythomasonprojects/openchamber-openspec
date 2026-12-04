# Final native verification: success

[GitHub Actions run 47300128680](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680), attempt 1. Source `5377f85649bea7beccf4de1d2de9f9a6ca724b64`; its direct child `421ab8c1a3635d9e9c9376d09a341c2c2e4eb1fd` changes only the temporary verification workflow.

## Job results

| Job | Outcome | npm launcher | First suite | Normal repeats | Standalone checksum / launcher | Menu repeats | Touch repeats | Restores |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [Native (macos-latest, 1), 144929299184](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680/job/144929299184) | success | success | 366/0/53 | 2/2 | success / success | 40/40 | 40/40 | 1 |
| [Native (macos-latest, 2), 144929299885](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680/job/144929299885) | success | success | 366/0/53 | 2/2 | success / success | 40/40 | 40/40 | 1 |
| [Native (macos-latest, 3), 144929299815](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680/job/144929299815) | success | success | 366/0/53 | 2/2 | success / success | 40/40 | 40/40 | 0 |
| [Native (windows-latest, 1), 144929299826](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680/job/144929299826) | success | success | 366/0/53 | skipped | success / success | skipped | skipped | 0 |
| [Native (windows-latest, 2), 144929299824](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680/job/144929299824) | success | success | 366/0/53 | skipped | success / success | skipped | skipped | 0 |
| [Native (windows-latest, 3), 144929299704](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47300128680/job/144929299704) | success | success | 366/0/53 | skipped | success / success | skipped | skipped | 0 |

12 ordinary suite invocations reported counts (pass/fail/skip): 12 × 366/0/53.
The historical setup test logged 12 successful invocations. Windows skips the three macOS-only repeat steps by design.

## Standalone SHA-256 verification

- `openspec-darwin-arm64.tar.gz`: `0cd2c6a5b31e8d28b97a3f5a644c533dd0dcb5510162efe2bdeeb67877a41d83`; matches v2.1.1 release SHA256SUMS: True.
- `openspec-windows-x64.zip`: `d0596470784b9edf4f015b0763d071908f379913fcef524a5cba5d7ec0fc7943`; matches v2.1.1 release SHA256SUMS: True.

## Touch restoration lines

- Job `144929299184`, logged `2026-12-04T09:09:14.3256450Z`: `repeat 7 coarse narrow typography retains targets: Restored touch emulation that the browser dropped`
- Job `144929299885`, logged `2026-12-04T09:06:57.1144730Z`: `repeat 10 coarse narrow typography retains targets: Restored touch emulation that the browser dropped`

For repeat steps, UTC marks when the workflow echoed the test output. Both repair paths use the same log message; it does not identify which path ran.

## Other evidence and remaining gate

Main's independently verified local `npm run check` on the selected executable inputs: 419 tests, 366 passed, 0 failed, 53 skipped; exit 0. [Six focused three-engine commands](ENGINES.md) passed, with no skipped tests or restore logs. These checks cover compatibility; they do not identify the cause of past Windows errors.

`native-results.json` contains each job's actual step conclusion/timestamps, launcher and full suite counts, checksums, setup lines and restores. Original job logs and API records are in `../../47300128680/`.
The `dev` integration SHA and its verification run are separate evidence to be supplied by main.
