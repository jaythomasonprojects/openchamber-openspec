import spawn from "cross-spawn";
import { execFile, spawn as nativeSpawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { mkdir, mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { freemem, tmpdir, totalmem } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { after } from "node:test";
import { resolveOpenSpecLaunch } from "../../service/main.js";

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

let diagnosticFixture = 0;

function observeLegacyBrowser(browser, seam, scoped = false) {
  const enabled =
    process.env.OPENSPEC_NATIVE_DIAGNOSTICS === "1" &&
    (process.platform === "win32" || process.env.OPENSPEC_DIAGNOSTIC_LOCAL === "1" || scoped);
  const pages = [];
  const root = join(
    process.env.OPENSPEC_DIAGNOSTIC_DIR ?? "native-diagnostics",
    `all-${seam}-${process.pid}-${++diagnosticFixture}`,
  );
  const serialiseError = (error) =>
    error ? { name: error.name, message: String(error), stack: error.stack } : null;
  const timestamp = () => ({
    utc: new Date().toISOString(),
    nodeTime: performance.now(),
  });
  const memory = () => ({
    ...timestamp(),
    freeMemory: freemem(),
    totalMemory: totalmem(),
    nodeMemory: process.memoryUsage(),
    nodeResources: process.resourceUsage(),
    activeResources: process.getActiveResourcesInfo(),
  });
  const lifecycle = {
    seam,
    platform: process.platform,
    revision: process.env.GITHUB_SHA ?? "local-preflight",
    caller: new Error("fixture origin").stack,
    created: timestamp(),
    failure: null,
    cleanup: null,
    gaps: [],
  };
  // Collection failures must not replace the fixture's callback or cleanup exception.
  const safely = async (operation) => {
    try {
      await operation();
    } catch (error) {
      lifecycle.gaps.push(String(error));
      console.error("PROFILE_GENERIC_CAPTURE_ERROR", seam, String(error));
    }
  };
  if (enabled) {
    try {
      mkdirSync(root, { recursive: true });
    } catch (error) {
      lifecycle.gaps.push(String(error));
    }
  }
  const resources = async () => {
    const result = memory();
    try {
      const cdp = await browser.newBrowserCDPSession();
      result.browserProcesses = await cdp.send("SystemInfo.getProcessInfo");
      await cdp.detach();
    } catch (error) {
      result.browserProcessError = serialiseError(error);
    }
    try {
      const command =
        process.platform === "win32"
          ? [
              "pwsh",
              [
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                '$p=@(Get-Process | Where-Object { $_.ProcessName -match "chrome|chromium|node|playwright" } | Sort-Object Id | Select-Object -First 40 Id,ProcessName,WorkingSet64,PrivateMemorySize64,Handles,CPU); $tcp=@(Get-NetTCPConnection -ErrorAction SilentlyContinue); [pscustomobject]@{ processes=$p; tcpCount=$tcp.Count; tcpStates=@($tcp | Group-Object State | Select-Object Name,Count); dynamicTcpRange=(netsh int ipv4 show dynamicport tcp | Out-String) } | ConvertTo-Json -Depth 5 -Compress',
              ],
            ]
          : ["ps", ["-axo", "pid,ppid,rss,comm"]];
      const { stdout, stderr } = await promisify(execFile)(command[0], command[1], {
        timeout: 8000,
        maxBuffer: 256 * 1024,
        windowsHide: true,
      });
      result.osOutput = stdout.slice(0, 50000);
      result.osProcesses =
        process.platform === "win32"
          ? JSON.parse(stdout)
          : stdout
              .split("\n")
              .filter((line) => /chrome|chromium|node|playwright/i.test(line))
              .slice(0, 40);
      if (stderr) result.osStderr = stderr.slice(0, 2000);
    } catch (error) {
      result.osResourceError = {
        ...serialiseError(error),
        stdout: error.stdout?.slice(0, 50000),
        stderr: error.stderr?.slice(0, 2000),
      };
    }
    result.completed = timestamp();
    return result;
  };
  const savePage = async (entry) => {
    await writeFile(
      join(root, `page-${entry.index}-events.json`),
      JSON.stringify(
        {
          caller: entry.caller,
          created: entry.created,
          events: entry.events,
          criticalEvents: entry.criticalEvents,
          capped: entry.capped,
          criticalCapped: entry.criticalCapped,
        },
        null,
        2,
      ),
    );
  };
  const capture = (entry, phase, error) => {
    if (entry.capturePromise) return entry.capturePromise;
    const state = {
      ...timestamp(),
      phase,
      failure: serialiseError(error),
      closed: entry.page.isClosed(),
      browser: browser.version(),
      frames: [],
      gaps: [],
    };
    const resourcePromise = state.closed
      ? Promise.resolve({ ...memory(), gap: "Page was closed before resource collection." })
      : resources();
    entry.capturePromise = safely(async () => {
      const prefix = join(root, `page-${entry.index}-failure`);
      if (!entry.page.isClosed()) {
        for (const [index, frame] of entry.page.frames().entries()) {
          try {
            const snapshot = await frame.locator("html").evaluate(
              (html) => ({
                utc: new Date().toISOString(),
                time: performance.now(),
                origin: performance.timeOrigin,
                url: location.href,
                viewport: [innerWidth, innerHeight],
                scroll: [scrollX, scrollY],
                active: document.activeElement?.outerHTML.slice(0, 1000),
                menus: [...document.querySelectorAll('[role="menu"],[role="menuitem"]')].map(
                  (node) => ({
                    role: node.getAttribute("role"),
                    text: node.textContent?.slice(0, 120),
                    connected: node.isConnected,
                    box: node.getBoundingClientRect().toJSON(),
                    display: getComputedStyle(node).display,
                    visibility: getComputedStyle(node).visibility,
                  }),
                ),
                html: html.outerHTML.slice(0, 500000),
              }),
              undefined,
              { timeout: 2500 },
            );
            const { html, ...details } = snapshot;
            await writeFile(`${prefix}-frame-${index}.html`, html);
            state.frames.push(details);
          } catch (caught) {
            state.gaps.push(`frame ${index}: ${caught}`);
          }
        }
        try {
          await entry.page.screenshot({ path: `${prefix}.png`, timeout: 2500 });
        } catch (caught) {
          state.gaps.push(`screenshot: ${caught}`);
        }
      } else {
        state.gaps.push("Page was closed before failure-state collection.");
      }
      state.resources = await resourcePromise;
      state.completed = timestamp();
      await writeFile(`${prefix}-state.json`, JSON.stringify(state, null, 2));
      await savePage(entry);
    });
    return entry.capturePromise;
  };
  return {
    page(page) {
      if (!enabled) return;
      const entry = {
        page,
        index: pages.length,
        caller: new Error("page origin").stack,
        created: memory(),
        events: [],
        criticalEvents: [],
        capped: false,
        criticalCapped: false,
        capturePromise: null,
      };
      pages.push(entry);
      const record = (type, detail = {}, critical = false) => {
        const event = { ...timestamp(), type, ...detail };
        if (entry.events.length < 500) entry.events.push(event);
        else entry.capped = true;
        if (critical) {
          if (entry.criticalEvents.length < 100) entry.criticalEvents.push(event);
          else entry.criticalCapped = true;
        }
      };
      record("listeners-ready", { url: page.url() });
      page.on("console", (message) =>
        record("console", {
          level: message.type(),
          text: message.text().slice(0, 4000),
          location: message.location(),
        }),
      );
      page.on("pageerror", (error) => record("pageerror", { error: serialiseError(error) }, true));
      page.on("request", (request) => {
        if (request.isNavigationRequest())
          record("navigation-request", { url: request.url(), resources: memory() });
      });
      page.on("requestfailed", (request) => {
        const failure = { url: request.url(), failure: request.failure() };
        record("requestfailed", failure, true);
        if (request.isNavigationRequest() && !lifecycle.cleanupStarted)
          void safely(() =>
            capture(entry, "navigation-request-failed", new Error(JSON.stringify(failure))),
          );
      });
      page.on("framenavigated", (frame) => record("framenavigated", { url: frame.url() }));
      page.on("crash", () => record("crash", {}, true));
      page.on("close", () => record("close"));
    },
    async failure(error) {
      if (!enabled) return;
      lifecycle.failure = { ...timestamp(), error: serialiseError(error) };
      await safely(() =>
        Promise.all(pages.map((entry) => capture(entry, "callback-failed", error))),
      );
    },
    cleanupStart(owners = []) {
      if (enabled) {
        lifecycle.cleanupStarted = timestamp();
        lifecycle.cleanupOwners = owners;
      }
    },
    async cleanup(results) {
      if (!enabled) return;
      lifecycle.cleanup = {
        ...timestamp(),
        results: results.map((result, index) => ({
          owner: lifecycle.cleanupOwners?.[index] ?? `cleanup-${index}`,
          status: result.status,
          reason: result.status === "rejected" ? serialiseError(result.reason) : null,
        })),
      };
      await safely(async () => {
        await Promise.all(pages.map((entry) => entry.capturePromise));
        await Promise.all(pages.map(savePage));
        await writeFile(join(root, "lifecycle.json"), JSON.stringify(lifecycle, null, 2));
      });
    },
  };
}

const windowsCaptureEnabled =
  process.env.OPENSPEC_WINDOWS_CAPTURE === "1" &&
  (process.platform === "win32" || process.env.OPENSPEC_DIAGNOSTIC_LOCAL === "1");
const windowsCapture = {
  file: process.argv[1],
  pid: process.pid,
  platform: process.platform,
  node: process.version,
  revision: process.env.GITHUB_SHA ?? "local-control",
  events: [],
  critical: [],
  overflow: { lifecycle: 0, critical: 0, fixtures: 0 },
  fixtures: [],
  firstFailure: null,
  buffers: [],
  gaps: [],
};
const captureTime = () => ({
  utc: new Date().toISOString(),
  timeOrigin: performance.timeOrigin,
  nodeTime: performance.now(),
});
const captureError = (error) => {
  const message = String(error);
  const stack = error?.stack ?? "";
  return {
    name: error?.name,
    message: message.slice(0, 4096),
    stack: stack.slice(0, 8192),
    truncated: message.length > 4096 || stack.length > 8192,
  };
};
const expectedProbeErrors = {
  "expected-unsubscribe":
    "Browser page error: SDK fixture message has no source: workspace-unsubscribe",
  "expected-pageerror": "Browser page error: deliberate panel probe",
};

if (windowsCaptureEnabled) {
  after(async () => {
    if (!windowsCapture.fixtures.length) return;
    windowsCapture.flushStarted = captureTime();
    try {
      await windowsCapture.firstFailure?.pending;
      windowsCapture.incomplete =
        windowsCapture.overflow.critical > 0 ||
        windowsCapture.overflow.lifecycle > 0 ||
        windowsCapture.overflow.fixtures > 0 ||
        windowsCapture.gaps.length > 0 ||
        (windowsCapture.firstFailure?.state.gaps.length ?? 0) > 0 ||
        !!windowsCapture.firstFailure?.state.resources?.browserProcessError ||
        !!windowsCapture.firstFailure?.state.resources?.osResourceError ||
        windowsCapture.fixtures.some((fixture) => !fixture.cleanup);
      const root = join(
        process.env.OPENSPEC_DIAGNOSTIC_DIR ?? "native-diagnostics",
        `windows-file-${process.pid}`,
      );
      await mkdir(root, { recursive: true });
      for (const buffer of windowsCapture.buffers)
        await writeFile(join(root, buffer.name), buffer.data);
      const { buffers, ...report } = windowsCapture;
      report.firstFailure = windowsCapture.firstFailure?.state ?? null;
      report.buffers = buffers.map(({ name, data }) => ({
        name,
        bytes: Buffer.byteLength(data),
      }));
      await writeFile(join(root, "capture.json"), JSON.stringify(report, null, 2));
    } catch (error) {
      console.error("WINDOWS_CAPTURE_FLUSH_FAILED", String(error));
    }
  });
}

export function observeNativeBrowser(browser, seam, identity = "") {
  if (!windowsCaptureEnabled) {
    if (process.platform !== "win32")
      return observeLegacyBrowser(
        browser,
        seam,
        !!identity && !(typeof identity === "string" && identity.startsWith("expected-")),
      );
    return { page() {}, async failure() {}, cleanupStart() {}, cleanup() {} };
  }
  const fixture = {
    id: ++diagnosticFixture,
    seam,
    identity: typeof identity === "string" ? identity : "",
    created: captureTime(),
    browser: browser.version(),
    pages: 0,
    failure: null,
    cleanup: null,
  };
  if (windowsCapture.fixtures.length < 8192) windowsCapture.fixtures.push(fixture);
  else windowsCapture.overflow.fixtures++;
  const pages = [];
  const expected = (error) =>
    Object.hasOwn(expectedProbeErrors, fixture.identity) &&
    error?.message === expectedProbeErrors[fixture.identity];
  const record = (type, detail = {}, critical = false) => {
    const event = { ...captureTime(), fixture: fixture.id, type, ...detail };
    if (windowsCapture.events.length < 8192) windowsCapture.events.push(event);
    else windowsCapture.overflow.lifecycle++;
    if (critical) {
      if (windowsCapture.critical.length < 128) windowsCapture.critical.push(event);
      else windowsCapture.overflow.critical++;
    }
  };
  const captureResources = async () => {
    const result = {
      ...captureTime(),
      freeMemory: freemem(),
      totalMemory: totalmem(),
      nodeMemory: process.memoryUsage(),
      nodeResources: process.resourceUsage(),
      activeResources: process.getActiveResourcesInfo(),
    };
    try {
      const cdp = await browser.newBrowserCDPSession();
      result.browserProcesses = await cdp.send("SystemInfo.getProcessInfo");
      await cdp.detach();
    } catch (error) {
      result.browserProcessError = captureError(error);
    }
    try {
      const command =
        process.platform === "win32"
          ? [
              "pwsh",
              [
                "-NoProfile",
                "-NonInteractive",
                "-Command",
                '$p=@(Get-Process | Where-Object { $_.ProcessName -match "chrome|chromium|node|playwright" } | Sort-Object Id | Select-Object -First 40 Id,ProcessName,WorkingSet64,PrivateMemorySize64,Handles,CPU); $tcp=@(Get-NetTCPConnection -ErrorAction SilentlyContinue); [pscustomobject]@{ processes=$p; tcpCount=$tcp.Count; tcpStates=@($tcp | Group-Object State | Select-Object Name,Count); dynamicTcpRange=(netsh int ipv4 show dynamicport tcp | Out-String) } | ConvertTo-Json -Depth 5 -Compress',
              ],
            ]
          : ["ps", ["-axo", "pid,ppid,rss,comm"]];
      const { stdout, stderr } = await promisify(execFile)(command[0], command[1], {
        timeout: 8000,
        maxBuffer: 256 * 1024,
        windowsHide: true,
      });
      result.osOutput = stdout.slice(0, 50000);
      result.osOutputTruncated = stdout.length > 50000;
      result.osProcesses =
        process.platform === "win32"
          ? JSON.parse(stdout)
          : stdout
              .split("\n")
              .filter((line) => /chrome|chromium|node|playwright/i.test(line))
              .slice(0, 40);
      if (stderr) result.osStderr = stderr.slice(0, 2000);
    } catch (error) {
      result.osResourceError = captureError(error);
    }
    result.completed = captureTime();
    return result;
  };
  const capture = (entry, phase, error) => {
    if (windowsCapture.firstFailure) return windowsCapture.firstFailure.pending;
    const state = {
      ...captureTime(),
      fixture: fixture.id,
      page: entry?.id ?? null,
      phase,
      error: captureError(error),
      gaps: [],
      frames: [],
    };
    const owner = { state, pending: null };
    windowsCapture.firstFailure = owner;
    const resources = captureResources();
    owner.pending = (async () => {
      try {
        if (entry && !entry.page.isClosed()) {
          const frames = entry.page.frames();
          if (frames.length > 4) state.gaps.push("Frame sample limited to four frames.");
          for (const [index, frame] of frames.slice(0, 4).entries()) {
            try {
              const snapshot = await frame.locator("html").evaluate(
                (html) => ({
                  utc: new Date().toISOString(),
                  url: location.href,
                  viewport: [innerWidth, innerHeight],
                  active: document.activeElement?.outerHTML.slice(0, 1000),
                  html: html.outerHTML.slice(0, 500000),
                  htmlTruncated: html.outerHTML.length > 500000,
                }),
                undefined,
                { timeout: 2500 },
              );
              const { html, ...details } = snapshot;
              state.frames.push(details);
              windowsCapture.buffers.push({ name: `failure-frame-${index}.html`, data: html });
            } catch (caught) {
              state.gaps.push(`frame ${index}: ${caught}`);
            }
          }
          try {
            const image = await entry.page.screenshot({ timeout: 2500 });
            if (image.length <= 8 * 1024 * 1024)
              windowsCapture.buffers.push({ name: "failure.png", data: image });
            else state.gaps.push("Screenshot exceeded the 8 MiB buffer bound.");
          } catch (caught) {
            state.gaps.push(`screenshot: ${caught}`);
          }
        } else state.gaps.push("No live page available before cleanup.");
        state.resources = await resources;
      } catch (caught) {
        state.gaps.push(`collection: ${caught}`);
        await resources.catch(() => {});
      }
      state.completed = captureTime();
    })();
    return owner.pending;
  };
  record("fixture-created");
  return {
    page(page) {
      const entry = { page, id: fixture.pages++ };
      pages.push(entry);
      record("listeners-ready", { page: entry.id, url: page.url() });
      page.on("console", (message) => {
        if (!["warning", "error"].includes(message.type())) return;
        const text = message.text();
        record(
          "console",
          {
            page: entry.id,
            level: message.type(),
            text: text.slice(0, 4096),
            truncated: text.length > 4096,
          },
          true,
        );
      });
      page.on("pageerror", (error) =>
        record(
          "pageerror",
          {
            page: entry.id,
            error: captureError(error),
            expected:
              Object.hasOwn(expectedProbeErrors, fixture.identity) &&
              error.message ===
                expectedProbeErrors[fixture.identity].replace("Browser page error: ", ""),
          },
          true,
        ),
      );
      page.on("request", (request) => {
        if (request.isNavigationRequest())
          record("navigation-request", { page: entry.id, url: request.url().slice(0, 2048) });
      });
      page.on("requestfailed", (request) => {
        const failed = request.failure();
        const failure = {
          page: entry.id,
          url: request.url().slice(0, 2048),
          failure: failed
            ? {
                errorText: failed.errorText.slice(0, 4096),
                truncated: failed.errorText.length > 4096,
              }
            : null,
        };
        record("requestfailed", failure, true);
        if (request.isNavigationRequest() && !fixture.cleanupStarted)
          void capture(entry, "navigation-request-failed", new Error(JSON.stringify(failure)));
      });
      page.on("framenavigated", (frame) =>
        record("framenavigated", {
          page: entry.id,
          url: frame.url().slice(0, 2048),
        }),
      );
      page.on("framedetached", (frame) =>
        record("framedetached", {
          page: entry.id,
          url: frame.url().slice(0, 2048),
        }),
      );
      page.on("crash", () => record("crash", { page: entry.id }, true));
      page.on("close", () => record("close", { page: entry.id }));
    },
    async failure(error) {
      fixture.failure = { ...captureTime(), error: captureError(error), expected: expected(error) };
      record("callback-failed", fixture.failure, true);
      if (!expected(error)) {
        try {
          await capture(
            pages.findLast((entry) => !entry.page.isClosed()) ?? pages.at(-1),
            "callback-failed",
            error,
          );
        } catch (caught) {
          windowsCapture.gaps.push(String(caught));
        }
      }
    },
    async cleanupStart(owners = []) {
      try {
        await windowsCapture.firstFailure?.pending;
      } catch (error) {
        windowsCapture.gaps.push(String(error));
      }
      fixture.cleanupStarted = captureTime();
      fixture.cleanupOwners = owners;
      record("cleanup-started", { owners });
    },
    cleanup(results) {
      fixture.cleanup = {
        ...captureTime(),
        results: results.map((result, index) => ({
          owner: fixture.cleanupOwners?.[index] ?? `cleanup-${index}`,
          status: result.status,
          error: result.status === "rejected" ? captureError(result.reason) : null,
        })),
      };
      record("cleanup-completed", fixture.cleanup);
    },
  };
}
