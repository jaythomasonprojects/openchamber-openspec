import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { rm } from "node:fs/promises";
import { isAbsolute } from "node:path";
import { createOpenSpecAdapter } from "./openspec.js";
import {
  actionMenuSelectionTopic,
  decodeActionMenuSelection,
  decodeBoardScope,
  decodeBoardAction,
  decodeRequestId,
  decodeSettingsNotification,
  type BoardRequest,
} from "../contracts.js";
import {
  MAX_RESPONSE_BYTES,
  runOpenSpec,
  isUnsupportedPreSpawn,
  ServiceFault,
  serviceError,
  type CommandRunner,
  type Json,
  type CliResult,
} from "./cli.js";

const MAX_BODY_BYTES = 64_000;
const REQUEST_TIMEOUT_MS = 15_000;

function send(
  response: ServerResponse,
  status: number,
  value: Json,
  mutationDispatched = false,
): void {
  const encoded = JSON.stringify(value);
  if (Buffer.byteLength(encoded, "utf8") > MAX_RESPONSE_BYTES) {
    const fault = serviceError(
      "RESPONSE_TOO_LARGE",
      "Service response is too large.",
      413,
      mutationDispatched ? "unknown" : undefined,
    );
    send(response, fault.status, { error: fault }, mutationDispatched);
    return;
  }
  response.writeHead(status, { "content-type": "application/json; charset=utf-8" });
  response.end(encoded);
}

async function requestBody(request: IncomingMessage): Promise<Json> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const value = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += value.length;
    if (size > MAX_BODY_BYTES)
      throw serviceError("BODY_TOO_LARGE", "Request body is too large.", 413);
    chunks.push(value);
  }
  try {
    const value: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (!value || Array.isArray(value) || typeof value !== "object") throw new Error();
    return value as Json;
  } catch {
    throw serviceError("BAD_REQUEST", "Request body must be a JSON object.");
  }
}

function requiredString(body: Json, key: string): string {
  const value = body[key];
  if (typeof value !== "string" || value.length === 0)
    throw serviceError("BAD_REQUEST", `Missing ${key}.`);
  return value;
}

export function createOpenSpecService(
  token: string,
  runner: CommandRunner = runOpenSpec,
  options: {
    timeoutMs?: number;
    remove?: typeof rm;
    notify?: (topic: string, data: Json) => Promise<void>;
    now?: () => number;
  } = {},
) {
  const mailbox = new Map<string, { request: BoardRequest; expiresAt: number }>();
  const metadataWrites = new Map<string, Promise<void>>();
  const now = options.now ?? Date.now;
  const expire = () => {
    for (const [key, entry] of mailbox) if (entry.expiresAt <= now()) mailbox.delete(key);
  };
  return createServer(async (request, response) => {
    if (request.headers.authorization !== `Bearer ${token}`) {
      send(response, 401, {
        error: serviceError("UNAUTHORIZED", "Missing or invalid service token.", 401),
      });
      return;
    }
    if (request.method === "GET" && request.url === "/health")
      return send(response, 200, { ok: true });
    if (request.method !== "POST" || !request.url)
      return send(response, 404, { error: serviceError("NOT_FOUND", "Route not found.", 404) });
    let mutationDispatched = false;
    try {
      const path = new URL(request.url, "http://localhost").pathname;
      const deadline = Date.now() + (options.timeoutMs ?? REQUEST_TIMEOUT_MS);
      const withinDeadline = <T>(work: Promise<T>, failure: () => ServiceFault): Promise<T> => {
        let timer: NodeJS.Timeout | undefined;
        return Promise.race([
          work,
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(failure()), Math.max(0, deadline - Date.now()));
          }),
        ]).finally(() => clearTimeout(timer));
      };
      const validated = <T>(decode: (value: unknown) => T, value: unknown): T => {
        try {
          return decode(value);
        } catch {
          throw serviceError("BAD_REQUEST", "Request fields are invalid.");
        }
      };
      const notificationFailure = (code: string) =>
        serviceError(
          code,
          "The service could not deliver the notification. Do not retry automatically.",
          502,
        );
      const notify = async (topic: string, data: Json, code: string) => {
        try {
          if (!options.notify) throw new Error("Host callback is unavailable.");
          await options.notify(topic, data);
        } catch {
          throw notificationFailure(code);
        }
      };
      const body = await withinDeadline(requestBody(request), () => {
        request.destroy();
        return serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504);
      });
      if (path === "/action-menu/select") {
        const selection = validated(decodeActionMenuSelection, body);
        await withinDeadline(
          notify(actionMenuSelectionTopic, selection, "NOTIFICATION_FAILED"),
          () => notificationFailure("NOTIFICATION_FAILED"),
        );
        return send(response, 200, { notified: true });
      }
      const directory = requiredString(body, "directory");
      if (!isAbsolute(directory) || directory.length > 4096 || directory.includes("\0"))
        throw serviceError("BAD_DIRECTORY", "Directory must be an absolute bounded path.");
      const beforeMutation = () => {
        if (Date.now() >= deadline)
          throw serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504);
        mutationDispatched = true;
      };
      const checkedRunner: CommandRunner = async (directory, args, _remaining, runOptions) => {
        const remaining = deadline - Date.now();
        if (remaining <= 0) throw serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504);
        if (
          (args[0] === "new" && args[1] === "change") ||
          args[0] === "init" ||
          (args[0] === "update" && !args.includes("--dry-run")) ||
          (args[0] === "config" && args[1] === "set")
        )
          beforeMutation();
        const result = await runner(directory, args, remaining, runOptions);
        if (Date.now() >= deadline)
          throw serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504);
        return result;
      };
      const adapter = createOpenSpecAdapter(
        checkedRunner,
        options.remove,
        beforeMutation,
        metadataWrites,
      );
      const expectedRoot =
        body.expectedRoot === undefined ? undefined : requiredString(body, "expectedRoot");
      const expectedPlanning =
        body.expectedPlanning === undefined ? undefined : requiredString(body, "expectedPlanning");
      if (expectedPlanning && (expectedPlanning.length > 4096 || expectedPlanning.includes("\0")))
        throw serviceError("BAD_REQUEST", "Invalid planning identity.");
      const root = () => requiredString(body, "expectedRoot");
      const change = () => requiredString(body, "change");
      const planning = () => requiredString(body, "expectedPlanning");
      const settingsNotify = async (): Promise<CliResult> => {
        const notification = validated(decodeSettingsNotification, body);
        await notify("settings-changed", notification, "NOTIFICATION_FAILED");
        return { ok: true, value: { notified: true } };
      };
      const boardRequest = async (): Promise<CliResult> => {
        const scope = validated(decodeBoardScope, { ...body, root: root(), planning: planning() });
        const key = JSON.stringify([
          scope.projectId,
          scope.sessionId,
          scope.directory,
          scope.root,
          scope.planning,
        ]);
        if (path === "/board-request") {
          const action = validated(decodeBoardAction, body);
          const requestId = validated(decodeRequestId, body.requestId);
          await adapter.assertBoardContext(scope, action);
          expire();
          if (!mailbox.has(key) && mailbox.size >= 32)
            throw serviceError("MAILBOX_FULL", "There are already 32 pending board requests.", 409);
          const selected: BoardRequest = { ...scope, ...action, requestId };
          beforeMutation();
          mailbox.set(key, { request: selected, expiresAt: now() + 30_000 });
          await notify("board-request", selected, "HANDOFF_FAILED");
          return { ok: true, value: { requestId } };
        }
        if (path === "/board-request/cancel") {
          const requestId = validated(decodeRequestId, body.requestId);
          await adapter.assertBoardContext(scope);
          const entry = mailbox.get(key);
          const cancelled = entry?.request.requestId === requestId;
          if (cancelled) {
            beforeMutation();
            mailbox.delete(key);
          }
          return { ok: true, value: { cancelled } };
        }
        expire();
        const entry = mailbox.get(key);
        try {
          await adapter.assertBoardContext(scope, entry?.request);
        } catch (caught) {
          if (entry && mailbox.get(key) === entry) mailbox.delete(key);
          throw caught;
        }
        if (!entry || mailbox.get(key) !== entry || entry.expiresAt <= now()) {
          if (entry && mailbox.get(key) === entry) mailbox.delete(key);
          return { ok: true, value: { request: null } };
        }
        beforeMutation();
        mailbox.delete(key);
        return { ok: true, value: { request: entry.request } };
      };
      const bridgeWork =
        path === "/settings/workflows"
          ? adapter.workflows(directory, body.workflows, expectedRoot, expectedPlanning)
          : path === "/project/skills-check"
            ? adapter.skillsCheck(directory, root(), expectedPlanning)
            : path === "/project/sync"
              ? adapter.sync(directory, root(), expectedPlanning)
              : path === "/board-request" ||
                  path === "/board-request/claim" ||
                  path === "/board-request/cancel"
                ? boardRequest()
                : path === "/settings/notify"
                  ? settingsNotify()
                  : path === "/project/config" || path === "/project/config/document"
                    ? adapter.projectConfig(
                        directory,
                        root(),
                        planning(),
                        path === "/project/config/document",
                      )
                    : undefined;
      const extraWork =
        bridgeWork ??
        (path === "/archived"
          ? adapter.archived(directory, root(), expectedPlanning)
          : path === "/archived/documents"
            ? adapter.archivedDocuments(directory, change(), root(), expectedPlanning)
            : path === "/archived/document"
              ? adapter.archivedDocument(
                  directory,
                  change(),
                  requiredString(body, "artifactId"),
                  requiredString(body, "selector"),
                  root(),
                  expectedPlanning,
                )
              : path === "/metadata"
                ? adapter.metadata(
                    directory,
                    change(),
                    body.field,
                    body.value,
                    root(),
                    expectedPlanning,
                  )
                : path === "/metadata/get"
                  ? adapter.getMetadata(directory, change(), root(), expectedPlanning)
                  : path === "/project/skills"
                    ? adapter.skills(directory, expectedRoot)
                    : path === "/project/version"
                      ? adapter.version(directory, root(), expectedPlanning)
                      : path === "/specs"
                        ? adapter.specs(directory, root(), expectedPlanning)
                        : path === "/spec"
                          ? adapter.spec(
                              directory,
                              requiredString(body, "id"),
                              root(),
                              expectedPlanning,
                            )
                          : path === "/setup"
                            ? adapter.setup(directory, expectedRoot, expectedPlanning)
                            : path === "/settings/telemetry"
                              ? adapter.telemetry(directory, body.enabled)
                              : path === "/settings/version"
                                ? adapter.settingsVersion(directory)
                                : undefined);
      const work =
        extraWork ??
        (path === "/changes"
          ? adapter.changes(directory, expectedRoot, expectedPlanning)
          : path === "/summaries"
            ? adapter.summaries(
                directory,
                requiredString(body, "expectedRoot"),
                expectedPlanning,
                body.changeIds,
              )
            : path === "/tasks"
              ? adapter.tasks(
                  directory,
                  requiredString(body, "change"),
                  requiredString(body, "expectedRoot"),
                  expectedPlanning,
                )
              : path === "/document"
                ? adapter.documentFor(
                    directory,
                    requiredString(body, "change"),
                    requiredString(body, "artifactId"),
                    body.selector === undefined ? undefined : requiredString(body, "selector"),
                    requiredString(body, "expectedRoot"),
                    expectedPlanning,
                  )
                : path === "/create"
                  ? adapter.createChange(
                      directory,
                      requiredString(body, "name"),
                      typeof body.goal === "string" ? body.goal : requiredString(body, "goal"),
                      requiredString(body, "expectedRoot"),
                      expectedPlanning,
                    )
                  : path === "/delete"
                    ? adapter.deleteChange(
                        directory,
                        requiredString(body, "change"),
                        requiredString(body, "expectedRoot"),
                        () => {
                          if (Date.now() >= deadline)
                            throw serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504);
                          mutationDispatched = true;
                        },
                        expectedPlanning,
                      )
                    : Promise.resolve({
                        ok: false as const,
                        error: serviceError("NOT_FOUND", "Route not found.", 404),
                      }));
      const result = await withinDeadline(work, () =>
        serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504),
      );
      if (result.ok) send(response, 200, result.value, mutationDispatched);
      else {
        const issue =
          mutationDispatched && !isUnsupportedPreSpawn(result.error)
            ? serviceError(result.error.code, result.error.message, result.error.status, "unknown")
            : result.error;
        send(response, issue.status, { error: issue }, mutationDispatched);
      }
    } catch (caught) {
      if (!(caught instanceof ServiceFault) && (caught as NodeJS.ErrnoException)?.code !== "ENOENT")
        console.error("OpenSpec service request failed", {
          op: "openspec.service.request",
          method: request.method,
          error: caught,
        });
      const value =
        caught instanceof ServiceFault
          ? caught
          : (caught as NodeJS.ErrnoException)?.code === "ENOENT"
            ? serviceError("DOCUMENT_UNAVAILABLE", "A reported file is no longer available.", 503)
            : serviceError("INTERNAL", "Service request failed.", 500);
      const issue =
        mutationDispatched && !isUnsupportedPreSpawn(value)
          ? serviceError(value.code, value.message, value.status, "unknown")
          : value;
      if (!response.headersSent && !response.destroyed) {
        try {
          send(response, issue.status, { error: issue }, mutationDispatched);
        } catch {
          response.destroy();
        }
      }
    }
  });
}
