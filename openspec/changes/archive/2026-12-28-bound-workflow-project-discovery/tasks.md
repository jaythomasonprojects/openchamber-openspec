# Tasks

## 1. Bound project discovery

- [x] 1.1 Reproduce the refusal with Work Status and 105 loading project snapshots in the existing fake SDK panel test. Change discovery to await one project at a time, rebuild both tracked panel bundles, and verify the last project resolves with no refusals, all temporary subscriptions are released, and live session tracking continues. At the same test seam, verify the exact-root fast path and that late ambiguity, read failure or timeout does not launch. Measure warm before/after lookup latency with the same representative fixture and record its limits.

## 2. Verify the integrated change

- [x] 2.1 Run `npm run check`, the focused panel scenarios in Firefox and WebKit where available, strict OpenSpec validation, and `git diff --check`. Report results and unavailable coverage.
