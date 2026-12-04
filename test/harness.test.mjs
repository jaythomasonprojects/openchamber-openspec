import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdtemp, readFile, realpath, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { promisify } from "node:util";
import { isolateHome, runFixtureCommand } from "./helpers/openspec.mjs";

const exec = promisify(execFile);
const tempDirectory = await realpath(tmpdir());

test("fixture commands capture output, arguments, environment and failed exits", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec fixture & "));
  const args = ['"quoted" & 日本語', "second argument"];
  try {
    const output = await runFixtureCommand(
      process.execPath,
      [
        "-e",
        'process.stdout.write(JSON.stringify({ args: process.argv.slice(1), cwd: process.cwd(), marker: process.env.FIXTURE_MARKER })); process.stderr.write("notice");',
        ...args,
      ],
      { cwd: root, env: { ...process.env, FIXTURE_MARKER: "isolated" } },
    );
    assert.deepEqual(JSON.parse(output.stdout), { args, cwd: root, marker: "isolated" });
    assert.equal(output.stderr, "notice");
    await assert.rejects(
      runFixtureCommand(process.execPath, [
        "-e",
        'process.stdout.write("partial"); process.stderr.write("refused"); process.exit(7);',
      ]),
      (error) => error.code === 7 && error.stdout === "partial" && error.stderr === "refused",
    );
    await assert.rejects(runFixtureCommand(join(root, "absent"), []), { code: "ENOENT" });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("fixture commands bound stdout and stderr", async () => {
  for (const stream of ["stdout", "stderr"]) {
    await assert.rejects(
      runFixtureCommand(process.execPath, [
        "-e",
        `process.${stream}.write("x".repeat(2 * 1024 * 1024)); setInterval(() => {}, 1000);`,
      ]),
      { code: "ERR_CHILD_PROCESS_STDIO_MAXBUFFER" },
    );
  }
});

test("fixture commands launch the installed OpenSpec command", async (t) => {
  t.after(await isolateHome());
  const { stdout } = await runFixtureCommand("openspec", ["version", "--json"]);
  assert.match(JSON.parse(stdout).version, /^\d+\.\d+\.\d+/);
});

test("panel and integration setup release their servers when Chromium is missing", async () => {
  const browserPath = await mkdtemp(join(tempDirectory, "openspec-missing-browser-"));
  const { NODE_TEST_CONTEXT: _testContext, ...env } = process.env;
  try {
    for (const [file, name] of [
      ["test/panel.test.mjs", "a first-load summary failure names"],
      ["test/integration.test.mjs", "compiled panel reads and creates"],
    ]) {
      await assert.rejects(
        exec(process.execPath, ["--test", `--test-name-pattern=${name}`, file], {
          cwd: new URL("..", import.meta.url),
          env: { ...env, PLAYWRIGHT_BROWSERS_PATH: browserPath },
          timeout: 20_000,
          maxBuffer: 4 * 1024 * 1024,
        }),
        (error) => {
          assert.equal(error.code, 1, `${file} did not exit normally after launch failed`);
          assert.match(error.stdout, /Executable doesn't exist|browserType\.launch/);
          return true;
        },
      );
    }
  } finally {
    await rm(browserPath, { recursive: true, force: true });
  }
});

test("stalled fixture CLI is force-killed and its disposable root can be removed", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-stalled-fixture-"));
  const pidFile = join(root, "pid");
  let pid;
  try {
    await assert.rejects(
      runFixtureCommand(
        process.execPath,
        [
          "-e",
          `require('fs').writeFileSync(${JSON.stringify(pidFile)}, String(process.pid)); process.on('SIGTERM', () => {}); setInterval(() => {}, 1000);`,
        ],
        { timeoutMs: 1_000 },
      ),
      (error) => error.signal === "SIGKILL",
    );
    pid = Number(await readFile(pidFile, "utf8"));
    assert.throws(() => process.kill(pid, 0), { code: "ESRCH" });
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
