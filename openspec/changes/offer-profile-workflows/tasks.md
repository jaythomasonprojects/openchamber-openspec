# Tasks

Target 1.4.0. Adopt PR #14's behaviour, not profile-editing or skill-synchronisation UI. Use the
same change name for the contribution and this canonical plan; reset donor task evidence rather than
treating its checked boxes as local completion.

## 1. Profile and installed-skill read

- [ ] 1.1 At `test/service.test.mjs` and `test/contracts.test.mjs`, adapt the contributor's new
      profile cases and confirm the current service/decoder fail for the expected absent-profile
      behaviour. Integrate profile discovery and decoding plus Fast-forward/Continue skill
      discovery. Verify core ignores the stored custom list, custom reports its list,
      absent/rejected profile falls back and operational/malformed-output failures remain errors.
      Use a disposable CLI home for real new-output tests; do not change the developer's
      configuration.

## 2. Profile-aware panel behaviour

- [ ] 2.1 At the existing plain-data/fake-host `test/panel.test.mjs` seam, adapt the contributor's
      selection and menu regressions. Confirm fixed actions fail the core/custom/installed-union
      expectations, then integrate the shared stage rule in card, detail, More and controller
      guards. Verify default/empty-stage fallbacks, first available primary, no empty More, matching
      destinations and rejection of obsolete actions with focused panel tests.
- [ ] 2.2 In the same fake-host seam, pin Fast-forward and Continue prompts before integrating them.
      Verify existing-change guidance, the named skill, recorded goal, no duplicate scaffold, no
      implementation and one-artefact Continue stopping. Confirm current-chat prompts remain unsent,
      new chats retain launch semantics, and only Apply offers a worktree.
- [ ] 2.3 In the same panel seam, confirm the core-profile false-warning case fails before adopting
      the read-only Workflows property and offered-skill guidance. Verify core/custom/unavailable
      display, appropriate missing-skill notices, 8px field/16px toolbar spacing, retained Project
      fields/documents/scroll/focus and no editing or synchronisation control.

## 3. Integrated contribution verification

- [ ] 3.1 Pin the profile in `test/integration.test.mjs` as the contributor does, then rebuild and
      run the existing local/shared integration cases and contracts suite. Verify one additional
      profile CLI process per skills read, no new board-request load point or polling, and preserved
      scoped document/workflow behaviour. Preserve panel identity from PR #12.
- [ ] 3.2 Diagnose the PR's failed macOS Project-tab read-count check. Establish settled initial
      read state before comparing counts, or fix an evidenced product reread. Keep the assertion
      that tab selection reuses scoped reads; verify the focused short/empty/loading tab cases with
      no sleeps or weakened count expectation. Record cause and result.
- [ ] 3.3 Reconcile the PR's planning files with this change and preserve all current accepted spec
      constraints. Rebuild matching panel/status/service bundles; run targeted lint/format,
      `npm run typecheck`, focused profile/workflow/Project tests and strict change validation.
      Inspect the diff for no installer, Settings management, permission or release-flag changes.

Full acceptance, including `npm run check`, Chromium/Firefox/WebKit, CLI 2.0 floor, native CI and
the loopback host, is tracked once in
`../archive/2026-12-03-fix-panel-identity-for-side-by-side-installs/tasks.md`, section 3. It must
cover the combined candidate before release/archival; focused success alone is not release
acceptance.

## Workflow follow-up

- Keep `explore-skill-management` separate and unscheduled; reference this implemented foundation
  when that idea is planned.
- Resolve add/add planning differences intentionally if integrating the PR's same-path artefacts. Do
  not merge or approve the GitHub PR without separate authority.
