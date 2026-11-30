# spec-browsing Specification

## Purpose

Let users read a project's main specs from the project page, in the same collapsible document style
the change view uses for a change's spec deltas.

## Requirements

### Requirement: Project and Change share the Specs presentation

Project SHALL use Change's SDK artefact tab strip with Config first, then the counted Specs tab, and
the same keyed document-panel renderer, disclosure styling and document view.

#### Scenario: Apply the project and Change share the Specs presentation constraints

- **WHEN** this feature is used within its applicable release scope
- **THEN** the following constraints apply:

Project SHALL keep its existing scope guards, retained reads and lazy expansion, without replacing
its view shell or losing focus and scroll on ordinary updates.

Config SHALL use the same single-document mechanism as Change's proposal view, rendering YAML as
plain source rather than Markdown. Switching tabs SHALL retain each tab's mounted content and
scroll; returning to a retained Config SHALL not read it again without Refresh or context change.

#### Scenario: Inspect Project specs

- **WHEN** the user opens Project with two main specs
- **THEN** the shared strip shows Specs with a count of two and the shared document panel lists them
- **AND** expanding a spec reads it once and reopening reuses its retained content

### Requirement: The Specs tab lists the project's specs

The project page's Specs tab SHALL list one collapsible document per spec OpenSpec lists for the
root, in ascending order of spec ID, each collapsed and labelled with its spec ID. A project without
specs SHALL show `No specs yet`.

#### Scenario: List specs

- **WHEN** the project has the specs `user-profiles` and `search`
- **THEN** the Specs tab shows `search` then `user-profiles`, both collapsed

### Requirement: Expanding a spec shows its document

Expanding a spec SHALL show its `spec.md` rendered as formatted Markdown under the same safety rules
as planning documents. The spec SHALL be read when first expanded in a context and reused when
expanded again. Refresh and context changes SHALL discard it.

#### Scenario: Expand a spec

- **WHEN** the user expands `user-profiles`
- **THEN** its purpose, requirements and scenarios appear as formatted Markdown

#### Scenario: Expand again

- **WHEN** the user collapses and expands `user-profiles` again
- **THEN** the document shows without a new read

### Requirement: A spec read failure does not hide other specs

A spec read that fails or returns unexpected output SHALL report a host-native error toast and SHALL
NOT affect other specs or the project page's properties. Refresh SHALL allow recovery without a
document-local error panel or retry button.

#### Scenario: Spec read fails

- **WHEN** reading `user-profiles` fails
- **THEN** a native toast reports the read failure and Refresh permits recovery
- **AND** `search` still expands and shows its document
