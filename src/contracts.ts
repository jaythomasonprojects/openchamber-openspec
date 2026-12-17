import { isChangeName, type Artifact } from "./model.js";

export type Context = { directory: string; root: string; planning: string };
export function decodePlanning(value: unknown): string {
  if (typeof value !== "string" || !value.length || value.length > 4096 || value.includes("\0"))
    throw new Error("Invalid planning identity.");
  return value;
}
export type ListingEntry = { id: string; completedTasks: number; totalTasks: number };
export type Metadata = { goal: string | null; affectedAreas: string[] };
export type ArchivedChange = ListingEntry & Metadata;
export const workflowSkills = [
  "openspec-propose",
  "openspec-ff-change",
  "openspec-continue-change",
  "openspec-new-change",
  "openspec-explore",
  "openspec-apply-change",
  "openspec-update-change",
  "openspec-verify-change",
  "openspec-archive-change",
  "openspec-sync-specs",
  "openspec-bulk-archive-change",
  "openspec-onboard",
] as const;
export const configSkills = ["openspec-create-config", "openspec-update-config"] as const;
export const discoveredSkills = [...workflowSkills, ...configSkills] as const;
export type ProjectConfig = {
  root: string;
  planning: string;
  config: "config.yaml" | "config.yml" | null;
};
export type ProjectConfigDocument = ProjectConfig & { content: string | null };
export type BoardScope = Context & { projectId: string; sessionId: string | null };
export type BoardAction = { action: "create" } | { action: "change"; change: string };
export type BoardRequest = BoardScope & BoardAction & { requestId: string };
export type ActionMenuSelection = { ownerId: string; openingId: string; itemId: string };
export const actionMenuSelectionTopic = "action-menu-selection";
export const coreWorkflows = ["propose", "explore", "apply", "update", "sync", "archive"] as const;
/** The server account's profile; null when the CLI cannot report it. */
export type Profile = { name: string; workflows: string[] } | null;
export const allWorkflows = [
  "propose",
  "explore",
  "new",
  "continue",
  "apply",
  "update",
  "ff",
  "sync",
  "archive",
  "bulk-archive",
  "verify",
  "onboard",
] as const;
export type SettingsConfig = { enabled: boolean; profile: Profile };
export type WorkflowSave = {
  saved: true;
  update: SkillsUpdate;
};
export type SkillsUpdate = {
  status: "updated" | "skipped" | "failed" | "missing" | "unverified";
  message: string | null;
};
export type SkillsCheck = { projectFiles: number; global: boolean };
export type Skills = {
  location: "project" | "global" | "both" | "none";
  skills: string[];
  profile: Profile;
};
const workflowSkillNames: Record<string, string> = {
  propose: "openspec-propose",
  explore: "openspec-explore",
  new: "openspec-new-change",
  continue: "openspec-continue-change",
  apply: "openspec-apply-change",
  update: "openspec-update-change",
  ff: "openspec-ff-change",
  sync: "openspec-sync-specs",
  archive: "openspec-archive-change",
  "bulk-archive": "openspec-bulk-archive-change",
  verify: "openspec-verify-change",
  onboard: "openspec-onboard",
};
/** Expected installed skills follow the saved profile, not a Settings draft. */
export function missingWorkflowSkills(value: Skills): string[] {
  return (value.profile?.workflows ?? coreWorkflows)
    .map((workflow) =>
      Object.hasOwn(workflowSkillNames, workflow) ? workflowSkillNames[workflow]! : null,
    )
    .filter((skill): skill is string => !!skill && !value.skills.includes(skill));
}
export type Version = { version: string };
export type SettingsVersion = Version & {
  update: {
    status: "available" | "current" | "offline" | "disabled";
    latest: string | null;
    command: string | null;
  };
};
export type Task = {
  id: string;
  description: string;
  done: boolean;
};
export type DocumentDescriptor = { artifactId: string; selector: string; label: string };
export const documentKey = (artifactId: string, selector: string): string =>
  JSON.stringify([artifactId, selector]);
export type ChangeMetadata = {
  id: string;
  root: string;
  goal: string | null;
  affectedAreas: string[];
  artifacts: Artifact[];
  applyRequires: string[];
  documents: DocumentDescriptor[];
};
export type ServiceIssue = {
  code: string;
  message: string;
  status: number;
  outcome?: "unknown";
  openspec?: "absent" | "present";
};

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid data.");
  return value as Record<string, unknown>;
}

function string(value: unknown): string {
  if (typeof value !== "string" || !value.length) throw new Error("Invalid string.");
  return value;
}

function count(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
    throw new Error("Invalid task count.");
  return value;
}

function names(value: unknown): string[] {
  if (!Array.isArray(value)) throw new Error("Invalid dependency list.");
  return value.map(string);
}

export function decodeListingEntry(value: unknown, key: "name" | "id" = "id"): ListingEntry {
  const item = record(value);
  const id = string(item[key]);
  if (!isChangeName(id)) throw new Error("Invalid change name.");
  const completedTasks = count(item.completedTasks);
  const totalTasks = count(item.totalTasks);
  if (completedTasks > totalTasks) throw new Error("Invalid task count bounds.");
  return { id, completedTasks, totalTasks };
}

export function decodeListing(value: unknown): {
  directory: string;
  root: string;
  changes: ListingEntry[];
  planning: string;
  planningRoot: string;
} {
  const input = record(value);
  const directory = string(input.directory);
  const root = string(input.root);
  if (!Array.isArray(input.changes)) throw new Error("Invalid listing.");
  const changes = input.changes.map((item) => decodeListingEntry(item));
  if (new Set(changes.map((item) => item.id)).size !== changes.length)
    throw new Error("Duplicate change.");
  return {
    directory,
    root,
    planning: decodePlanning(input.planning),
    planningRoot: string(input.planningRoot),
    changes,
  };
}

export function decodeMetadata(value: unknown): Metadata {
  const input = record(value);
  if (input.goal !== null && typeof input.goal !== "string") throw new Error("Invalid goal.");
  return { goal: input.goal as string | null, affectedAreas: names(input.affectedAreas) };
}

export function decodeArchived(value: unknown): {
  root: string;
  planning: string;
  changes: ArchivedChange[];
} {
  const input = record(value);
  if (!Array.isArray(input.changes)) throw new Error("Invalid archived listing.");
  const changes = input.changes.map((item) => ({
    ...decodeListingEntry(item),
    ...decodeMetadata(item),
  }));
  if (new Set(changes.map((item) => item.id)).size !== changes.length)
    throw new Error("Duplicate change.");
  return { root: string(input.root), planning: decodePlanning(input.planning), changes };
}

export function decodeDocuments(value: unknown): DocumentDescriptor[] {
  const input = record(value);
  if (!Array.isArray(input.documents)) throw new Error("Invalid documents.");
  const documents = input.documents.map((value) => {
    const item = record(value);
    return {
      artifactId: string(item.artifactId),
      selector: string(item.selector),
      label: string(item.label),
    };
  });
  if (
    new Set(documents.map((item) => documentKey(item.artifactId, item.selector))).size !==
    documents.length
  )
    throw new Error("Duplicate document.");
  return documents;
}

export function decodeVersion(value: unknown): Version {
  return { version: string(record(value).version) };
}

export function decodeSettingsVersion(value: unknown): SettingsVersion {
  const input = record(value);
  const update = record(input.update);
  if (
    typeof update.status !== "string" ||
    !["available", "current", "offline", "disabled"].includes(update.status)
  )
    throw new Error("Invalid update status.");
  if (update.latest !== null && typeof update.latest !== "string")
    throw new Error("Invalid latest version.");
  if (update.command !== null && typeof update.command !== "string")
    throw new Error("Invalid update command.");
  if (update.status === "available" && !update.latest) throw new Error("Missing update details.");
  return {
    ...decodeVersion(input),
    update: {
      status: update.status as SettingsVersion["update"]["status"],
      latest: update.latest as string | null,
      command: update.command as string | null,
    },
  };
}

export function decodeSpecs(value: unknown): string[] {
  const input = record(value);
  const specs = names(input.specs);
  if (specs.some((id) => !isChangeName(id)) || new Set(specs).size !== specs.length)
    throw new Error("Invalid spec IDs.");
  return specs;
}

export function decodeSkills(value: unknown): Skills {
  const input = record(value);
  if (
    typeof input.location !== "string" ||
    !["project", "global", "both", "none"].includes(input.location)
  )
    throw new Error("Invalid skills location.");
  const skills = names(input.skills);
  if (
    skills.some((skill) => !(discoveredSkills as readonly string[]).includes(skill)) ||
    new Set(skills).size !== skills.length
  )
    throw new Error("Invalid skills.");
  return {
    location: input.location as Skills["location"],
    skills,
    profile: decodeProfile(input.profile),
  };
}

export function decodeProfile(value: unknown): Profile {
  if (value === null) return null;
  const input = record(value);
  const name = string(input.name);
  const workflows = names(input.workflows);
  if (
    [name, ...workflows].some((item) => item.length > 64) ||
    workflows.length > 64 ||
    new Set(workflows).size !== workflows.length
  )
    throw new Error("Invalid profile.");
  return { name, workflows };
}

export function decodeSettingsConfig(value: unknown): SettingsConfig {
  const input = record(value);
  if (typeof input.enabled !== "boolean") throw new Error("Invalid telemetry.");
  return { enabled: input.enabled, profile: decodeProfile(input.profile) };
}

export function decodeWorkflowSave(value: unknown): WorkflowSave {
  const input = record(value);
  if (input.saved !== true) throw new Error("Invalid workflows save.");
  return { saved: true, update: decodeSkillsUpdate(input.update) };
}

export function decodeSkillsUpdate(value: unknown): SkillsUpdate {
  const update = record(value);
  if (
    typeof update.status !== "string" ||
    !["updated", "skipped", "failed", "missing", "unverified"].includes(update.status) ||
    (["failed", "missing", "unverified"].includes(update.status)
      ? typeof update.message !== "string" || !update.message
      : update.message !== null)
  )
    throw new Error("Invalid workflows save.");
  return {
    status: update.status as SkillsUpdate["status"],
    message: update.message as string | null,
  };
}

export function decodeSkillsCheck(value: unknown): SkillsCheck {
  const input = record(value);
  if (typeof input.global !== "boolean") throw new Error("Invalid skills update location.");
  return { projectFiles: count(input.projectFiles), global: input.global };
}

function boundedString(value: unknown, limit = 4096): string {
  const result = string(value);
  if (result.length > limit || result.includes("\0")) throw new Error("Invalid bounded string.");
  return result;
}

export function decodeProjectConfig(value: unknown): ProjectConfig {
  const item = record(value);
  if (item.config !== null && item.config !== "config.yaml" && item.config !== "config.yml")
    throw new Error("Invalid config presence.");
  return {
    root: boundedString(item.root),
    planning: decodePlanning(item.planning),
    config: item.config,
  };
}

export function decodeProjectConfigDocument(value: unknown): ProjectConfigDocument {
  const config = decodeProjectConfig(value);
  const { content } = record(value);
  if (
    config.config === null
      ? content !== null
      : typeof content !== "string" || content.length > 240_000
  )
    throw new Error("Invalid config document.");
  return { ...config, content: content as string | null };
}

export function decodeBoardScope(value: unknown): BoardScope {
  const item = record(value);
  if (item.sessionId !== null && typeof item.sessionId !== "string")
    throw new Error("Invalid session.");
  return {
    projectId: boundedString(item.projectId, 512),
    sessionId: item.sessionId === null ? null : boundedString(item.sessionId, 512),
    directory: boundedString(item.directory),
    root: boundedString(item.root),
    planning: decodePlanning(item.planning),
  };
}

export function decodeRequestId(value: unknown): string {
  return boundedString(value, 512);
}

export function decodeActionMenuId(value: unknown): string {
  const id = boundedString(value, 80);
  if (/[^a-zA-Z0-9_-]/.test(id)) throw new Error("Invalid action menu identity.");
  return id;
}

export function decodeActionMenuSelection(value: unknown): ActionMenuSelection {
  const item = record(value);
  if (Object.keys(item).length !== 3) throw new Error("Invalid action menu selection.");
  return {
    ownerId: decodeActionMenuId(item.ownerId),
    openingId: decodeActionMenuId(item.openingId),
    itemId: decodeActionMenuId(item.itemId),
  };
}

export function decodeBoardAction(value: unknown): BoardAction {
  const item = record(value);
  if (item.action === "create") return { action: "create" };
  if (item.action !== "change") throw new Error("Invalid board action.");
  const change = boundedString(item.change, 255);
  if (!isChangeName(change)) throw new Error("Invalid change.");
  return { action: "change", change };
}

export function decodeBoardRequest(value: unknown): BoardRequest {
  const item = record(value);
  return {
    ...decodeBoardScope(item),
    ...decodeBoardAction(item),
    requestId: decodeRequestId(item.requestId),
  };
}

export function sameBoardScope(left: BoardScope, right: BoardScope): boolean {
  return (
    left.projectId === right.projectId &&
    left.sessionId === right.sessionId &&
    left.directory === right.directory &&
    left.root === right.root &&
    left.planning === right.planning
  );
}

export function decodeSettingsNotification(value: unknown): { key: "tooltips" } {
  const item = record(value);
  if (item.key !== "tooltips") throw new Error("Invalid preference notification.");
  return { key: "tooltips" };
}

export function decodeArtifacts(value: unknown, requires: unknown): Artifact[] {
  if (!Array.isArray(value)) throw new Error("Invalid artefacts.");
  const artifacts = value.map((value): Artifact => {
    const item = record(value);
    const id = string(item.id);
    const status = item.status;
    if (status !== "done" && status !== "skipped" && status !== "ready" && status !== "blocked")
      throw new Error("Invalid artefact status.");
    return { id, status, outputPath: string(item.outputPath), requires: names(item.requires) };
  });
  const byId = new Map(artifacts.map((item) => [item.id, item]));
  if (byId.size !== artifacts.length) throw new Error("Duplicate artefact.");
  const visiting = new Set<string>();
  const visited = new Set<string>();
  function visit(id: string): void {
    const item = byId.get(id);
    if (!item || visiting.has(id)) throw new Error("Invalid artefact dependency.");
    if (visited.has(id)) return;
    visiting.add(id);
    item.requires.forEach(visit);
    visiting.delete(id);
    visited.add(id);
  }
  artifacts.forEach((item) => visit(item.id));
  names(requires).forEach((id) => {
    if (!byId.has(id)) throw new Error("Invalid apply requirement.");
  });
  return artifacts;
}

export function decodeSummary(value: unknown): ChangeMetadata {
  const item = record(value);
  const id = string(item.id);
  if (!isChangeName(id)) throw new Error("Invalid change name.");
  if (item.goal !== null && typeof item.goal !== "string") throw new Error("Invalid goal.");
  const artifacts = decodeArtifacts(item.artifacts, item.applyRequires);
  if (!Array.isArray(item.documents)) throw new Error("Invalid documents.");
  const documents = item.documents.map((value): DocumentDescriptor => {
    const document = record(value);
    const artifactId = string(document.artifactId);
    if (!artifacts.some((item) => item.id === artifactId))
      throw new Error("Unknown document artefact.");
    return { artifactId, selector: string(document.selector), label: string(document.label) };
  });
  if (
    new Set(documents.map((item) => documentKey(item.artifactId, item.selector))).size !==
    documents.length
  )
    throw new Error("Duplicate document.");
  return {
    id,
    root: string(item.root),
    goal: item.goal as string | null,
    affectedAreas: names(item.affectedAreas),
    artifacts,
    applyRequires: names(item.applyRequires),
    documents,
  };
}

export function decodeTasks(value: unknown): Task[] {
  if (!Array.isArray(value)) throw new Error("Invalid tasks.");
  const tasks = value.map((value) => {
    const task = record(value);
    if (typeof task.done !== "boolean") throw new Error("Invalid task state.");
    return {
      id: string(task.id),
      description: string(task.description),
      done: task.done,
    };
  });
  if (new Set(tasks.map((task) => task.id)).size !== tasks.length)
    throw new Error("Duplicate task.");
  return tasks;
}

export type SummaryResult =
  | { id: string; summary: ChangeMetadata }
  | { id: string; error: { code: string; message: string } };

export function decodeSummaries(value: unknown): {
  root: string;
  planning: string;
  changes: SummaryResult[];
} {
  const input = record(value);
  const root = string(input.root);
  if (!Array.isArray(input.changes)) throw new Error("Invalid summaries.");
  const changes = input.changes.map((value): SummaryResult => {
    const item = record(value);
    const id = string(item.id);
    if (!isChangeName(id) || "summary" in item === "error" in item)
      throw new Error("Invalid summary entry.");
    if ("summary" in item) {
      const summary = decodeSummary(item.summary);
      if (summary.id !== id || summary.root !== root) throw new Error("Invalid summary scope.");
      return { id, summary };
    }
    const error = record(item.error);
    return { id, error: { code: string(error.code), message: string(error.message) } };
  });
  if (new Set(changes.map((entry) => entry.id)).size !== changes.length)
    throw new Error("Duplicate change.");
  return { root, planning: decodePlanning(input.planning), changes };
}

export function decodeTaskResponse(value: unknown): Task[] {
  const item = record(value);
  return decodeTasks(item.tasks);
}
