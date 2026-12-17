import type { HostClient } from "@openchamber/sdk";
import {
  decodeTaskResponse,
  decodeListing,
  decodeSummaries,
  decodeArchived,
  decodeMetadata,
  decodeDocuments,
  decodeVersion,
  decodeSettingsVersion,
  decodeSpecs,
  decodeSkills,
  decodeSettingsConfig,
  decodeWorkflowSave,
  decodeSkillsUpdate,
  decodeSkillsCheck,
  decodeProjectConfig,
  decodeProjectConfigDocument,
  decodeBoardRequest,
  decodeActionMenuSelection,
  sameBoardScope,
  type ActionMenuSelection,
  type BoardScope,
  type BoardAction,
  type Metadata,
  type Task,
  type ListingEntry,
} from "../contracts.js";
import type { ChangeSummary } from "../model.js";
export type { BoardScope, BoardAction, BoardRequest, ProjectConfig } from "../contracts.js";

export class ServiceRequestError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly outcome?: "unknown",
    readonly openspec?: "absent" | "present",
  ) {
    super(message);
  }
}

export type Listing = Scope & { changes: ListingEntry[]; planningRoot: string };
export type Scope = { directory: string; root: string; planning: string };

function invalid(): ServiceRequestError {
  return new ServiceRequestError(
    "BAD_SERVICE_DATA",
    "The local OpenSpec service returned invalid data.",
  );
}

export function createClient(host: HostClient) {
  async function request(path: string, body: Record<string, unknown>): Promise<unknown> {
    const result = await host.serviceRequest({ method: "POST", path, body: JSON.stringify(body) });
    let value: unknown;
    try {
      value = JSON.parse(result.body);
    } catch {
      throw invalid();
    }
    if (result.status >= 400) {
      const issue = value && typeof value === "object" && "error" in value ? value.error : null;
      if (
        !issue ||
        typeof issue !== "object" ||
        !("code" in issue) ||
        !("message" in issue) ||
        typeof issue.code !== "string" ||
        typeof issue.message !== "string"
      )
        throw invalid();
      throw new ServiceRequestError(
        issue.code,
        issue.message,
        "outcome" in issue && issue.outcome === "unknown" ? "unknown" : undefined,
        "openspec" in issue && (issue.openspec === "absent" || issue.openspec === "present")
          ? issue.openspec
          : undefined,
      );
    }
    return value;
  }

  function decode<T>(value: unknown, decoder: (value: unknown) => T): T {
    try {
      return decoder(value);
    } catch {
      throw invalid();
    }
  }

  const record = (value: unknown): Record<string, unknown> => {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw invalid();
    return value as Record<string, unknown>;
  };

  const scoped = (scope: Scope) => ({
    directory: scope.directory,
    expectedRoot: scope.root,
    expectedPlanning: scope.planning,
  });
  async function mutation<T>(
    path: string,
    body: Record<string, unknown>,
    decoder: (value: unknown) => T,
  ): Promise<T> {
    try {
      return decode(await request(path, body), decoder);
    } catch (caught) {
      if (caught instanceof ServiceRequestError && caught.outcome === "unknown") throw caught;
      if (
        caught instanceof ServiceRequestError &&
        caught.outcome !== "unknown" &&
        caught.code !== "BAD_SERVICE_DATA" &&
        caught.code !== "CLI_TIMEOUT"
      )
        throw caught;
      throw new ServiceRequestError(
        "MUTATION_UNKNOWN",
        "Outcome is unknown; refresh the original context before retrying.",
        "unknown",
      );
    }
  }
  const telemetryValue = (value: unknown): boolean => {
    const item = record(value);
    if (typeof item.enabled !== "boolean") throw invalid();
    return item.enabled;
  };
  const checkScope = (scope: Scope, value: { root: string; planning: string }) => {
    if (value.root !== scope.root)
      throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec root changed.");
    if (value.planning !== scope.planning)
      throw new ServiceRequestError("PLANNING_CHANGED", "OpenSpec planning target changed.");
  };
  const boardScope = (scope: BoardScope) => ({
    ...scoped(scope),
    projectId: scope.projectId,
    sessionId: scope.sessionId,
  });

  return {
    projectConfig: async (scope: Scope) => {
      const value = decode(await request("/project/config", scoped(scope)), decodeProjectConfig);
      checkScope(scope, value);
      return value;
    },
    projectConfigDocument: async (scope: Scope) => {
      const value = decode(
        await request("/project/config/document", scoped(scope)),
        decodeProjectConfigDocument,
      );
      checkScope(scope, value);
      return value;
    },
    notifySettings: async (directory: string, key: "tooltips"): Promise<void> => {
      const value = record(await request("/settings/notify", { directory, key }));
      if (value.notified !== true) throw invalid();
    },
    selectActionMenu: async (selection: ActionMenuSelection): Promise<void> => {
      const input = decode(selection, decodeActionMenuSelection);
      const value = record(await request("/action-menu/select", input));
      if (value.notified !== true) throw invalid();
    },
    setBoardRequest: async (
      scope: BoardScope,
      requestId: string,
      action: BoardAction,
    ): Promise<void> =>
      mutation("/board-request", { ...boardScope(scope), requestId, ...action }, (value) => {
        if (record(value).requestId !== requestId) throw invalid();
      }),
    claimBoardRequest: async (scope: BoardScope) =>
      mutation("/board-request/claim", boardScope(scope), (value) => {
        const item = record(value);
        if (item.request === null) return null;
        const claimed = decodeBoardRequest(item.request);
        if (!sameBoardScope(scope, claimed)) throw invalid();
        return claimed;
      }),
    cancelBoardRequest: async (scope: BoardScope, requestId: string): Promise<boolean> =>
      mutation("/board-request/cancel", { ...boardScope(scope), requestId }, (value) => {
        const item = record(value);
        if (typeof item.cancelled !== "boolean") throw invalid();
        return item.cancelled;
      }),
    archived: async (scope: Scope) => {
      const value = decode(await request("/archived", scoped(scope)), decodeArchived);
      if (value.root !== scope.root || value.planning !== scope.planning)
        throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec context changed.");
      return value;
    },
    archivedDocuments: async (scope: Scope, change: string) =>
      decode(await request("/archived/documents", { ...scoped(scope), change }), decodeDocuments),
    archivedDocument: async (
      scope: Scope,
      change: string,
      artifactId: string,
      selector: string,
    ): Promise<string> => {
      const value = record(
        await request("/archived/document", { ...scoped(scope), change, artifactId, selector }),
      );
      if (
        value.artifactId !== artifactId ||
        value.selector !== selector ||
        typeof value.content !== "string"
      )
        throw invalid();
      return value.content;
    },
    metadata: async (
      scope: Scope,
      change: string,
      field: "goal" | "labels",
      value: string | string[],
    ): Promise<Metadata> =>
      mutation("/metadata", { ...scoped(scope), change, field, value }, decodeMetadata),
    getMetadata: async (scope: Scope, change: string): Promise<Metadata> =>
      decode(await request("/metadata/get", { ...scoped(scope), change }), decodeMetadata),
    skills: async (scope: Pick<Scope, "directory"> & Partial<Pick<Scope, "root">>) =>
      decode(
        await request("/project/skills", {
          directory: scope.directory,
          ...(scope.root ? { expectedRoot: scope.root } : {}),
        }),
        decodeSkills,
      ),
    skillsCheck: async (scope: Scope) =>
      decode(await request("/project/skills-check", scoped(scope)), decodeSkillsCheck),
    sync: async (scope: Scope) =>
      mutation("/project/sync", scoped(scope), (value) => {
        const update = decodeSkillsUpdate(value);
        if (update.status === "skipped") throw invalid();
        return update;
      }),
    settingsConfig: async (directory: string) =>
      decode(await request("/settings/telemetry", { directory }), decodeSettingsConfig),
    workflows: async (directory: string, workflows: string[], scope: Scope | null) =>
      mutation(
        "/settings/workflows",
        { directory, workflows, ...(scope ? scoped(scope) : {}) },
        decodeWorkflowSave,
      ),
    projectVersion: async (scope: Scope) =>
      decode(await request("/project/version", scoped(scope)), decodeVersion),
    specs: async (scope: Scope) => decode(await request("/specs", scoped(scope)), decodeSpecs),
    spec: async (scope: Scope, id: string): Promise<string> => {
      const value = record(await request("/spec", { ...scoped(scope), id }));
      if (value.id !== id || typeof value.content !== "string") throw invalid();
      return value.content;
    },
    setup: async (directory: string): Promise<void> =>
      mutation("/setup", { directory }, (value) => {
        if (record(value).root !== directory) throw invalid();
      }),
    telemetry: async (directory: string, enabled?: boolean): Promise<boolean> =>
      enabled === undefined
        ? decode(await request("/settings/telemetry", { directory }), telemetryValue)
        : mutation("/settings/telemetry", { directory, enabled }, telemetryValue),
    settingsVersion: async (directory: string) =>
      decode(await request("/settings/version", { directory }), decodeSettingsVersion),
    list: async (
      directory: string,
      expectedRoot?: string,
      expectedPlanning?: string,
    ): Promise<Listing> => {
      const value = await request("/changes", {
        directory,
        ...(expectedRoot ? { expectedRoot } : {}),
        ...(expectedPlanning ? { expectedPlanning } : {}),
      });
      const listing = decode(value, decodeListing);
      if (listing.directory !== directory || (expectedRoot && listing.root !== expectedRoot))
        throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec root changed.");
      if (expectedPlanning && listing.planning !== expectedPlanning)
        throw new ServiceRequestError("PLANNING_CHANGED", "OpenSpec planning target changed.");
      return listing;
    },
    summaries: async (
      scope: Scope,
      entries: ListingEntry[],
      { selected = false } = {},
    ): Promise<
      ({ id: string; summary: ChangeSummary } | { id: string; error: ServiceRequestError })[]
    > => {
      const value = decode(
        await request("/summaries", {
          directory: scope.directory,
          expectedRoot: scope.root,
          expectedPlanning: scope.planning,
          ...(selected ? { changeIds: entries.map(({ id }) => id) } : {}),
        }),
        decodeSummaries,
      );
      if (value.root !== scope.root)
        throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec root changed.");
      if (value.planning !== scope.planning)
        throw new ServiceRequestError("PLANNING_CHANGED", "OpenSpec planning target changed.");
      const byId = new Map(value.changes.map((item) => [item.id, item]));
      return entries.map((entry) => {
        const item = byId.get(entry.id);
        if (!item)
          return {
            id: entry.id,
            error: new ServiceRequestError("CHANGE_UNAVAILABLE", "Change is no longer listed."),
          };
        if ("error" in item)
          return {
            id: entry.id,
            error: new ServiceRequestError(item.error.code, item.error.message),
          };
        return {
          id: entry.id,
          summary: {
            ...item.summary,
            completedTasks: entry.completedTasks,
            totalTasks: entry.totalTasks,
          },
        };
      });
    },
    tasks: async (scope: Scope, change: string): Promise<Task[]> => {
      return decode(
        await request("/tasks", {
          ...scope,
          expectedRoot: scope.root,
          expectedPlanning: scope.planning,
          change,
        }),
        decodeTaskResponse,
      );
    },
    document: async (
      scope: Scope,
      change: string,
      artifactId: string,
      selector: string,
    ): Promise<string> => {
      const value = record(
        await request("/document", {
          ...scope,
          expectedRoot: scope.root,
          expectedPlanning: scope.planning,
          change,
          artifactId,
          selector,
        }),
      );
      if (
        value.artifactId !== artifactId ||
        value.selector !== selector ||
        typeof value.content !== "string"
      )
        throw invalid();
      return value.content;
    },
    create: async (scope: Scope, name: string, goal: string): Promise<void> => {
      let value: Record<string, unknown>;
      try {
        value = record(
          await request("/create", {
            ...scope,
            expectedRoot: scope.root,
            expectedPlanning: scope.planning,
            name,
            goal,
          }),
        );
      } catch (caught) {
        if (caught instanceof ServiceRequestError && caught.outcome === "unknown") throw caught;
        if (
          caught instanceof ServiceRequestError &&
          caught.outcome !== "unknown" &&
          caught.code !== "BAD_SERVICE_DATA" &&
          caught.code !== "CLI_TIMEOUT"
        )
          throw caught;
        throw new ServiceRequestError(
          "CREATE_UNKNOWN",
          caught instanceof ServiceRequestError && caught.code === "CLI_TIMEOUT"
            ? caught.message
            : "Creation outcome is unknown; check the original project before retrying.",
          "unknown",
        );
      }
      if (value.root !== scope.root || value.change !== name)
        throw new ServiceRequestError(
          "BAD_SERVICE_DATA",
          "Creation outcome is unknown.",
          "unknown",
        );
    },
    delete: async (scope: Scope, change: string): Promise<void> => {
      let value: Record<string, unknown>;
      try {
        value = record(
          await request("/delete", {
            ...scope,
            expectedRoot: scope.root,
            expectedPlanning: scope.planning,
            change,
          }),
        );
      } catch (caught) {
        if (
          caught instanceof ServiceRequestError &&
          caught.outcome !== "unknown" &&
          caught.code !== "BAD_SERVICE_DATA"
        )
          throw caught;
        throw new ServiceRequestError(
          "DELETE_UNKNOWN",
          "Deletion outcome is unknown; check the original project before retrying.",
          "unknown",
        );
      }
      if (value.root !== scope.root || value.change !== change)
        throw new ServiceRequestError(
          "DELETE_UNKNOWN",
          "Deletion outcome is unknown; check the original project before retrying.",
          "unknown",
        );
    },
  };
}

export type Client = ReturnType<typeof createClient>;
