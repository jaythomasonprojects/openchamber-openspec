# Design

## Context

See [proposal.md](proposal.md) for scope and [README.md](README.md) for the accepted corrections,
verification and limitations. Failing native observations, not passing reruns, selected the fixes.

## Goals / Non-Goals

**Goal:** Make the existing checks reproducible without weakening what they verify.

**Non-goals:** Product changes, broad dependency upgrades, sleeps, retries, longer timeouts or
release acceptance.

## Decisions

- Wait for initial request receipts before sampling guidance-test totals; retain the assertion that
  ordinary renders issue no further requests.
- Register the panel resize listener before viewport changes and await each step's event before
  measuring or opening menus. SDK closure on resize is expected behaviour.
- Restore the requested Chromium touch device when emulation is lost. Before affected measurements,
  check device capability, not the expected element size, and take the original measurement once.
- Keep the locked browsers. Use the upstream Windows network-feature mitigation and the OpenSpec
  2.1.1 CI pin rather than adopting an experimental browser upgrade.
- Keep temporary diagnostics off the permanent workflow and restore its `dev`/`main` filters.

## Risks / Trade-offs

- The touch-loss trigger and historical setup failure remain unattributed.
- The Windows workaround matches upstream's documented signature but lacks a failing local A/B.
- Verification belongs to the recorded inputs; later release candidates need their own checks.
