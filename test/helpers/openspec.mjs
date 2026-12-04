import spawn from "cross-spawn";
import { spawn as nativeSpawn } from "node:child_process";
import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { resolveOpenSpecLaunch } from "../../service/main.js";

// OpenSpec keeps machine-wide state under these locations: init and update register projects,
// and update refreshes the global skills of every agent it finds. A test file that runs the real
// CLI calls isolateHome() first, so no fixture can change the developer's own home.
const homeVariables = [
  "HOME",
  "USERPROFILE",
  "XDG_CONFIG_HOME",
  "XDG_DATA_HOME",
  "LOCALAPPDATA",
  "APPDATA",
  "XDG_STATE_HOME",
  "XDG_CACHE_HOME",
  "XDG_RUNTIME_DIR",
  "XDG_DATA_DIRS",
  "XDG_CONFIG_DIRS",
  "CODEX_HOME",
  "CLAUDE_CONFIG_DIR",
  "VIBE_HOME",
  "HERMES_HOME",
  "AUTOHAND_HOME",
  "GROK_HOME",
  "SARVAM_HOME",
  "REASONIX_HOME",
  "FLATPAK_XDG_CONFIG_HOME",
];

/** Point every home variable at a disposable directory; the returned function restores them. */
export async function isolateHome() {
  const home = await mkdtemp(join(await realpath(tmpdir()), "openspec-test-home-"));
  const saved = homeVariables.map((name) => [name, process.env[name]]);
  for (const name of homeVariables)
    process.env[name] =
      name === "HOME" || name === "USERPROFILE" ? home : join(home, name.toLowerCase());
  return async () => {
    for (const [name, value] of saved) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    await rm(home, { recursive: true, force: true });
  };
}

export async function runFixtureCommand(command, args, { cwd, env, timeoutMs = 30_000 } = {}) {
  const deadline = timeoutMs > 0 ? Date.now() + timeoutMs : Infinity;
  let resolutionTimer;
  const launch = await Promise.race([
    resolveOpenSpecLaunch(cwd ?? process.cwd(), command, args, env),
    new Promise((_, reject) => {
      if (timeoutMs > 0)
        resolutionTimer = setTimeout(
          () =>
            reject(
              Object.assign(new Error(`${command}: fixture resolution timed out`), {
                code: "ETIMEDOUT",
              }),
            ),
          timeoutMs,
        );
    }),
  ]).finally(() => clearTimeout(resolutionTimer));
  if (Date.now() >= deadline)
    throw Object.assign(new Error(`${command}: fixture resolution timed out`), {
      code: "ETIMEDOUT",
    });
  return new Promise((resolve, reject) => {
    const child = (launch.native ? nativeSpawn : spawn)(launch.command, launch.args, {
      cwd,
      env: launch.env,
      stdio: ["ignore", "pipe", "pipe"],
      windowsHide: true,
    });
    const timer =
      timeoutMs > 0
        ? setTimeout(() => child.kill("SIGKILL"), Math.max(0, deadline - Date.now()))
        : undefined;
    const output = { stdout: [], stderr: [] };
    const size = { stdout: 0, stderr: 0 };
    let fault;
    for (const stream of ["stdout", "stderr"]) {
      child[stream].on("data", (chunk) => {
        if (fault) return;
        size[stream] += chunk.length;
        // Preserve execFile's default buffer bound without importing its platform launcher.
        if (size[stream] > 1024 * 1024) {
          fault = Object.assign(new Error(`${command}: ${stream} exceeded the fixture limit`), {
            code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER",
          });
          child.kill("SIGKILL");
        } else output[stream].push(chunk);
      });
    }
    child.on("error", (error) => {
      // A failed spawn has no exit event, but must not keep the fixture deadline alive.
      clearTimeout(timer);
      reject(error);
    });
    child.on("close", (code, signal) => {
      clearTimeout(timer);
      const captured = Object.fromEntries(
        Object.entries(output).map(([stream, chunks]) => [
          stream,
          Buffer.concat(chunks).toString("utf8"),
        ]),
      );
      if (!fault && code === 0) resolve(captured);
      else
        reject(
          Object.assign(fault ?? new Error(`${command} failed (${signal ?? code})`), {
            code: fault?.code ?? code,
            signal,
            killed: child.killed,
            ...captured,
          }),
        );
    });
  });
}

export async function withProjects(run) {
  const directories = [];
  try {
    const tempDirectory = await realpath(tmpdir());
    for (const label of ["first", "second"])
      directories.push(await mkdtemp(join(tempDirectory, `openspec-${label}-`)));
    const setup = await Promise.allSettled(
      directories.map((directory) =>
        runFixtureCommand("openspec", ["init", "--tools", "none", directory]),
      ),
    );
    const failed = setup.filter((result) => result.status === "rejected");
    if (failed.length) throw new AggregateError(failed.map((result) => result.reason));
    await run(...directories);
  } finally {
    const cleanup = await Promise.allSettled(
      directories.map((directory) => rm(directory, { recursive: true, force: true })),
    );
    const failed = cleanup.filter((result) => result.status === "rejected");
    if (failed.length) throw new AggregateError(failed.map((result) => result.reason));
  }
}

export async function fixtureChange(directory, name, goal) {
  await runFixtureCommand("openspec", ["new", "change", name, "--goal", goal], { cwd: directory });
  await writeFile(
    join(directory, "openspec", "changes", name, "proposal.md"),
    `# Proposal\n\n${goal}\n`,
  );
}
