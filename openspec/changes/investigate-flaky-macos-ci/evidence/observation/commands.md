# RC1 macOS observational diagnostic

All commands ran in the dedicated `rc1-macos-menu-observation` worktree, not the main checkout.
Structured command output and UTC timestamps are in `baseline.json`, `push-checks.json`,
`push.json`, `collection-commands.json` and the GitHub run metadata.

## Source and publication checks

```bash
git status --short --branch
git rev-parse HEAD
git remote -v
gh auth status
gh api user --jq .login
gh api repos/jaythomasonprojects/openchamber-openspec --jq '{full_name,permissions}'
git rev-parse v1.4.0-rc.1^{}
git ls-remote origin refs/heads/dev refs/heads/main refs/heads/ci/rc1-macos-menu-observation refs/tags/v1.4.0-rc.1 'refs/tags/v1.4.0-rc.1^{}'
gh release list --limit 100 --json tagName,isPrerelease,isLatest,publishedAt
gh api repos/jaythomasonprojects/openchamber-openspec/releases/tags/v1.4.0-rc.1
```

The RC release endpoint returned 404 before the push. `gh auth status` used normal authentication
inspection, with masked token output only. No token was read or copied.

## Local preflight

```bash
npm run build:panel -- --preserve-symlinks
npm run build:status -- --preserve-symlinks
npm run build:service -- --preserve-symlinks
node --test --test-name-pattern='^workflows retain current and new-chat launches with worktrees only for Apply$' test/panel.test.mjs
```

The initial build-plus-test shell had an erroneous one-second background deadline. All three builds
completed and byte-matched RC1; the test was terminated after its TAP header, before observations.
`local-focused-interrupted.log` retains that evidence. The focused command above then completed
with a 120-second shell deadline: one test passed, both iterations observed. No GitHub job was
retried.

Existing locked dependency package versions were compared against every installed non-optional
package. No dependency install or global CLI change was made. The shared `node_modules` link was
read only. The three local builds used esbuild's `--preserve-symlinks` so generated source-path
comments matched the committed bundles.

An inline TypeScript AST audit removed only the optional observation block, four console markers,
the optional helper parameter and its single test call argument. Prettier-normalised source then
equalled RC1 exactly. Results: `assertion-equivalence.json`.

An inline YAML audit required the exact temporary push branch, one macOS matrix entry and all other
workflow data equal to RC1, including every setup/install step, action version, Node version,
OpenSpec version, test concurrency, assertion and timeout. Results: `prepush-audit.json`.

## Commit and single push

```bash
git diff --check
git add -- .github/workflows/verify.yml test/panel.test.mjs
git commit -m "Observe RC1 menu events in one macOS diagnostic job"
git show --stat --oneline HEAD
git status --short --branch
git ls-remote --exit-code --heads origin refs/heads/ci/rc1-macos-menu-observation
git push --no-follow-tags --set-upstream origin HEAD:refs/heads/ci/rc1-macos-menu-observation
```

The absence check returned exit 2 with no branch, immediately before the normal non-force push.
The push at `2026-12-03T02:35Z` created only the temporary branch. No PR was created.

## Discovery, completion monitor and collection

```bash
gh run list --repo jaythomasonprojects/openchamber-openspec --branch ci/rc1-macos-menu-observation --commit a0f7aad --limit 10 --json databaseId,headSha,status,conclusion,url,createdAt,event,workflowName
gh run list --repo jaythomasonprojects/openchamber-openspec --branch ci/rc1-macos-menu-observation --limit 10 --json databaseId,headSha,status,conclusion,url,createdAt,event,workflowName
gh run watch 47020999988 --repo jaythomasonprojects/openchamber-openspec --exit-status --interval 20
python3 /tmp/opencode/rc1-macos-observation/collect.py
```

The short-SHA discovery returned no entries. The branch query found one push run at the full
diagnostic SHA. `gh run watch` runs as a shell-managed background command with a 25-minute deadline
and completion wake, not a detached process. The original job timeout remains 20 minutes.

The collector is evidence-only and lives outside the repository. It reads run, job, logs, remote
refs, releases, local cleanliness and byte-equivalence. It performs no GitHub mutation and no
test/build invocation. `collection-commands.json` records its exact commands and UTC times.

Publication is stopped regardless of the outcome. The temporary branch must never merge.
