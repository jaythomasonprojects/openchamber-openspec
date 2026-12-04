# Windows npm-template launch timeout (not task 3.2)

[Run 47285871710](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47285871710),
Windows job 144882276858 at `39c2130` (child of `3787d27`, CLI 2.1.1). In the second instrumented
`npm test`, "CLI recognised npm templates preserve literal multiline arguments and child
environment" failed at `test/service.test.mjs:2806` with `result.ok` false, `CLI_TIMEOUT`/504, after
2835 ms.

The test copies `process.execPath` to `<root>/node.exe` and runs four npm-shim launches of a fake
`openspec.js` that only echoes its arguments, cwd and `PATHEXT`. Each launch has a test-local 2000
ms budget (`runOpenSpec(root, ["--goal", goal], 2000, …)`), introduced with the test in `a6a6670`
without a stated reason. The product's per-command bound is 15 s. The real OpenSpec CLI, the setup
deadline and the GitHub clone are not involved.

Across 55 native Windows executions:

- 37 ordinary runs took 819–1214 ms (mean 987) for all four launches.
- 18 instrumented runs (47285871710, 47285079031) took 832–2835 ms. The one failure is among them,
  and the same job's first suite passed in 832 ms.

The case's start time is not in the log, because node buffered the file's results. Summing the
earlier tests' durations places its start at or after 07:08:39 UTC. That is probably 35–45 s before
the same runner's `WSAENOBUFS` at 07:09:27.562 and the 15 s PowerShell query that followed.

Classification: a launch exceeded its 2 s budget once, in an observed suite. A transport or quoting
defect would show wrong arguments, a non-zero exit or the injection file, not a timeout. No
per-launch timing or process snapshot exists, so the stall itself is unknown: a Defender scan of the
fresh copy, CPU contention or resource pressure all remain possible.

No change is warranted on this evidence. If the failure recurs in an ordinary run, capture timing
for each launch before considering whether the case should use the product's 15 s command bound.
