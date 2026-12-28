# Spec Delta

## MODIFIED Requirements

### Requirement: Persistent warnings use banners and transient feedback uses toasts

Alerts SHALL share one SDK banner treatment.

#### Scenario: Apply the persistent warnings use banners and transient feedback uses toasts constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Warnings SHALL prefix their title with a warning icon; errors SHALL prefix it with a stop icon and
use the semantic error background. Commands SHALL appear as inline code nodes. All alert colours
SHALL come from theme tokens. Card goals SHALL use the same text size as artefact counts, with the
shared small set of SDK-aligned text sizes.

Banners SHALL be reserved for missing or unusable project setup, missing skills, outdated OpenSpec
versions and failed version checks. Missing-skills guidance SHALL appear only in Project, not the
Board. Board's project caret and the header back buttons SHALL use the same helper, ghost variant
and muted semantic colour. Board listing, summary, archived, task, document and Change refresh
failures SHALL use host-native error toasts, not per-view error panels or field warnings, except
when the Board reports missing or unusable project setup inline. Save confirmations and
uncertain-save feedback SHALL use the same channel. Existing Refresh controls SHALL remain available
after content is hidden or unavailable. A successful change summary or archived-list read SHALL
update the footer's context-scoped refresh time; failed reads and ordinary renders SHALL NOT advance
it. Board SHALL use that same muted absolute-time element, advancing only after its primary listing
and summary batch complete without failures. Context replacement SHALL clear it; failed or partial
reads, metadata writes and ordinary renders SHALL NOT advance it. No polling or timer is required.

#### Scenario: Recover a failed read

- **WHEN** a board or change read fails for a reason other than missing or unusable setup and its
  retry succeeds
- **THEN** a native toast reports the failure and Refresh can recover without an error-panel gap

#### Scenario: Refresh while OpenSpec setup is still unusable

- **WHEN** repeated Board Refresh requests report the same unusable OpenSpec setup
- **THEN** the specific diagnostic remains visible in a single inline alert and the Board sends no
  toast for it
