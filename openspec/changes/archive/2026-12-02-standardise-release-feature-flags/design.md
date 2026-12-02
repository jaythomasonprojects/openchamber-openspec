# Design

## Context

See `proposal.md` for the release scope and the three spec deltas for behaviour. This design is
needed because panel visibility, Node test eligibility and a static host contribution use different
entry points.

- `src/panel/release-features.ts` exports two false constants. Board consumes one for its inert
  Filter placeholder. Project consumes the other for authoring controls, custom skill guidance and
  config-presence reads; read-only Config/Specs are independent.
- `package.json` unconditionally declares `openchamber.contributes.statusSection`. `src/status.ts`
  mounts its controller when loaded. Panel builds and the service mailbox remain useful to retain
  independently of contribution availability.
- `test/panel.test.mjs` contains literal authoring skips and directly loads status HTML for status
  tests. `test/integration.test.mjs` adds a status iframe after its board/document assertions.
  Neither fake host discovers contributions from an installed manifest.
- The existing manifest test in `test/service.test.mjs` requires Work Status unconditionally.
- SDK 2.7.3 `API.md`, Ship checklist and Work Status sections, confirms that the host reads the
  installed manifest and built scripts. The contribution advertises both the section and chooser
  entry. Omission is supported; `false` is not a valid declaration. This uses native SDK behaviour,
  not an upstream workaround.

## Goals / Non-Goals

**Goals:** Share release decisions between bundled UI and existing Node tests, and make the one
static-manifest exception explicit and checkable.

**Non-Goals:** Runtime preferences, remote flags, version-derived activation, manifest generation,
tree-shaking guarantees, a back-end kill switch, feature redesign or enabled-feature acceptance.

## Decisions

### One plain JSON config, consumed directly

Use `src/release-features.json` with `boardFiltering`, `projectAuthoring` and `workStatus` boolean
properties, all false. The panel imports JSON through esbuild; Node tests import it with the native
JSON import attribute. Adopt it in both panel consumers and remove the superseded panel-local
constant file rather than keep two sources or compatibility aliases.

A plain data file avoids a test bundle or TypeScript loader. A read-only probe confirmed native JSON
imports work in the current Node 22 environment, while direct import of the existing `.ts` flag file
fails with `ERR_UNKNOWN_FILE_EXTENSION`. No loader, new dependency, config schema or runtime
fallback is justified for three checked-in booleans.

Keep the source values authoritative for release selection. The checked-in manifest is an explicit
representation of Work Status availability, verified against that selection.

### Gate visible UI, not the retained implementation

Replace the existing constant reads with shared flags, keeping their current mount conditions,
skill-guidance condition and authoring-presence read guard. Preserve read-only Project reads.

Leave controller dispatch, service routes, mailbox claims, subscriptions, caches and shared activity
code unchanged. Hidden controls cannot invoke their actions through normal UI; this is release
selection, not an access-control mechanism. Preserve existing validation and context checks.

For Work Status, omission from the manifest is the activation gate. Keep `src/status.ts`,
`panel/status.html`, `panel/status.js` and `build:status` unchanged. The supported host cannot mount
an unregistered section. An extra renderer guard or inert status bundle would duplicate that gate
without meeting an additional requirement.

### Maintain the manifest explicitly and verify it

Remove `openchamber.contributes.statusSection` for the disabled release. Restore its object form
when deliberately enabling Work Status: entry `panel/status.html`, title `OpenSpec`, height `160`
and `requiresProject: true`. Keep the other contributions and capability list unchanged.

Extend the existing manifest test to assert own-property absence when disabled, and the complete
valid object when enabled, checking both raw JSON and the SDK-parsed manifest. This check always
runs, so the existing contribution with the new false flag supplies the initial failing case.

Document the reason and manual restore step in a short maintainer note in `README.md`. JSON does not
support comments; do not comment out a manifest property, insert a dummy field or create a template
manifest. The alternative, a build synchroniser, saves one manual edit but adds manifest ownership
and build-order obligations. It is unnecessary for the single optional contribution.

### Test eligibility follows the feature, not a naming convention

Import the same JSON config in the existing panel tests. Replace literal authoring skips with
conditions such as `!releaseFeatures.projectAuthoring && "Project authoring is disabled"`. Apply
equivalent conditions to tests that require Work Status UI, including mailbox handoff cases that
exercise the rail without opening a status iframe. Determine dependency from each test body, not a
blanket test-name regex: CLI planning status is unrelated to Work Status.

Keep dormant test bodies and fixtures. Preserve active board activity, session-link, workflow,
read-only document and back-end safety coverage. Shared service/contract tests can still exercise
retained routes because the routes remain available. For example, listing-count and safe-path checks
do not require enabled UI. Purely UI-dependent assertions skip; disabled-state assertions run for
the applicable false flag.

For mixed cases, isolate only the dependent assertions using the existing runner's subtests. In
local/shared integration cases, wrap the status iframe/handoff portion in a named, flag-conditioned
`t.test`; keep the parent board/document flow active. Remove a status iframe after that portion if
later assertions need an otherwise unchanged host. Keep request-count expectations appropriate to
the portions that actually ran.

Keep disabled-state assertions feature-specific so enabling authoring does not skip unrelated
read-only coverage or leave a hard-coded hidden expectation failing for the wrong reason. There is
no forced all-on profile, environment override, copied bundle or test matrix in this change. Future
implementation of filtering owns its enabled-behaviour tests; its current true branch is only a
placeholder, not working filtering.

### Preserve ownership of deferred features

Update the README's advertised workflow/tour to match the release and point maintainers to the flag
file and manual Work Status contribution step. Re-enabling means explicit review, applicable enabled
tests, rebuilding and visible acceptance, not changing a target label.

Keep other changes and archived evidence untouched. Their descriptions of old constants or literal
skips are historical implementation context, not another flag source. Before later implementation,
the owning changes must reconcile those references with this contract. In particular,
`improve-change-tracking` modifies the same contribution requirement and must preserve its release
gate when that later delta is applied.

## Risks / Trade-offs

- Manual manifest drift: the always-active SDK/manifest test catches disagreement; the live host
  confirms actual section/chooser absence.
- Skipped feature UI tests can rot: report named skips honestly and require fresh enabled-path
  evidence before re-enabling. This release does not prove dormant implementations work.
- Back-end work can still run: this is deliberate. Preserve the existing mailbox/context safeguards
  and shared checks rather than promise zero feature-related reads or process activity.
- Users lose the Work Status glance view on update: describe its deferral in release guidance. Leave
  session links and stored state untouched; this change promises no host preference migration.

## Migration Plan

Build the tracked bundles, update/reinstall in the loopback development host, then disable/enable
the extension as documented in `AGENTS.md`. Verify there is no OpenSpec Work Status section or
chooser item, while the board and read-only Project remain usable.

No CLI, permission, schema or stored-data migration is needed. Reverting the release changes and
rebuilding restores the previous contribution; deliberately re-enabling a deferred feature remains
subject to review. Release verification includes the existing full checks, three-browser coverage
and CLI floor. Focused tests during implementation use only the existing agreed files.
