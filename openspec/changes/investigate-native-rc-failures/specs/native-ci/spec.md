# Spec Delta

## MODIFIED Requirements

### Requirement: Run the suite on native Windows and macOS

CI SHALL run the existing Node and browser test suite on native Windows and macOS runners without
Docker. It SHALL exercise npm-installed OpenSpec, including multiline Goals and injection safety
through the product launcher, and include focused standalone-launch coverage on both operating
systems. Linux verification SHALL remain outside this Actions workflow.

#### Scenario: Native platform verification

- **WHEN** the verification workflow runs for a candidate revision
- **THEN** Windows and macOS each execute the existing suite against npm-installed OpenSpec
- **AND** both platforms verify standalone command execution without falling back to the npm copy
- **AND** neither platform delegates CLI execution to a Linux container

#### Scenario: Native npm multiline creation

- **WHEN** native verification exercises npm-installed OpenSpec
- **THEN** the product launcher creates a disposable change with a multiline Goal
- **AND** its recorded Goal preserves the submitted internal line breaks and special characters
- **AND** injected command text remains literal data and executes no additional command
- **AND** fixture-only execution is not accepted as product-launcher evidence
