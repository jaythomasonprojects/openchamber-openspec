# Setup response: native capture, control and CLI pin (task 3.2)

OpenSpec 2.1.0 makes the setup test depend on GitHub inside the service's 15-second request
deadline. A native blocked-clone control reproduces the historical signature with a complete
response. No natural failing first `/setup` occurred in 124 native 2.1.0 exposures, so the earlier
failure's cause stays unattributed. OpenSpec 2.1.1 removes the network step.

## Task 3.2 against this evidence

> Capture a failing setup response with HTTP status, structured error/outcome and per-command timing
> before selecting a correction. Retain root, installed-skill and physical path assertions; leave
> the archived identity task 2.1 unresolved meanwhile.

- **Failing setup response captured, under a controlled condition only.** In both native 2.1.0
  controls, the first `/setup` returned 504 `CLI_TIMEOUT` with outcome `unknown` at about 15.01 s.
  `init --tools opencode` was still pending (14.79 s and 14.86 s), and process snapshots at 6, 11
  and 14 s show `git clone` and `git-remote-https` alive. The assertion then saw `root` undefined.
  The task text does not say "natural", but `design.md` does not accept an artificial reproduction
  as the historical root cause. This capture establishes the mechanism, not the cause of
  job 143250035379.
- **No natural failure.** All 124 natural 2.1.0 first setups returned 200: 61 focused on each tree,
  plus the first setup inside one normal `npm test` per tree.
- **Correction selected after a local capture; native capture confirmed it later.** The pin rests on
  the controls plus upstream evidence (below), in this order (UTC, 4 December 2026):
  - **06:08:36:** the first local blocked-clone control (Linux, CLI 2.1.0) returned 504
    `CLI_TIMEOUT` with outcome `unknown`, with `init` pending 14.84 s
    (`local/blocked-2.1.0-0608Z.record.json`).
  - **06:14:33 and 06:14:35:** the local 2.1.0 and 2.1.1 controls returned 504 and 200
    (`local/blocked-*-0614Z.record.json`).
  - **06:14:52:** the pin patch was authored (`013ab6b`, recommitted as `468822a`).
  - **06:40:43 and 06:41:59:** the native macOS controls above confirmed it.
  - **06:53:41:** the pin was carried as `3787d27`. It changes only `verify.yml`.
- **Assertions retained.** The capture adds probe wiring only (`git diff -w` shows no assertion
  change; see `capture-*.diff`). The pin leaves the test untouched, and with 2.1.1 the same
  assertions pass natively.
- **Archived identity task 2.1** (`archive/2026-12-03-fix-panel-identity-for-side-by-side-installs`)
  is untouched.

## Historical failure

Run 46819692248, macOS job 143250035379, merge `632af89b` (tree `4aee44d5`, equal to `3a961a63`).
The whole test took 15.139 s, with `root` undefined and no response recorded.

The setup path is unchanged from that state to `dc144d1`:

- the setup test body and `verify.yml` are byte-identical;
- both trees run OpenSpec 2.1.0, whose clone code is in `skills@1.8.1`, an exact dependency
  published as an immutable npm tarball;
- the request and command deadlines are 15 s at both revisions;
- the runtime matches: Node 24.22.3, git 2.56.1, macOS 26 arm64 image `20261123.0526.1`, which also
  ran driver jobs 144866507407, 144866507415 and 144866507064.

The `/setup` route gained an early refusal that the test never triggers, and the lockfile differs
only in its version field.

The historical timing is consistent with a deadline 504: across the driver jobs the first `/changes`
took 104–435 ms, so 15.0 s plus about 140 ms fits. That does not prove it, for three reasons:

- no response was recorded at the time;
- GitHub's status history shows no Git incident then;
- a `CLI_TIMEOUT` 504 also occurs without a clone. Windows job 144882276858 hit one in an unrelated
  2-second fixture, cause unknown.

## Native driver

[Run 47281065960](https://github.com/jaythomasonprojects/openchamber-openspec/actions/runs/47281065960),
driver workflow `db4418de` (`driver-workflow.diff`). Historical tree is `df6d2c7` (`3a961a63` plus
the test-only capture). Current tree is `8238478` (`dc144d1` plus the same capture). All jobs ran on
macOS arm64. Full per-job data is in `driver-summary.json`. Logs are in `logs/`, and the full
control and suite records are in `controls/`.

| Job          | Mode    | Tree       | CLI   | Natural first `/setup` | `init` p50 (range)  | Clone p50 (range)  | Control                    |
| ------------ | ------- | ---------- | ----- | ---------------------- | ------------------- | ------------------ | -------------------------- |
| 144866507480 | focused | historical | 2.1.0 | 61 × 200               | 2071 ms (1553–4409) | 1072 ms (770–2511) | 504 `CLI_TIMEOUT`/unknown  |
| 144866507407 | focused | current    | 2.1.0 | 61 × 200               | 1684 ms (1351–4627) | 947 ms (698–3123)  | 504 `CLI_TIMEOUT`/unknown  |
| 144866507415 | suite   | historical | 2.1.0 | 1 × 200                | 2115 ms             | yes                | –                          |
| 144866507452 | suite   | current    | 2.1.0 | 1 × 200                | 3331 ms             | yes                | –                          |
| 144866507397 | focused | historical | 2.1.1 | 61 × 200               | 320 ms (278–624)    | none (0/61 git)    | 200, `init` 393 ms, no git |
| 144866507064 | suite   | current    | 2.1.1 | 1 × 200                | 673 ms              | none               | –                          |

Suite jobs kept the original workflow order, so their first setup ran inside `npm test` after the
npm launcher check:

- **Current tree:** both suites passed 366 tests with 53 skipped, with CLI 2.1.0 and with 2.1.1.
- **Historical tree:** the suite failed only the Project-tab baseline test, already fixed by the
  archived `fix-project-tab-read-baseline` change.

Every 2.1.0 `init` ran the GitHub clone, which made up about half of `init` time. No 2.1.1 `init`
started git.

The blocked-clone control points git's HTTPS proxy at a local listener that never answers. Node's
`fetch` ignores that proxy, so only the clone is affected.

## Upstream change and artefacts

- [Fission-AI/OpenSpec#2281](https://github.com/Fission-AI/OpenSpec/issues/2281) reports that in
  2.1.0, `init` clones the skills from GitHub, whereas 2.0.0 generated them from the package. 2.1.1
  fixes this in commit `4ff226bb` (#2283), "install skills from the npm package instead of cloning".
- Tag `v2.1.1` is commit `0c737dc1`. The standalone release targets the same commit and was
  published two minutes before npm 2.1.1.
- The `darwin-arm64` and `linux-x64` standalone assets match `SHA256SUMS`.
- On Linux x64, standalone and npm 2.1.1 install byte-identical skills (six files) with GitHub
  unreachable. npm 2.1.0 fails at once in the same condition, with "Failed to clone".
- The six skill files match networked 2.1.0 except `openspec-archive-change/SKILL.md`, which
  reflects the 2.1.1 archive fix (#2277).

## Not covered here

- **Standalone 2.1.1 launcher:** this driver installs npm only, so it gives the standalone launcher
  no native evidence. Later, Windows job `144896179580` (revision `d75c659`) ran the npm launcher,
  the full `npm test` and the checksum-verified standalone 2.1.1 install and launcher, all passing;
  macOS standalone and the final combined revision depend on the final shared proof.
- **Windows:** these runs do not cover Windows.
- **`openspec update`:** it clones in 2.1.0 too, and the workflow-settings test uses it. That test
  has its own request deadlines and did not fail in the 12 retained macOS logs.
