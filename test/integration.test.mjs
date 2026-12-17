import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdir, readFile, writeFile, rm, symlink, realpath, rename } from "node:fs/promises";
import { basename, join } from "node:path";
import { chromium, firefox, webkit } from "playwright";
import { parse as parseYaml } from "yaml";
import test, { after } from "node:test";
import { createOpenSpecService, runOpenSpec } from "../service/main.js";
import { fixtureChange, isolateHome, withProjects } from "./helpers/openspec.mjs";
import { launchLoopbackBrowser } from "./helpers/loopback-browser.mjs";
import releaseFeatures from "../src/release-features.json" with { type: "json" };

after(await isolateHome());

const browserName = process.env.OPENSPEC_TEST_BROWSER ?? "chromium";
const browserType = { chromium, firefox, webkit }[browserName];
if (!browserType) throw new Error(`Unsupported OPENSPEC_TEST_BROWSER: ${browserName}`);

async function listen(server) {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${server.address().port}`;
}

for (const shared of [false, true])
  test(`compiled panel reads and creates through the real ${shared ? "shared" : "local"} service and temporary OpenSpec project, including read-only Project and release-gated Work Status integration`, async (t) => {
    await withProjects(async (directory, main) => {
      if (shared) {
        await rm(join(directory, "openspec"), { recursive: true });
        await symlink(join(main, "openspec"), join(directory, "openspec"), "dir");
      }
      const change = "integration-change";
      await fixtureChange(
        directory,
        change,
        "# Integration proposal content\n\nA **real** planning document.\n\n```mermaid\nflowchart LR\n Read --> Plan --> Apply\n```\n",
      );
      const archivedName = "2026-11-27-archived-fixture";
      await fixtureChange(directory, "archived-fixture", "Archived integration goal");
      const archiveRoot = join(directory, "openspec", "changes", "archive");
      await mkdir(archiveRoot, { recursive: true });
      await rename(
        join(directory, "openspec", "changes", "archived-fixture"),
        join(archiveRoot, archivedName),
      );
      await writeFile(
        join(archiveRoot, archivedName, "tasks.md"),
        "# Tasks\n\n- [x] 1.1 Recorded archive task\n",
      );
      const changeDir = join(directory, "openspec", "changes", change);
      const firstSpec = join("specs", "first", "spec.md");
      const secondSpec = join("specs", "second", "spec.md");
      const metadataPath = join(changeDir, ".openspec.yaml");
      const metadata = await readFile(metadataPath, "utf8");
      const setAreas = (areas) =>
        writeFile(metadataPath, metadata + `\naffected_areas: ${JSON.stringify(areas)}\n`);
      await setAreas(["auth", "api", "auth"]);
      await writeFile(
        join(changeDir, "tasks.md"),
        "# Tasks\n\n## Delivery\n\n- [ ] 1.1 Review integrated view\n      Keep a continuation in the source.\n",
      );
      for (const name of ["first", "second"]) {
        const path = join(changeDir, "specs", name);
        await mkdir(path, { recursive: true });
        await writeFile(join(path, "spec.md"), `# ${name} integration document\n`);
      }
      await writeFile(join(changeDir, "design.md"), "# Integration design\n");
      const mainSpec = join(directory, "openspec", "specs", "existing", "spec.md");
      await mkdir(join(directory, "openspec", "specs", "existing"), { recursive: true });
      await writeFile(mainSpec, "# Existing main spec\n");
      const implementation = join(directory, "implementation.ts");
      await writeFile(implementation, "export const kept = true;\n");
      const configPath = join(directory, "openspec", "config.yaml");
      const fallbackConfigPath = join(directory, "openspec", "config.yml");
      await rm(configPath, { force: true });
      const fallbackConfig = "schema: spec-driven\n";
      await writeFile(fallbackConfigPath, fallbackConfig);
      const cliCalls = [];
      let profile = "custom";
      let profileWorkflows = ["propose", "explore", "apply", "update", "verify", "archive"];
      let cliTasks = [];
      let livePage;
      const service = createOpenSpecService(
        "integration-token",
        async (cwd, args, remaining, options) => {
          cliCalls.push(args[0]);
          // Pin board actions independently of the developer's profile; service tests use real config.
          if (args[0] === "config" && args[1] === "set") {
            if (args[2] === "workflows") profileWorkflows = JSON.parse(args[3]);
            if (args[2] === "profile") profile = args[3];
            return { ok: true, value: {} };
          }
          if (args[0] === "config")
            return {
              ok: true,
              value: {
                profile,
                workflows: profileWorkflows,
              },
            };
          const result = await runOpenSpec(cwd, args, remaining, options);
          if (result.ok && args[0] === "instructions" && args[1] === "apply")
            cliTasks = result.value.tasks;
          return result;
        },
        {
          notify: async (topic, data) => {
            if (!livePage) throw new Error("Integration host is not ready for service events.");
            await livePage.evaluate(({ topic, data }) => window.__serviceEvent(topic, data), {
              topic,
              data,
            });
          },
        },
      );
      let host;
      let browser;
      const errors = [];
      try {
        const serviceUrl = await listen(service);
        const [index, panel] = await Promise.all([
          readFile(new URL("../panel/index.html", import.meta.url)),
          readFile(new URL("../panel/main.js", import.meta.url)),
        ]);
        const ready = {
          directory,
          session: { id: "integration-session", title: "Integration" },
          surface: "panel",
          locale: "en-AU",
          connection: { connected: true, account: "" },
          settings: {},
          item: null,
          features: { deviceStorage: true, popovers: true },
          theme: {
            mode: "dark",
            tokens: {
              background: "#15191c",
              foreground: "#e3e7ea",
              elevated: "#1d2226",
              border: "#30363c",
              muted: "#a0a9b1",
              focus: "#75b6a0",
            },
          },
        };
        const html = `<!doctype html><script>
       const ready = ${JSON.stringify(ready)};
       window.__requests = [];
       window.__completed = [];
       window.__hostRequests = [];
        const storage = new Map();
         const guests = new Set();
         const subscriptions = new Set();
        let popover = null;
        const retiredPopovers = new Set();
       window.__serviceEvent = (topic, data) => {
         for (const guest of guests) guest.postMessage({ channel: "openchamber.sdk", v: 1, type: "service-event", payload: { topic, data } }, "*");
       };
       const workspace = query => query.kind === "projects"
         ? { kind: "projects", state: "ready", projects: [{ id: "integration-project", name: "Integration", directory: ready.directory }] }
         : query.kind === "worktrees"
           ? { kind: "worktrees", state: "ready", projectId: query.projectId, worktrees: [] }
           : { kind: "sessions", state: "ready", projectId: query.projectId, coverage: [{ directory: ready.directory, state: "ready" }],
               sessions: [{ id: ready.session.id, title: ready.session.title, projectId: query.projectId, directory: ready.directory,
                  parentId: null, createdAt: 1, updatedAt: 1, archivedAt: null, worktree: null, activity: "idle", outcome: null, items: window.__items ?? [] }] };
       addEventListener("message", async (event) => {
         const message = event.data;
          if (!message || message.channel !== "openchamber.sdk" || message.v !== 1) return;
           if (!event.source && ["popover-anchor", "popover-close"].includes(message.type) && retiredPopovers.has(message.payload.id)) return;
           if (!event.source && ["hello", "resize"].includes(message.type) && retiredPopovers.size) return;
           // A detached status frame's queued unsubscribe can arrive without a reply target.
           if (!event.source && message.type === "workspace-unsubscribe" && subscriptions.delete(message.payload.subscriptionId)) return;
         const reply = (payload) => event.source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id, ok: true, payload }, "*");
          if (message.type === "hello") {
           guests.add(event.source);
           const frame = [...document.querySelectorAll("iframe")].find(frame => frame.contentWindow === event.source);
            event.source.postMessage({ channel: "openchamber.sdk", v: 1, type: "ready", payload: {
              ...ready,
              ...(frame === popover?.frame
                ? { surface: "popover", popover: popover.content }
                : { surface: frame?.title === "OpenSpec integration status" ? "status" : "panel" })
           } }, "*"); return;
         }
         if (message.type !== "service-request") window.__hostRequests.push({ type: message.type, payload: message.payload });
         if (message.type === "storage") {
           const { op, value } = message.payload;
           const prefix = (message.payload.scope ?? "instance") + ":";
           const key = prefix + message.payload.key;
           if (op === "get") reply(storage.has(key) ? { storage: true, op, found: true, value: storage.get(key) } : { storage: true, op, found: false });
           else if (op === "keys") reply({ storage: true, op, keys: [...storage.keys()].filter(key => key.startsWith(prefix)).map(key => key.slice(prefix.length)).sort() });
           else { if (op === "set") storage.set(key, value); else storage.delete(key); reply({ storage: true, op }); }
           return;
         }
         if (message.type === "workspace-read") { reply(workspace(message.payload)); return; }
          if (message.type === "workspace-subscribe") {
            subscriptions.add(message.payload.subscriptionId);
           reply();
           event.source.postMessage({ channel: "openchamber.sdk", v: 1, type: "workspace", payload: {
             subscriptionId: message.payload.subscriptionId, snapshot: workspace(message.payload.query)
           } }, "*");
           return;
         }
           if (message.type === "workspace-unsubscribe") {
             subscriptions.delete(message.payload.subscriptionId);
             reply(); return;
           }
          if (message.type === "popover-open") {
            const frame = document.createElement("iframe");
            frame.title = "OpenSpec integration menu";
            frame.src = "/panel/index.html";
            frame.setAttribute("sandbox", "allow-scripts");
            frame.style.cssText = "position:fixed;inset:0 0 auto auto;height:220px";
            frame.style.width = message.payload.width + "px";
            const { id, data } = message.payload;
            popover = { frame, owner: event.source, content: { id, data } };
            document.body.append(frame);
            reply(); return;
          }
          if (message.type === "popover-close") {
            reply();
            if (popover && popover.content.id === message.payload.id) {
              const { frame, owner, content } = popover;
              popover = null;
              retiredPopovers.add(content.id);
              guests.delete(frame.contentWindow);
              frame.remove();
              owner.postMessage({ channel: "openchamber.sdk", v: 1, type: "popover-closed",
                payload: { id: content.id, reason: message.payload.reason ?? "closed" } }, "*");
            }
            return;
          }
          if (message.type === "popover-anchor") { reply(); return; }
         if (message.type === "resize") {
           const frame = [...document.querySelectorAll("iframe")].find(frame => frame.contentWindow === event.source);
           if (frame) frame.style.height = Math.max(24, Math.min(480, message.payload.height)) + "px";
           reply(); return;
         }
         if (["attach", "open-session", "open-surface", "clipboard-write"].includes(message.type)) {
           reply(); return;
         }
        if (message.type === "service-request") {
          window.__requests.push({ path: message.payload.path, body: JSON.parse(message.payload.body) });
          try {
            const response = await fetch("/service" + message.payload.path, { method: "POST", headers: { "content-type": "application/json" }, body: message.payload.body });
             const body = await response.text();
             window.__completed.push(message.payload.path);
             reply({ status: response.status, body });
          } catch (error) { event.source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id, ok: false, error: { code: "NETWORK", message: String(error) } }, "*"); }
          return;
        }
       if (message.type === "compose") { (window.__compositions ||= []).push(message.payload); window.__compose = message.payload; reply(); return; }
        if (message.type === "toast") reply(undefined);
      });
    </script><style>iframe{width:100%;height:100vh;border:0}</style><iframe src="/panel/index.html" title="OpenSpec integration panel"></iframe>`;
        host = createServer(async (request, response) => {
          const path = new URL(request.url, "http://127.0.0.1").pathname;
          if (path.startsWith("/service/")) {
            const chunks = [];
            for await (const chunk of request) chunks.push(chunk);
            const forwarded = await fetch(serviceUrl + path.slice("/service".length), {
              method: "POST",
              headers: {
                authorization: "Bearer integration-token",
                "content-type": "application/json",
              },
              body: Buffer.concat(chunks),
            });
            response.writeHead(forwarded.status, { "content-type": "application/json" });
            response.end(Buffer.from(await forwarded.arrayBuffer()));
          } else if (path === "/panel/main.js") {
            response.setHeader("content-type", "text/javascript");
            response.end(panel);
          } else if (path === "/panel/status.html" || path === "/panel/status.js") {
            response.setHeader(
              "content-type",
              path.endsWith(".js") ? "text/javascript" : "text/html",
            );
            response.end(await readFile(new URL(".." + path, import.meta.url)));
          } else {
            response.setHeader("content-type", "text/html");
            response.end(path === "/panel/index.html" ? index : html);
          }
        });
        const hostUrl = await listen(host);
        browser = await launchLoopbackBrowser(browserType);
        const page = await browser.newPage();
        livePage = page;
        page.on("pageerror", (error) => errors.push(error.message));
        await rename(join(directory, "openspec"), join(directory, ".openspec-saved"));
        await page.goto(hostUrl, { waitUntil: "networkidle" });
        const panelFrame = page.frameLocator('iframe[title="OpenSpec integration panel"]');
        await panelFrame.getByRole("alert").filter({ hasText: "OpenSpec is not set up" }).waitFor();
        await panelFrame.getByRole("button", { name: "Settings", exact: true }).click();
        await panelFrame.getByRole("button", { name: "Set up OpenSpec", exact: true }).waitFor();
        assert.equal(await page.evaluate(() => __requests.some((r) => r.path === "/setup")), false);
        await panelFrame.getByRole("button", { name: "Close settings", exact: true }).click();
        await page.evaluate(() => {
          __requests.length = 0;
          __hostRequests.length = 0;
        });
        cliCalls.length = 0;
        await rename(join(directory, ".openspec-saved"), join(directory, "openspec"));
        await panelFrame.getByRole("button", { name: "Refresh", exact: true }).click();
        await panelFrame.getByRole("button", { name: change }).waitFor({ timeout: 30000 });
        assert.equal(
          await panelFrame.getByRole("button", { name: /Archived/ }).count(),
          1,
          "the compiled board exposes the archived section",
        );
        assert.deepEqual(
          await panelFrame
            .locator(".change-card .affected-areas .area-label .oc-sdk-badge")
            .allTextContents(),
          ["auth", "api", "auth"],
        );
        await panelFrame.getByRole("button", { name: change }).click();
        assert.deepEqual(
          await panelFrame
            .locator(".detail .metadata-chips button")
            .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
          ["auth", "api", "auth"],
        );
        await panelFrame
          .getByRole("heading", { name: "Integration proposal content" })
          .waitFor({ timeout: 30000 });
        assert.equal(
          await panelFrame.locator(".document-content pre code").textContent(),
          "flowchart LR\n Read --> Plan --> Apply",
        );
        assert.equal(await panelFrame.locator(".document-content svg").count(), 0);
        assert.equal(await panelFrame.locator(".document-content strong").textContent(), "real");
        await page.waitForFunction(() =>
          window.__requests.some((item) => item.body?.selector === "design.md"),
        );
        await panelFrame.getByRole("tab", { name: /Design · Written/ }).click();
        await panelFrame.getByRole("heading", { name: "Integration design" }).waitFor();
        const initial = await page.evaluate(() => window.__requests.map((item) => item.path));
        for (const path of ["/changes", "/summaries", "/archived", "/project/skills"])
          assert.equal(initial.filter((item) => item === path).length, 1);
        assert.ok(initial.indexOf("/changes") < initial.indexOf("/summaries"));
        assert.equal(initial.filter((path) => path === "/document").length, 4);
        assert.equal(initial.filter((path) => path === "/tasks").length, 1);
        assert.equal(initial.filter((path) => path === "/board-request/claim").length, 1);
        assert.equal(
          cliCalls.length,
          11,
          "board uses 5 processes including profile plus 1 scoped mailbox claim; detail uses 1 + 4 documents",
        );
        assert.equal(cliCalls.filter((command) => command === "config").length, 1);
        assert.equal(cliCalls.filter((command) => command === "instructions").length, 1);
        assert.equal(cliCalls.filter((command) => command === "context").length, 2);
        assert.equal(
          await page.evaluate(
            () =>
              window.__requests.filter(
                (item) => item.path === "/document" && item.body.selector === "proposal.md",
              ).length,
          ),
          1,
        );
        await panelFrame.getByRole("tab", { name: /Tasks · Written/ }).click();
        await panelFrame
          .locator(".task-row")
          .filter({ hasText: "1.1 Review integrated view" })
          .waitFor();
        assert.equal(cliTasks.length, 1);
        assert.deepEqual(
          await panelFrame.locator(".task-row .task-title").allTextContents(),
          cliTasks.map((task) => task.description),
        );
        assert.equal(await panelFrame.locator(".task-row details").count(), 0);
        assert.equal(
          await panelFrame
            .getByRole("tab", { name: /Tasks · Written/ })
            .getAttribute("aria-selected"),
          "true",
        );
        await panelFrame.getByRole("tab", { name: /Specs · Written/ }).click();
        await page.waitForFunction(
          () =>
            window.__requests.filter(
              (item) => item.path === "/document" && item.body.artifactId === "specs",
            ).length === 2,
        );
        await panelFrame.locator(".detail-content details summary").getByText(firstSpec).click();
        await panelFrame.getByRole("heading", { name: "first integration document" }).waitFor();
        assert.deepEqual(
          await page.evaluate(() => window.__requests.map((item) => item.path)),
          initial,
        );
        await panelFrame.locator(".detail-content details summary").getByText(secondSpec).click();
        await panelFrame.getByRole("heading", { name: "second integration document" }).waitFor();
        await panelFrame.locator(".detail-content details summary").getByText(firstSpec).click();
        await panelFrame.getByRole("heading", { name: "first integration document" }).waitFor();
        const warmReads = await page.evaluate(
          (selector) =>
            window.__requests.filter(
              (item) => item.path === "/document" && item.body.selector === selector,
            ).length,
          firstSpec,
        );
        assert.ok(warmReads <= 1);
        const listingsBeforeEdit = await page.evaluate(
          () => window.__requests.filter(({ path }) => path === "/changes").length,
        );
        const editedGoal = "Updated from the compiled panel";
        await panelFrame.getByRole("textbox", { name: "Goal", exact: true }).click();
        const goalEditor = panelFrame
          .locator(".detail-metadata")
          .getByRole("textbox", { name: "Goal", exact: true });
        await goalEditor.fill(editedGoal);
        await goalEditor.press("Enter");
        await page.waitForFunction(
          (goal) =>
            document
              .querySelector("iframe")
              .contentDocument.querySelector('textarea[aria-label="Goal"]').value === goal,
          editedGoal,
        );
        assert.equal(parseYaml(await readFile(metadataPath, "utf8")).goal, editedGoal);
        assert.equal(
          await page.evaluate(
            () => window.__requests.filter(({ path }) => path === "/changes").length,
          ),
          listingsBeforeEdit,
          "metadata editing must not reload the board",
        );
        await panelFrame.getByRole("textbox", { name: "Add label", exact: true }).focus();
        const labelEditor = panelFrame
          .locator(".detail-metadata")
          .getByRole("textbox", { name: "Add label", exact: true });
        for (const label of ["Billing work", "Équipe", "<billing>"]) {
          await labelEditor.fill(label);
          await labelEditor.press("Enter");
        }
        await panelFrame.getByRole("tab", { name: /Design · Written/ }).click();
        const editedLabels = ["auth", "api", "billing work", "équipe", "<billing>"];
        await page.waitForFunction((labels) => {
          const frame = document.querySelector("iframe").contentDocument;
          const rendered = [...frame.querySelectorAll(".detail .metadata-chips button")].map(
            (badge) => badge.getAttribute("aria-label").slice(7),
          );
          return JSON.stringify(rendered) === JSON.stringify(labels);
        }, editedLabels);
        assert.deepEqual(
          parseYaml(await readFile(metadataPath, "utf8")).affected_areas,
          editedLabels,
        );
        assert.equal(
          await page.evaluate(
            () => window.__requests.filter(({ path }) => path === "/changes").length,
          ),
          listingsBeforeEdit,
        );
        await panelFrame.getByRole("tab", { name: /Specs · Written/ }).click();
        const firstSummary = panelFrame
          .locator(".detail-content details summary")
          .getByText(firstSpec);
        if (!(await firstSummary.evaluate((element) => element.closest("details").open)))
          await firstSummary.click();
        await panelFrame.getByRole("heading", { name: "first integration document" }).waitFor();
        await writeFile(
          join(changeDir, "specs", "first", "spec.md"),
          "# Edited integration document\n",
        );
        await page.evaluate(() =>
          document
            .querySelector("iframe")
            .contentDocument.dispatchEvent(new Event("visibilitychange")),
        );
        assert.equal(
          await panelFrame.getByRole("heading", { name: "Edited integration document" }).count(),
          0,
        );
        await panelFrame.getByRole("heading", { name: "first integration document" }).waitFor();
        await panelFrame.getByRole("tab", { name: /Tasks · Written/ }).click();
        await writeFile(
          join(changeDir, "tasks.md"),
          "# Tasks\n\n## Delivery\n\n- [x] 1.1 Review integrated view\n      Updated source continuation.\n",
        );
        assert.equal(
          await panelFrame
            .locator(".detail")
            .getByText("1 of 1 tasks complete", { exact: true })
            .count(),
          0,
        );
        await setAreas(["panel", "service"]);
        assert.deepEqual(
          await panelFrame
            .locator(".detail .metadata-chips button")
            .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
          editedLabels,
        );
        await panelFrame.getByRole("button", { name: "Back to changes" }).click();
        await panelFrame.getByRole("button", { name: "Refresh", exact: true }).click();
        await panelFrame
          .getByText("1 of 1 tasks complete", { exact: true })
          .first()
          .waitFor({ timeout: 30000 });
        await panelFrame.getByRole("button", { name: change }).click();
        assert.deepEqual(
          await panelFrame
            .locator(".detail .metadata-chips button")
            .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
          ["panel", "service"],
        );
        await panelFrame.getByRole("tab", { name: /Tasks · Written/ }).click();
        await panelFrame
          .locator(".task-row.done")
          .filter({ hasText: "1.1 Review integrated view" })
          .waitFor();
        assert.equal(cliTasks.length, 1);
        assert.deepEqual(
          await panelFrame.locator(".task-row .task-title").allTextContents(),
          cliTasks.map((task) => task.description),
        );
        assert.equal(await panelFrame.locator(".task-row.done").count(), 1);
        await panelFrame.getByRole("tab", { name: /Specs · Written/ }).click();
        await panelFrame.locator(".detail-content details summary").getByText(firstSpec).click();
        await panelFrame
          .getByRole("heading", { name: "Edited integration document" })
          .waitFor({ timeout: 30000 });
        await setAreas([]);
        await panelFrame.getByRole("button", { name: "Refresh", exact: true }).click();
        await panelFrame
          .locator(".detail .metadata-chips button")
          .first()
          .waitFor({ state: "hidden", timeout: 30000 });
        assert.equal(await panelFrame.locator(".detail .metadata-chips button").count(), 0);
        await panelFrame.getByRole("button", { name: "Back to changes" }).click();
        await panelFrame.getByRole("heading", { name: "Complete 1" }).waitFor({ timeout: 30000 });
        const completedCard = panelFrame.locator(".change-card").filter({ hasText: change });
        assert.equal(await completedCard.locator(".affected-areas").isVisible(), false);
        await completedCard.getByRole("button", { name: "Archive", exact: true }).click();
        await page.waitForFunction(() =>
          window.__compose?.text?.startsWith(
            "Use your skill tool to load and invoke the openspec-archive-change skill for ",
          ),
        );
        await completedCard.getByRole("button", { name: "More", exact: true }).click();
        await page
          .frameLocator('iframe[title="OpenSpec integration menu"]')
          .getByRole("menuitem", { name: "Verify in current chat", exact: true })
          .click();
        await page.waitForFunction(() =>
          window.__compose?.text?.startsWith(
            "Use your skill tool to load and invoke the openspec-verify-change skill for ",
          ),
        );
        assert.deepEqual(await page.evaluate(() => window.__compositions.map(({ mode }) => mode)), [
          "replace",
          "replace",
        ]);
        assert.equal(
          await page.evaluate(() => window.__requests.some((item) => item.path === "/archive")),
          false,
        );
        const attachmentsBeforeProject = await page.evaluate(
          () => window.__hostRequests.filter(({ type }) => type === "attach").length,
        );
        await panelFrame.getByRole("button", { name: "Project and specs", exact: true }).click();
        await panelFrame.getByRole("tab", { name: "Config", exact: true }).waitFor();
        assert.equal(
          await panelFrame
            .getByRole("textbox", { name: "Planning root", exact: true })
            .inputValue(),
          await realpath(join(directory, "openspec")),
        );
        await panelFrame.locator(".project-page pre").filter({ hasText: fallbackConfig }).waitFor();
        await page.waitForFunction(
          () => __completed.filter((path) => path === "/project/skills-check").length === 1,
        );
        assert.equal(cliCalls.filter((command) => command === "update").length, 1);
        const listingsOnProject = await page.evaluate(
          () => __requests.filter((r) => r.path === "/changes").length,
        );
        await panelFrame.getByRole("button", { name: "Back to changes", exact: true }).click();
        await panelFrame.getByRole("button", { name: "Project and specs", exact: true }).click();
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "/project/skills-check").length,
          ),
          1,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          listingsOnProject,
        );
        const skillsBeforeSync = await page.evaluate(
          () => __requests.filter((r) => r.path === "/project/skills").length,
        );
        const configBeforeSync = cliCalls.filter((command) => command === "config").length;
        const sync = panelFrame
          .locator(".project-notices")
          .getByRole("button", { name: "Sync", exact: true });
        assert.equal(
          await sync.count(),
          1,
          "missing skills offer Sync even when the CLI dry run is empty",
        );
        await sync.click();
        await page.waitForFunction(
          (before) =>
            __completed.filter((path) => path === "/project/skills").length === before + 1,
          skillsBeforeSync,
        );
        await sync.locator(":scope:not(:disabled)").waitFor();
        assert.equal(
          cliCalls.filter((command) => command === "config").length - configBeforeSync,
          2,
          "Sync verifies with a fresh config/skills read, then refreshes the panel's skills",
        );
        assert.equal(cliCalls.filter((command) => command === "init").length, 0);
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          listingsOnProject,
        );
        assert.equal(
          await page.evaluate(() =>
            __hostRequests.some(
              (r) =>
                r.type === "toast" &&
                r.payload.message.includes("no tools or skills are configured"),
            ),
          ),
          true,
        );
        await panelFrame.getByRole("button", { name: "Back to changes", exact: true }).click();
        await panelFrame.getByRole("button", { name: "Settings", exact: true }).click();
        const settings = panelFrame.getByRole("dialog", { name: "Settings", exact: true });
        // Locked core stays checked while the fresh profile read is pending.
        await settings
          .getByRole("checkbox", { name: "Verify change", exact: true })
          .locator(":scope:not(:disabled)")
          .waitFor();
        const syncCheckbox = settings.getByRole("checkbox", { name: "Sync specs", exact: true });
        assert.equal(await syncCheckbox.getAttribute("aria-checked"), "true");
        assert.equal(await syncCheckbox.isDisabled(), true);
        assert.equal(
          await settings.getByRole("button", { name: "Set up OpenSpec", exact: true }).count(),
          0,
        );
        const apply = settings.getByRole("button", { name: "Apply", exact: true });
        assert.equal(
          await apply.isEnabled(),
          true,
          "the saved external custom profile omits locked Sync",
        );
        await apply.click();
        await apply.locator(':scope[aria-busy="false"]').waitFor();
        assert.ok(profileWorkflows.includes("sync"));
        assert.equal(
          await page.evaluate(() =>
            __hostRequests.some(
              (r) =>
                r.type === "toast" &&
                r.payload.message.startsWith(
                  "Workflows saved, but skills were not fully installed",
                ),
            ),
          ),
          true,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          listingsOnProject,
        );
        assert.equal(cliCalls.filter((command) => command === "init").length, 0);
        await settings.getByRole("button", { name: "Close settings", exact: true }).click();
        await panelFrame.getByRole("button", { name: "Project and specs", exact: true }).click();
        await t.test(
          "disabled Project authoring leaves read-only documents without controls",
          {
            skip: releaseFeatures.projectAuthoring && "Project authoring is enabled",
          },
          async () => {
            assert.equal(await panelFrame.locator(".project-page .workflow-button").count(), 0);
          },
        );
        await panelFrame.getByRole("tab", { name: /^Specs/ }).click();
        await panelFrame.locator("details summary").filter({ hasText: "existing" }).click();
        await panelFrame.getByRole("heading", { name: "Existing main spec" }).waitFor();
        assert.equal(await readFile(fallbackConfigPath, "utf8"), fallbackConfig);
        assert.equal(await readFile(mainSpec, "utf8"), "# Existing main spec\n");
        await rm(fallbackConfigPath);
        await panelFrame.getByRole("button", { name: "Refresh", exact: true }).click();
        await panelFrame.getByRole("tab", { name: "Config", exact: true }).click();
        await panelFrame.getByText("No config yet", { exact: true }).waitFor();
        await assert.rejects(readFile(configPath), { code: "ENOENT" });
        await assert.rejects(readFile(fallbackConfigPath), { code: "ENOENT" });
        await writeFile(fallbackConfigPath, fallbackConfig);
        const primaryConfig = "schema: spec-driven\ncontext: External config creation\n";
        await writeFile(configPath, primaryConfig);
        await panelFrame
          .locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]')
          .waitFor({ state: "attached" });
        await panelFrame.getByRole("button", { name: "Refresh", exact: true }).click();
        await panelFrame
          .locator(".project-page pre")
          .filter({ hasText: "External config creation" })
          .waitFor();
        assert.equal(await readFile(configPath, "utf8"), primaryConfig);
        assert.equal(await readFile(fallbackConfigPath, "utf8"), fallbackConfig);
        assert.equal(await readFile(mainSpec, "utf8"), "# Existing main spec\n");
        assert.equal(
          await page.evaluate(() =>
            window.__hostRequests.some(
              ({ type, payload }) =>
                ["start-session", "file-write", "generate"].includes(type) ||
                (type === "prompt" && payload.send === true),
            ),
          ),
          false,
        );
        assert.equal(
          await page.evaluate(
            () => window.__hostRequests.filter(({ type }) => type === "attach").length,
          ),
          attachmentsBeforeProject,
        );
        await panelFrame.getByRole("button", { name: "Back to changes" }).click();
        await panelFrame.getByRole("button", { name: "New change" }).click();
        await panelFrame.getByLabel("Change name", { exact: true }).fill("created-in-fixture");
        await panelFrame
          .getByRole("dialog")
          .getByLabel("Goal", { exact: true })
          .fill("Fixture creation goal");
        await panelFrame.getByRole("button", { name: "Create", exact: true }).click();
        await panelFrame
          .getByRole("button", { name: "created-in-fixture" })
          .waitFor({ timeout: 30000 });
        await panelFrame
          .locator(".change-card")
          .filter({ hasText: "created-in-fixture" })
          .getByRole("button", { name: "Propose", exact: true })
          .click();
        await page.waitForFunction(() => window.__compose?.text?.includes("created-in-fixture"));
        assert.equal(await page.evaluate(() => window.__compose.mode), "replace");
        assert.match(
          await page.evaluate(() => window.__compose.text),
          /^Use your skill tool to load and invoke the openspec-propose skill for OpenSpec change "created-in-fixture" \(existing change\)\.\nGoal: Fixture creation goal\n\nInspect/,
        );
        await panelFrame.getByRole("button", { name: "created-in-fixture" }).click();
        await panelFrame.getByRole("button", { name: "Delete change" }).click();
        const confirm = panelFrame.getByRole("dialog", { name: /Delete created-in-fixture/ });
        await confirm.getByRole("button", { name: "Delete" }).click();
        await panelFrame
          .getByRole("button", { name: "created-in-fixture" })
          .waitFor({ state: "hidden", timeout: 30000 });
        await panelFrame.getByRole("button", { name: change }).waitFor({ timeout: 30000 });
        const afterDelete = await runOpenSpec(directory, ["list"]);
        assert.equal(afterDelete.ok, true);
        assert.deepEqual(
          afterDelete.value.changes.map((item) => item.name),
          [change],
        );
        assert.equal(await readFile(mainSpec, "utf8"), "# Existing main spec\n");
        assert.equal(await readFile(implementation, "utf8"), "export const kept = true;\n");
        assert.equal(
          await readFile(join(changeDir, "proposal.md"), "utf8").then((text) =>
            text.includes("Integration proposal"),
          ),
          true,
        );
        assert.deepEqual(errors, []);
        assert.equal(
          await page.evaluate(
            () => window.__requests.filter((item) => item.path === "/create").length,
          ),
          1,
        );
        assert.equal(
          await page.evaluate(
            () => window.__requests.filter((item) => item.path === "/delete").length,
          ),
          1,
        );
        await panelFrame.getByRole("button", { name: /Archived/ }).click();
        const archivedCard = panelFrame.locator(".change-card").filter({ hasText: archivedName });
        await archivedCard.getByRole("button", { name: archivedName, exact: true }).click();
        await panelFrame.getByRole("tab", { name: /^Proposal/ }).click();
        await panelFrame
          .locator(".document-content")
          .getByRole("heading", { name: "Proposal", exact: true })
          .waitFor();
        assert.match(
          (await panelFrame.locator(".document-content").allTextContents()).join("\n"),
          /Archived integration goal/,
        );
        assert.equal(await panelFrame.getByRole("button", { name: "Delete change" }).count(), 0);
        assert.equal(await panelFrame.getByRole("button", { name: "Edit goal" }).count(), 0);
        assert.equal(
          await panelFrame
            .getByRole("button", { name: /^(Propose|Explore|Apply|Update|Verify|Archive)$/ })
            .count(),
          0,
        );
        await panelFrame.getByRole("button", { name: "Back to changes" }).click();
        await t.test(
          "Work Status section and scoped board handoff",
          {
            skip: !releaseFeatures.workStatus && "Work Status is disabled",
          },
          async () => {
            const beforeSection = await page.evaluate(() => window.__requests.length);
            await page.evaluate(
              ({ change, directory, root, planning }) => {
                let hash = 0xcbf29ce484222325n;
                const identity = JSON.stringify([
                  "openspec-board",
                  directory,
                  root,
                  planning,
                  change,
                ]);
                for (const byte of new TextEncoder().encode(identity))
                  hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
                window.__items = [
                  {
                    id: `change:v1:${hash.toString(16).padStart(16, "0")}`,
                    data: { directory, root, planning, change, collection: "active" },
                  },
                ];
                const frame = document.createElement("iframe");
                frame.src = "/panel/status.html";
                frame.title = "OpenSpec integration status";
                document.body.append(frame);
              },
              await page.evaluate(
                ({ change, directory }) => {
                  const listing = window.__requests.find((item) => item.path === "/summaries").body;
                  return {
                    change,
                    directory,
                    root: listing.expectedRoot,
                    planning: listing.expectedPlanning,
                  };
                },
                { change, directory },
              ),
            );
            const section = page.frameLocator('iframe[title="OpenSpec integration status"]');
            await section.getByRole("progressbar", { name: "1 of 1 tasks complete" }).waitFor();
            const sectionReads = await page.evaluate(
              (start) => window.__requests.slice(start).map(({ path }) => path),
              beforeSection,
            );
            assert.equal(sectionReads.includes("/tasks"), false);
            assert.equal(sectionReads.filter((path) => path === "/summaries").length, 1);
            assert.equal(sectionReads.includes("/section/summary"), false);
            assert.equal(sectionReads.filter((path) => path === "/changes").length, 1);
            await section.getByRole("button", { name: change, exact: true }).click();
            await panelFrame.getByRole("button", { name: "Delete change", exact: true }).waitFor();
            await section.getByRole("button", { name: "New change", exact: true }).click();
            await panelFrame.getByLabel("Change name", { exact: true }).waitFor();
            await panelFrame.getByRole("button", { name: "Cancel", exact: true }).click();
            await page.locator('iframe[title="OpenSpec integration status"]').evaluate((frame) => {
              guests.delete(frame.contentWindow);
              frame.remove();
            });
          },
        );
        assert.equal(await page.locator('iframe[title="OpenSpec integration status"]').count(), 0);
        assert.equal(
          await page.evaluate(
            () => window.__requests.filter((item) => item.path === "/create").length,
          ),
          1,
        );
        assert.equal(
          await page.evaluate(() =>
            window.__hostRequests.some(({ type }) => type === "start-session"),
          ),
          false,
        );
        assert.deepEqual(errors, []);
        const counts = await page.evaluate(() =>
          Object.fromEntries(
            [...new Set(window.__requests.map((item) => item.path))].map((path) => [
              path,
              window.__requests.filter((item) => item.path === path).length,
            ]),
          ),
        );
        const commands = Object.fromEntries(
          [...new Set(cliCalls)].map((command) => [
            command,
            cliCalls.filter((item) => item === command).length,
          ]),
        );
        t.diagnostic(
          `Disposable integration requests: ${JSON.stringify(counts)}; CLI calls: ${cliCalls.length} ${JSON.stringify(commands)}.`,
        );
      } catch (error) {
        if (livePage && !livePage.isClosed()) {
          t.diagnostic(
            JSON.stringify({
              errors,
              requests: await livePage
                .evaluate(() => window.__requests.map(({ path }) => path))
                .catch(() => []),
              panel: await livePage
                .frameLocator('iframe[title="OpenSpec integration panel"]')
                .locator("body")
                .innerText({ timeout: 1000 })
                .then((text) => text.slice(0, 4000))
                .catch(() => "Frame unavailable"),
            }),
          );
        }
        throw error;
      } finally {
        const cleanup = await Promise.allSettled([
          ...(browser ? [browser.close()] : []),
          ...(host?.listening
            ? [
                new Promise((resolve, reject) =>
                  host.close((error) => (error ? reject(error) : resolve())),
                ),
              ]
            : []),
          ...(service.listening
            ? [
                new Promise((resolve, reject) =>
                  service.close((error) => (error ? reject(error) : resolve())),
                ),
              ]
            : []),
        ]);
        const failures = cleanup.filter((result) => result.status === "rejected");
        if (failures.length) throw new AggregateError(failures.map((result) => result.reason));
      }
    });
  });
