import type { Skills } from "../contracts.js";
import type { Stage } from "../model.js";

export const stages: { id: Stage; label: string; action: string }[] = [
  { id: "planning", label: "Planning", action: "propose" },
  { id: "ready", label: "Ready", action: "apply" },
  { id: "progress", label: "In progress", action: "apply" },
  { id: "complete", label: "Complete", action: "archive" },
];

export const workflowLabel = (stage: Stage) => stages.find((item) => item.id === stage)!.action;
export const stageLabel = (stage: Stage) => stages.find((item) => item.id === stage)!.label;

export type Workflow =
  "propose" | "ff" | "continue" | "explore" | "apply" | "update" | "verify" | "archive";
export type Destination = "current" | "chat" | "worktree";
export type WorkflowIntent = `${Workflow}:${Destination}`;
export const workflowDestinations = (workflow: Workflow): readonly Destination[] =>
  workflow === "apply" ? ["current", "chat", "worktree"] : ["current", "chat"];
export type ProjectWorkflow = "config" | "specs";
export type ProjectAction = "create config" | "update config" | "generate specs";
/** Default actions, offered until the OpenSpec profile is read and whenever it cannot be. */
export const workflows: Record<Stage, readonly Workflow[]> = {
  planning: ["propose", "explore"],
  ready: ["apply", "update", "explore"],
  progress: ["apply", "verify", "update"],
  complete: ["archive", "verify"],
};
const candidates: Record<Stage, readonly Workflow[]> = {
  planning: ["propose", "ff", "continue", "explore"],
  ready: workflows.ready,
  progress: workflows.progress,
  complete: workflows.complete,
};
export const workflowSkills: Record<Workflow, string> = {
  propose: "openspec-propose",
  ff: "openspec-ff-change",
  continue: "openspec-continue-change",
  explore: "openspec-explore",
  apply: "openspec-apply-change",
  update: "openspec-update-change",
  verify: "openspec-verify-change",
  archive: "openspec-archive-change",
};

/**
 * Workflows the user's OpenSpec profile configures or whose skill is installed; null while the
 * profile is unknown.
 */
export function availableWorkflows(skills: Skills | null): ReadonlySet<Workflow> | null {
  const profile = skills?.profile;
  if (!skills || !profile) return null;
  return new Set(
    (Object.keys(workflowSkills) as Workflow[]).filter(
      (workflow) =>
        profile.workflows.includes(workflow) || skills.skills.includes(workflowSkills[workflow]),
    ),
  );
}

/** A stage's actions, default first. A stage that would offer none keeps the default actions. */
export function stageWorkflows(
  stage: Stage,
  available: ReadonlySet<Workflow> | null | undefined,
): readonly Workflow[] {
  if (!available) return workflows[stage];
  const offered = candidates[stage].filter((workflow) => available.has(workflow));
  return offered.length ? offered : workflows[stage];
}

/** Skills for every action the board can offer. */
export function offeredSkills(available: ReadonlySet<Workflow> | null): string[] {
  const stages = Object.keys(workflows) as Stage[];
  return [
    ...new Set(
      stages.flatMap((stage) => stageWorkflows(stage, available).map((w) => workflowSkills[w])),
    ),
  ];
}
