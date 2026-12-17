import { lstat, open, readdir, realpath, rm, rename } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { parse as parseYaml, parseDocument, isMap } from "yaml";
import {
  decodeArtifacts,
  decodeListingEntry,
  decodeTasks,
  decodeVersion,
  decodeSettingsVersion,
  discoveredSkills,
  coreWorkflows,
  allWorkflows,
  type Profile,
  type BoardScope,
  type BoardAction,
  type ListingEntry,
  type ChangeMetadata,
  decodeSkills,
  missingWorkflowSkills,
  type SkillsUpdate,
} from "../contracts.js";
import { isChangeName } from "../model.js";
import {
  runOpenSpec,
  isUnsupportedPreSpawn,
  serviceError,
  type CliResult,
  type CommandRunner,
  type Json,
  type ServiceError,
  ServiceFault,
} from "./cli.js";

type Scope = { root: string; planning: string; planningRoot: string };
type State = Scope & { changeRoot: string; status: Json };
type Document = { artifactId: string; selector: string; label: string };
type SummaryEntry =
  | { id: string; summary: ChangeMetadata }
  | { id: string; error: { code: string; message: string } };
const failure = (error: ServiceError): { ok: false; error: ServiceError } => ({ ok: false, error });
const inside = (path: string, parent: string): boolean =>
  path === parent || path.startsWith(`${parent}${sep}`);

function profileFromConfig(value: Json): Profile {
  if (value.profile === undefined) return null;
  const { profile: name, workflows } = value;
  const valid = (item: unknown) => typeof item === "string" && item.length > 0 && item.length <= 64;
  if (
    !valid(name) ||
    (workflows !== undefined &&
      (!Array.isArray(workflows) || workflows.length > 64 || !workflows.every(valid)))
  )
    throw serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec profile.", 502);
  // The core profile ignores the stored custom list.
  const list = name === "core" ? coreWorkflows : (workflows as string[] | undefined);
  return list || name === "custom"
    ? { name: name as string, workflows: [...new Set(list ?? [])] }
    : null;
}

export function createOpenSpecAdapter(
  run: CommandRunner = runOpenSpec,
  remove: typeof rm = rm,
  beforeMutation: () => void = () => {},
  metadataWrites = new Map<string, Promise<void>>(),
) {
  async function noRoot(
    directory: string,
    message = "This directory does not resolve to an OpenSpec project.",
  ): Promise<ServiceError> {
    let presence: "absent" | "present" = "present";
    try {
      await lstat(join(directory, "openspec"));
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code === "ENOENT") presence = "absent";
      else throw caught;
    }
    return new ServiceFault("NO_OPENSPEC_ROOT", message, 404, undefined, presence);
  }

  function validDirectory(directory: string): void {
    if (!isAbsolute(directory) || directory.length > 4096 || directory.includes("\0"))
      throw serviceError("BAD_DIRECTORY", "Directory must be an absolute bounded path.");
  }
  async function planningScope(root: string, expectedPlanning?: string): Promise<Scope> {
    try {
      const planningRoot = await realpath(join(root, "openspec"));
      // Windows file IDs can exceed Number's exact integer range.
      const stat = await lstat(planningRoot, { bigint: true });
      if (!stat.isDirectory()) throw new Error("Planning is not a directory.");
      const planning = JSON.stringify([planningRoot, stat.dev.toString(), stat.ino.toString()]);
      if (planning.length > 4096) throw new Error("Planning identity exceeds bounds.");
      if (expectedPlanning !== undefined && planning !== expectedPlanning)
        throw serviceError(
          "PLANNING_CHANGED",
          "Planning target changed. Refresh to establish the new scope.",
          409,
        );
      return { root, planning, planningRoot };
    } catch (caught) {
      if (caught instanceof ServiceFault) throw caught;
      throw await noRoot(root, "The planning target is missing or invalid.");
    }
  }

  async function context(
    directory: string,
    expectedRoot?: string,
    expectedPlanning?: string,
  ): Promise<Scope | ServiceError> {
    validDirectory(directory);
    const result = await run(directory, ["context"]);
    if (!result.ok) return result.value?.root === null ? noRoot(directory) : result.error;
    const root = (result.value.root as Json | undefined)?.path;
    if (typeof root !== "string") return noRoot(directory);
    const canonical = await realpath(root);
    if (expectedRoot !== undefined && canonical !== expectedRoot)
      return serviceError("ROOT_CHANGED", "The selected OpenSpec root has changed.", 409);
    return planningScope(canonical, expectedPlanning);
  }

  async function checked(
    directory: string,
    args: string[],
    current: Pick<Scope, "root"> | undefined,
    strict = false,
    reconcileRootless = false,
  ): Promise<CliResult> {
    validDirectory(directory);
    const result = await run(directory, args);
    const rootlessFailure =
      reconcileRootless &&
      !result.ok &&
      result.error.code === "OPENSPEC_ERROR" &&
      result.value &&
      !("root" in result.value);
    if (strict && result.value && !rootlessFailure) {
      const root = result.value.root as Json | undefined;
      if (!root || typeof root.path !== "string" || root.source === "implicit")
        return failure(await noRoot(directory));
      if (current && (await realpath(root.path)) !== current.root)
        return failure(
          serviceError("ROOT_CHANGED", "The selected OpenSpec root has changed.", 409),
        );
    }
    if (!result.ok) return result;
    const reported = (result.value.root as Json | undefined)?.path;
    if (
      current &&
      reported !== undefined &&
      (typeof reported !== "string" || (await realpath(reported)) !== current.root)
    )
      return failure(
        serviceError(
          "ROOT_CHANGED",
          "OpenSpec resolved a different project during the request.",
          409,
        ),
      );
    return result;
  }

  async function changeState(
    directory: string,
    change: string,
    current: Scope,
  ): Promise<State | ServiceError> {
    if (!isChangeName(change)) return serviceError("BAD_CHANGE", "Change name is invalid.");
    const result = await checked(directory, ["status", "--change", change], current, true, true);
    if (!result.ok) {
      return reconcileChange(directory, change, current, result.error);
    }
    if (typeof result.value.changeRoot !== "string")
      return serviceError("BAD_CLI_OUTPUT", "OpenSpec did not return a change root.", 502);
    const changeRoot = await validatedChange(current, change, result.value);
    return { ...current, changeRoot, status: result.value };
  }

  async function validatedChange(current: Scope, change: string, status?: Json): Promise<string> {
    const parent = join(current.planningRoot, "changes");
    const target = join(parent, change);
    for (const path of [parent, target]) {
      try {
        if ((await lstat(path)).isSymbolicLink())
          throw serviceError("BAD_CHANGE_ROOT", "Change path is not a real named directory.", 409);
      } catch (caught) {
        if ((caught as NodeJS.ErrnoException).code !== "ENOENT") throw caught;
      }
    }
    if (
      status &&
      (typeof status.changeRoot !== "string" || (await realpath(status.changeRoot)) !== target)
    )
      throw serviceError("BAD_CHANGE_ROOT", "OpenSpec returned an unsafe change path.", 502);
    for (const path of [parent, target]) {
      const stat = await lstat(path);
      if (stat.isSymbolicLink() || !stat.isDirectory() || (await realpath(path)) !== path)
        throw serviceError("BAD_CHANGE_ROOT", "Change path is not a real named directory.", 409);
    }
    if (status) {
      const home = status.planningHome as Json | undefined;
      if (
        typeof status.changeRoot !== "string" ||
        (await realpath(status.changeRoot)) !== target ||
        (home?.changesDir !== undefined &&
          (typeof home.changesDir !== "string" || (await realpath(home.changesDir)) !== parent))
      )
        throw serviceError("BAD_CHANGE_ROOT", "OpenSpec returned an unsafe change path.", 502);
    }
    return target;
  }

  // CLI schemas restrict task inputs to relative paths. Check every existing link before the
  // CLI can choose its schema-specific tracking input, without parsing task source text.
  async function validateInputs(current: Scope, change: string): Promise<void> {
    let target: string;
    try {
      target = await validatedChange(current, change);
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code === "ENOENT") return;
      throw caught;
    }
    const pending = [target];
    const visited = new Set<string>();
    let entries = 0;
    while (pending.length) {
      const directory = pending.pop()!;
      if (visited.has(directory)) continue;
      visited.add(directory);
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        if (++entries > 10_000)
          throw serviceError(
            "INPUTS_TOO_LARGE",
            "Change input tree exceeds validation bounds.",
            413,
          );
        const path = join(directory, entry.name);
        if (entry.isSymbolicLink()) {
          const canonical = await realpath(path);
          if (!inside(canonical, target))
            throw serviceError(
              "BAD_DOCUMENT_PATH",
              "Task input link is outside the selected change.",
              502,
            );
          if ((await lstat(canonical)).isDirectory()) pending.push(canonical);
        } else if (entry.isDirectory()) pending.push(path);
      }
    }
  }

  async function reconcileChange(
    directory: string,
    change: string,
    current: Scope,
    error: ServiceError,
  ): Promise<ServiceError> {
    if (error.code === "OPENSPEC_ERROR") {
      const listing = await list(directory, current);
      if ("code" in listing && ["ROOT_CHANGED", "NO_OPENSPEC_ROOT"].includes(listing.code))
        return listing;
      if (!("code" in listing) && !listing.changes.some((entry) => entry.id === change))
        return serviceError("CHANGE_UNAVAILABLE", "Change is no longer listed.", 404);
    }
    return error;
  }

  async function validateMetadata(current: Scope, change: string): Promise<void> {
    const target = join(current.planningRoot, "changes", change);
    try {
      await validatedChange(current, change);
      if (!inside(await realpath(join(target, ".openspec.yaml")), target))
        throw serviceError(
          "BAD_METADATA_PATH",
          "Goal metadata is outside the selected change.",
          502,
        );
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code !== "ENOENT") throw caught;
    }
  }

  async function list(
    directory: string,
    current: Pick<Scope, "root"> | undefined,
    strict = true,
  ): Promise<{ root: string; changes: ListingEntry[] } | ServiceError> {
    const result = await checked(directory, ["list"], current, strict);
    if (!result.ok) return result.error;
    try {
      if (!Array.isArray(result.value.changes)) throw new Error("Missing changes.");
      const changes = result.value.changes.map((item) => decodeListingEntry(item, "name"));
      if (new Set(changes.map((item) => item.id)).size !== changes.length)
        throw new Error("Duplicate change.");
      const reported = (result.value.root as Json | undefined)?.path;
      return {
        root: typeof reported === "string" ? await realpath(reported) : current!.root,
        changes,
      };
    } catch {
      return serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec change listing.", 502);
    }
  }

  async function metadataFor(
    state: Pick<State, "changeRoot">,
  ): Promise<{ goal: string | null; affectedAreas: string[] }> {
    const metadataPath = resolve(state.changeRoot, ".openspec.yaml");
    let canonical: string;
    try {
      canonical = await realpath(metadataPath);
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code === "ENOENT")
        return { goal: null, affectedAreas: [] };
      throw caught;
    }
    if (!inside(canonical, state.changeRoot))
      throw serviceError("BAD_DOCUMENT_PATH", "Change metadata is outside the change.", 502);
    const file = await open(canonical, "r");
    let metadata: unknown;
    try {
      const buffer = Buffer.alloc(240_001);
      let length = 0;
      while (length < buffer.length) {
        const { bytesRead } = await file.read(buffer, length, buffer.length - length, length);
        if (bytesRead === 0) break;
        length += bytesRead;
      }
      if (length > 240_000)
        throw serviceError("METADATA_TOO_LARGE", "Change metadata is too large to read.", 413);
      metadata = parseYaml(buffer.toString("utf8", 0, length));
    } finally {
      await file.close();
    }
    if (
      metadata !== null &&
      metadata !== undefined &&
      (typeof metadata !== "object" || Array.isArray(metadata))
    )
      throw new Error("Invalid metadata mapping.");
    const fields = (metadata ?? {}) as Json;
    if (fields.goal !== undefined && fields.goal !== null && typeof fields.goal !== "string")
      throw new Error("Invalid goal.");
    const areas = fields.affected_areas === undefined ? [] : fields.affected_areas;
    if (!Array.isArray(areas) || areas.some((area) => typeof area !== "string" || !area.length))
      throw new Error("Invalid affected areas.");
    return {
      goal: typeof fields.goal === "string" ? fields.goal : null,
      affectedAreas: areas as string[],
    };
  }

  async function summaryFor(state: State, change: string): Promise<CliResult> {
    try {
      const artifacts = decodeArtifacts(state.status.artifacts, state.status.applyRequires);
      return {
        ok: true,
        value: {
          id: change,
          root: state.root,
          ...(await metadataFor(state)),
          artifacts,
          applyRequires: state.status.applyRequires,
          documents: await documentsFor(state, artifacts),
        },
      };
    } catch (caught) {
      if (caught instanceof Error && "code" in caught) throw caught;
      return failure(serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec change data.", 502));
    }
  }

  async function changes(
    directory: string,
    expectedRoot?: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    if (expectedRoot) await planningScope(expectedRoot, expectedPlanning);
    const listing = await list(directory, expectedRoot ? { root: expectedRoot } : undefined);
    if ("code" in listing) return failure(listing);
    const current = await planningScope(listing.root, expectedPlanning);
    return {
      ok: true,
      value: {
        directory,
        ...listing,
        planning: current.planning,
        planningRoot: current.planningRoot,
      },
    };
  }

  async function summaries(
    directory: string,
    expectedRoot: string,
    expectedPlanning?: string,
    changeIds?: unknown,
  ): Promise<CliResult> {
    if (changeIds !== undefined) {
      if (
        !Array.isArray(changeIds) ||
        changeIds.length > 10_000 ||
        changeIds.some((id) => typeof id !== "string" || !isChangeName(id) || id === "archive") ||
        new Set(changeIds).size !== changeIds.length
      )
        return failure(serviceError("BAD_CHANGE", "Invalid change selection."));
      const current = await planningScope(expectedRoot, expectedPlanning);
      const changes: SummaryEntry[] = [];
      if (!changeIds.length) {
        const verified = await context(directory, expectedRoot, current.planning);
        if ("code" in verified) return failure(verified);
      }
      for (const id of changeIds as string[]) {
        try {
          await validateMetadata(current, id);
          const state = await changeState(directory, id, current);
          const summary = "code" in state ? failure(state) : await summaryFor(state, id);
          if (!summary.ok) {
            if (["ROOT_CHANGED", "NO_OPENSPEC_ROOT"].includes(summary.error.code)) return summary;
            changes.push({
              id,
              error: { code: summary.error.code, message: summary.error.message },
            });
          } else changes.push({ id, summary: summary.value as ChangeMetadata });
        } catch (caught) {
          const error =
            caught instanceof ServiceFault
              ? caught
              : serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec change data.", 502);
          changes.push({ id, error: { code: error.code, message: error.message } });
        }
      }
      await planningScope(expectedRoot, current.planning);
      return { ok: true, value: { root: expectedRoot, planning: current.planning, changes } };
    }
    const current = await planningScope(expectedRoot, expectedPlanning);
    const parent = join(current.planningRoot, "changes");
    if ((await lstat(parent)).isSymbolicLink())
      throw serviceError("BAD_CHANGE_ROOT", "Changes parent is not a real directory.", 409);
    const entries = await readdir(parent, { withFileTypes: true });
    if (entries.length > 10_000)
      throw serviceError("INPUTS_TOO_LARGE", "Planning tree exceeds validation bounds.", 413);
    for (const entry of entries)
      if (
        entry.name !== "archive" &&
        isChangeName(entry.name) &&
        (entry.isDirectory() || entry.isSymbolicLink())
      )
        await validateMetadata(current, entry.name);
    const result = await checked(directory, ["status", "--all"], { root: expectedRoot }, true);
    if (!result.value) return result;
    if (!result.ok && result.error.code !== "OPENSPEC_ERROR") return result;
    if (!Array.isArray(result.value.changes))
      return failure(serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec batch status.", 502));
    const ids = new Set<string>();
    const changes: SummaryEntry[] = [];
    for (const entry of result.value.changes) {
      if (!entry || typeof entry !== "object" || Array.isArray(entry))
        return failure(serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec batch entry.", 502));
      const status = entry as Json;
      const id = status.changeName;
      if (typeof id !== "string" || !isChangeName(id) || ids.has(id))
        return failure(serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec batch change name.", 502));
      ids.add(id);
      try {
        if (!Array.isArray(status.artifacts)) {
          const diagnostics = status.status;
          const message =
            Array.isArray(diagnostics) &&
            diagnostics.find(
              (item) => item?.severity === "error" || typeof item?.message === "string",
            )?.message;
          throw serviceError(
            "OPENSPEC_ERROR",
            typeof message === "string" ? message : "OpenSpec could not read this change.",
            422,
          );
        }
        if (typeof status.changeRoot !== "string") throw new Error("Missing change root.");
        const changeRoot = await validatedChange(current, id, status);
        const summary = await summaryFor({ ...current, changeRoot, status }, id);
        if (!summary.ok) throw summary.error;
        changes.push({ id, summary: summary.value as ChangeMetadata });
      } catch (caught) {
        const error =
          caught instanceof ServiceFault
            ? caught
            : serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec change data.", 502);
        changes.push({ id, error: { code: error.code, message: error.message } });
      }
    }
    await planningScope(expectedRoot, current.planning);
    return { ok: true, value: { root: expectedRoot, planning: current.planning, changes } };
  }

  async function documentsFor(state: State, artifacts: { id: string }[]) {
    const paths = state.status.artifactPaths;
    if (!paths || typeof paths !== "object" || Array.isArray(paths))
      throw new Error("Invalid document paths.");
    const documents: Document[] = [];
    for (const artifact of artifacts) {
      const entry = (paths as Json)[artifact.id];
      if (entry === undefined) continue;
      if (!entry || typeof entry !== "object" || Array.isArray(entry))
        throw new Error("Invalid artefact paths.");
      const outputs = (entry as Json).existingOutputPaths;
      if (!Array.isArray(outputs)) throw new Error("Invalid artefact outputs.");
      for (const path of outputs) {
        if (typeof path !== "string" || !isAbsolute(path)) throw new Error("Invalid output path.");
        const selector = relative(state.changeRoot, await realpath(path));
        if (
          !selector ||
          selector === ".." ||
          selector.startsWith(`..${sep}`) ||
          isAbsolute(selector)
        )
          throw serviceError(
            "BAD_DOCUMENT_PATH",
            "Document path is outside the selected change.",
            502,
          );
        documents.push({ artifactId: artifact.id, selector, label: selector });
      }
    }
    return documents.sort(
      (left, right) =>
        artifacts.findIndex((item) => item.id === left.artifactId) -
          artifacts.findIndex((item) => item.id === right.artifactId) ||
        left.label.localeCompare(right.label),
    );
  }

  async function readDocument(
    state: Pick<State, "changeRoot">,
    selected: Document,
  ): Promise<
    | { ok: true; value: { artifactId: string; selector: string; content: string } }
    | { ok: false; error: ServiceError }
  > {
    const path = await realpath(resolve(state.changeRoot, selected.selector));
    if (!inside(path, state.changeRoot))
      return failure(
        serviceError("BAD_DOCUMENT_PATH", "Document path is outside the selected change.", 502),
      );
    const file = await open(path, "r");
    try {
      const buffer = Buffer.alloc(240_001);
      let length = 0;
      while (length < buffer.length) {
        const { bytesRead } = await file.read(buffer, length, buffer.length - length, length);
        if (bytesRead === 0) break;
        length += bytesRead;
      }
      if (length > 240_000)
        return failure(
          serviceError("DOCUMENT_TOO_LARGE", "Document is too large to display.", 413),
        );
      return {
        ok: true,
        value: {
          artifactId: selected.artifactId,
          selector: selected.selector,
          content: buffer.toString("utf8", 0, length),
        },
      };
    } finally {
      await file.close();
    }
  }

  async function tasks(
    directory: string,
    change: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    if (!isChangeName(change))
      return failure(serviceError("BAD_CHANGE", "Change name is invalid."));
    const current = await planningScope(expectedRoot, expectedPlanning);
    await validateInputs(current, change);
    const apply = await checked(
      directory,
      ["instructions", "apply", "--change", change],
      current,
      true,
      true,
    );
    if (!apply.ok) return failure(await reconcileChange(directory, change, current, apply.error));
    await planningScope(expectedRoot, current.planning);
    try {
      return { ok: true, value: { tasks: decodeTasks(apply.value.tasks) } };
    } catch (caught) {
      if (caught instanceof Error && "code" in caught) throw caught;
      return failure(serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec change details.", 502));
    }
  }

  async function documentFor(
    directory: string,
    change: string,
    artifactId: string,
    selector?: string,
    expectedRoot: string = directory,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const current = await planningScope(expectedRoot, expectedPlanning);
    await validateMetadata(current, change);
    const state = await changeState(directory, change, current);
    if ("code" in state) return failure(state);
    let documents;
    try {
      documents = await documentsFor(
        state,
        decodeArtifacts(state.status.artifacts, state.status.applyRequires),
      );
    } catch (caught) {
      if (caught instanceof Error && "code" in caught) throw caught;
      return failure(serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec document data.", 502));
    }
    const selected =
      selector === undefined
        ? documents.find((item) => item.artifactId === artifactId)
        : documents.find((item) => item.artifactId === artifactId && item.selector === selector);
    if (!selected)
      return failure(
        serviceError("DOCUMENT_UNAVAILABLE", "This document is no longer available.", 404),
      );
    await planningScope(expectedRoot, current.planning);
    const result = await readDocument(state, selected);
    await planningScope(expectedRoot, current.planning);
    return result;
  }

  async function createChange(
    directory: string,
    name: string,
    goal: string,
    expectedRoot?: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    if (!isChangeName(name))
      return failure(
        serviceError("BAD_CHANGE", "Use lowercase letters or digits separated by single hyphens."),
      );
    const current = await context(directory, expectedRoot, expectedPlanning);
    if ("code" in current) return failure(current);
    const pinned = await context(dirname(current.planningRoot));
    if ("code" in pinned) return failure(pinned);
    if (pinned.planning !== current.planning)
      return failure(serviceError("ROOT_CHANGED", "Canonical planning context changed.", 409));
    const confirmed = await context(directory, current.root, current.planning);
    if ("code" in confirmed) return failure(confirmed);
    const parent = join(current.planningRoot, "changes");
    const parentStat = await lstat(parent);
    if (parentStat.isSymbolicLink() || !parentStat.isDirectory())
      return failure(
        serviceError("BAD_CHANGE_ROOT", "Changes parent is not a real directory.", 409),
      );
    try {
      const result = await checked(
        pinned.root,
        ["new", "change", name, ...(goal.trim() ? ["--goal", goal.trim()] : [])],
        pinned,
      );
      if (!result.ok && isUnsupportedPreSpawn(result.error)) return result;
      if (!result.ok)
        return failure(
          serviceError(result.error.code, result.error.message, result.error.status, "unknown"),
        );
      const created = result.value.change as Json | undefined;
      if (!created || created.id !== name)
        return failure(
          serviceError(
            "BAD_CLI_OUTPUT",
            "OpenSpec creation result is invalid; check the original project before retrying.",
            502,
            "unknown",
          ),
        );
      const final = await context(directory, current.root, current.planning);
      if ("code" in final)
        return failure(serviceError(final.code, final.message, final.status, "unknown"));
      return { ok: true, value: { root: current.root, change: name } };
    } catch {
      return failure(
        serviceError(
          "CREATE_UNKNOWN",
          "Creation outcome is unknown; check the original project before retrying.",
          503,
          "unknown",
        ),
      );
    }
  }

  async function deleteChange(
    directory: string,
    change: string,
    expectedRoot: string,
    beforeRemove: () => void = () => {},
    expectedPlanning?: string,
  ): Promise<CliResult> {
    if (!isChangeName(change))
      return failure(serviceError("BAD_CHANGE", "Change name is invalid."));
    const current = await context(directory, expectedRoot, expectedPlanning);
    if ("code" in current) return failure(current);
    const listing = await list(directory, current, false);
    if ("code" in listing) return failure(listing);
    if (!listing.changes.some((item) => item.id === change))
      return failure(serviceError("CHANGE_UNAVAILABLE", "Change is no longer listed.", 404));
    const status = await checked(directory, ["status", "--change", change], current);
    if (!status.ok) return status;
    const parent = join(current.planningRoot, "changes");
    const target = join(parent, change);
    try {
      await validatedChange(current, change, status.value);
      const identities = await Promise.all(
        [current.planningRoot, parent, target].map(async (path) => {
          const stat = await lstat(path, { bigint: true });
          return { path, dev: stat.dev, ino: stat.ino };
        }),
      );
      const confirmed = await context(directory, expectedRoot, current.planning);
      if ("code" in confirmed) return failure(confirmed);
      for (const { path, dev, ino } of identities) {
        const stat = await lstat(path, { bigint: true });
        if (stat.isSymbolicLink() || !stat.isDirectory())
          return failure(
            serviceError("BAD_CHANGE_ROOT", "Change path is not a real directory.", 409),
          );
        if (stat.dev !== dev || stat.ino !== ino || (await realpath(path)) !== path)
          return failure(
            serviceError(
              "ROOT_CHANGED",
              "Planning, parent or target changed during deletion.",
              409,
            ),
          );
      }
      if (
        (await realpath(current.root)) !== current.root ||
        (await realpath(parent)) !== parent ||
        (await realpath(target)) !== target ||
        !(await lstat(target)).isDirectory()
      )
        return failure(serviceError("ROOT_CHANGED", "OpenSpec root changed during deletion.", 409));
      beforeRemove();
      // Ancestors are checked above; recursive removal unlinks links inside the target tree.
      await remove(target, { recursive: true });
      return { ok: true, value: { root: current.root, change } };
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code === "ENOENT")
        return failure(serviceError("CHANGE_UNAVAILABLE", "Change is no longer available.", 404));
      throw caught;
    }
  }

  async function scoped(
    directory: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<Scope> {
    validDirectory(directory);
    validDirectory(expectedRoot);
    const current = await context(directory, expectedRoot, expectedPlanning);
    if ("code" in current) throw current;
    return current;
  }

  async function namedDirectory(parent: string, name: string): Promise<string> {
    if (!isChangeName(name)) throw serviceError("BAD_CHANGE", "Invalid named path.");
    const target = join(parent, name);
    for (const path of [parent, target]) {
      const stat = await lstat(path);
      if (stat.isSymbolicLink() || !stat.isDirectory() || (await realpath(path)) !== path)
        throw serviceError("BAD_DOCUMENT_PATH", "Path is not a real contained directory.", 409);
    }
    return target;
  }

  async function archivedListing(directory: string, current: Scope) {
    const result = await checked(directory, ["list", "--archived"], current, true);
    if (!result.ok) throw result.error;
    try {
      if (!Array.isArray(result.value.changes)) throw new Error("Missing changes.");
      const entries = result.value.changes.map((entry) => decodeListingEntry(entry, "name"));
      if (new Set(entries.map((entry) => entry.id)).size !== entries.length)
        throw new Error("Duplicate changes.");
      return entries;
    } catch {
      throw serviceError("BAD_CLI_OUTPUT", "Invalid archived change listing.", 502);
    }
  }

  async function archivedState(directory: string, change: string, current: Scope) {
    const entries = await archivedListing(directory, current);
    if (!entries.some((entry) => entry.id === change))
      throw serviceError("CHANGE_UNAVAILABLE", "Archived change is no longer listed.", 404);
    await namedDirectory(join(current.planningRoot, "changes"), "archive");
    const changeRoot = await namedDirectory(
      join(current.planningRoot, "changes", "archive"),
      change,
    );
    return { ...current, changeRoot };
  }

  async function archived(
    directory: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    const entries = await archivedListing(directory, current);
    const changes = [];
    for (const entry of entries) {
      await namedDirectory(join(current.planningRoot, "changes"), "archive");
      const changeRoot = await namedDirectory(
        join(current.planningRoot, "changes", "archive"),
        entry.id,
      );
      try {
        changes.push({ ...entry, ...(await metadataFor({ changeRoot })) });
      } catch (caught) {
        if (caught instanceof ServiceFault) throw caught;
        throw serviceError("BAD_CLI_OUTPUT", "Invalid archived metadata.", 502);
      }
    }
    await planningScope(current.root, current.planning);
    return { ok: true, value: { root: current.root, planning: current.planning, changes } };
  }

  async function archivedFiles(changeRoot: string): Promise<Document[]> {
    const documents: Document[] = [];
    let entries = 0;
    async function walk(directory: string, depth: number): Promise<void> {
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        if (++entries > 10_000)
          throw serviceError("INPUTS_TOO_LARGE", "Archived tree exceeds bounds.", 413);
        const path = join(directory, entry.name);
        if (entry.isDirectory()) {
          if (directory === changeRoot && entry.name !== "specs") continue;
          if (depth >= 4)
            throw serviceError("INPUTS_TOO_LARGE", "Archived document depth exceeds bounds.", 413);
          await walk(path, depth + 1);
        } else if (entry.name.endsWith(".md") || entry.isSymbolicLink()) {
          const canonical = await realpath(path);
          if (!inside(canonical, changeRoot))
            throw serviceError(
              "BAD_DOCUMENT_PATH",
              "Archived document is outside the change.",
              502,
            );
          if (!entry.name.endsWith(".md")) continue;
          if (!(await lstat(canonical)).isFile())
            throw serviceError("BAD_DOCUMENT_PATH", "Archived document is not a file.", 502);
          const selector = relative(changeRoot, path);
          const artifactId = selector.startsWith(`specs${sep}`)
            ? "specs"
            : entry.name === "proposal.md"
              ? "proposal"
              : entry.name === "design.md"
                ? "design"
                : entry.name === "tasks.md"
                  ? "tasks"
                  : entry.name.slice(0, -3);
          documents.push({ artifactId, selector, label: selector });
          if (documents.length > 200)
            throw serviceError("INPUTS_TOO_LARGE", "Too many archived documents.", 413);
        }
      }
    }
    await walk(changeRoot, 0);
    const rank = (id: string) =>
      ["proposal", "specs", "design", "tasks"].includes(id)
        ? ["proposal", "specs", "design", "tasks"].indexOf(id)
        : 4;
    return documents.sort(
      (a, b) => rank(a.artifactId) - rank(b.artifactId) || a.selector.localeCompare(b.selector),
    );
  }

  async function archivedDocuments(
    directory: string,
    change: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    const state = await archivedState(directory, change, current);
    const documents = await archivedFiles(state.changeRoot);
    await planningScope(current.root, current.planning);
    return { ok: true, value: { documents } };
  }

  async function archivedDocument(
    directory: string,
    change: string,
    artifactId: string,
    selector: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    const state = await archivedState(directory, change, current);
    const selected = (await archivedFiles(state.changeRoot)).find(
      (item) => item.artifactId === artifactId && item.selector === selector,
    );
    if (!selected) throw serviceError("DOCUMENT_UNAVAILABLE", "Document is no longer listed.", 404);
    const result = await readDocument(state, selected);
    await planningScope(current.root, current.planning);
    return result;
  }

  async function activeMetadata(
    directory: string,
    change: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ) {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    const listing = await list(directory, current);
    if ("code" in listing) throw listing;
    if (!listing.changes.some((entry) => entry.id === change))
      throw serviceError("CHANGE_UNAVAILABLE", "Change is no longer listed.", 404);
    const changeRoot = await validatedChange(current, change);
    await validateMetadata(current, change);
    return { ...current, changeRoot };
  }

  async function getMetadata(
    directory: string,
    change: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const state = await activeMetadata(directory, change, expectedRoot, expectedPlanning);
    try {
      const value = await metadataFor(state);
      await planningScope(state.root, state.planning);
      return { ok: true, value };
    } catch (caught) {
      if (caught instanceof ServiceFault) throw caught;
      throw serviceError("BAD_CLI_OUTPUT", "Invalid change metadata.", 502);
    }
  }

  async function metadata(
    directory: string,
    change: string,
    field: unknown,
    value: unknown,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    if (field === "goal") {
      if (typeof value !== "string" || value.length > 10_000 || /[\r\n\0]/.test(value))
        throw serviceError("BAD_METADATA", "Goal must be one bounded line.");
      value = value.trim();
    } else if (field === "labels") {
      if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !item.trim()))
        throw serviceError("BAD_METADATA", "Labels must be an array of non-empty strings.");
      value = [...new Set((value as string[]).map((item) => item.trim().toLowerCase()))];
    } else throw serviceError("BAD_METADATA", "Unknown metadata field.");
    const state = await activeMetadata(directory, change, expectedRoot, expectedPlanning);
    const path = join(state.changeRoot, ".openspec.yaml");
    // Requests use separate adapters; the shared queue is keyed by the physical file so linked
    // checkouts cannot read the same old YAML and overwrite each other's field edits.
    const previous = metadataWrites.get(path);
    let release!: () => void;
    const pending = new Promise<void>((resolve) => (release = resolve));
    metadataWrites.set(path, pending);
    await previous;
    try {
      return await writeMetadata(directory, change, field, value, state, path);
    } finally {
      release();
      if (metadataWrites.get(path) === pending) metadataWrites.delete(path);
    }
  }

  async function writeMetadata(
    directory: string,
    change: string,
    field: "goal" | "labels",
    value: unknown,
    state: Scope & { changeRoot: string },
    path: string,
  ): Promise<CliResult> {
    let text = "";
    let mode = 0o600;
    try {
      const read = await readDocument(state, {
        artifactId: "metadata",
        selector: ".openspec.yaml",
        label: "metadata",
      });
      if (!read.ok) throw read.error;
      text = read.value.content;
      mode = (await lstat(await realpath(path))).mode & 0o777;
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code !== "ENOENT") throw caught;
    }
    const document = parseDocument(text);
    if (document.errors.length || (document.contents && !isMap(document.contents)))
      throw serviceError("BAD_METADATA", "Metadata must be a YAML mapping.");
    if (field === "goal" && value === "") document.delete("goal");
    else document.set(field === "goal" ? "goal" : "affected_areas", value);
    const encoded = document.toString();
    if (Buffer.byteLength(encoded) > 240_000)
      throw serviceError("METADATA_TOO_LARGE", "Metadata exceeds bounds.", 413);
    const temporary = join(state.changeRoot, `.metadata-${randomUUID()}.tmp`);
    let created = false;
    try {
      await scoped(directory, state.root, state.planning);
      await validatedChange(state, change);
      await validateMetadata(state, change);
      beforeMutation();
      const file = await open(temporary, "wx", 0o600);
      created = true;
      try {
        await file.writeFile(encoded, "utf8");
        await file.chmod(mode);
      } finally {
        await file.close();
      }
      await planningScope(state.root, state.planning);
      await validatedChange(state, change);
      beforeMutation();
      await rename(temporary, path);
      created = false;
      const result = await getMetadata(directory, change, state.root, state.planning);
      return result;
    } finally {
      if (created) await rm(temporary, { force: true });
    }
  }

  async function skills(directory: string, projectRoot = directory): Promise<CliResult> {
    validDirectory(directory);
    validDirectory(projectRoot);
    const home = process.env.HOME || homedir();
    const locations = [
      [join(projectRoot, ".agents", "skills"), join(projectRoot, ".opencode", "skills")],
      [
        join(home, ".agents", "skills"),
        join(process.env.XDG_CONFIG_HOME || join(home, ".config"), "opencode", "skills"),
      ],
    ];
    const found: Set<string>[] = [new Set(), new Set()];
    for (const [index, roots] of locations.entries())
      for (const root of roots)
        for (const skill of discoveredSkills) {
          try {
            const file = await lstat(await realpath(join(root, skill, "SKILL.md")));
            if (file.isFile()) found[index]!.add(skill);
          } catch (caught) {
            if ((caught as NodeJS.ErrnoException).code !== "ENOENT") throw caught;
          }
        }
    const configured = await profile(directory);
    if (!configured.ok) return configured;
    return {
      ok: true,
      value: {
        profile: configured.value.profile,
        location: found[0]!.size
          ? found[1]!.size
            ? "both"
            : "project"
          : found[1]!.size
            ? "global"
            : "none",
        skills: discoveredSkills.filter((skill) => found.some((set) => set.has(skill))),
      },
    };
  }

  async function profile(directory: string): Promise<CliResult> {
    const result = await run(directory, ["config", "list"]);
    // Older CLIs can reject this read. Operational failures must still reach the caller.
    if (!result.ok && result.error.code !== "OPENSPEC_ERROR") return result;
    if (!result.ok || result.value.profile === undefined)
      return { ok: true, value: { profile: null } };
    return { ok: true, value: { profile: profileFromConfig(result.value) } };
  }

  async function version(
    directory: string,
    expectedRoot?: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    validDirectory(directory);
    const current = expectedRoot
      ? await scoped(directory, expectedRoot, expectedPlanning)
      : undefined;
    const result = await run(directory, ["version"]);
    if (!result.ok) return result;
    try {
      const value = decodeVersion(result.value);
      if (current) await planningScope(current.root, current.planning);
      return { ok: true, value };
    } catch (caught) {
      if (caught instanceof ServiceFault) throw caught;
      throw serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec version.", 502);
    }
  }

  async function specs(
    directory: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    const result = await checked(directory, ["list", "--specs"], current, true);
    if (!result.ok) return result;
    try {
      if (!Array.isArray(result.value.specs)) throw new Error("Missing specs.");
      const ids = result.value.specs.map((item) => {
        if (
          !item ||
          typeof item !== "object" ||
          typeof item.id !== "string" ||
          !isChangeName(item.id)
        )
          throw new Error("Invalid spec.");
        return item.id as string;
      });
      if (new Set(ids).size !== ids.length) throw new Error("Duplicate specs.");
      await planningScope(current.root, current.planning);
      return { ok: true, value: { specs: ids.sort() } };
    } catch (caught) {
      if (caught instanceof ServiceFault) throw caught;
      throw serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec spec listing.", 502);
    }
  }

  async function spec(
    directory: string,
    id: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    if (!isChangeName(id)) throw serviceError("BAD_SPEC", "Invalid spec ID.");
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    const listing = await specs(directory, current.root, current.planning);
    if (!listing.ok) return listing;
    if (!(listing.value.specs as string[]).includes(id))
      throw serviceError("SPEC_UNAVAILABLE", "Spec is no longer listed.", 404);
    const changeRoot = await namedDirectory(join(current.planningRoot, "specs"), id);
    const read = await readDocument(
      { changeRoot },
      { artifactId: "specs", selector: "spec.md", label: id },
    );
    await planningScope(current.root, current.planning);
    return read.ok ? { ok: true, value: { id, content: read.value.content } } : read;
  }

  async function skillsCheck(
    directory: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    const result = await run(current.root, ["update", "--dry-run"]);
    if (!result.ok) return result;
    const { changes, notes, failures } = result.value;
    const objects = (value: unknown): value is Json[] =>
      Array.isArray(value) &&
      value.every((item) => item && typeof item === "object" && !Array.isArray(item));
    if (
      !objects(changes) ||
      !changes.every((item) => typeof item.path === "string" && item.path.length > 0) ||
      !objects(notes) ||
      !notes.every((item) => typeof item.code === "string" && item.code.length > 0) ||
      !objects(failures) ||
      !failures.every((item) => typeof item.message === "string" && item.message.length > 0)
    )
      throw serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec skills update plan.", 502);
    if (failures.length)
      throw serviceError(
        "SKILLS_CHECK_FAILED",
        failures.map((item) => item.message).join("\n"),
        422,
      );
    await planningScope(current.root, current.planning);
    return {
      ok: true,
      value: {
        projectFiles: changes.length,
        global: notes.some((note) => note.code === "global-skills"),
      },
    };
  }

  async function sync(
    directory: string,
    expectedRoot: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    await planningScope(current.root, current.planning);
    const result = await run(current.root, ["update"], undefined, { json: false });
    if (!result.ok) return result;
    await planningScope(current.root, current.planning);
    const verified = await verifySkills(current);
    await planningScope(current.root, current.planning);
    return { ok: true, value: verified };
  }

  async function verifySkills(current: Scope): Promise<SkillsUpdate> {
    try {
      const observed = await skills(current.root, current.root);
      if (!observed.ok) return { status: "unverified", message: observed.error.message };
      const installed = decodeSkills(observed.value);
      if (installed.profile === null)
        return {
          status: "unverified",
          message:
            "The actual OpenSpec workflow profile is unavailable; installed skills could not be verified.",
        };
      const missing = missingWorkflowSkills(installed);
      if (missing.length || installed.location === "none")
        return {
          status: "missing",
          message: [
            missing.length
              ? `Expected skills are still missing: ${missing.join(", ")}.`
              : "No OpenSpec skills were installed.",
            installed.location === "none"
              ? "OpenSpec update cannot install skills when no tools or skills are configured."
              : "",
          ]
            .filter(Boolean)
            .join(" "),
        };
      return { status: "updated", message: null };
    } catch (caught) {
      return {
        status: "unverified",
        message:
          caught instanceof Error ? caught.message : "Installed skills could not be verified.",
      };
    }
  }

  async function workflows(
    directory: string,
    value: unknown,
    expectedRoot?: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    validDirectory(directory);
    if (
      !Array.isArray(value) ||
      value.some((item) => !(allWorkflows as readonly unknown[]).includes(item)) ||
      new Set(value).size !== value.length
    )
      throw serviceError("BAD_REQUEST", "Invalid OpenSpec workflows.");
    const selected = value as string[];
    const current = expectedRoot ? await scoped(directory, expectedRoot, expectedPlanning) : null;
    const core =
      selected.length === coreWorkflows.length &&
      coreWorkflows.every((workflow) => selected.includes(workflow));
    for (const [key, setting] of [
      ["workflows", JSON.stringify(selected)],
      ["profile", core ? "core" : "custom"],
    ]) {
      const result = await run(directory, ["config", "set", key!, setting!], undefined, {
        json: false,
      });
      if (!result.ok) return result;
    }
    if (!current)
      return { ok: true, value: { saved: true, update: { status: "skipped", message: null } } };
    await scoped(directory, current.root, current.planning);
    const updated = await run(current.root, ["update"], undefined, { json: false });
    const outcome: SkillsUpdate = updated.ok
      ? await verifySkills(current)
      : { status: "failed", message: updated.error.message };
    await planningScope(current.root, current.planning);
    return {
      ok: true,
      value: {
        saved: true,
        update: outcome,
      },
    };
  }

  async function setup(
    directory: string,
    expectedRoot?: string,
    expectedPlanning?: string,
  ): Promise<CliResult> {
    validDirectory(directory);
    const canonical = await realpath(directory);
    if (expectedRoot || expectedPlanning)
      throw serviceError("SETUP_REFUSED", "Setup requires an absent OpenSpec root.", 409);
    try {
      await lstat(join(canonical, "openspec"));
      throw serviceError("SETUP_REFUSED", "An openspec path already exists.", 409);
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code !== "ENOENT") throw caught;
    }
    const current = await context(canonical);
    if (
      !("code" in current) ||
      current.code !== "NO_OPENSPEC_ROOT" ||
      current.openspec !== "absent"
    )
      throw serviceError(
        "SETUP_REFUSED",
        "This directory already resolves planning or cannot be set up.",
        409,
      );
    try {
      await lstat(join(canonical, "openspec"));
      throw serviceError("SETUP_REFUSED", "An openspec path already exists.", 409);
    } catch (caught) {
      if ((caught as NodeJS.ErrnoException).code !== "ENOENT") throw caught;
    }
    const result = await run(canonical, ["init", "--tools", "opencode"], undefined, {
      json: false,
    });
    if (!result.ok) return result;
    const final = await context(canonical, canonical);
    if ("code" in final) return failure(final);
    return { ok: true, value: { root: final.root } };
  }

  async function telemetry(directory: string, enabled?: unknown): Promise<CliResult> {
    validDirectory(directory);
    if (enabled !== undefined) {
      if (typeof enabled !== "boolean")
        throw serviceError("BAD_REQUEST", "Telemetry enabled must be boolean.");
      const written = await run(
        directory,
        ["config", "set", "telemetry.enabled", String(enabled)],
        undefined,
        { json: false },
      );
      if (!written.ok) return written;
    }
    const result = await run(directory, ["config", "list"]);
    if (!result.ok) return result;
    const telemetry = result.value.telemetry;
    if (
      telemetry !== undefined &&
      (!telemetry || typeof telemetry !== "object" || Array.isArray(telemetry))
    )
      throw serviceError("BAD_CLI_OUTPUT", "Invalid telemetry settings.", 502);
    const value = (telemetry as Json | undefined)?.enabled;
    if (value !== undefined && typeof value !== "boolean")
      throw serviceError("BAD_CLI_OUTPUT", "Invalid telemetry enabled setting.", 502);
    return {
      ok: true,
      value: { enabled: value ?? true, profile: profileFromConfig(result.value) },
    };
  }

  async function settingsVersion(directory: string): Promise<CliResult> {
    validDirectory(directory);
    const result = await run(directory, ["version", "--check"]);
    if (!result.ok) return result;
    try {
      return { ok: true, value: decodeSettingsVersion(result.value) };
    } catch {
      throw serviceError("BAD_CLI_OUTPUT", "Invalid OpenSpec update report.", 502);
    }
  }

  async function projectConfig(
    directory: string,
    expectedRoot: string,
    expectedPlanning?: string,
    includeContent = false,
  ): Promise<CliResult> {
    const current = await scoped(directory, expectedRoot, expectedPlanning);
    let config: "config.yaml" | "config.yml" | null = null;
    for (const candidate of ["config.yaml", "config.yml"] as const) {
      const path = join(current.planningRoot, candidate);
      try {
        await lstat(path);
      } catch (caught) {
        if ((caught as NodeJS.ErrnoException).code === "ENOENT") continue;
        throw caught;
      }
      try {
        const canonical = await realpath(path);
        if (!inside(canonical, current.planningRoot) || !(await lstat(canonical)).isFile())
          throw serviceError(
            "BAD_CONFIG_PATH",
            "Config must be a regular file inside the planning directory.",
            409,
          );
      } catch (caught) {
        if (caught instanceof ServiceFault) throw caught;
        if ((caught as NodeJS.ErrnoException).code === "ENOENT")
          throw serviceError("BAD_CONFIG_PATH", "Config candidate is a dangling link.", 409);
        throw caught;
      }
      config = candidate;
      break;
    }
    let content: string | null = null;
    if (includeContent && config) {
      const read = await readDocument(
        { changeRoot: current.planningRoot },
        { artifactId: "config", selector: config, label: config },
      );
      if (!read.ok) return read;
      content = read.value.content;
    }
    await planningScope(current.root, current.planning);
    return {
      ok: true,
      value: {
        root: current.root,
        planning: current.planning,
        config,
        ...(includeContent ? { content } : {}),
      },
    };
  }

  async function assertBoardContext(scope: BoardScope, action?: BoardAction): Promise<void> {
    const current = await scoped(scope.directory, scope.root, scope.planning);
    if (action?.action === "change") {
      const listing = await list(scope.directory, current);
      if ("code" in listing) throw listing;
      if (!listing.changes.some((entry) => entry.id === action.change))
        throw serviceError("CHANGE_UNAVAILABLE", "Change is no longer listed.", 404);
      await validatedChange(current, action.change);
    }
    await planningScope(current.root, current.planning);
  }

  return {
    changes,
    summaries,
    tasks,
    documentFor,
    createChange,
    deleteChange,
    archived,
    archivedDocuments,
    archivedDocument,
    metadata,
    getMetadata,
    skills,
    skillsCheck,
    sync,
    workflows,
    version,
    specs,
    spec,
    setup,
    telemetry,
    settingsVersion,
    projectConfig,
    assertBoardContext,
  };
}
