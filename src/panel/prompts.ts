import type { DerivedChange } from "../model.js";
import { workflowSkills, type Workflow, type ProjectAction } from "./workflow.js";
import type { Scope } from "./client.js";
import { PANEL_ID } from "./panel-id.js";

/**
 * The link the manifest's `contributes.links` claims, so a click opens the change on the board.
 * Outside OpenChamber it opens the extension's repository, which explains the link.
 */
export const changeLink = (change: string) =>
  `https://github.com/jaythomasonprojects/openchamber-openspec?change=${encodeURIComponent(change)}`;

// The host requires an http(s) url, copies it into the message as the inline mention, and matches
// mentions to attachments by it, so it names the change. Without `text`, the host's model-facing
// context would be only "Attached openspec-board <id>" and this url. Context sources draws the item
// as `<id> · <title>` with no live status for extension items, so the title says what the id is
// rather than repeating it or freezing progress that goes stale.
export function changeItem(scope: Scope, change: string) {
  const url = changeLink(change);
  return {
    providerId: PANEL_ID,
    id: change,
    title: "OpenSpec change",
    url,
    text: [
      `OpenSpec change \`${change}\`, attached from the OpenSpec board.`,
      `Change folder: openspec/changes/${change}/ under the OpenSpec root ${scope.root}`,
      `For its current stage, run \`openspec status --change ${change}\` from that root.`,
      `The link ${url} in the message opens this change on the OpenSpec board in OpenChamber; it is not a page about the change.`,
    ].join("\n"),
    data: {
      directory: scope.directory,
      root: scope.root,
      planning: scope.planning,
      change,
      collection: "active",
    },
  };
}

const projectContext = `Start with a fresh openspec list --json in this session's project context. Stop if the root is missing or unresolved; preserve any CLI-resolved store scope on subsequent commands. Read the effective config and agent guidance. Use config.yaml, or config.yml only when the primary is absent. Resolve paths from the running session, not another checkout.`;

export function projectPrompt(action: ProjectAction): string {
  if (action !== "generate specs") {
    const skill = action === "create config" ? "openspec-create-config" : "openspec-update-config";
    return `Use your skill tool to load and invoke the ${skill} skill for this project's planning config.

${projectContext}

Reassess the appropriate skill after fresh inspection: use openspec-create-config for missing config, openspec-update-config for an existing planning lesson, and openspec-create-config for an explicit planning rethink. If the intended planning lesson is unclear, ask the user for that lesson; a button click is not evidence of new project policy. Ground guidance in repository evidence and existing decisions. Preserve unrelated YAML settings and user edits, including the effective .yml file. Follow the selected skill's policy agreement, shared-contract checks and write procedure.

If a required skill is unavailable, report it rather than invent a skill or install one. Report changed files, checks, diff and verification limits. Do not implement application code, scaffold a feature change or commit.`;
  }
  return `Generate project-wide specs through this custom baseline-authoring workflow, not an unavailable baseline-spec skill.

${projectContext}

1. Discover existing capabilities with openspec list --specs --json and read relevant complete specs with openspec show <id> --type spec. Read in-flight changes as context, not implementation evidence.
2. Use your skill tool to load and invoke openspec-explore for read-only discovery of implemented behaviour from code, tests and docs. Distinguish evidence from assumptions, speculative features and spec/code conflicts; reuse existing capability boundaries.
3. Preserve existing specs and user edits. Present evidence, conflicts and gaps with concrete proposed openspec/specs/<capability>/spec.md edits under the resolved planning home. Ask for confirmation of those named baseline edits and decisions on conflicts before writing. This launch does not bypass explore's write-scope agreement.
4. Explicitly leave explore mode. After agreement, author only the agreed baseline specs, using useful Purpose sections, normative requirements and WHEN/THEN scenarios in the installed OpenSpec format. Make the smallest agreed additions or corrections, not a blanket replacement. No feature change scaffold, application code or config edits.
5. Run openspec validate --specs --strict --no-interactive in the resolved scope. Correct generated formatting defects within agreement, report unrelated baseline failures separately and ask about behavioural conflicts. Report changed files, implementation evidence, validation results and unresolved gaps. Leave changes uncommitted.

If openspec-explore is unavailable, report it; do not invent or install a skill.`;
}

export function actionPrompt(change: DerivedChange, workflow: Workflow): string {
  const target = `OpenSpec change "${change.id}"`;
  const goal = change.goal?.trim() ? `\nGoal: ${change.goal}` : "";
  const start = `Use your skill tool to load and invoke the ${workflowSkills[workflow]} skill for ${target}.`;
  if (workflow === "explore")
    return `${start}${goal}\n\nInvestigate the goal, relevant code, options and trade-offs. Discuss findings without file changes or implementation. If no goal is recorded, inspect existing context and ask the user to clarify it if necessary; do not invent a goal.`;
  if (workflow === "propose")
    return `Use your skill tool to load and invoke the openspec-propose skill for ${target} (existing change).${goal}\n\nInspect ${target}'s status and current metadata. Preserve existing decisions and any recorded goal; only if current metadata has no goal, establish and record a concise goal from existing change context. Ask the user for clarification if the goal is unclear. Finish planning this existing scaffold and complete missing planning artefacts using OpenSpec's artefact instructions. Do not create another change or implement code. If the skill requires new-change creation, explain the conflict rather than creating another change.`;
  if (workflow === "ff")
    return `${start}${goal}\n\nThis change already exists. Skip the skill's steps for asking what to build and creating the change, and do not suggest continuing it instead: start at openspec status --change "${change.id}" --json and create its remaining planning artefacts in dependency order until it is ready to apply. Do not create another change or implement code.`;
  if (workflow === "continue")
    return `${start}${goal}\n\nThis change already exists. Create the next ready planning artefact for this change, then stop. Do not create another change or implement code.`;
  if (workflow === "update")
    return `${start}${goal}\n\nRevise and reconcile this change's planning artefacts. Do not implement tasks or edit code.`;
  if (workflow === "apply")
    return `${start}${change.stage === "progress" ? `\n${change.completedTasks} of ${change.totalTasks} tasks complete. Pick up where implementation left off.` : ""}\n\nComplete all remaining tasks, then verify the implementation against its change artefacts. Resolve any issues found and verify again until all tasks are complete and verification passes. If blocked, report the blocker rather than marking unfinished work complete.`;
  if (workflow === "verify")
    return `${start}\n\nCompare implementation with its planning artefacts and report gaps. Do not archive.`;
  return `${start}\n\nCheck archival prerequisites, including verification and spec synchronisation; do not assume prior verification.`;
}
