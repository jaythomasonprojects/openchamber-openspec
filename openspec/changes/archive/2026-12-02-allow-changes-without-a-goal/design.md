# Design

## Context

See proposal.md for motivation. Installed OpenSpec 2.1.0's `new change --help` describes `--goal` as
optional. The extension rejects blank goals independently in `src/panel/create-dialog.ts`,
`src/service/http.ts` and `src/service/openspec.ts`. This design is needed because validation
crosses those boundaries.

Current Propose prompts already inspect current metadata, preserve existing goals and establish a
goal from context only when absent. PR #4's recorded head (`9da80de`) retains required-goal gates,
so it is not evidence that name-only creation is implemented. Reuse the conditional discovery
behaviour already present on dev, not broader fork changes.

## Goals / Non-Goals

**Goals:**

- Allow blank creation goals consistently across the existing boundary.
- Preserve supplied goal text and existing creation safety behaviour.

**Non-Goals:**

- Remove or redesign the Goal field.
- Redesign goal editing, generation, metadata contracts or workflow prompts.
- Introduce separate quick-create controls or modes.
- Resolve Windows multiline launching here; that belongs to `investigate-native-rc-failures`.

## Decisions

### Keep the existing string payload

Keep the private `/create` payload's `goal` as a required string, using an empty string for no
entered goal. The client and attempt state therefore need no type change. For this route only,
accept an empty string while rejecting missing or non-string values. Do not relax the shared
required-string parser.

Remove the dialogue and adapter non-empty checks. Trim surrounding whitespace and append `--goal`
only when the trimmed value is non-empty. Preserve all internal whitespace and multiline content.
Leave root checks, creation-result validation, context binding, scoped writes and uncertain-outcome
reconciliation unchanged.

Prefer this narrow change over nullable/optional wire representations or new creation controls
because those add no required user behaviour.

### Retain existing ways to establish a goal

Leave `src/contracts.ts` unchanged: read metadata already accepts null goals. Leave
`src/panel/prompts.ts` unchanged: its conditional goal discovery is the intended behaviour. The
change-metadata-editing spec already covers absent goals, later edits and Small Model generation, so
it needs no delta.

### Store a cleared Goal as absent metadata

Release-host acceptance established that the existing editing action saves an empty string
successfully, but its YAML representation `goal: ""` makes subsequent CLI status reads fail on both
2.0.0 and 2.1.0. The existing metadata writer is unchanged from the planning base. This is a
separately authorised compatibility correction, not evidence that name-only creation is invalid.

In the existing YAML document mutation, delete `goal` when its already-trimmed value is empty. Keep
ordinary non-empty Goal and label assignments unchanged. Absence is the CLI-valid representation
already produced by name-only scaffolds; existing metadata reads return null and the existing editor
shows the empty placeholder. Keep the required-string payload, comments, unrelated metadata, queued
writes, context checks, safe-path checks, temporary-file rename and uncertain-write reconciliation.
Do not add a new CLI operation, recovery mechanism, dependency, UI mode or minimum-version change.

Extend the existing service metadata test through its real CLI seam for empty and whitespace-only
clears, preserving unrelated YAML and proving that status reads still work before and after adding a
later Goal. Run against 2.0.0 and 2.1.0. Existing panel editing/context/uncertainty tests and a
bounded loopback clear-to-Refresh check cover the unchanged UI boundary.

### Share release acceptance

Run focused affected tests during implementation and obtain independent review. The single
integrated release gate is tracked in `../2026-12-02-investigate-native-rc-failures/tasks.md`,
section 4. It includes acceptance for both changes, the documented CLI 2.0 floor and isolated-host
checks; do not duplicate full release runs in this worker or mark those gates complete from planning
evidence.

## Risks / Trade-offs

- A name-only scaffold may lack enough intent for Propose. The existing prompt asks for
  clarification instead of inventing a goal.
- Optional creation does not mean Propose stops maintaining goal metadata. Propose still asks the
  agent to establish and record a missing goal.
- Name-only creation is documented by installed CLI 2.1.0, but the 2.0 floor is not yet proved. The
  integrated release gate must establish it before release; no new CLI flag, fallback or
  minimum-version change is assumed.
- Supplied multiline goals still depend on the launcher. Preserve their text; the native-failures
  change defines bounded Windows support and safe rejection.

## Migration Plan

No metadata migration is needed. Rebuild the tracked panel and service bundles together when
implementing. Existing changes and supplied goals remain valid. Rolling back this change restores
the creation gate without changing existing metadata.

The cleared-Goal correction prevents invalid empty-string writes; it does not scan or automatically
repair existing invalid metadata.
