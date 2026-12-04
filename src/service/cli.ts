import spawn from "cross-spawn";
import { spawn as nativeSpawn } from "node:child_process";
import { readFile, realpath, stat } from "node:fs/promises";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { version as extensionVersion } from "../../package.json";

const COMMAND_TIMEOUT_MS = 15_000;
const STDOUT_BYTES = 1024 * 1024;
const STDERR_BYTES = 64 * 1024;
const TERMINATION_GRACE_MS = 500;
export const MAX_RESPONSE_BYTES = 240_000;

export type Json = Record<string, unknown>;
export class ServiceFault extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number,
    readonly outcome?: "unknown",
    readonly openspec?: "absent" | "present",
  ) {
    super(message);
    Object.defineProperty(this, "message", { value: message, enumerable: true });
  }
}
export type ServiceError = ServiceFault;
export type CliResult =
  { ok: true; value: Json } | { ok: false; error: ServiceError; value?: Json };
export type CommandRunner = (
  directory: string,
  args: string[],
  remainingMs?: number,
  options?: { json?: boolean },
) => Promise<CliResult>;

const preSpawnRejections = new WeakSet<ServiceError>();

export function isUnsupportedPreSpawn(error: ServiceError): boolean {
  return preSpawnRejections.has(error);
}

type Template = "npm-node-legacy" | "npm-node-current";
type Interpreter = "sibling" | "path" | "unknown";
type Launch = {
  command: string;
  args: string[];
  env: NodeJS.ProcessEnv;
  native: boolean;
  batch?: boolean;
  template: Template | "unrecognised" | "not-batch";
  interpreter: Interpreter;
  packageVersion?: string;
};

function envKey(env: NodeJS.ProcessEnv, name: string): string {
  return (
    Object.keys(env)
      .reverse()
      .find((key) => key.toUpperCase() === name) ?? name
  );
}

async function file(path: string): Promise<boolean> {
  return stat(path).then(
    (value) => value.isFile(),
    () => false,
  );
}

/**
 * Search Windows candidates against an explicit lookup environment without chdir.
 * The second, extensionless pass happens only after the entire PATHEXT search fails.
 */
export async function resolveWindowsCommand(
  command: string,
  directory: string,
  env: NodeJS.ProcessEnv,
): Promise<string | undefined> {
  const pathExt = env[envKey(env, "PATHEXT")] || ".EXE;.CMD;.BAT;.COM";
  const directories = /[/\\]/.test(command)
    ? [""]
    : [directory, ...(env[envKey(env, "PATH")] || "").split(";")];
  for (const extensions of [pathExt.split(";"), ["", ""]]) {
    const candidates = [...extensions];
    if (command.includes(".") && candidates[0] !== "") candidates.unshift("");
    for (const part of directories) {
      const base = resolve(directory, join(part.replace(/^"(.*)"$/, "$1"), command));
      for (const extension of candidates) {
        const candidate = base + extension;
        const permitted =
          extensions[0] === "" ||
          pathExt
            .split(";")
            .some((ext) => !ext || candidate.toLowerCase().endsWith(ext.toLowerCase()));
        if (permitted && (await file(candidate))) return candidate;
      }
    }
  }
  return undefined;
}

// Literal plain-Node templates: npm/cmd-shim v6.0.3 (6283211cbd16527bbd575f6d1ce12b92333d696b)
// and v9.0.2 (7667c245e7d9259b5f88b77fb71b497ffcc26976). Unknown edits retain cross-spawn.
function templateText(target: string, current: boolean): string {
  return `@ECHO off
GOTO start
:find_dp0
SET dp0=%~dp0
EXIT /b
:start
SETLOCAL
CALL :find_dp0

IF EXIST "%dp0%\\node.exe" (
  SET "_prog=%dp0%\\node.exe"
) ELSE (
  SET "_prog=node"
${current ? "" : "  SET PATHEXT=%PATHEXT:;.JS;=;%\n"})

endLocal & goto #_undefined_# 2>NUL || title %COMSPEC% & ${current ? "set PATHEXT=%PATHEXT:;.JS;=;% & " : ""}"%_prog%"  "%dp0%\\${target}" %*
`;
}

function recognise(text: string): { target: string; template: Template } | undefined {
  const normalised = text.replaceAll("\r\n", "\n");
  // Only the quoted entry position varies. Batch expansion and extra commands are not paths.
  const target = /"%_prog%" {2}"%dp0%\\([^"%!\r\n^&|<>]+)" %\*(?:\n)?$/.exec(normalised)?.[1];
  if (!target || isAbsolute(target) || /^[\\/]|:/.test(target)) return;
  for (const current of [false, true]) {
    const expected = templateText(target, current);
    if (normalised === expected || normalised === expected.slice(0, -1))
      return { target, template: current ? "npm-node-current" : "npm-node-legacy" };
  }
}

function validatedVersion(value: unknown): string {
  if (
    typeof value !== "string" ||
    value.length > 80 ||
    !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.test(
      value,
    )
  )
    return "unknown";
  const prerelease = value.split("+")[0].split("-").slice(1).join("-");
  return prerelease.split(".").some((part) => /^0\d+$/.test(part)) ? "unknown" : value;
}

async function packageIdentity(entry: string): Promise<string | undefined> {
  const canonical = await realpath(entry);
  let parent = dirname(canonical);
  while (true) {
    const metadata = join(parent, "package.json");
    if (await file(metadata)) {
      const text = await readFile(metadata, "utf8");
      if (text.length > 256_000) return;
      const value = JSON.parse(text) as Json;
      const bin = value.bin as Json | undefined;
      if (
        value.name !== "@fission-ai/openspec" ||
        !bin ||
        typeof bin.openspec !== "string" ||
        (await realpath(resolve(parent, bin.openspec))) !== canonical
      )
        return;
      const source = await readFile(canonical, "utf8");
      if (!/^#!\/usr\/bin\/env node\r?\n/.test(source)) return;
      return validatedVersion(value.version);
    }
    const next = dirname(parent);
    if (parent === next) return;
    parent = next;
  }
}

/**
 * Qualify a stock npm Node launch only when package, wrapper and selected interpreter agree.
 * All other commands keep their original secure cross-spawn route.
 */
export async function resolveOpenSpecLaunch(
  directory: string,
  command: string,
  args: string[],
  env: NodeJS.ProcessEnv = process.env,
  platform: NodeJS.Platform = process.platform,
): Promise<Launch> {
  const fallback: Launch = {
    command,
    args,
    env,
    native: false,
    template: "not-batch",
    interpreter: "unknown",
  };
  if (platform !== "win32") return fallback;
  // cross-spawn supplies PATH to which, but its first lookup inherits the service PATHEXT.
  const lookupEnv = { ...env };
  lookupEnv[envKey(lookupEnv, "PATH")] = env[envKey(env, "PATH")] || process.env.PATH || "";
  lookupEnv[envKey(lookupEnv, "PATHEXT")] = process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM";
  const selected = await resolveWindowsCommand(command, directory, lookupEnv);
  if (!selected || !/\.(cmd|bat)$/i.test(selected)) return fallback;
  fallback.template = "unrecognised";
  try {
    if ((await stat(selected)).size > 16_384) return fallback;
    const source = await readFile(selected, "utf8");
    fallback.batch = !source.startsWith("#!");
    const matched = recognise(source);
    if (!matched) return fallback;
    fallback.template = matched.template;
    // Node keeps the first sorted case-insensitive child-env key; which selects the last PATH key.
    if (
      ["PATH", "PATHEXT"].some(
        (name) => Object.keys(env).filter((key) => key.toUpperCase() === name).length > 1,
      )
    )
      return fallback;
    const entry = resolve(dirname(selected), matched.target.replaceAll("\\", "/"));
    const packageVersion = await packageIdentity(entry);
    if (!packageVersion) return fallback;
    fallback.packageVersion = packageVersion;
    const childEnv = { ...env };
    if (matched.template === "npm-node-current") {
      const key = envKey(childEnv, "PATHEXT");
      // SET's space before & is part of the value. Legacy SETLOCAL changes are undone by endLocal.
      childEnv[key] = `${(childEnv[key] ?? "").replace(/;\.JS;/gi, ";")} `;
    }
    const sibling = join(dirname(selected), "node.exe");
    const siblingExists = await stat(sibling).then(
      () => true,
      () => false,
    );
    fallback.interpreter = siblingExists ? "sibling" : "path";
    if (!siblingExists && !childEnv[envKey(childEnv, "PATHEXT")]?.trim()) return fallback;
    const interpreter = siblingExists
      ? sibling
      : await resolveWindowsCommand("node", directory, childEnv);
    if (!interpreter || !/\.(exe|com)$/i.test(interpreter) || !(await file(interpreter)))
      return fallback;
    return {
      ...fallback,
      command: interpreter,
      args: [entry, ...args],
      env: childEnv,
      native: true,
    };
  } catch {
    return fallback;
  }
}

function unsupportedLauncher(launch: Launch): ServiceError {
  const error = serviceError(
    "CLI_UNSUPPORTED_LAUNCHER",
    "This Windows launcher cannot safely pass a multiline Goal. OpenSpec was not started for this attempt. " +
      "Use a recognised standard npm launcher or standalone OpenSpec, or deliberately submit a single-line Goal. " +
      "Report this limitation via Settings > About > OpenChamber OpenSpec extension on GitHub > Issues. " +
      "Include this diagnostic summary, not your Goal or environment.\n" +
      `code=CLI_UNSUPPORTED_LAUNCHER reason=unsupported-multiline extension=${validatedVersion(extensionVersion)} ` +
      `platform=win32 architecture=${["x64", "arm64", "ia32"].includes(process.arch) ? process.arch : "unknown"} ` +
      `service-runtime=${validatedVersion(process.versions.node)} wrapper=${launch.template} ` +
      `interpreter=${launch.interpreter} openspec=${validatedVersion(launch.packageVersion)}`,
    422,
  );
  preSpawnRejections.add(error);
  return error;
}

export function serviceError(
  code: string,
  message: string,
  status = 400,
  outcome?: "unknown",
): ServiceError {
  return new ServiceFault(code, message, status, outcome);
}

function cliMessage(value: unknown, stderr: Buffer[]): string {
  const status = value && typeof value === "object" ? (value as Json).status : undefined;
  if (Array.isArray(status) && status[0] && typeof status[0] === "object") {
    const message = (status[0] as Json).message;
    if (typeof message === "string") return message;
  }
  return (
    Buffer.concat(stderr).toString("utf8").trim() || "OpenSpec could not complete this operation."
  );
}

export async function runOpenSpec(
  directory: string,
  args: string[],
  remainingMs = COMMAND_TIMEOUT_MS,
  options: {
    binary?: string;
    stdoutBytes?: number;
    stderrBytes?: number;
    graceMs?: number;
    json?: boolean;
    env?: NodeJS.ProcessEnv;
    platform?: NodeJS.Platform;
  } = {},
): Promise<CliResult> {
  const deadline = Date.now() + Math.min(COMMAND_TIMEOUT_MS, remainingMs);
  const timeout = (): CliResult => ({
    ok: false,
    error: serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504),
  });
  if (remainingMs <= 0) return timeout();
  let resolutionTimer: NodeJS.Timeout | undefined;
  let launch: Launch | undefined;
  try {
    launch = await Promise.race([
      resolveOpenSpecLaunch(
        directory,
        options.binary ?? "openspec",
        options.json === false ? args : [...args, "--json"],
        options.env,
        options.platform,
      ),
      new Promise<undefined>((complete) => {
        resolutionTimer = setTimeout(() => complete(undefined), Math.max(0, deadline - Date.now()));
      }),
    ]);
  } catch {
    return {
      ok: false,
      error: serviceError("CLI_UNAVAILABLE", "OpenSpec CLI is unavailable.", 503),
    };
  } finally {
    clearTimeout(resolutionTimer);
  }
  // The losing resolver can finish or reject later, but only this continuation can spawn.
  if (!launch || Date.now() >= deadline) return timeout();
  if (!launch.native && launch.batch && args.some((arg) => /[\r\n]/.test(arg)))
    return { ok: false, error: unsupportedLauncher(launch) };
  const resolvedLaunch = launch;
  return await new Promise((complete) => {
    let child;
    try {
      if (Date.now() >= deadline) {
        complete(timeout());
        return;
      }
      child = (resolvedLaunch.native ? nativeSpawn : spawn)(
        resolvedLaunch.command,
        resolvedLaunch.args,
        {
          cwd: directory,
          env: resolvedLaunch.env,
          stdio: ["ignore", "pipe", "pipe"],
          windowsHide: true,
          shell: false,
        },
      );
    } catch (caught) {
      complete({
        ok: false,
        error:
          caught instanceof TypeError &&
          caught.message ===
            "The command and its arguments cannot contain line breaks when executed through cmd.exe"
            ? unsupportedLauncher(resolvedLaunch)
            : serviceError("CLI_UNAVAILABLE", "OpenSpec CLI is unavailable.", 503),
      });
      return;
    }
    const stdout: Buffer[] = [];
    const stderr: Buffer[] = [];
    let stdoutSize = 0;
    let stderrSize = 0;
    let fault: ServiceError | null = null;
    let settled = false;
    let grace: NodeJS.Timeout | undefined;
    const finish = (result: CliResult): void => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      clearTimeout(grace);
      complete(result);
    };
    const terminate = (error: ServiceError): void => {
      if (fault) return;
      fault = error;
      child.kill("SIGTERM");
      grace = setTimeout(() => {
        child.kill("SIGKILL");
        // The close event normally follows SIGKILL; also bound unexpected stream shutdown delays.
        grace = setTimeout(
          () => finish({ ok: false, error }),
          options.graceMs ?? TERMINATION_GRACE_MS,
        );
      }, options.graceMs ?? TERMINATION_GRACE_MS);
    };
    const timer = setTimeout(
      () => terminate(serviceError("CLI_TIMEOUT", "OpenSpec request timed out.", 504)),
      Math.max(0, deadline - Date.now()),
    );
    child.stdout!.on("data", (value: Buffer) => {
      stdoutSize += value.length;
      if (stdoutSize > (options.stdoutBytes ?? STDOUT_BYTES))
        terminate(serviceError("CLI_OUTPUT_TOO_LARGE", "OpenSpec output is too large.", 413));
      else if (options.json !== false) stdout.push(value);
    });
    child.stderr!.on("data", (value: Buffer) => {
      stderrSize += value.length;
      if (stderrSize > (options.stderrBytes ?? STDERR_BYTES))
        terminate(serviceError("CLI_OUTPUT_TOO_LARGE", "OpenSpec output is too large.", 413));
      else stderr.push(value);
    });
    child.on("error", () => {
      finish({
        ok: false,
        error: serviceError("CLI_UNAVAILABLE", "OpenSpec CLI is unavailable.", 503),
      });
    });
    child.on("close", (code) => {
      if (fault) {
        finish({ ok: false, error: fault });
        return;
      }
      let value: unknown = null;
      if (code === 0 && options.json === false) {
        finish({ ok: true, value: {} });
        return;
      }
      try {
        value = JSON.parse(Buffer.concat(stdout).toString("utf8"));
      } catch {
        // The CLI can fail before emitting a diagnostic envelope.
      }
      if (code === 0 && value && typeof value === "object" && !Array.isArray(value)) {
        finish({ ok: true, value: value as Json });
      } else if (code === 0) {
        finish({
          ok: false,
          error: serviceError("BAD_CLI_OUTPUT", "OpenSpec returned invalid JSON data.", 502),
        });
      } else {
        finish({
          ok: false,
          ...(value && typeof value === "object" && !Array.isArray(value)
            ? { value: value as Json }
            : {}),
          error: serviceError(
            code === null ? "CLI_TIMEOUT" : "OPENSPEC_ERROR",
            cliMessage(value, stderr),
            code === null ? 504 : 422,
          ),
        });
      }
    });
  });
}
