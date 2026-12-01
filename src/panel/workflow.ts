import type { Stage } from "../model.js";

export const stages: { id: Stage; label: string; action: string }[] = [
  { id: "planning", label: "Planning", action: "propose" },
  { id: "ready", label: "Ready", action: "apply" },
  { id: "progress", label: "In progress", action: "apply" },
  { id: "complete", label: "Complete", action: "archive" },
];

export const workflowLabel = (stage: Stage) => stages.find((item) => item.id === stage)!.action;
export const stageLabel = (stage: Stage) => stages.find((item) => item.id === stage)!.label;

export type Workflow = "propose" | "explore" | "apply" | "update" | "verify" | "archive";
export type Destination = "current" | "chat" | "worktree";
export type WorkflowIntent = `${Workflow}:${Destination}`;
export const workflowDestinations = (workflow: Workflow): readonly Destination[] =>
  workflow === "apply" ? ["current", "chat", "worktree"] : ["current", "chat"];
export type ProjectWorkflow = "config" | "specs";
export type ProjectAction = "create config" | "update config" | "generate specs";
export const workflows: Record<Stage, readonly Workflow[]> = {
  planning: ["propose", "explore"],
  ready: ["apply", "update", "explore"],
  progress: ["apply", "verify", "update"],
  complete: ["archive", "verify"],
};
export const workflowSkills: Record<Workflow, string> = {
  propose: "openspec-propose",
  explore: "openspec-explore",
  apply: "openspec-apply-change",
  update: "openspec-update-change",
  verify: "openspec-verify-change",
  archive: "openspec-archive-change",
};
