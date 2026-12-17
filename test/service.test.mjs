import assert from "node:assert/strict";
import { request as httpRequest, createServer } from "node:http";
import {
  chmod,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  realpath,
  rename,
  stat,
  rm,
  symlink,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import test, { after } from "node:test";
import fsPromises from "node:fs/promises";
import childProcess from "node:child_process";
import { parse as parseYaml } from "yaml";
import { parseManifestJson } from "@openchamber/sdk/schemas";
import {
  createOpenSpecService,
  runOpenSpec,
  resolveWindowsCommand,
  resolveOpenSpecLaunch,
} from "../service/main.js";
import {
  fixtureChange,
  isolateHome,
  runFixtureCommand,
  withProjects,
} from "./helpers/openspec.mjs";
import releaseFeatures from "../src/release-features.json" with { type: "json" };

after(await isolateHome());
const coreProfile = {
  name: "core",
  workflows: ["propose", "explore", "apply", "update", "sync", "archive"],
};
const tempDirectory = await realpath(tmpdir());

test("project config presence honours primary fallback and safe linked planning scopes", async () => {
  await withProjects(async (main, replacement) => {
    const checkout = await mkdtemp(join(tempDirectory, "openspec-config-checkout-"));
    await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
    try {
      const primary = join(main, "openspec", "config.yaml"),
        fallback = join(main, "openspec", "config.yml");
      await rm(primary);
      await withService(
        async (url) => {
          const post = async (path, body = {}) =>
            (
              await fetch(`${url}${path}`, {
                method: "POST",
                headers: { authorization: "Bearer test-token" },
                body: JSON.stringify({ directory: checkout, expectedRoot: checkout, ...body }),
              })
            ).json();
          const listing = await post("/changes");
          const scope = { expectedPlanning: listing.planning };
          assert.deepEqual(await post("/project/config", scope), {
            root: checkout,
            planning: listing.planning,
            config: null,
          });
          await writeFile(fallback, "schema: spec-driven\n");
          assert.equal((await post("/project/config", scope)).config, "config.yml");
          await writeFile(primary, "schema: spec-driven\n");
          await rm(fallback);
          await symlink(join(main, "missing"), fallback, "file");
          assert.equal(
            (await post("/project/config", scope)).config,
            "config.yaml",
            "valid primary must not inspect broken fallback",
          );
          await rm(primary);
          assert.equal((await post("/project/config", scope)).error.code, "BAD_CONFIG_PATH");
          await rm(fallback);
          for (const candidate of [primary, fallback]) {
            await mkdir(candidate);
            assert.equal((await post("/project/config", scope)).error.code, "BAD_CONFIG_PATH");
            await rm(candidate, { recursive: true });
            await writeFile(join(main, "outside.yaml"), "private");
            await symlink(join(main, "outside.yaml"), candidate, "file");
            assert.equal((await post("/project/config", scope)).error.code, "BAD_CONFIG_PATH");
            await rm(candidate);
          }
          await rm(join(checkout, "openspec"));
          await symlink(join(replacement, "openspec"), join(checkout, "openspec"), "dir");
          assert.equal((await post("/project/config", scope)).error.code, "PLANNING_CHANGED");
        },
        async (directory) => ({ ok: true, value: { root: { path: directory }, changes: [] } }),
      );
    } finally {
      await rm(checkout, { recursive: true, force: true });
    }
  });
});

test("project authoring skills extends discovery without losing core workflow skills", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-authoring-skills-"));
  const home = process.env.HOME,
    xdg = process.env.XDG_CONFIG_HOME;
  process.env.HOME = join(root, "home");
  process.env.XDG_CONFIG_HOME = join(root, "xdg");
  try {
    await withService(async (url) => {
      const read = async () =>
        (
          await fetch(`${url}/project/skills`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root }),
          })
        ).json();
      assert.deepEqual(await read(), { location: "none", skills: [], profile: coreProfile });
      for (const [base, skill] of [
        [join(root, ".opencode"), "openspec-create-config"],
        [join(process.env.HOME, ".agents"), "openspec-update-config"],
        [join(root, ".agents"), "openspec-propose"],
      ]) {
        await mkdir(join(base, "skills", skill), { recursive: true });
        await writeFile(join(base, "skills", skill, "SKILL.md"), "# Skill");
      }
      assert.deepEqual(await read(), {
        location: "both",
        skills: ["openspec-propose", "openspec-create-config", "openspec-update-config"],
        profile: coreProfile,
      });
      await rm(join(root, ".opencode"), { recursive: true });
      assert.equal((await read()).skills.includes("openspec-create-config"), false);
      assert.equal((await read()).skills.includes("openspec-update-config"), true);
      assert.equal((await read()).skills.includes("openspec-verify-change"), false);
    });
  } finally {
    if (home === undefined) delete process.env.HOME;
    else process.env.HOME = home;
    if (xdg === undefined) delete process.env.XDG_CONFIG_HOME;
    else process.env.XDG_CONFIG_HOME = xdg;
    await rm(root, { recursive: true, force: true });
  }
});

test("Work Status counts come from one real CLI listing without status or metadata reads", async () => {
  await withProjects(async (root) => {
    await fixtureChange(root, "tracked", "Tracked goal");
    await fixtureChange(root, "untracked", "Other goal");
    await writeFile(
      join(root, "openspec", "changes", "tracked", "tasks.md"),
      "- [x] Done\n- [ ] Pending\n",
    );
    const calls = [];
    await withService(
      async (url) => {
        const response = await fetch(`${url}/changes`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root }),
        });
        assert.equal(response.status, 200);
        const listing = await response.json();
        assert.equal(listing.root, root);
        assert.equal(typeof listing.planning, "string");
        assert.deepEqual(
          listing.changes.find((entry) => entry.id === "tracked"),
          { id: "tracked", completedTasks: 1, totalTasks: 2 },
        );
        assert.equal(listing.changes.length, 2);
        assert.deepEqual(calls, [["list"]]);
        assert.equal("goal" in listing.changes[0], false);
        assert.equal("artifacts" in listing.changes[0], false);
      },
      (directory, args, remaining, options) => {
        calls.push(args);
        return runOpenSpec(directory, args, remaining, options);
      },
    );
  });
});

test("retired section summary route rejects requests without invoking the CLI", async () => {
  const calls = [];
  await withService(
    async (url) => {
      for (const body of [
        { directory: "/tmp/absent" },
        {
          directory: "/tmp/absent",
          expectedRoot: "/other",
          expectedPlanning: "stale",
          change: "../escape",
        },
      ]) {
        const response = await fetch(`${url}/section/summary`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify(body),
        });
        assert.equal(response.status, 404);
        assert.equal((await response.json()).error.code, "NOT_FOUND");
      }
      assert.deepEqual(calls, []);
    },
    async (...args) => {
      calls.push(args);
      throw new Error("Retired route must not invoke CLI");
    },
  );
});

test("settings notify allows only tooltips and reports one callback delivery failure", async () => {
  const notices = [];
  let fail = false;
  await withService(
    async (url) => {
      const post = async (key) =>
        (
          await fetch(`${url}/settings/notify`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: "/selected-no-root", key }),
          })
        ).json();
      assert.deepEqual(await post("tooltips"), { notified: true });
      assert.deepEqual(notices, [{ topic: "settings-changed", data: { key: "tooltips" } }]);
      for (const key of ["telemetry", "", null, {}, ["tooltips"]])
        assert.equal((await post(key)).error.code, "BAD_REQUEST");
      assert.equal(notices.length, 1);
      fail = true;
      assert.equal((await post("tooltips")).error.code, "NOTIFICATION_FAILED");
      assert.equal(notices.length, 2);
    },
    undefined,
    {
      notify: async (topic, data) => {
        notices.push({ topic, data });
        if (fail) throw new Error("Unavailable");
      },
    },
  );
});

test("board request mailbox is scoped consume-once latest-wins cancellable bounded and expires", async () => {
  const root = await mockProject("openspec-board-request-");
  await mkdir(join(root, "openspec", "changes", "tracked"));
  const notices = [];
  let now = 1_000,
    fail = false,
    listed = true,
    contextRoot = root;
  const runner = async (_directory, args) => ({
    ok: true,
    value:
      args[0] === "list"
        ? {
            root: { path: root },
            changes: listed ? [{ name: "tracked", completedTasks: 0, totalTasks: 0 }] : [],
          }
        : { root: { path: contextRoot } },
  });
  try {
    await withService(
      async (url) => {
        const post = async (path, body = {}) => {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              projectId: "project",
              sessionId: null,
              ...body,
            }),
          });
          return response.json();
        };
        const listing = await post("/changes");
        const scope = { expectedPlanning: listing.planning };
        const set = (requestId, extra = {}) =>
          post("/board-request", {
            ...scope,
            requestId,
            action: "change",
            change: "tracked",
            ...extra,
          });
        assert.deepEqual(await set("one"), { requestId: "one" });
        assert.equal(notices[0].topic, "board-request");
        assert.equal(notices[0].data.requestId, "one");
        assert.equal(
          (await post("/board-request/claim", { ...scope, sessionId: "different" })).request,
          null,
        );
        assert.equal((await post("/board-request/claim", scope)).request.change, "tracked");
        assert.equal((await post("/board-request/claim", scope)).request, null);
        await set("two");
        await set("three", { action: "create" });
        assert.deepEqual(await post("/board-request/cancel", { ...scope, requestId: "two" }), {
          cancelled: false,
        });
        assert.equal((await post("/board-request/claim", scope)).request.requestId, "three");
        await set("cancel-me");
        assert.deepEqual(
          await post("/board-request/cancel", { ...scope, requestId: "cancel-me" }),
          { cancelled: true },
        );
        assert.equal((await post("/board-request/claim", scope)).request, null);
        await set("expire");
        now += 30_001;
        assert.equal((await post("/board-request/claim", scope)).request, null);
        for (const extra of [
          { action: "unknown" },
          { change: "../escape" },
          { requestId: "" },
          { sessionId: 2 },
          { projectId: "" },
          { expectedPlanning: "old" },
        ])
          assert.ok((await set("invalid", extra)).error);
        listed = false;
        assert.equal((await set("not-active")).error.code, "CHANGE_UNAVAILABLE");
        listed = true;
        await set("became-inactive");
        listed = false;
        assert.equal((await post("/board-request/claim", scope)).error.code, "CHANGE_UNAVAILABLE");
        listed = true;
        contextRoot = join(root, "openspec");
        assert.equal((await set("wrong-root")).error.code, "ROOT_CHANGED");
        contextRoot = root;
        for (let index = 0; index < 32; index++)
          assert.equal(
            (await set(`bounded-${index}`, { sessionId: `session-${index}` })).requestId,
            `bounded-${index}`,
          );
        assert.equal((await set("overflow")).error.code, "MAILBOX_FULL");
        assert.equal(
          (await set("replacement", { sessionId: "session-0" })).requestId,
          "replacement",
        );
        now += 30_001;
        assert.equal((await set("after-expiry")).requestId, "after-expiry");
        await post("/board-request/cancel", { ...scope, requestId: "after-expiry" });
        fail = true;
        const before = notices.length;
        const failed = await set("notify-failed");
        assert.equal(failed.error.code, "HANDOFF_FAILED");
        assert.equal(notices.length, before + 1);
        assert.equal(
          (await post("/board-request/claim", scope)).request.requestId,
          "notify-failed",
        );
      },
      runner,
      {
        now: () => now,
        notify: async (topic, data) => {
          notices.push({ topic, data });
          if (fail) throw new Error("Lost callback");
        },
      },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("archived listing and documents decode real CLI and reject stale names and malformed output", async () => {
  await withProjects(async (root) => {
    await fixtureChange(root, "old-change", "Archived goal");
    const target = join(root, "openspec", "changes", "archive", "2026-11-27-old-change");
    await rename(join(root, "openspec", "changes", "old-change"), target);
    await writeFile(
      join(target, ".openspec.yaml"),
      "schema: spec-driven\ngoal: Archived goal\naffected_areas: [api]\n",
    );
    await writeFile(join(target, "tasks.md"), "- [x] Done\n- [ ] Pending\n");
    await withService(async (url) => {
      const post = async (path, body = {}) =>
        (
          await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root, ...body }),
          })
        ).json();
      assert.equal((await post("/changes")).planningRoot, join(root, "openspec"));
      const archived = await post("/archived");
      assert.deepEqual(archived.changes, [
        {
          id: "2026-11-27-old-change",
          completedTasks: 1,
          totalTasks: 2,
          goal: "Archived goal",
          affectedAreas: ["api"],
        },
      ]);
      const documents = await post("/archived/documents", { change: "2026-11-27-old-change" });
      assert.ok(documents.documents.some((item) => item.artifactId === "tasks"));
      assert.equal(
        (
          await post("/archived/document", {
            change: "2026-11-27-old-change",
            artifactId: "tasks",
            selector: "tasks.md",
          })
        ).content,
        "- [x] Done\n- [ ] Pending\n",
      );
      assert.equal(
        (await post("/archived/documents", { change: "not-listed" })).error.code,
        "CHANGE_UNAVAILABLE",
      );
      await symlink(join(root, "openspec", "config.yaml"), join(target, "escape.md"), "file");
      assert.equal(
        (await post("/archived/documents", { change: "2026-11-27-old-change" })).error.code,
        "BAD_DOCUMENT_PATH",
      );
    });
    await withService(
      async (url) => {
        const response = await fetch(`${url}/archived`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root, expectedRoot: root }),
        });
        assert.equal((await response.json()).error.code, "BAD_CLI_OUTPUT");
      },
      async () => ({
        ok: true,
        value: {
          root: { path: root },
          changes: [{ name: "broken", completedTasks: -1, totalTasks: 0 }],
        },
      }),
    );
  });
});

test("metadata writes preserve YAML comments and keys and reject inactive targets and invalid values", async (t) => {
  await withProjects(async (root) => {
    await fixtureChange(root, "editable", "Original");
    const metadata = join(root, "openspec", "changes", "editable", ".openspec.yaml");
    await writeFile(
      metadata,
      "# Keep this comment\nschema: spec-driven\ncustom: kept # inline\ngoal: Original\naffected_areas: [old]\n",
    );
    await withService(async (url) => {
      const post = async (path, body = {}) =>
        (
          await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              change: "editable",
              ...body,
            }),
          })
        ).json();
      assert.deepEqual(await post("/metadata", { field: "goal", value: " New goal " }), {
        goal: "New goal",
        affectedAreas: ["old"],
      });
      assert.deepEqual(
        await post("/metadata", { field: "labels", value: [" API ", "api", "Billing"] }),
        { goal: "New goal", affectedAreas: ["api", "billing"] },
      );
      assert.deepEqual(await post("/metadata/get"), {
        goal: "New goal",
        affectedAreas: ["api", "billing"],
      });
      assert.match(await readFile(metadata, "utf8"), /# Keep this comment/);
      assert.match(await readFile(metadata, "utf8"), /custom: kept # inline/);
      const saved = await readFile(metadata, "utf8");
      for (const [label, value] of [
        ["empty", ""],
        ["whitespace-only", " \t  "],
      ]) {
        await t.test(
          `${label} Goal clearing stays readable through the installed CLI`,
          async () => {
            try {
              const cleared = await post("/metadata", { field: "goal", value });
              const status = await runOpenSpec(root, ["status", "--change", "editable"]);
              assert.equal(status.ok, true, JSON.stringify(status));
              assert.deepEqual(cleared, { goal: null, affectedAreas: ["api", "billing"] });
              const text = await readFile(metadata, "utf8");
              assert.deepEqual(parseYaml(text), {
                schema: "spec-driven",
                custom: "kept",
                affected_areas: ["api", "billing"],
              });
              assert.match(text, /# Keep this comment/);
              assert.match(text, /custom: kept # inline/);
              assert.deepEqual(await post("/metadata/get"), {
                goal: null,
                affectedAreas: ["api", "billing"],
              });
              assert.deepEqual(await post("/metadata", { field: "goal", value: " Later goal " }), {
                goal: "Later goal",
                affectedAreas: ["api", "billing"],
              });
              const edited = await runOpenSpec(root, ["status", "--change", "editable"]);
              assert.equal(edited.ok, true, JSON.stringify(edited));
            } finally {
              await writeFile(metadata, saved);
            }
          },
        );
      }
      for (const value of [[""], [1], "api", ["   "], [false], ["api", null]])
        assert.equal(
          (await post("/metadata", { field: "labels", value })).error.code,
          "BAD_METADATA",
        );
      assert.equal(
        (await post("/metadata", { field: "goal", value: "two\nlines" })).error.code,
        "BAD_METADATA",
      );
      assert.equal(
        (await post("/metadata", { change: "unlisted", field: "goal", value: "No" })).error.code,
        "CHANGE_UNAVAILABLE",
      );
      await rename(
        join(root, "openspec", "changes", "editable"),
        join(root, "openspec", "changes", "archive", "2026-11-27-editable"),
      );
      assert.equal(
        (await post("/metadata", { field: "goal", value: "No" })).error.code,
        "CHANGE_UNAVAILABLE",
      );
    });
  });
});

test("metadata serialises concurrent fields across linked checkouts without blocking other changes", async () => {
  const root = await mockProject("openspec-metadata-concurrent-");
  const checkout = await mkdtemp(join(tempDirectory, "openspec-metadata-linked-"));
  await symlink(join(root, "openspec"), join(checkout, "openspec"), "dir");
  for (const change of ["editable", "independent"]) {
    await mkdir(join(root, "openspec", "changes", change));
    await writeFile(
      join(root, "openspec", "changes", change, ".openspec.yaml"),
      "goal: Original\n",
    );
  }
  let releaseFirst, firstRead, secondRead;
  const held = new Promise((resolve) => (releaseFirst = resolve));
  const reading = new Promise((resolve) => (firstRead = resolve));
  const overlapping = new Promise((resolve) => (secondRead = resolve));
  const contexts = new Map();
  try {
    await withService(
      async (url) => {
        const post = async (directory, change, field, value) =>
          (
            await fetch(`${url}/metadata`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({ directory, expectedRoot: directory, change, field, value }),
            })
          ).json();
        const goal = post(root, "editable", "goal", "Saved goal");
        await reading;
        const labels = post(checkout, "editable", "labels", ["api"]);
        try {
          assert.deepEqual(await post(root, "independent", "goal", "Independent"), {
            goal: "Independent",
            affectedAreas: [],
          });
          await Promise.race([overlapping, new Promise((resolve) => setTimeout(resolve, 100))]);
        } finally {
          releaseFirst();
        }
        const results = await Promise.all([goal, labels]);
        assert.equal(
          results.every((result) => !result.error),
          true,
          JSON.stringify(results),
        );
        const content = await readFile(
          join(root, "openspec", "changes", "editable", ".openspec.yaml"),
          "utf8",
        );
        assert.match(content, /goal: Saved goal/);
        assert.match(content, /affected_areas:\n  - api/);
      },
      async (directory, args) => {
        if (args[0] === "context") {
          const count = (contexts.get(directory) ?? 0) + 1;
          contexts.set(directory, count);
          if (directory === root && count === 2) {
            firstRead();
            await held;
          }
          if (directory === checkout && count === 2) secondRead();
        }
        return {
          ok: true,
          value: {
            root: { path: directory },
            ...(args[0] === "list"
              ? {
                  changes: ["editable", "independent"].map((name) => ({
                    name,
                    completedTasks: 0,
                    totalTasks: 0,
                  })),
                }
              : {}),
          },
        };
      },
    );
  } finally {
    releaseFirst();
    await rm(root, { recursive: true, force: true });
    await rm(checkout, { recursive: true, force: true });
  }
});

test("metadata queues release after failures and expired queued requests never write", async () => {
  const root = await mockProject("openspec-metadata-queue-failure-");
  const target = join(root, "openspec", "changes", "editable");
  await mkdir(target);
  const metadata = join(target, ".openspec.yaml");
  await writeFile(metadata, "goal: [broken\n");
  let contexts = 0,
    hold = false,
    entered;
  const reading = new Promise((resolve) => (entered = resolve));
  try {
    await withService(
      async (url) => {
        const post = async (value) =>
          (
            await fetch(`${url}/metadata`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({
                directory: root,
                expectedRoot: root,
                change: "editable",
                field: "goal",
                value,
              }),
            })
          ).json();
        const invalid = await Promise.all([post("Invalid one"), post("Invalid two")]);
        assert.equal(
          invalid.every((value) => value.error?.code === "BAD_METADATA"),
          true,
        );
        await writeFile(metadata, "goal: Original\n");
        contexts = 0;
        hold = true;
        const first = post("Expired first");
        await reading;
        const queued = post("Expired queued");
        const expired = await Promise.all([first, queued]);
        assert.equal(
          expired.every((value) => value.error?.code === "CLI_TIMEOUT"),
          true,
        );
        assert.equal(
          expired.every((value) => value.error?.outcome === undefined),
          true,
        );
        await new Promise((resolve) => setTimeout(resolve, 1600));
        assert.equal(await readFile(metadata, "utf8"), "goal: Original\n");
        hold = false;
        assert.deepEqual(await post("Recovered"), { goal: "Recovered", affectedAreas: [] });
        assert.deepEqual(await readdir(target), [".openspec.yaml"]);
      },
      async (_directory, args) => {
        if (args[0] === "context" && hold && ++contexts === 2) {
          entered();
          await new Promise((resolve) => setTimeout(resolve, 1500));
        }
        return {
          ok: true,
          value: {
            root: { path: root },
            ...(args[0] === "list"
              ? { changes: [{ name: "editable", completedTasks: 0, totalTasks: 0 }] }
              : {}),
          },
        };
      },
      { timeoutMs: 1000 },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("metadata replacement saves content and preserves POSIX permissions where supported", async () => {
  const root = await mockProject("openspec-metadata-mode-");
  const target = join(root, "openspec", "changes", "editable");
  await mkdir(target);
  const metadata = join(target, ".openspec.yaml");
  try {
    await withService(
      async (url) => {
        const post = () =>
          fetch(`${url}/metadata`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              change: "editable",
              field: "goal",
              value: "Saved",
            }),
          });
        for (const mode of process.platform === "win32" ? [null] : [0o640, 0o644, 0o660]) {
          await writeFile(metadata, "goal: Original\n");
          if (mode !== null) await chmod(metadata, mode);
          assert.equal((await post()).status, 200);
          assert.equal(await readFile(metadata, "utf8"), "goal: Saved\n");
          if (mode !== null) assert.equal((await stat(metadata)).mode & 0o777, mode);
        }
        await rm(metadata);
        assert.equal((await post()).status, 200);
        assert.equal(await readFile(metadata, "utf8"), "goal: Saved\n");
        if (process.platform !== "win32") assert.equal((await stat(metadata)).mode & 0o777, 0o600);
      },
      async (_directory, args) => ({
        ok: true,
        value: {
          root: { path: root },
          ...(args[0] === "list"
            ? { changes: [{ name: "editable", completedTasks: 0, totalTasks: 0 }] }
            : {}),
        },
      }),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("manual labels accept spaces Unicode markup long strings and more than 200 distinct values", async () => {
  const root = await mockProject("openspec-manual-labels-");
  const target = join(root, "openspec", "changes", "editable");
  await mkdir(target);
  await writeFile(join(target, ".openspec.yaml"), "goal: Kept\n");
  const longLabel = "Long Label ".repeat(100).trim();
  const manyLabels = Array.from({ length: 205 }, (_, index) => `area ${index}`);
  const expected = [
    "user profiles",
    "café/用户",
    "<b>literal</b>",
    longLabel.toLowerCase(),
    "../literal",
    ...manyLabels,
  ];
  try {
    await withService(
      async (url) => {
        const post = async (path, body = {}) => {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              change: "editable",
              ...body,
            }),
          });
          return { status: response.status, value: await response.json() };
        };
        const saved = await post("/metadata", {
          field: "labels",
          value: [
            " User Profiles ",
            "CAFÉ/用户",
            " <B>Literal</B> ",
            longLabel,
            "../literal",
            "user profiles",
            " café/用户 ",
            ...manyLabels,
          ],
        });
        assert.equal(saved.status, 200, JSON.stringify(saved.value));
        assert.deepEqual(saved.value, { goal: "Kept", affectedAreas: expected });
        assert.deepEqual((await post("/metadata/get")).value, saved.value);
        for (const value of [
          null,
          {},
          "label",
          [""],
          [" \t "],
          [false],
          ["valid", 42],
          ["valid", null],
        ])
          assert.equal(
            (await post("/metadata", { field: "labels", value })).value.error.code,
            "BAD_METADATA",
          );
        assert.deepEqual((await post("/metadata/get")).value.affectedAreas, expected);
        assert.deepEqual((await post("/metadata", { field: "labels", value: [] })).value, {
          goal: "Kept",
          affectedAreas: [],
        });
      },
      async (_directory, args) => ({
        ok: true,
        value:
          args[0] === "list"
            ? {
                root: { path: root },
                changes: [{ name: "editable", completedTasks: 0, totalTasks: 0 }],
              }
            : { root: { path: root } },
      }),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("project version and specs use real CLI and reject unlisted specs and malformed output", async () => {
  await withProjects(async (root) => {
    for (const id of ["zebra", "api"]) {
      await mkdir(join(root, "openspec", "specs", id), { recursive: true });
      await writeFile(join(root, "openspec", "specs", id, "spec.md"), `# ${id}\n`);
    }
    await withService(async (url) => {
      const post = async (path, body = {}) =>
        (
          await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root, ...body }),
          })
        ).json();
      assert.match((await post("/project/version")).version, /^\d+\.\d+\.\d+/);
      assert.deepEqual((await post("/specs")).specs, ["api", "zebra"]);
      assert.equal((await post("/spec", { id: "api" })).content, "# api\n");
      assert.equal((await post("/spec", { id: "unlisted" })).error.code, "SPEC_UNAVAILABLE");
      await rm(join(root, "openspec", "specs", "api", "spec.md"));
      await symlink(
        join(root, "openspec", "config.yaml"),
        join(root, "openspec", "specs", "api", "spec.md"),
        "file",
      );
      assert.equal((await post("/spec", { id: "api" })).error.code, "BAD_DOCUMENT_PATH");
    });
    for (const [path, value] of [
      ["/project/version", { version: false }],
      ["/specs", { root: { path: root }, specs: [{ id: "../escape" }] }],
    ])
      await withService(
        async (url) => {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root }),
          });
          assert.equal((await response.json()).error.code, "BAD_CLI_OUTPUT");
        },
        async (_cwd, args) => ({
          ok: true,
          value: args[0] === "context" ? { root: { path: root } } : value,
        }),
      );
  });
});

test("skills reports project global both none and missing verify in disposable homes", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-skills-"));
  const oldHome = process.env.HOME,
    oldXdg = process.env.XDG_CONFIG_HOME;
  process.env.HOME = join(root, "home");
  process.env.XDG_CONFIG_HOME = join(root, "xdg");
  await mkdir(process.env.HOME);
  try {
    await withService(async (url) => {
      const read = async () =>
        (
          await fetch(`${url}/project/skills`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root }),
          })
        ).json();
      assert.deepEqual(await read(), { location: "none", skills: [], profile: coreProfile });
      const project = join(root, ".agents", "skills", "openspec-propose");
      await mkdir(project, { recursive: true });
      await writeFile(join(project, "SKILL.md"), "# Skill");
      assert.deepEqual(await read(), {
        location: "project",
        skills: ["openspec-propose"],
        profile: coreProfile,
      });
      const global = join(
        process.env.XDG_CONFIG_HOME,
        "opencode",
        "skills",
        "openspec-apply-change",
      );
      await mkdir(global, { recursive: true });
      await writeFile(join(global, "SKILL.md"), "# Skill");
      assert.equal((await read()).location, "both");
      await rm(join(root, ".agents"), { recursive: true });
      assert.deepEqual(await read(), {
        location: "global",
        skills: ["openspec-apply-change"],
        profile: coreProfile,
      });
      assert.equal((await read()).skills.includes("openspec-verify-change"), false);
    });
  } finally {
    if (oldHome === undefined) delete process.env.HOME;
    else process.env.HOME = oldHome;
    if (oldXdg === undefined) delete process.env.XDG_CONFIG_HOME;
    else process.env.XDG_CONFIG_HOME = oldXdg;
    await rm(root, { recursive: true, force: true });
  }
});

test("skills reports the global OpenSpec profile's workflows from the real CLI", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-profile-"));
  const oldHome = process.env.HOME,
    oldXdg = process.env.XDG_CONFIG_HOME;
  process.env.HOME = join(root, "home");
  process.env.XDG_CONFIG_HOME = join(root, "xdg");
  await mkdir(process.env.HOME);
  const config = (...args) => runFixtureCommand("openspec", ["config", ...args], { cwd: root });
  try {
    await withService(async (url) => {
      const read = async () =>
        (
          await (
            await fetch(`${url}/project/skills`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({ directory: root }),
            })
          ).json()
        ).profile;
      await config("set", "workflows", '["ff","verify"]');
      assert.deepEqual(await read(), coreProfile);
      await config("set", "profile", "custom");
      assert.deepEqual(await read(), { name: "custom", workflows: ["ff", "verify"] });
      for (const skill of [
        "openspec-ff-change",
        "openspec-continue-change",
        "openspec-new-change",
        "openspec-sync-specs",
        "openspec-bulk-archive-change",
        "openspec-onboard",
      ]) {
        const folder = join(root, ".agents", "skills", skill);
        await mkdir(folder, { recursive: true });
        await writeFile(join(folder, "SKILL.md"), "# Skill");
      }
      const value = await (
        await fetch(`${url}/project/skills`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root }),
        })
      ).json();
      assert.deepEqual(value.skills, [
        "openspec-ff-change",
        "openspec-continue-change",
        "openspec-new-change",
        "openspec-sync-specs",
        "openspec-bulk-archive-change",
        "openspec-onboard",
      ]);
    });
  } finally {
    if (oldHome === undefined) delete process.env.HOME;
    else process.env.HOME = oldHome;
    if (oldXdg === undefined) delete process.env.XDG_CONFIG_HOME;
    else process.env.XDG_CONFIG_HOME = oldXdg;
    await rm(root, { recursive: true, force: true });
  }
});

test("skills keeps default actions only when the CLI rejects the command or has no profile", async () => {
  for (const [cli, status, code] of [
    [
      { ok: false, error: { code: "OPENSPEC_ERROR", message: "unknown command", status: 422 } },
      200,
    ],
    [{ ok: true, value: { featureFlags: {} } }, 200],
    [
      { ok: false, error: { code: "CLI_TIMEOUT", message: "timed out", status: 504 } },
      504,
      "CLI_TIMEOUT",
    ],
    [
      { ok: false, error: { code: "CLI_UNAVAILABLE", message: "missing", status: 503 } },
      503,
      "CLI_UNAVAILABLE",
    ],
    [{ ok: true, value: { profile: "custom", workflows: "ff" } }, 502, "BAD_CLI_OUTPUT"],
    [{ ok: true, value: { profile: [] } }, 502, "BAD_CLI_OUTPUT"],
  ])
    await withService(
      async (url) => {
        const response = await fetch(`${url}/project/skills`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: tempDirectory }),
        });
        const value = await response.json();
        assert.equal(response.status, status);
        if (status === 200) assert.equal(value.profile, null);
        else assert.equal(value.error.code, code);
      },
      async () => cli,
    );
});

test("setup installs OpenCode skills and refuses physical paths including dangling links", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-setup-"));
  const home = await mkdtemp(join(tempDirectory, "openspec-setup-home-"));
  // Global discovery checks other agents too, so their home overrides must stay disposable.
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
  const savedEnvironment = Object.fromEntries(
    homeVariables.map((name) => [name, process.env[name]]),
  );
  for (const name of homeVariables)
    process.env[name] =
      name === "HOME" || name === "USERPROFILE" ? home : join(home, name.toLowerCase());
  try {
    await withService(async (url) => {
      const post = async (path) =>
        (
          await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root }),
          })
        ).json();
      assert.equal((await post("/changes")).error.openspec, "absent");
      assert.equal((await post("/setup")).root, root);
      assert.ok((await readdir(root)).includes("openspec"));
      const skillRoots = [join(root, ".agents", "skills"), join(home, ".agents", "skills")];
      const installed = await Promise.all(
        skillRoots.map(async (path) => {
          try {
            return (await readdir(path)).filter((name) => name.startsWith("openspec-"));
          } catch (error) {
            if (error.code === "ENOENT") return [];
            throw error;
          }
        }),
      );
      assert.deepEqual(installed.flat().sort(), [
        "openspec-apply-change",
        "openspec-archive-change",
        "openspec-explore",
        "openspec-propose",
        "openspec-sync-specs",
        "openspec-update-change",
      ]);
      const installedRoot = skillRoots[installed.findIndex((names) => names.length > 0)];
      assert.match(
        await readFile(join(installedRoot, "openspec-apply-change", "SKILL.md"), "utf8"),
        /openspec-apply-change/,
      );
      assert.equal((await post("/setup")).error.code, "SETUP_REFUSED");
      await rm(join(root, "openspec"), { recursive: true });
      await symlink(join(root, "absent"), join(root, "openspec"), "dir");
      assert.equal((await post("/changes")).error.openspec, "present");
      assert.equal((await post("/setup")).error.code, "SETUP_REFUSED");
    });
    const script = join(root, "fake-cli");
    await writeFile(
      script,
      "#!/usr/bin/env node\nif(process.argv.includes('--json')) process.exit(9); process.stdout.write('plain text');\n",
    );
    await chmod(script, 0o700);
    assert.deepEqual(await runOpenSpec(root, ["init"], 1000, { binary: script, json: false }), {
      ok: true,
      value: {},
    });
    assert.equal(
      (await runOpenSpec(root, [], 1000, { binary: script, json: false, stdoutBytes: 2 })).error
        .code,
      "CLI_OUTPUT_TOO_LARGE",
    );
  } finally {
    for (const [name, value] of Object.entries(savedEnvironment)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    await rm(root, { recursive: true, force: true });
    await rm(home, { recursive: true, force: true });
  }
});

test("workflow settings save core and custom profiles and sync real CLI skills in a disposable home", async () => {
  const directory = await mkdtemp(join(tempDirectory, "openspec-workflows-"));
  const home = join(directory, "home");
  await mkdir(home);
  const variables = [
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
  const saved = Object.fromEntries(variables.map((name) => [name, process.env[name]]));
  for (const name of variables)
    process.env[name] = ["HOME", "USERPROFILE"].includes(name)
      ? home
      : join(home, name.toLowerCase());
  const project = join(directory, "project");
  await mkdir(project);
  const nested = join(project, "nested");
  await mkdir(nested);
  let requestDirectory = project;
  const calls = [];
  let failUpdate = false;
  let verificationFailure = 0;
  try {
    await withService(
      async (url) => {
        const post = async (path, body = {}) => {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: requestDirectory, ...body }),
          });
          return { status: response.status, value: await response.json() };
        };
        assert.deepEqual((await post("/settings/telemetry")).value, {
          enabled: true,
          profile: coreProfile,
        });
        const withoutRoot = await post("/settings/workflows", {
          workflows: [...coreProfile.workflows, "ff", "verify"],
        });
        assert.deepEqual(withoutRoot.value, {
          saved: true,
          update: { status: "skipped", message: null },
        });
        assert.equal(calls.filter((args) => args[0] === "update").length, 0);
        assert.deepEqual((await post("/settings/telemetry")).value.profile, {
          name: "custom",
          workflows: [...coreProfile.workflows, "ff", "verify"],
        });
        const core = [...coreProfile.workflows].reverse();
        assert.equal((await post("/settings/workflows", { workflows: core })).value.saved, true);
        assert.deepEqual((await post("/settings/telemetry")).value.profile, coreProfile);
        await runFixtureCommand("openspec", ["init", "--tools", "none"], { cwd: project });
        const listing = (await post("/changes")).value;
        const scope = { expectedRoot: listing.root, expectedPlanning: listing.planning };
        assert.deepEqual((await post("/project/skills-check", scope)).value, {
          projectFiles: 0,
          global: false,
        });
        assert.equal((await post("/project/skills")).value.location, "none");
        requestDirectory = nested;
        for (const body of [scope, {}]) {
          const setup = await post("/setup", body);
          assert.equal(setup.status, 409, JSON.stringify(setup));
          assert.equal(setup.value.error.code, "SETUP_REFUSED");
        }
        await assert.rejects(readdir(join(nested, "openspec")), { code: "ENOENT" });
        requestDirectory = project;
        assert.equal((await post("/setup", scope)).value.error.code, "SETUP_REFUSED");
        assert.equal(calls.filter((args) => args[0] === "init").length, 0);
        const noTools = await post("/settings/workflows", {
          ...scope,
          workflows: [...coreProfile.workflows, "verify"],
        });
        assert.equal(noTools.value.saved, true);
        assert.equal(noTools.value.update.status, "missing", JSON.stringify(noTools));
        assert.match(noTools.value.update.message, /no tools or skills are configured/i);
        const emptySync = await post("/project/sync", scope);
        assert.equal(emptySync.value.status, "missing", JSON.stringify(emptySync));
        assert.match(emptySync.value.message, /no tools or skills are configured/i);
        assert.equal((await post("/project/skills")).value.location, "none");
        assert.equal(calls.filter((args) => args[0] === "init").length, 0);
        await post("/settings/workflows", { workflows: coreProfile.workflows });
        await runFixtureCommand("openspec", ["init", "--tools", "opencode"], { cwd: project });
        assert.deepEqual((await post("/project/skills-check", scope)).value, {
          projectFiles: 0,
          global: false,
        });
        await runFixtureCommand(
          "openspec",
          ["config", "set", "workflows", JSON.stringify([...coreProfile.workflows, "verify"])],
          { cwd: project },
        );
        await runFixtureCommand("openspec", ["config", "set", "profile", "custom"], {
          cwd: project,
        });
        const stale = (await post("/project/skills-check", scope)).value;
        assert.ok(stale.global || stale.projectFiles > 0, JSON.stringify(stale));
        assert.deepEqual((await post("/project/sync", scope)).value, {
          status: "updated",
          message: null,
        });
        assert.deepEqual((await post("/project/skills-check", scope)).value, {
          projectFiles: 0,
          global: false,
        });
        assert.ok((await post("/project/skills")).value.skills.includes("openspec-verify-change"));
        await runFixtureCommand("openspec", ["init", "--tools", "opencode"], {
          cwd: project,
          env: { ...process.env, OPENSPEC_SKILLS_SCOPE: "project" },
        });
        await runFixtureCommand(
          "openspec",
          ["config", "set", "workflows", JSON.stringify(coreProfile.workflows)],
          { cwd: project },
        );
        const own = (await post("/project/skills-check", scope)).value;
        assert.ok(own.projectFiles > 0, JSON.stringify(own));
        const applied = await post("/settings/workflows", {
          ...scope,
          workflows: [...coreProfile.workflows, "verify"],
        });
        assert.deepEqual(applied.value, {
          saved: true,
          update: { status: "updated", message: null },
        });
        assert.deepEqual((await post("/project/skills-check", scope)).value, {
          projectFiles: 0,
          global: false,
        });
        for (const route of ["/settings/workflows", "/project/sync"]) {
          verificationFailure = 1;
          const result = await post(route, {
            ...scope,
            workflows: [...coreProfile.workflows, "verify"],
          });
          const update = route === "/settings/workflows" ? result.value.update : result.value;
          assert.equal(update.status, "unverified", JSON.stringify(result));
          assert.match(update.message, /Verification read failed/);
        }
        failUpdate = true;
        assert.deepEqual(
          (
            await post("/settings/workflows", {
              ...scope,
              workflows: [...coreProfile.workflows, "ff"],
            })
          ).value,
          { saved: true, update: { status: "failed", message: "Update refused" } },
        );
        assert.deepEqual((await post("/settings/telemetry")).value.profile, {
          name: "custom",
          workflows: [...coreProfile.workflows, "ff"],
        });
        assert.equal((await post("/settings/workflows", { workflows: ["../bad"] })).status, 400);
        const beforeRefusal = calls.filter((args) => args[0] === "init").length;
        assert.equal(
          (await post("/setup", { ...scope, expectedPlanning: "replaced" })).status,
          409,
        );
        assert.equal(calls.filter((args) => args[0] === "init").length, beforeRefusal);
      },
      async (cwd, args, remaining, options) => {
        calls.push(args);
        if (verificationFailure === 2 && args[0] === "config" && args[1] === "list") {
          verificationFailure = 0;
          return {
            ok: false,
            error: { code: "CLI_TIMEOUT", message: "Verification read failed", status: 504 },
          };
        }
        if (failUpdate && args[0] === "update" && !args.includes("--dry-run"))
          return {
            ok: false,
            error: { code: "OPENSPEC_ERROR", message: "Update refused", status: 422 },
          };
        const result = await runOpenSpec(cwd, args, remaining, options);
        if (verificationFailure === 1 && args[0] === "update" && !args.includes("--dry-run"))
          verificationFailure = 2;
        return result;
      },
    );
  } finally {
    for (const [name, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    await rm(directory, { recursive: true, force: true });
  }
});

test("post-update verification cannot use the board profile fallback even with every core skill", async (t) => {
  const directory = await mockProject("openspec-unavailable-profile-");
  const coreSkills = [
    "openspec-propose",
    "openspec-explore",
    "openspec-apply-change",
    "openspec-update-change",
    "openspec-sync-specs",
    "openspec-archive-change",
  ];
  for (const skill of coreSkills) {
    const path = join(directory, ".agents", "skills", skill);
    await mkdir(path, { recursive: true });
    await writeFile(join(path, "SKILL.md"), "# Fixture skill\n");
  }
  let mode = "absent";
  const calls = [];
  try {
    await withService(
      async (url) => {
        const post = async (path) => {
          const response = await fetch(url + path, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory,
              expectedRoot: directory,
              workflows: coreProfile.workflows,
            }),
          });
          return { status: response.status, value: await response.json() };
        };
        for (const next of ["absent", "rejected"])
          for (const route of ["/project/sync", "/settings/workflows"])
            await t.test(`${next} ${route}`, async () => {
              mode = next;
              calls.length = 0;
              const result = await post(route);
              assert.equal(result.status, 200);
              const outcome = route === "/settings/workflows" ? result.value.update : result.value;
              if (route === "/settings/workflows") assert.equal(result.value.saved, true);
              assert.equal(outcome.status, "unverified", JSON.stringify(result));
              assert.match(outcome.message, /profile.*unavailable/i);
              assert.equal(calls.filter((args) => args[0] === "update").length, 1);
              assert.equal(
                calls.filter((args) => args[0] === "config" && args[1] === "list").length,
                1,
              );
              assert.equal(calls.filter((args) => args[0] === "init").length, 0);
              const board = await post("/project/skills");
              assert.equal(board.value.profile, null);
              assert.ok(coreSkills.every((skill) => board.value.skills.includes(skill)));
            });
      },
      async (_cwd, args) => {
        calls.push(args);
        if (args[0] === "context") return { ok: true, value: { root: { path: directory } } };
        if (args[0] === "config" && args[1] === "list")
          return mode === "absent"
            ? { ok: true, value: {} }
            : {
                ok: false,
                error: { code: "OPENSPEC_ERROR", message: "Profile read rejected", status: 422 },
              };
        return { ok: true, value: {} };
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("skills dry run rejects malformed used fields and sync failures retain uncertain outcomes", async () => {
  const directory = await mockProject("openspec-skills-check-");
  let output;
  const calls = [];
  try {
    await withService(
      async (url) => {
        const post = async (path) => {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory, expectedRoot: directory }),
          });
          return { status: response.status, value: await response.json() };
        };
        for (output of [
          {},
          { changes: [{ path: 1 }], notes: [], failures: [] },
          { changes: [], notes: [{ code: false }], failures: [] },
          { changes: [], notes: [], failures: [{ message: 1 }] },
        ]) {
          const reply = await post("/project/skills-check");
          assert.equal(reply.status, 502);
          assert.equal(reply.value.error.code, "BAD_CLI_OUTPUT");
        }
        output = { changes: [], notes: [], failures: [{ message: "Cannot read skills" }] };
        assert.match(
          (await post("/project/skills-check")).value.error.message,
          /Cannot read skills/,
        );
        output = {
          changes: [{ path: ".agents/skills/example/SKILL.md" }],
          notes: [{ code: "future-code" }],
          failures: [],
        };
        assert.deepEqual((await post("/project/skills-check")).value, {
          projectFiles: 1,
          global: false,
        });
        output = { changes: [], notes: [{ code: "global-skills" }], failures: [] };
        assert.deepEqual((await post("/project/skills-check")).value, {
          projectFiles: 0,
          global: true,
        });
        const reply = await post("/project/sync");
        assert.equal(reply.value.error.outcome, "unknown");
        assert.equal(
          calls.filter((args) => args[0] === "update" && !args.includes("--dry-run")).length,
          1,
        );
      },
      async (cwd, args) => {
        calls.push(args);
        if (args[0] === "context") return { ok: true, value: { root: { path: directory } } };
        if (args[0] === "update" && args.includes("--dry-run")) return { ok: true, value: output };
        return { ok: false, error: { code: "CLI_TIMEOUT", message: "Lost update", status: 504 } };
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("telemetry reads unset as on and writes false and true without an OpenSpec root", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-telemetry-"));
  const oldHome = process.env.HOME,
    oldXdg = process.env.XDG_CONFIG_HOME;
  process.env.HOME = root;
  process.env.XDG_CONFIG_HOME = join(root, "config");
  try {
    await withService(async (url) => {
      const post = async (body = {}) =>
        (
          await fetch(`${url}/settings/telemetry`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, ...body }),
          })
        ).json();
      assert.deepEqual(await post(), { enabled: true, profile: coreProfile });
      assert.deepEqual(await post({ enabled: false }), { enabled: false, profile: coreProfile });
      assert.deepEqual(await post(), { enabled: false, profile: coreProfile });
      assert.deepEqual(await post({ enabled: true }), { enabled: true, profile: coreProfile });
      assert.deepEqual(await post(), { enabled: true, profile: coreProfile });
      assert.equal((await post({ enabled: "false" })).error.code, "BAD_REQUEST");
    });
  } finally {
    if (oldHome === undefined) delete process.env.HOME;
    else process.env.HOME = oldHome;
    if (oldXdg === undefined) delete process.env.XDG_CONFIG_HOME;
    else process.env.XDG_CONFIG_HOME = oldXdg;
    await rm(root, { recursive: true, force: true });
  }
});

test("settings version preserves reported update commands and legacy install route cannot run CLI", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-version-"));
  let command;
  const calls = [];
  try {
    await withService(
      async (url) => {
        const post = async (path) =>
          (
            await fetch(`${url}${path}`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({ directory: root }),
            })
          ).json();
        for (command of [
          "openspec install",
          "openspec install 2.2.0",
          "npm install -g @fission-ai/openspec@latest",
          null,
        ]) {
          calls.length = 0;
          const response = await fetch(`${url}/settings/install`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root }),
          });
          assert.equal(response.status, 404);
          assert.equal((await response.json()).error.code, "NOT_FOUND");
          assert.deepEqual(calls, [], "removed install route must not even check the version");
          assert.deepEqual(await post("/settings/version"), {
            version: "2.1.0",
            update: { status: "available", latest: "2.2.0", command },
          });
          assert.deepEqual(calls, [["version", "--check"]]);
        }
      },
      async (_cwd, args, remaining) => {
        calls.push(args);
        assert.ok(remaining <= 15_000);
        return {
          ok: true,
          value: { version: "2.1.0", update: { status: "available", latest: "2.2.0", command } },
        };
      },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("both profile config writes preserve their CLI failure and uncertain service outcome", async () => {
  for (const failedWrite of [1, 2]) {
    const calls = [];
    await withService(
      async (url) => {
        const response = await fetch(`${url}/settings/workflows`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: tempDirectory, workflows: ["verify"] }),
        });
        assert.equal(response.status, 422);
        const value = await response.json();
        assert.deepEqual(value.error, {
          code: "OPENSPEC_ERROR",
          message: failedWrite === 1 ? "Cannot write workflows" : "Cannot write profile",
          status: 422,
          outcome: "unknown",
        });
        assert.equal(calls.length, failedWrite);
      },
      async (_directory, args) => {
        calls.push(args);
        return calls.length === failedWrite
          ? {
              ok: false,
              error: {
                code: "OPENSPEC_ERROR",
                message: failedWrite === 1 ? "Cannot write workflows" : "Cannot write profile",
                status: 422,
              },
            }
          : { ok: true, value: {} };
      },
    );
  }
});

test("telemetry failures after dispatch retain an unknown mutation outcome", async () => {
  const calls = [];
  await withService(
    async (url) => {
      const response = await fetch(`${url}/settings/telemetry`, {
        method: "POST",
        headers: { authorization: "Bearer test-token" },
        body: JSON.stringify({ directory: tempDirectory, enabled: false }),
      });
      const { error } = await response.json();
      assert.equal(response.status, 422);
      assert.equal(error.code, "OPENSPEC_ERROR");
      assert.equal(error.outcome, "unknown");
      assert.deepEqual(calls, [["config", "set", "telemetry.enabled", "false"]]);
    },
    async (_directory, args) => {
      calls.push(args);
      return { ok: false, error: { code: "OPENSPEC_ERROR", message: "Lost", status: 422 } };
    },
  );
});

async function mockProject(prefix) {
  const root = await mkdtemp(join(tempDirectory, prefix));
  await mkdir(join(root, "openspec", "changes"), { recursive: true });
  return root;
}

test("shared planning scope rejects link retargets without changing the CLI root", async () => {
  await withProjects(async (main, replacement) => {
    const checkout = await mkdtemp(join(tempDirectory, "openspec-linked-"));
    try {
      await fixtureChange(main, "shared-change", "Shared goal");
      await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
      await withService(async (url) => {
        const post = async (path, body = {}) => {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: checkout, ...body }),
          });
          return { status: response.status, value: await response.json() };
        };
        const listing = await post("/changes");
        assert.equal(listing.status, 200);
        assert.equal(listing.value.root, checkout);
        assert.equal(typeof listing.value.planning, "string");
        const scope = {
          expectedRoot: listing.value.root,
          expectedPlanning: listing.value.planning,
        };
        assert.equal(
          (await post("/summaries", scope)).value.changes[0].summary.goal,
          "Shared goal",
        );
        await rm(join(checkout, "openspec"));
        await symlink(join(replacement, "openspec"), join(checkout, "openspec"), "dir");
        for (const path of ["/summaries", "/tasks", "/document", "/create", "/delete"])
          assert.equal(
            (
              await post(path, {
                ...scope,
                change: "shared-change",
                artifactId: "proposal",
                name: "new-change",
                goal: "Goal",
              })
            ).value.error.code,
            "PLANNING_CHANGED",
          );
        assert.notEqual((await post("/changes")).value.planning, scope.expectedPlanning);
      });
    } finally {
      await rm(checkout, { recursive: true, force: true });
    }
  });
});

test("shared planning task containment rejects escaped custom inputs before instructions runs", async () => {
  await withProjects(async (main, checkout) => {
    const change = "shared-tasks";
    await fixtureChange(main, change, "Bounded tasks");
    await rm(join(checkout, "openspec"), { recursive: true });
    await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
    const target = join(main, "openspec", "changes", change);
    const schema = join(main, "openspec", "schemas", "custom-input");
    await mkdir(join(schema, "templates"), { recursive: true });
    await writeFile(
      join(schema, "schema.yaml"),
      `name: custom-input
version: 1
artifacts:
  - id: checklist
    generates: custom-checklist.md
    description: Custom tasks
    template: checklist.md
    requires: []
apply:
  requires: [checklist]
  tracks: custom-checklist.md
`,
    );
    await writeFile(join(schema, "templates", "checklist.md"), "# Tasks\n");
    await writeFile(join(target, ".openspec.yaml"), "schema: custom-input\ngoal: Bounded tasks\n");
    await writeFile(join(main, "outside.md"), "- [ ] Must never be read\n");
    await writeFile(
      join(target, "custom-checklist.md"),
      "- [ ] First line only\n      Not part of the description\n",
    );
    const calls = [];
    await withService(
      async (url) => {
        const body = JSON.stringify({ directory: checkout, expectedRoot: checkout, change });
        const safe = await fetch(`${url}/tasks`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body,
        });
        const [{ description, ...task }, ...rest] = (await safe.json()).tasks;
        assert.deepEqual([task, ...rest], [{ id: "1", done: false }]);
        assert.match(description, /^First line only/);
        calls.length = 0;
        await rm(join(target, "custom-checklist.md"));
        await symlink(join(main, "outside.md"), join(target, "custom-checklist.md"), "file");
        const response = await fetch(`${url}/tasks`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: checkout, expectedRoot: checkout, change }),
        });
        assert.equal((await response.json()).error.code, "BAD_DOCUMENT_PATH");
        assert.equal(calls.includes("instructions"), false);
      },
      (cwd, args, remaining) => {
        calls.push(args[0]);
        return runOpenSpec(cwd, args, remaining);
      },
    );
  });
});

test("shared planning reads preserve lexical selectors, goal, multiple specs and CLI task authority", async () => {
  await withProjects(async (main, checkout) => {
    await rm(join(checkout, "openspec"), { recursive: true });
    await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
    await fixtureChange(main, "shared-documents", "Shared goal");
    const target = join(main, "openspec", "changes", "shared-documents");
    for (const [file, text] of [
      ["proposal.md", "Proposal"],
      ["design.md", "Design"],
      ["specs/one/spec.md", "First spec"],
      ["specs/two/spec.md", "Second spec"],
      ["tasks.md", "- [x] First task\n- [ ] Second task\n      Not in the CLI description\n"],
    ]) {
      await mkdir(join(target, file, ".."), { recursive: true });
      await writeFile(join(target, file), text);
    }
    await withService(async (url) => {
      const post = async (path, body = {}) =>
        (
          await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: checkout, ...body }),
          })
        ).json();
      const listing = await post("/changes");
      assert.deepEqual(listing.changes, [
        { id: "shared-documents", completedTasks: 1, totalTasks: 2 },
      ]);
      const scope = { expectedRoot: listing.root, expectedPlanning: listing.planning };
      const summary = (await post("/summaries", scope)).changes[0].summary;
      assert.equal(summary.goal, "Shared goal");
      assert.equal(summary.documents.filter((doc) => doc.artifactId === "specs").length, 2);
      for (const descriptor of summary.documents) {
        const content = await post("/document", {
          ...scope,
          change: "shared-documents",
          ...descriptor,
        });
        assert.equal(typeof content.content, "string");
        assert.ok(content.content.length);
      }
      const [first, { description, ...second }, ...rest] = (
        await post("/tasks", { ...scope, change: "shared-documents" })
      ).tasks;
      assert.deepEqual(
        [first, second, ...rest],
        [
          { id: "1", description: "First task", done: true },
          { id: "2", done: false },
        ],
      );
      assert.match(description, /^Second task/);
    });
  });
});

test("invalid planning links fail without dispatching mutations", async () => {
  const root = await mockProject("openspec-invalid-link-");
  try {
    await rm(join(root, "openspec"), { recursive: true });
    for (const [target, type] of [
      [join(root, "missing"), "dir"],
      [join(root, "openspec"), "dir"],
      [join(root, "not-directory"), "file"],
    ]) {
      await writeFile(join(root, "not-directory"), "Not planning");
      await symlink(target, join(root, "openspec"), type);
      const calls = [];
      await withService(
        async (url) => {
          for (const path of ["/create", "/delete"]) {
            const response = await fetch(`${url}${path}`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({
                directory: root,
                expectedRoot: root,
                name: "safe-change",
                change: "safe-change",
                goal: "Goal",
              }),
            });
            assert.equal((await response.json()).error.code, "NO_OPENSPEC_ROOT");
          }
        },
        async (_cwd, args) => {
          calls.push(args[0]);
          return { ok: true, value: { root: { path: root } } };
        },
      );
      assert.deepEqual(calls, ["context", "context"]);
      await rm(join(root, "openspec"));
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("summary CLI never reads escaped goal metadata", async () => {
  await withProjects(async (root) => {
    await fixtureChange(root, "escaped-goal", "Initial");
    const target = join(root, "openspec", "changes", "escaped-goal", ".openspec.yaml");
    await writeFile(join(root, "outside.yaml"), "goal: Must not be read\n");
    await rm(target);
    await symlink(join(root, "outside.yaml"), target, "file");
    let statusCalls = 0;
    await withService(
      async (url) => {
        const response = await fetch(`${url}/summaries`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root, expectedRoot: root }),
        });
        assert.equal((await response.json()).error.code, "BAD_METADATA_PATH");
        assert.equal(statusCalls, 0);
      },
      (cwd, args, remaining) => {
        if (args[0] === "status") statusCalls++;
        return runOpenSpec(cwd, args, remaining);
      },
    );
  });
});

test("shared planning creation pins dispatch and reports retargeted outcomes as unknown", async () => {
  await withProjects(async (main, replacement) => {
    const checkout = await mkdtemp(join(tempDirectory, "openspec-create-link-"));
    try {
      await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
      let writes = 0;
      await withService(
        async (url) => {
          const listing = await (
            await fetch(`${url}/changes`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({ directory: checkout }),
            })
          ).json();
          const response = await fetch(`${url}/create`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: checkout,
              expectedRoot: listing.root,
              expectedPlanning: listing.planning,
              name: "pinned-change",
              goal: "Pinned goal",
            }),
          });
          const value = await response.json();
          assert.equal(value.error.outcome, "unknown");
          assert.equal(writes, 1);
          assert.match(
            await readFile(
              join(main, "openspec", "changes", "pinned-change", ".openspec.yaml"),
              "utf8",
            ),
            /Pinned goal/,
          );
          assert.deepEqual(await readdir(join(replacement, "openspec", "changes")), ["archive"]);
        },
        async (cwd, args, remaining) => {
          if (args[0] === "new") {
            writes++;
            assert.equal(cwd, main, "write must not traverse the mutable checkout link");
            await rm(join(checkout, "openspec"));
            await symlink(join(replacement, "openspec"), join(checkout, "openspec"), "dir");
          }
          return runOpenSpec(cwd, args, remaining);
        },
      );
    } finally {
      await rm(checkout, { recursive: true, force: true });
    }
  });
});

test("shared name-only creation rejects a planning link retarget before dispatch", async () => {
  await withProjects(async (main, replacement) => {
    const checkout = await mkdtemp(join(tempDirectory, "openspec-prewrite-link-"));
    try {
      await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
      let checks = 0;
      let writes = 0;
      await withService(
        async (url) => {
          const response = await fetch(`${url}/create`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: checkout,
              expectedRoot: checkout,
              name: "no-dispatch",
              goal: "",
            }),
          });
          assert.equal((await response.json()).error.code, "PLANNING_CHANGED");
          assert.equal(writes, 0);
          for (const directory of [main, replacement])
            assert.deepEqual(await readdir(join(directory, "openspec", "changes")), ["archive"]);
        },
        async (cwd, args, remaining) => {
          if (args[0] === "new") writes++;
          if (args[0] === "context" && ++checks === 3) {
            await rm(join(checkout, "openspec"));
            await symlink(join(replacement, "openspec"), join(checkout, "openspec"), "dir");
          }
          return runOpenSpec(cwd, args, remaining);
        },
      );
    } finally {
      await rm(checkout, { recursive: true, force: true });
    }
  });
});

test("shared planning deletion preserves the link and rejects same-path directory replacement", async () => {
  await withProjects(async (main, checkout) => {
    await rm(join(checkout, "openspec"), { recursive: true });
    await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
    await fixtureChange(main, "shared-delete", "Delete only this");
    const parent = join(main, "openspec", "changes");
    const target = join(parent, "shared-delete");
    await writeFile(join(main, "external.txt"), "Keep me");
    await symlink(join(main, "external.txt"), join(target, "external-link"), "file");
    let contexts = 0;
    let dispatched = 0;
    let replace = true;
    await withService(
      async (url) => {
        const body = { directory: checkout, expectedRoot: checkout, change: "shared-delete" };
        const post = async () => {
          const response = await fetch(`${url}/delete`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify(body),
          });
          return { status: response.status, value: await response.json() };
        };
        const failed = await post();
        assert.equal(failed.status, 409, JSON.stringify(failed.value));
        assert.equal(failed.value.error?.code, "ROOT_CHANGED");
        assert.equal(dispatched, 0);
        assert.ok((await readdir(parent)).includes("saved-original"));
        assert.deepEqual(await readdir(target), []);
        replace = false;
        assert.equal((await post()).status, 200);
        assert.equal(dispatched, 1);
        assert.equal(await readFile(join(main, "external.txt"), "utf8"), "Keep me");
        assert.ok((await readdir(checkout)).includes("openspec"));
        assert.ok((await readdir(parent)).includes("saved-original"));
      },
      async (cwd, args, remaining) => {
        if (args[0] === "context" && ++contexts === 2 && replace) {
          await rename(target, join(parent, "saved-original"));
          await mkdir(target);
        }
        return runOpenSpec(cwd, args, remaining);
      },
      {
        remove: async (...args) => {
          dispatched++;
          return rm(...args);
        },
      },
    );
  });
});

test("deletion rejects directory identities that collide as Numbers", async (t) => {
  const originalId = 9007199254740992n;
  const replacementId = originalId + 1n;
  assert.equal(Number(originalId), Number(replacementId));
  for (const component of ["planning", "target"])
    await t.test(component, async (t) => {
      const root = await mockProject("openspec-delete-identity-");
      const planning = join(root, "openspec");
      const parent = join(planning, "changes");
      const target = join(parent, "safe-change");
      const replaced = component === "planning" ? planning : target;
      const saved = join(root, "saved-original");
      let contexts = 0;
      let removed = 0;
      let replacement = false;
      const originalLstat = fsPromises.lstat;
      const mock = t.mock.method(fsPromises, "lstat", async (path, options) => {
        const value = await originalLstat(path, options);
        if (path === replaced) {
          const id = replacement ? replacementId : originalId;
          value.ino = options?.bigint ? id : Number(id);
        }
        return value;
      });
      try {
        await mkdir(target);
        await writeFile(join(target, "original.txt"), "Keep original");
        await withService(
          async (url) => {
            const response = await fetch(`${url}/delete`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({ directory: root, expectedRoot: root, change: "safe-change" }),
            });
            const value = await response.json();
            assert.equal(response.status, 409, JSON.stringify(value));
            assert.equal(
              value.error?.code,
              component === "planning" ? "PLANNING_CHANGED" : "ROOT_CHANGED",
            );
            assert.equal(contexts, 2);
            assert.equal(removed, 0);
            assert.equal(
              await readFile(join(target, "replacement.txt"), "utf8"),
              "Keep replacement",
            );
            const savedTarget =
              component === "planning" ? join(saved, "changes", "safe-change") : saved;
            assert.equal(
              await readFile(join(savedTarget, "original.txt"), "utf8"),
              "Keep original",
            );
          },
          async (_cwd, args) => {
            if (args[0] === "context" && ++contexts === 2) {
              await rename(replaced, saved);
              await mkdir(target, { recursive: true });
              await writeFile(join(target, "replacement.txt"), "Keep replacement");
              replacement = true;
            }
            return {
              ok: true,
              value: {
                root: { path: root },
                changes: [{ name: "safe-change", completedTasks: 0, totalTasks: 0 }],
                changeRoot: target,
                planningHome: { changesDir: parent },
              },
            };
          },
          {
            remove: async (...args) => {
              removed++;
              return rm(...args);
            },
          },
        );
      } finally {
        mock.mock.restore();
        await rm(root, { recursive: true, force: true });
      }
    });
});

test("shared deletion rejects replaced planning and active parent directories before removal", async () => {
  for (const component of ["planning", "parent"])
    await withProjects(async (main, checkout) => {
      await fixtureChange(main, "replace-parent", "Keep original and replacement");
      await rm(join(checkout, "openspec"), { recursive: true });
      await symlink(join(main, "openspec"), join(checkout, "openspec"), "dir");
      const planning = join(main, "openspec");
      const replaced = component === "planning" ? planning : join(planning, "changes");
      const saved = join(main, `saved-${component}`);
      let checks = 0;
      let removed = 0;
      await withService(
        async (url) => {
          const response = await fetch(`${url}/delete`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: checkout,
              expectedRoot: checkout,
              change: "replace-parent",
            }),
          });
          assert.equal(
            (await response.json()).error.code,
            component === "planning" ? "PLANNING_CHANGED" : "ROOT_CHANGED",
          );
          assert.equal(removed, 0);
          assert.ok(
            (await readdir(component === "planning" ? join(saved, "changes") : saved)).includes(
              "replace-parent",
            ),
          );
          assert.ok((await readdir(join(planning, "changes"))).includes("replace-parent"));
        },
        async (cwd, args, remaining) => {
          if (args[0] === "context" && ++checks === 2) {
            await rename(replaced, saved);
            await mkdir(join(planning, "changes", "replace-parent"), { recursive: true });
          }
          return runOpenSpec(cwd, args, remaining);
        },
        {
          remove: async (...args) => {
            removed++;
            return rm(...args);
          },
        },
      );
    });
});

test("rootless failed change reads verify a fresh listing before reporting availability", async () => {
  const root = await mockProject("openspec-rootless-");
  const other = await mkdtemp(join(tempDirectory, "openspec-rootless-other-"));
  try {
    for (const path of ["/tasks", "/document"]) {
      for (const [listedRoot, listed, expected] of [
        [root, false, "CHANGE_UNAVAILABLE"],
        [root, true, "OPENSPEC_ERROR"],
        [other, false, "ROOT_CHANGED"],
        [null, false, "NO_OPENSPEC_ROOT"],
      ]) {
        const calls = [];
        await withService(
          async (url) => {
            const response = await fetch(`${url}${path}`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({
                directory: root,
                expectedRoot: root,
                change: "missing",
                artifactId: "proposal",
              }),
            });
            assert.equal((await response.json()).error.code, expected);
            assert.deepEqual(calls, [path === "/tasks" ? "instructions" : "status", "list"]);
          },
          async (_directory, args) => {
            calls.push(args[0]);
            if (args[0] !== "list")
              return {
                ok: false,
                value: { status: [{ message: "Change not found" }] },
                error: { code: "OPENSPEC_ERROR", message: "Change not found", status: 422 },
              };
            return {
              ok: true,
              value: {
                root: listedRoot ? { path: listedRoot } : null,
                changes: listed ? [{ name: "missing", completedTasks: 0, totalTasks: 0 }] : [],
              },
            };
          },
        );
      }
    }
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(other, { recursive: true, force: true });
  }
});

test("real CLI missing tasks and documents report change unavailable, not missing root", async () => {
  await withProjects(async (root) => {
    await withService(async (url) => {
      for (const path of ["/tasks", "/document"]) {
        const response = await fetch(`${url}${path}`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({
            directory: root,
            expectedRoot: root,
            change: "missing",
            artifactId: "proposal",
          }),
        });
        assert.equal((await response.json()).error.code, "CHANGE_UNAVAILABLE");
      }
    });
  });
});

// Adapt single-change CLI fixtures to the CLI's batch envelope, without extra calls.
const batchRunner = (runner, id) => async (directory, args, remaining) => {
  const result = await runner(directory, args, remaining);
  if (args.includes("--all") && result.ok && !Array.isArray(result.value.changes))
    return {
      ok: true,
      value: { root: result.value.root, changes: [{ ...result.value, changeName: id }] },
    };
  return result;
};
async function summaryResponse(url, options) {
  const response = await fetch(url, options);
  const value = await response.json();
  const entry = value.changes?.[0];
  return {
    status: response.status,
    json: async () => (entry ? (entry.summary ?? { error: entry.error }) : value),
  };
}

test("summaries batch isolates CLI diagnostics, paths and metadata with one invocation", async () => {
  const root = await mockProject("openspec-batch-");
  const other = await mkdtemp(join(tempDirectory, "openspec-escape-"));
  const calls = [];
  const status = (id, extra = {}) => ({
    changeName: id,
    changeRoot: join(root, "openspec", "changes", id),
    artifacts: [],
    applyRequires: [],
    artifactPaths: {},
    ...extra,
  });
  for (const id of ["good", "bad-path", "bad-areas"])
    await mkdir(join(root, "openspec", "changes", id));
  await writeFile(
    join(root, "openspec", "changes", "bad-areas", ".openspec.yaml"),
    "affected_areas: not-an-array\n",
  );
  await writeFile(join(other, "proposal.md"), "Outside");
  let value = {
    root: { path: root },
    changes: [
      status("good"),
      { changeName: "bad-schema", status: [{ message: "Unknown schema" }] },
      status("bad-root", { changeRoot: other }),
      status("bad-path", {
        artifacts: [{ id: "proposal", status: "done", requires: [], outputPath: "proposal.md" }],
        artifactPaths: { proposal: { existingOutputPaths: [join(other, "proposal.md")] } },
      }),
      status("bad-areas"),
    ],
  };
  try {
    await withService(
      async (url) => {
        const post = () =>
          fetch(`${url}/summaries`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root }),
          });
        const response = await post();
        assert.equal(response.status, 200);
        const batch = await response.json();
        assert.equal(batch.changes[0].summary.id, "good");
        assert.deepEqual(
          batch.changes.slice(1).map((entry) => entry.error.code),
          ["OPENSPEC_ERROR", "BAD_CHANGE_ROOT", "BAD_DOCUMENT_PATH", "BAD_CLI_OUTPUT"],
        );
        assert.equal(batch.changes[1].error.message, "Unknown schema");
        assert.deepEqual(calls, [["status", "--all"]]);
        value = { root: { path: root }, changes: [] };
        assert.deepEqual((await (await post()).json()).changes, []);
        value = { root: { path: other }, changes: [] };
        assert.equal((await (await post()).json()).error.code, "ROOT_CHANGED");
        value = { root: { path: root }, changes: "invalid" };
        assert.equal((await (await post()).json()).error.code, "BAD_CLI_OUTPUT");
        value = undefined;
        assert.equal((await (await post()).json()).error.code, "OPENSPEC_ERROR");
      },
      async (_directory, args) => {
        calls.push(args);
        return {
          ok: false,
          value,
          error: { code: "OPENSPEC_ERROR", message: "Batch contains errors", status: 422 },
        };
      },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(other, { recursive: true, force: true });
  }
});

test("selected summaries read only named changes and preserve per-change errors", async () => {
  const root = await mockProject("openspec-selected-");
  const folder = join(root, "openspec", "changes");
  const calls = [];
  for (const id of ["good", "bad", "ignored"]) await mkdir(join(folder, id));
  await writeFile(join(folder, "bad", ".openspec.yaml"), "affected_areas: not-an-array\n");
  try {
    await withService(
      async (url) => {
        const read = async (changeIds, extra = {}) => {
          const response = await fetch(`${url}/summaries`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root, changeIds, ...extra }),
          });
          return { status: response.status, body: await response.json() };
        };
        const { status, body } = await read(["bad", "good"]);
        assert.equal(status, 200);
        assert.deepEqual(
          body.changes.map((entry) => entry.id),
          ["bad", "good"],
        );
        assert.equal(body.changes[0].error.code, "BAD_CLI_OUTPUT");
        assert.equal(body.changes[1].summary.id, "good");
        assert.deepEqual(calls, [
          ["status", "--change", "bad"],
          ["status", "--change", "good"],
        ]);
        assert.deepEqual((await read([])).body.changes, []);
        assert.deepEqual(calls.at(-1), ["context"]);
        for (const invalid of [null, "good", ["../good"], ["archive"], ["good", "good"]])
          assert.equal((await read(invalid)).status, 400);
        assert.equal((await read(["good"], { expectedPlanning: "replaced" })).status, 409);
        assert.equal(calls.length, 3);
      },
      async (_directory, args) => {
        calls.push(args);
        return {
          ok: true,
          value: {
            root: { path: root },
            changeRoot: join(folder, args[2] ?? "good"),
            artifacts: [],
            applyRequires: [],
            artifactPaths: {},
          },
        };
      },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("summaries accepts real CLI exit one while keeping a good change", async () => {
  await withProjects(async (root) => {
    await fixtureChange(root, "good");
    const bad = join(root, "openspec", "changes", "bad");
    await mkdir(bad, { recursive: true });
    await writeFile(join(bad, ".openspec.yaml"), "schema: nonexistent-schema\n");
    await withService(async (url) => {
      const response = await fetch(`${url}/summaries`, {
        method: "POST",
        headers: { authorization: "Bearer test-token" },
        body: JSON.stringify({ directory: root, expectedRoot: root }),
      });
      assert.equal(response.status, 200);
      const batch = await response.json();
      assert.ok(batch.changes.find((entry) => entry.id === "good").summary);
      assert.match(
        batch.changes.find((entry) => entry.id === "bad").error.message,
        /Unknown schema/,
      );
    });
  });
});

test("slimmer read routes use only their working command and reconcile missing tasks", async () => {
  const root = await mockProject("openspec-slim-");
  const changeRoot = join(root, "openspec", "changes", "slim");
  await mkdir(changeRoot);
  const calls = [];
  let missing = false;
  await writeFile(join(changeRoot, "proposal.md"), "Proposal");
  try {
    await withService(
      async (url) => {
        const post = (path) =>
          fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              change: "slim",
              artifactId: "proposal",
            }),
          });
        assert.equal((await post("/changes")).status, 200);
        assert.equal((await post("/document")).status, 200);
        assert.equal((await post("/tasks")).status, 200);
        assert.deepEqual(calls, ["list", "status", "instructions"]);
        missing = true;
        const response = await post("/tasks");
        assert.equal((await response.json()).error.code, "CHANGE_UNAVAILABLE");
        assert.deepEqual(calls.slice(-2), ["instructions", "list"]);
      },
      async (_directory, args) => {
        calls.push(args[0]);
        if (missing && args[0] === "instructions")
          return {
            ok: false,
            error: { code: "OPENSPEC_ERROR", message: "Missing change", status: 422 },
            value: { root: { path: root } },
          };
        return {
          ok: true,
          value: {
            root: { path: root },
            changes: [],
            tasks: [],
            changeRoot,
            artifacts: [
              { id: "proposal", status: "done", requires: [], outputPath: "proposal.md" },
            ],
            applyRequires: [],
            artifactPaths: { proposal: { existingOutputPaths: [join(changeRoot, "proposal.md")] } },
          },
        };
      },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("read root verification rejects missing, null, implicit and changed roots", async () => {
  const root = await mockProject("openspec-read-root-");
  const other = await mkdtemp(join(tempDirectory, "openspec-other-root-"));
  try {
    for (const [reported, code, status] of [
      [undefined, "NO_OPENSPEC_ROOT", 404],
      [null, "NO_OPENSPEC_ROOT", 404],
      [{ path: root, source: "implicit" }, "NO_OPENSPEC_ROOT", 404],
      [{ path: other }, "ROOT_CHANGED", 409],
    ]) {
      await withService(
        async (url) => {
          const response = await fetch(`${url}/changes`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root }),
          });
          assert.equal(response.status, status);
          assert.equal((await response.json()).error.code, code);
        },
        async (_directory, args) => ({
          ok: true,
          value: { root: args[0] === "context" ? { path: root } : reported, changes: [] },
        }),
      );
    }
    await withService(
      async (url) => {
        const response = await fetch(`${url}/changes`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root }),
        });
        assert.equal(response.status, 404);
        assert.equal((await response.json()).error.code, "NO_OPENSPEC_ROOT");
      },
      async (_directory, args) =>
        args[0] === "context"
          ? { ok: true, value: { root: { path: root } } }
          : {
              ok: false,
              error: { code: "OPENSPEC_ERROR", message: "No root", status: 422 },
              value: { root: null, status: [{ code: "no_openspec_root" }] },
            },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
    await rm(other, { recursive: true, force: true });
  }
});

async function withService(run, runner, options) {
  const server = createOpenSpecService("test-token", runner, options);
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

test("one request deadline stops a sequence of individually short commands", async (t) => {
  const root = await mockProject("openspec-budget-");
  const calls = [];
  const remainingBudgets = [];
  const durations = [];
  let firstStarted, secondStarted;
  const firstCommand = new Promise((resolve) => (firstStarted = resolve));
  const secondCommand = new Promise((resolve) => (secondStarted = resolve));
  try {
    await withService(
      async (url) => {
        t.mock.timers.enable({ apis: ["Date", "setTimeout"], now: 1000 });
        try {
          const request = fetch(`${url}/tasks`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root, change: "budget-change" }),
            signal: AbortSignal.timeout(2000),
          });
          const requestFinished = request.then(
            () => {
              throw new Error("Request completed before expected command entry.");
            },
            (error) => {
              throw error;
            },
          );
          // Advance only at runner entry so real HTTP and filesystem work cannot consume the budget.
          await Promise.race([firstCommand, requestFinished]);
          t.mock.timers.tick(45);
          await Promise.race([secondCommand, requestFinished]);
          assert.deepEqual(remainingBudgets, [70, 25]);
          t.mock.timers.tick(25);
          const response = await request;
          assert.equal(response.status, 504);
          assert.equal((await response.json()).error.code, "CLI_TIMEOUT");
          assert.deepEqual(calls, ["instructions", "list"]);
          assert.deepEqual(durations, [45]);
          // The timed-out request must not continue dispatching after its runner completes late.
          t.mock.timers.tick(20);
          await new Promise((resolve) => setImmediate(resolve));
          assert.deepEqual(durations, [45, 45]);
          assert.deepEqual(calls, ["instructions", "list"]);
        } finally {
          t.mock.timers.reset();
        }
      },
      async (_directory, args, remainingMs) => {
        calls.push(args[0]);
        remainingBudgets.push(remainingMs);
        const started = Date.now();
        const delay = new Promise((resolve) => setTimeout(resolve, 45));
        if (args[0] === "instructions") firstStarted();
        else secondStarted();
        await delay;
        durations.push(Date.now() - started);
        if (args[0] === "instructions")
          return {
            ok: false,
            error: { code: "OPENSPEC_ERROR", message: "Retryable", status: 422 },
            value: { root: { path: root } },
          };
        return {
          ok: true,
          value:
            args[0] === "context"
              ? { root: { path: root } }
              : { root: { path: root }, changeRoot: root, artifacts: [], applyRequires: [] },
        };
      },
      { timeoutMs: 70 },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("request deadline stops an incomplete body before dispatch and keeps health live", async () => {
  let calls = 0;
  await withService(
    async (url) => {
      const started = Date.now();
      await new Promise((resolve, reject) => {
        const request = httpRequest(`${url}/changes`, {
          method: "POST",
          headers: { authorization: "Bearer test-token", "content-type": "application/json" },
        });
        const timeout = setTimeout(() => {
          request.destroy();
          reject(new Error("Incomplete request outlived its budget."));
        }, 1500);
        request.on("response", (response) => {
          response.resume();
          response.on("end", () => {
            clearTimeout(timeout);
            resolve();
          });
        });
        request.on("error", () => {
          clearTimeout(timeout);
          resolve();
        });
        request.write('{"directory":');
      });
      assert.ok(Date.now() - started < 1000);
      assert.equal(calls, 0);
      assert.equal(
        (await fetch(`${url}/health`, { headers: { authorization: "Bearer test-token" } })).status,
        200,
      );
      const oversized = await fetch(`${url}/changes`, {
        method: "POST",
        headers: { authorization: "Bearer test-token" },
        body: JSON.stringify({ directory: "x".repeat(65_000) }),
      });
      assert.equal(oversized.status, 413);
      assert.equal((await oversized.json()).error.code, "BODY_TOO_LARGE");
    },
    async () => {
      calls++;
      throw new Error("Incomplete body started the CLI");
    },
    { timeoutMs: 80 },
  );
});

test("body receipt consumes the same budget as later CLI commands", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-body-budget-"));
  const calls = [];
  try {
    await withService(
      async (url) => {
        const result = await new Promise((resolve, reject) => {
          const request = httpRequest(`${url}/changes`, {
            method: "POST",
            headers: { authorization: "Bearer test-token", "content-type": "application/json" },
          });
          request.on("error", reject);
          request.on("response", (response) => {
            const chunks = [];
            response.on("data", (chunk) => chunks.push(chunk));
            response.on("end", () =>
              resolve({ status: response.statusCode, body: JSON.parse(Buffer.concat(chunks)) }),
            );
          });
          request.write('{"directory":');
          setTimeout(() => request.end(JSON.stringify(root) + "}"), 50);
        });
        assert.equal(result.status, 504);
        assert.equal(result.body.error.code, "CLI_TIMEOUT");
        assert.deepEqual(calls, ["list"]);
      },
      async (_directory, args, remaining) => {
        calls.push(args[0]);
        assert.ok(remaining < 85, `remaining budget ${remaining} should include body receipt`);
        await new Promise((resolve) => setTimeout(resolve, 55));
        return { ok: true, value: { root: { path: root } } };
      },
      { timeoutMs: 90 },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("encoded JSON exceeding the response limit fails without truncation and keeps health live", async () => {
  const root = await mockProject("openspec-escape-");
  const changeRoot = join(root, "openspec", "changes", "escape-change");
  await mkdir(changeRoot);
  const file = join(changeRoot, "proposal.md");
  await writeFile(file, "\u0001".repeat(60_000));
  try {
    await withService(
      async (url) => {
        const response = await fetch(`${url}/document`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({
            directory: root,
            expectedRoot: root,
            change: "escape-change",
            artifactId: "proposal",
          }),
        });
        assert.equal(response.status, 413);
        const { error } = await response.json();
        assert.equal(error.code, "RESPONSE_TOO_LARGE");
        assert.equal(error.outcome, undefined);
        const health = await fetch(`${url}/health`, {
          headers: { authorization: "Bearer test-token" },
        });
        assert.equal(health.status, 200);
      },
      async (_directory, args) => ({
        ok: true,
        value:
          args[0] === "context"
            ? { root: { path: root } }
            : {
                root: { path: root },
                changeRoot,
                artifacts: [
                  { id: "proposal", status: "done", requires: [], outputPath: "proposal.md" },
                ],
                applyRequires: ["proposal"],
                artifactPaths: { proposal: { existingOutputPaths: [file] } },
              },
      }),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("metadata response overflow retains unknown mutation outcome without changing read errors", async () => {
  const root = await mockProject("openspec-metadata-response-");
  const target = join(root, "openspec", "changes", "large-metadata");
  await mkdir(target);
  const metadata = join(target, ".openspec.yaml");
  await writeFile(metadata, `goal: Original\naffected_areas:\n  - ${"\\".repeat(130_000)}\n`);
  try {
    await withService(
      async (url) => {
        const post = async (path, body = {}) => {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              change: "large-metadata",
              ...body,
            }),
          });
          return { status: response.status, value: await response.json() };
        };
        const mutated = await post("/metadata", { field: "goal", value: "Saved" });
        assert.equal(mutated.status, 413);
        assert.equal(mutated.value.error.code, "RESPONSE_TOO_LARGE");
        assert.match(await readFile(metadata, "utf8"), /goal: Saved/);
        assert.equal(mutated.value.error.outcome, "unknown");
        const read = await post("/metadata/get");
        assert.equal(read.status, 413);
        assert.equal(read.value.error.code, "RESPONSE_TOO_LARGE");
        assert.equal(read.value.error.outcome, undefined);
      },
      async (_directory, args) => ({
        ok: true,
        value:
          args[0] === "list"
            ? {
                root: { path: root },
                changes: [{ name: "large-metadata", completedTasks: 0, totalTasks: 0 }],
              }
            : { root: { path: root } },
      }),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("goal metadata is byte-bounded before YAML parsing while absent and boundary files work", async () => {
  const root = await mockProject("openspec-goal-bound-");
  const changeRoot = join(root, "openspec", "changes", "goal-change");
  const metadataPath = join(changeRoot, ".openspec.yaml");
  await mkdir(changeRoot, { recursive: true });
  const calls = [];
  const runner = async (_directory, args) => (
    calls.push(args[0]),
    {
      ok: true,
      value:
        args[0] === "context"
          ? { root: { path: root } }
          : {
              root: { path: root },
              changeRoot,
              artifacts: [],
              applyRequires: [],
              artifactPaths: {},
            },
    }
  );
  try {
    await withService(
      async (url) => {
        const summary = async (preflight = false) => {
          const before = calls.length;
          const response = await summaryResponse(`${url}/summaries`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root, change: "goal-change" }),
          });
          assert.deepEqual(calls.slice(before), preflight ? [] : ["status"]);
          return { status: response.status, value: await response.json() };
        };
        assert.deepEqual((await summary()).value.affectedAreas, []);
        assert.deepEqual((await summary()).value.goal, null);
        for (const [areas, expected] of [
          [undefined, []],
          [[], []],
          [
            ["auth", "api", "auth", " <b>literal</b> "],
            ["auth", "api", "auth", " <b>literal</b> "],
          ],
        ]) {
          await writeFile(
            metadataPath,
            JSON.stringify({
              goal: "Kept goal",
              ...(areas === undefined ? {} : { affected_areas: areas }),
            }),
          );
          const result = await summary();
          assert.equal(result.status, 200);
          assert.equal(result.value.goal, "Kept goal");
          assert.deepEqual(result.value.affectedAreas, expected);
        }
        for (const areas of [null, "auth", {}, [""], [1], ["auth", false]]) {
          await writeFile(metadataPath, JSON.stringify({ affected_areas: areas }));
          assert.equal((await summary()).value.error.code, "BAD_CLI_OUTPUT");
        }
        const header = "goal: boundary\n# ";
        await writeFile(metadataPath, header + "x".repeat(240_000 - Buffer.byteLength(header)));
        assert.equal((await summary()).value.goal, "boundary");
        await writeFile(metadataPath, header + "x".repeat(240_001 - Buffer.byteLength(header)));
        const oversized = await summary();
        assert.equal(oversized.status, 200);
        assert.equal(oversized.value.error.code, "METADATA_TOO_LARGE");
        await writeFile(
          metadataPath,
          `${header}é${"x".repeat(240_001 - Buffer.byteLength(header) - 2)}`,
        );
        assert.equal((await summary()).value.error.code, "METADATA_TOO_LARGE");
        await writeFile(metadataPath, "goal: café\n");
        assert.equal((await summary()).value.goal, "café");
        await rm(metadataPath);
        const outside = join(root, "outside.yaml");
        await writeFile(outside, "affected_areas: [unsafe]\n");
        await symlink(outside, metadataPath, "file");
        assert.equal((await summary(true)).value.error.code, "BAD_METADATA_PATH");
        assert.equal(
          (await fetch(`${url}/health`, { headers: { authorization: "Bearer test-token" } }))
            .status,
          200,
        );
      },
      batchRunner(runner, "goal-change"),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI launches installed OpenSpec with intact arguments in a project path with spaces", async () => {
  const root = await mockProject("openspec installed & ");
  try {
    await writeFile(join(root, "openspec", "config.yaml"), "schema: spec-driven\n");
    const version = await runOpenSpec(root, ["version"]);
    assert.equal(version.ok, true, JSON.stringify(version));
    assert.match(version.value.version, /^\d+\.\d+\.\d+/);
    if (process.env.OPENSPEC_TEST_INSTALL === "npm") {
      assert.equal(version.value.install.packageManager, "npm");
      assert.equal(version.value.install.scope, "global");
    } else if (process.env.OPENSPEC_TEST_INSTALL === "standalone") {
      assert.equal(version.value.install.scope, "standalone");
    }
    for (const [index, newline] of ["\n", "\r\n"].entries()) {
      const sentinel = join(root, "injected.txt");
      const goal = `Support "Windows" & macOS with 日本語${newline}& echo injected > "${sentinel}"${newline}%PATH% !COMSPEC! ^ | < >`;
      const name = `native-launch-${index}`;
      const created = await runOpenSpec(root, ["new", "change", name, "--goal", goal]);
      assert.equal(created.ok, true, JSON.stringify(created));
      assert.equal(created.value.change.id, name);
      const metadata = parseYaml(
        await readFile(join(root, "openspec", "changes", name, ".openspec.yaml"), "utf8"),
      );
      assert.equal(metadata.goal, goal);
      assert.equal((await readdir(root)).includes("injected.txt"), false);
    }
    const context = await runOpenSpec(root, ["context"]);
    assert.equal(context.ok, true, JSON.stringify(context));
    assert.equal(context.value.root.path, root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// Plain #!/usr/bin/env node specimens from npm/cmd-shim:
// v6.0.3, 6283211cbd16527bbd575f6d1ce12b92333d696b;
// v9.0.2 source, 7667c245e7d9259b5f88b77fb71b497ffcc26976.
function npmNodeShim(target, current = false) {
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

test("CLI recognised npm templates preserve literal multiline arguments and child environment", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec npm & "));
  const saved = { ...process.env };
  try {
    const bin = join(root, "node_modules", "@fission-ai", "openspec", "bin");
    await mkdir(bin, { recursive: true });
    await writeFile(
      join(bin, "..", "package.json"),
      JSON.stringify({
        name: "@fission-ai/openspec",
        version: "2.3.0",
        bin: { openspec: "bin/openspec.js" },
      }),
    );
    await writeFile(
      join(bin, "openspec.js"),
      "#!/usr/bin/env node\nconsole.log(JSON.stringify({args:process.argv.slice(2),cwd:process.cwd(),pathExt:process.env.PATHEXT}));\n",
    );
    // A real native process exercises product argument transport even on Linux.
    await fsPromises.copyFile(process.execPath, join(root, "node.exe"));
    await chmod(join(root, "node.exe"), 0o700);
    const wrapper = join(root, "openspec.cmd");
    for (const current of [false, true]) {
      for (const newline of ["\n", "\r\n"]) {
        await writeFile(
          wrapper,
          npmNodeShim("node_modules\\@fission-ai\\openspec\\bin\\openspec.js", current).replaceAll(
            "\n",
            newline,
          ),
        );
        const goal = `日本語 "quotes"${newline}& echo injected > injected.txt${newline}%PATH% !secret! ^ | < >`;
        const result = await runOpenSpec(root, ["--goal", goal], 2000, {
          binary: wrapper,
          platform: "win32",
          env: { ...process.env, PATHEXT: ".COM;.JS;.EXE;.CMD" },
        });
        assert.equal(result.ok, true, JSON.stringify(result));
        assert.deepEqual(result.value.args, ["--goal", goal, "--json"]);
        assert.equal(result.value.cwd, root);
        assert.equal(result.value.pathExt, current ? ".COM;.EXE;.CMD " : ".COM;.JS;.EXE;.CMD");
        assert.equal((await readdir(root)).includes("injected.txt"), false);
      }
    }
    assert.ok(
      JSON.stringify({ ...process.env }) === JSON.stringify(saved),
      "launcher resolution must not mutate the service environment",
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI Windows selection honours cwd PATH casing entries PATHEXT and extensionless fallback", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-selection-"));
  const originalCwd = process.cwd();
  try {
    const cwd = join(root, "project");
    const path = join(cwd, "relative bin");
    await mkdir(path, { recursive: true });
    await writeFile(join(path, "openspec.EXE"), "");
    await writeFile(join(path, "openspec.CMD"), "");
    const env = {
      PATH: join(root, "wrong"),
      Path: `"relative bin";;missing`,
      PATHEXT: ".CMD;.EXE",
    };
    assert.equal(await resolveWindowsCommand("openspec", cwd, env), join(path, "openspec.CMD"));
    await writeFile(join(cwd, "openspec.EXE"), "");
    assert.equal(await resolveWindowsCommand("openspec", cwd, env), join(cwd, "openspec.EXE"));
    assert.equal(
      await resolveWindowsCommand("relative bin/openspec", cwd, env),
      join(path, "openspec.CMD"),
    );
    assert.equal(
      await resolveWindowsCommand(join(path, "openspec.EXE"), cwd, env),
      join(path, "openspec.EXE"),
    );
    await writeFile(join(cwd, "openspec"), "");
    await rm(join(cwd, "openspec.EXE"));
    assert.equal(await resolveWindowsCommand("openspec", cwd, env), join(path, "openspec.CMD"));
    await rm(join(path, "openspec.CMD"));
    await rm(join(path, "openspec.EXE"));
    assert.equal(await resolveWindowsCommand("openspec", cwd, env), join(cwd, "openspec"));
    assert.equal(process.cwd(), originalCwd);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI npm qualification checks global local linked identity and exact wrapper interpreter semantics", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-qualification-"));
  try {
    const packageRoot = join(root, "package");
    const entry = join(packageRoot, "bin", "openspec.js");
    const metadata = join(packageRoot, "package.json");
    await mkdir(join(packageRoot, "bin"), { recursive: true });
    const packageData = {
      name: "@fission-ai/openspec",
      version: "2.3.0",
      bin: { openspec: "bin/openspec.js" },
    };
    const source = "#!/usr/bin/env node\nconsole.log('{}');\n";
    await writeFile(metadata, JSON.stringify(packageData));
    await writeFile(entry, source);
    const interpreterDir = join(root, "interpreters");
    await mkdir(interpreterDir);
    await writeFile(join(interpreterDir, "node.EXE"), "");
    await writeFile(join(interpreterDir, "node.JS"), "");
    await mkdir(join(root, "different-interpreter"));
    await writeFile(join(root, "different-interpreter", "node.EXE"), "");
    const env = { Path: interpreterDir, PATHEXT: ".COM;.JS;.EXE;.CMD" };
    for (const layout of ["global", "local", "linked"]) {
      const prefix = join(root, layout);
      const shimDir = layout === "local" ? join(prefix, "node_modules", ".bin") : prefix;
      const installed = join(prefix, "node_modules", "@fission-ai", "openspec");
      await mkdir(shimDir, { recursive: true });
      await mkdir(join(prefix, "node_modules", "@fission-ai"), { recursive: true });
      if (layout === "linked") await symlink(packageRoot, installed, "junction");
      else await fsPromises.cp(packageRoot, installed, { recursive: true });
      const target = relative(shimDir, join(installed, "bin", "openspec.js")).replaceAll("/", "\\");
      const wrapper = join(shimDir, "openspec.cmd");
      const qualify = () => resolveOpenSpecLaunch(root, wrapper, ["literal\nvalue"], env, "win32");
      await writeFile(wrapper, npmNodeShim(target));
      let launch = await qualify();
      assert.equal(
        launch.native,
        false,
        "legacy endLocal restores .JS, so earlier node.JS prevents qualification",
      );
      assert.equal(launch.interpreter, "path");
      const validVersionRejection = await runOpenSpec(
        root,
        ["private-goal\nprivate-secret"],
        1000,
        {
          binary: wrapper,
          platform: "win32",
          env,
        },
      );
      assert.equal(validVersionRejection.error.code, "CLI_UNSUPPORTED_LAUNCHER");
      assert.match(validVersionRejection.error.message, /openspec=2\.3\.0(?:\s|$)/);
      await writeFile(wrapper, npmNodeShim(target, true));
      launch = await qualify();
      assert.equal(launch.native, true, layout);
      assert.equal(launch.command, join(interpreterDir, "node.EXE"));
      assert.equal(launch.env.PATHEXT, ".COM;.EXE;.CMD ");
      assert.equal(env.PATHEXT, ".COM;.JS;.EXE;.CMD");
      for (const ambiguousEnv of [
        { ...env, PATH: join(root, "different-interpreter") },
        { ...env, PathExt: ".EXE;.JS;.CMD" },
      ]) {
        assert.equal(
          (await resolveOpenSpecLaunch(root, wrapper, [], ambiguousEnv, "win32")).native,
          false,
          "duplicate PATH/PATHEXT casing retains the original child-environment semantics",
        );
      }
      await writeFile(join(shimDir, "node.exe"), "");
      for (const current of [false, true]) {
        await writeFile(wrapper, npmNodeShim(target, current).trimEnd());
        launch = await qualify();
        assert.equal(launch.native, true);
        assert.equal(launch.command, join(shimDir, "node.exe"));
        assert.equal(launch.env.PATHEXT, current ? ".COM;.EXE;.CMD " : env.PATHEXT);
      }
      for (const changed of [
        npmNodeShim(target, true) + "echo private-wrapper\n",
        npmNodeShim(target, true).replace('SET "_prog=node"', 'SET "_prog=other"'),
        npmNodeShim(target, true).replace('"%_prog%"  ', '"%_prog%" --flag '),
        npmNodeShim(target, true).replace("SETLOCAL", "SET private=value\nSETLOCAL"),
      ]) {
        await writeFile(wrapper, changed);
        assert.equal((await qualify()).native, false, "wrapper edits retain secure fallback");
      }
      await writeFile(wrapper, npmNodeShim(target, true));
      const installedMetadata = join(installed, "package.json");
      const installedEntry = join(installed, "bin", "openspec.js");
      for (const invalid of [
        { ...packageData, name: "other" },
        { ...packageData, bin: { openspec: "other.js" } },
        { ...packageData, bin: "bin/openspec.js" },
      ]) {
        await writeFile(installedMetadata, JSON.stringify(invalid));
        assert.equal((await qualify()).native, false);
      }
      await writeFile(installedMetadata, JSON.stringify(packageData));
      await writeFile(installedEntry, "#!/usr/bin/env node --flag\n");
      assert.equal((await qualify()).native, false, "non-plain shebang is not bypassed");
      await writeFile(installedEntry, source);
      await writeFile(
        installedMetadata,
        JSON.stringify({ ...packageData, version: "../../private-secret" }),
      );
      await rm(join(shimDir, "node.exe"));
      await writeFile(wrapper, npmNodeShim(target));
      const rejected = await runOpenSpec(root, ["private-goal\nprivate-secret"], 1000, {
        binary: wrapper,
        platform: "win32",
        env,
      });
      assert.equal(rejected.error.code, "CLI_UNSUPPORTED_LAUNCHER");
      assert.match(rejected.error.message, /openspec=unknown/);
      assert.doesNotMatch(JSON.stringify(rejected), /private-|packageRoot|\.cmd|\.js/i);
      await writeFile(installedMetadata, JSON.stringify(packageData));
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI npm command qualification retains cross-spawn service PATHEXT selection", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-command-parity-"));
  const saved = process.env.PATHEXT;
  try {
    process.env.PATHEXT = ".EXE;.CMD";
    await writeFile(join(root, "openspec.EXE"), "");
    await writeFile(
      join(root, "openspec.CMD"),
      npmNodeShim("node_modules\\@fission-ai\\openspec\\bin\\openspec.js", true),
    );
    const env = { Path: root, PATHEXT: ".CMD;.EXE" };
    const launch = await resolveOpenSpecLaunch(root, "openspec", [], env, "win32");
    assert.equal(launch.native, false);
    assert.equal(
      launch.template,
      "not-batch",
      "service PATHEXT selects the standalone EXE before the supplied environment's CMD",
    );
    assert.equal(launch.command, "openspec");
  } finally {
    if (saved === undefined) delete process.env.PATHEXT;
    else process.env.PATHEXT = saved;
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI unsupported pre-spawn rejection survives creation adapter and HTTP but code strings do not", async (t) => {
  const root = await mockProject("openspec-private-sentinel-");
  const wrapper = join(root, "private-token.cmd");
  await writeFile(wrapper, "@echo off\nREM private-wrapper-secret\n");
  const spawnMock = t.mock.method(childProcess, "spawn", () => {
    throw new Error("Unsupported multiline transport must not spawn");
  });
  try {
    const rejection = await runOpenSpec(root, ["--goal", "private-goal\nprivate-secret"], 1000, {
      binary: wrapper,
      platform: "win32",
      env: { Path: "private-env", PATHEXT: ".CMD" },
    });
    assert.equal(rejection.error.code, "CLI_UNSUPPORTED_LAUNCHER");
    assert.match(rejection.error.message, /OpenSpec was not started/);
    assert.match(rejection.error.message, /Settings > About/);
    assert.match(
      rejection.error.message,
      /wrapper=unrecognised interpreter=unknown openspec=unknown/,
    );
    assert.doesNotMatch(JSON.stringify(rejection), /private-|sha256|hash|REM |\.cmd/);
    for (const trusted of [true, false]) {
      let writes = 0;
      await withService(
        async (url) => {
          const response = await fetch(`${url}/create`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              name: "safe-name",
              goal: "private-goal\nprivate-secret",
            }),
          });
          const result = await response.json();
          assert.equal(response.status, 422);
          assert.equal(result.error.code, "CLI_UNSUPPORTED_LAUNCHER");
          assert.equal(result.error.outcome, trusted ? undefined : "unknown");
          assert.equal(writes, 1);
          assert.doesNotMatch(JSON.stringify(result), /private-|\.cmd/);
        },
        async (_directory, args) => {
          if (args[0] === "context") return { ok: true, value: { root: { path: root } } };
          writes++;
          return trusted ? rejection : JSON.parse(JSON.stringify(rejection));
        },
      );
    }
    assert.equal(spawnMock.mock.callCount(), 0);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test(
  "CLI resolution deadline settles held filesystem work and late success or failure cannot spawn",
  { timeout: 2000 },
  async (t) => {
    const root = await mkdtemp(join(tempDirectory, "openspec-resolution-deadline-"));
    try {
      for (const rejectLate of [false, true]) {
        let release;
        let started;
        const entered = new Promise((resolve) => (started = resolve));
        const held = new Promise((resolve, reject) => {
          release = () =>
            rejectLate
              ? reject(new Error("late failure"))
              : resolve({ isFile: () => true, size: 0 });
        });
        const mock = t.mock.method(fsPromises, "stat", () => {
          started();
          return held;
        });
        const readMock = t.mock.method(fsPromises, "readFile", async () => "@echo off\n");
        const spawnMock = t.mock.method(childProcess, "spawn", () => {
          throw new Error("Late resolution must not spawn");
        });
        const operation = runOpenSpec(root, ["version"], 40, {
          binary: join(root, "openspec.cmd"),
          platform: "win32",
        });
        await entered;
        let watchdog;
        const result = await Promise.race([
          operation,
          new Promise((resolve) => {
            watchdog = setTimeout(() => resolve(undefined), 500);
          }),
        ]);
        clearTimeout(watchdog);
        release();
        await new Promise((resolve) => setImmediate(resolve));
        const spawns = spawnMock.mock.callCount();
        mock.mock.restore();
        readMock.mock.restore();
        spawnMock.mock.restore();
        assert.ok(result, "request must settle before held filesystem work is released");
        assert.equal(result.error.code, "CLI_TIMEOUT");
        assert.equal(
          spawns,
          0,
          `late ${rejectLate ? "rejection" : "success"} must not attempt a process launch`,
        );
        assert.deepEqual(await readdir(root), []);
      }
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  },
);

test("CLI preserves argument boundaries and distinguishes launch and operation failures", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec arguments & "));
  const script = join(root, "fake-cli");
  try {
    await writeFile(
      script,
      `#!/usr/bin/env node
if (process.argv.includes("fail")) { process.stderr.write("Operation refused"); process.exit(2); }
process.stdout.write(JSON.stringify({ args: process.argv.slice(2), cwd: process.cwd() }));
`,
    );
    await chmod(script, 0o700);
    const args = ["new", "change", "native-launch", "--goal", 'Support "quotes" & 日本語'];
    const result = await runOpenSpec(root, args, 2000, { binary: script });
    assert.deepEqual(result, { ok: true, value: { args: [...args, "--json"], cwd: root } });
    const failed = await runOpenSpec(root, ["fail"], 2000, { binary: script });
    assert.equal(failed.error.code, "OPENSPEC_ERROR");
    assert.equal(failed.error.message, "Operation refused");
    const missing = await runOpenSpec(root, [], 2000, { binary: join(root, "absent") });
    assert.equal(missing.error.code, "CLI_UNAVAILABLE");
    for (const output of ["{", "[]", "null", '"text"', "1"]) {
      await writeFile(
        script,
        `#!/usr/bin/env node\nprocess.stdout.write(${JSON.stringify(output)});\n`,
      );
      const malformed = await runOpenSpec(root, ["config", "list"], 2000, { binary: script });
      await withService(
        async (url) => {
          const response = await fetch(`${url}/project/skills`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root }),
          });
          assert.equal(
            response.status,
            502,
            `Successful malformed stdout ${output} must not select legacy defaults`,
          );
          assert.equal((await response.json()).error.code, "BAD_CLI_OUTPUT");
        },
        (cwd, args, remaining, options) =>
          runOpenSpec(cwd, args, remaining, { ...options, binary: script }),
      );
      assert.equal(malformed.error.code, "BAD_CLI_OUTPUT");
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("CLI bounds stdout and stderr and force-kills a process ignoring termination", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-process-"));
  try {
    const script = join(root, "fake-cli");
    for (const [mode, output] of [
      ["stdout", "stdout"],
      ["stderr", "stderr"],
    ]) {
      await writeFile(
        script,
        `#!/usr/bin/env node\nprocess.${output}.write('x'.repeat(300));\nsetInterval(() => {}, 1000);\n`,
      );
      await chmod(script, 0o700);
      const result = await runOpenSpec(root, [], 500, {
        binary: script,
        stdoutBytes: 100,
        stderrBytes: 100,
        graceMs: 30,
      });
      assert.equal(result.ok, false, mode);
      assert.equal(result.error.code, "CLI_OUTPUT_TOO_LARGE", mode);
    }
    await writeFile(
      script,
      `#!/usr/bin/env node\nrequire('node:fs').writeFileSync(${JSON.stringify(join(root, "child.pid"))}, String(process.pid));\nprocess.on('SIGTERM', () => {});\nsetInterval(() => {}, 1000);\n`,
    );
    const timeoutMs = 1_000;
    const started = Date.now();
    const result = await runOpenSpec(root, [], timeoutMs, { binary: script, graceMs: 30 });
    assert.equal(result.ok, false);
    assert.equal(result.error.code, "CLI_TIMEOUT");
    assert.ok(Date.now() - started < 2_000);
    const pid = Number(await readFile(join(root, "child.pid"), "utf8"));
    assert.throws(() => process.kill(pid, 0), { code: "ESRCH" });
    await writeFile(
      script,
      "#!/usr/bin/env node\nprocess.stdout.write('x'.repeat(300));\nsetInterval(() => {}, 1000);\n",
    );
    await withService(
      async (url) => {
        const response = await fetch(`${url}/changes`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root }),
        });
        assert.equal(response.status, 413);
        assert.equal((await response.json()).error.code, "CLI_OUTPUT_TOO_LARGE");
        const health = await fetch(`${url}/health`, {
          headers: { authorization: "Bearer test-token" },
        });
        assert.equal(health.status, 200);
      },
      (directory, args, remaining) =>
        runOpenSpec(directory, args, remaining, {
          binary: script,
          stdoutBytes: 100,
          graceMs: 30,
        }),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("scoped routes expose distinct current documents and reject root changes and escapes", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-scoped-"));
  const changeRoot = join(root, "openspec", "changes", "two-docs");
  await mkdir(join(changeRoot, "specs"), { recursive: true });
  await writeFile(join(changeRoot, "specs", "first.md"), "First file");
  await writeFile(join(changeRoot, "specs", "second.md"), "Second file");
  await writeFile(join(root, "foreign.md"), "Foreign file");
  await symlink(join(root, "foreign.md"), join(changeRoot, "specs", "escape.md"), "file");
  let paths = [join(changeRoot, "specs", "first.md"), join(changeRoot, "specs", "second.md")];
  const calls = [];
  const runner = async (_directory, args) => {
    calls.push(args[0]);
    return {
      ok: true,
      value:
        args[0] === "context"
          ? { root: { path: root } }
          : args[0] === "list"
            ? {
                root: { path: root },
                changes: [{ name: "two-docs", completedTasks: 0, totalTasks: 0 }],
              }
            : args[0] === "status"
              ? {
                  root: { path: root },
                  changeRoot,
                  artifacts: [
                    { id: "specs", status: "done", outputPath: "specs/**/*.md", requires: [] },
                  ],
                  applyRequires: ["specs"],
                  artifactPaths: { specs: { existingOutputPaths: paths } },
                }
              : args[0] === "instructions"
                ? { root: { path: root }, tasks: [] }
                : { change: "two-docs" },
    };
  };
  const post = (url, path, body) =>
    fetch(`${url}${path}`, {
      method: "POST",
      headers: { authorization: "Bearer test-token" },
      body: JSON.stringify({ directory: root, expectedRoot: root, ...body }),
    });
  try {
    await withService(
      async (url) => {
        const mismatch = await post(url, "/create", {
          name: "not-written",
          goal: "No write",
          expectedRoot: "/different",
        });
        assert.equal(mismatch.status, 409);
        assert.equal((await mismatch.json()).error.code, "ROOT_CHANGED");
        assert.equal(calls.includes("new"), false);
        const listing = await post(url, "/changes", {});
        assert.equal(listing.status, 200);
        assert.deepEqual(
          (await listing.json()).changes.map((item) => item.id),
          ["two-docs"],
        );
        const summary = await post(url, "/summaries", {});
        assert.equal(summary.status, 200);
        const metadata = (await summary.json()).changes[0].summary;
        assert.equal(metadata.id, "two-docs");
        const documents = metadata.documents;
        assert.deepEqual(
          documents.map((item) => item.label),
          [join("specs", "first.md"), join("specs", "second.md")],
        );
        for (const [index, expected] of ["First file", "Second file"].entries()) {
          const document = await post(url, "/document", {
            change: "two-docs",
            artifactId: "specs",
            selector: documents[index].selector,
          });
          assert.equal(document.status, 200);
          assert.equal((await document.json()).content, expected);
        }
        paths = paths.toReversed();
        const reordered = await post(url, "/document", {
          change: "two-docs",
          artifactId: "specs",
          selector: documents[0].selector,
        });
        assert.equal((await reordered.json()).content, "First file");
        paths = [paths[0]];
        const removed = await post(url, "/document", {
          change: "two-docs",
          artifactId: "specs",
          selector: documents[0].selector,
        });
        assert.equal(removed.status, 404);
        paths = [join(changeRoot, "specs", "escape.md")];
        const escaped = await post(url, "/document", {
          change: "two-docs",
          artifactId: "specs",
          selector: "specs/escape.md",
        });
        assert.notEqual(escaped.status, 200);
        assert.equal(calls.filter((arg) => arg === "instructions").length, 0);
      },
      batchRunner(runner, "two-docs"),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("board metadata stays lightweight and Tasks returns only CLI records", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-light-"));
  const changeRoot = join(root, "openspec", "changes", "light-change");
  await mkdir(changeRoot, { recursive: true });
  await writeFile(
    join(changeRoot, "tasks.md"),
    "# Local heading\n- [ ] CLI first line\n  More text",
  );
  const calls = [];
  const runner = async (_directory, args) => {
    calls.push(args[0]);
    return {
      ok: true,
      value:
        args[0] === "context"
          ? { root: { path: root } }
          : args[0] === "list"
            ? {
                root: { path: root },
                changes: [{ name: "light-change", completedTasks: 0, totalTasks: 1 }],
              }
            : args[0] === "status"
              ? {
                  root: { path: root },
                  changeRoot,
                  artifacts: [
                    { id: "tasks", status: "done", outputPath: "tasks.md", requires: [] },
                  ],
                  applyRequires: ["tasks"],
                  artifactPaths: { tasks: { existingOutputPaths: [join(changeRoot, "tasks.md")] } },
                }
              : {
                  root: { path: root },
                  tasks: [{ id: "1", description: "CLI first line", done: false }],
                },
    };
  };
  const post = (url, path, body = {}) =>
    fetch(`${url}${path}`, {
      method: "POST",
      headers: { authorization: "Bearer test-token" },
      body: JSON.stringify({
        directory: root,
        expectedRoot: root,
        change: "light-change",
        ...body,
      }),
    });
  try {
    await withService(
      async (url) => {
        const listing = await post(url, "/changes");
        assert.equal(listing.status, 200);
        const summary = await post(url, "/summaries");
        assert.equal(summary.status, 200);
        assert.deepEqual(calls, ["list", "status"]);
        assert.equal((await summary.json()).changes[0].summary.documents[0].selector, "tasks.md");
        const tasks = await post(url, "/tasks");
        assert.equal(tasks.status, 200);
        assert.deepEqual((await tasks.json()).tasks, [
          { id: "1", description: "CLI first line", done: false },
        ]);
        assert.deepEqual(calls.slice(-1), ["instructions"]);
      },
      batchRunner(runner, "light-change"),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a failed status confirms missing changes before reporting them unavailable", async () => {
  const root = await mockProject("openspec-missing-");
  const calls = [];
  const runner = async (_directory, args) => {
    calls.push(args[0]);
    if (args[0] === "context") return { ok: true, value: { root: { path: root } } };
    if (args[0] === "status")
      return {
        ok: false,
        error: { code: "OPENSPEC_ERROR", message: "Change could not be read.", status: 422 },
      };
    return { ok: true, value: { root: { path: root }, changes: [] } };
  };
  try {
    await withService(async (url) => {
      const response = await fetch(`${url}/document`, {
        method: "POST",
        headers: { authorization: "Bearer test-token" },
        body: JSON.stringify({
          directory: root,
          expectedRoot: root,
          change: "missing-change",
          artifactId: "proposal",
          selector: "proposal.md",
        }),
      });
      assert.equal(response.status, 404);
      assert.equal((await response.json()).error.code, "CHANGE_UNAVAILABLE");
      assert.deepEqual(calls, ["status", "list"]);
    }, runner);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a failed status stays retryable for a listed change and propagates root replacement", async () => {
  const root = await mockProject("openspec-status-root-");
  const other = await mkdtemp(join(tempDirectory, "openspec-other-root-"));
  let listedRoot = root;
  const runner = async (_directory, args) => {
    if (args[0] === "context") return { ok: true, value: { root: { path: root } } };
    if (args[0] === "status")
      return {
        ok: false,
        error: { code: "OPENSPEC_ERROR", message: "Status temporarily unavailable.", status: 422 },
      };
    return {
      ok: true,
      value: {
        root: { path: listedRoot },
        changes: [{ name: "listed-change", completedTasks: 0, totalTasks: 0 }],
      },
    };
  };
  try {
    await withService(async (url) => {
      const request = () =>
        fetch(`${url}/document`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({
            directory: root,
            expectedRoot: root,
            change: "listed-change",
            artifactId: "proposal",
          }),
        });
      const transient = await request();
      assert.equal(transient.status, 422);
      assert.equal((await transient.json()).error.code, "OPENSPEC_ERROR");
      listedRoot = other;
      const replaced = await request();
      assert.equal(replaced.status, 409);
      assert.equal((await replaced.json()).error.code, "ROOT_CHANGED");
    }, runner);
  } finally {
    await Promise.all(
      [root, other].map((directory) => rm(directory, { recursive: true, force: true })),
    );
  }
});

test("scoped routes read and create changes in a disposable real OpenSpec project", async () => {
  await withProjects(async (directory) => {
    await fixtureChange(directory, "real-change", "Real fixture goal");
    await withService(async (url) => {
      const post = async (path, body) =>
        fetch(`${url}${path}`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, ...body }),
        });
      const listing = await post("/changes", {});
      assert.equal(listing.status, 200);
      const { root, changes } = await listing.json();
      assert.deepEqual(
        changes.map((item) => item.id),
        ["real-change"],
      );
      const summary = await post("/summaries", { expectedRoot: root });
      assert.equal(summary.status, 200);
      const metadata = (await summary.json()).changes.find(
        (entry) => entry.id === "real-change",
      ).summary;
      assert.equal(metadata.goal, "Real fixture goal");
      const documents = metadata.documents;
      const proposal = documents.find((item) => item.artifactId === "proposal");
      assert.ok(proposal);
      const document = await post("/document", {
        expectedRoot: root,
        change: "real-change",
        artifactId: "proposal",
        selector: proposal.selector,
      });
      assert.equal(document.status, 200);
      assert.match((await document.json()).content, /Real fixture goal/);
      const created = await post("/create", {
        expectedRoot: root,
        name: "another-change",
        goal: "Another goal",
      });
      assert.equal(created.status, 200);
      assert.equal((await created.json()).change, "another-change");
      for (const [name, goal] of [
        ["name-only-change", ""],
        ["whitespace-goal-change", " \n\t "],
      ]) {
        const scaffold = await post("/create", { expectedRoot: root, name, goal });
        assert.equal(scaffold.status, 200);
        assert.equal((await scaffold.json()).change, name);
        const content = await readFile(
          join(directory, "openspec", "changes", name, ".openspec.yaml"),
          "utf8",
        );
        assert.equal(parseYaml(content).goal, undefined);
      }
    });
  });
});

test("real CLI numeric-prefixed changes remain listed, readable and scoped for writes", async () => {
  await withProjects(async (directory) => {
    await fixtureChange(directory, "100-add-feature", "Numeric change");
    await fixtureChange(directory, "add-feature", "Ordinary change");
    await withService(async (url) => {
      const post = (path, body) =>
        fetch(`${url}${path}`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, expectedRoot: directory, ...body }),
        });
      const listing = await post("/changes", {});
      assert.equal(listing.status, 200);
      assert.deepEqual((await listing.json()).changes.map((entry) => entry.id).sort(), [
        "100-add-feature",
        "add-feature",
      ]);
      const summary = await post("/summaries", {});
      assert.equal(summary.status, 200);
      const observed = (await summary.json()).changes.find(
        (entry) => entry.id === "100-add-feature",
      ).summary;
      assert.equal(observed.goal, "Numeric change");
      const proposal = observed.documents.find((document) => document.artifactId === "proposal");
      assert.ok(proposal);
      assert.equal(
        (await post("/document", { change: "100-add-feature", ...proposal })).status,
        200,
      );
      assert.equal((await post("/tasks", { change: "100-add-feature" })).status, 200);
      const created = await post("/create", { name: "00001-next", goal: "Next goal" });
      assert.equal(created.status, 200);
      assert.equal((await created.json()).change, "00001-next");
      const deleted = await post("/delete", { change: "100-add-feature" });
      assert.equal(deleted.status, 200);
      assert.equal((await deleted.json()).change, "100-add-feature");
      for (const name of ["../other", "a/b", "a--b", "Upper", "a b"]) {
        assert.equal((await post("/create", { name, goal: "Invalid" })).status, 400, name);
        assert.equal((await post("/delete", { change: name })).status, 400, name);
      }
      assert.equal(
        (await readdir(join(directory, "openspec", "changes"))).includes("add-feature"),
        true,
      );
    });
  });
});

test("delete removes only a listed active change after checking its original root", async () => {
  await withProjects(async (directory) => {
    await fixtureChange(directory, "remove-me", "Remove this change");
    await fixtureChange(directory, "keep-me", "Keep this change");
    const root = directory;
    const target = join(root, "openspec", "changes", "remove-me");
    const external = join(directory, "external.txt");
    await writeFile(external, "outside");
    await symlink(external, join(target, "linked.txt"), "file");
    await withService(async (url) => {
      const post = async (change, expectedRoot = root) =>
        fetch(`${url}/delete`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, expectedRoot, change }),
        });
      assert.equal(
        (
          await fetch(`${url}/delete`, {
            method: "POST",
            body: JSON.stringify({ directory, expectedRoot: root, change: "remove-me" }),
          })
        ).status,
        401,
      );
      assert.equal(
        (await readFile(join(target, "proposal.md"), "utf8")).includes("Remove this change"),
        true,
      );
      assert.equal((await post("Invalid Name")).status, 400);
      assert.equal((await post("remove-me", "/not-the-root")).status, 409);
      assert.equal((await post("archive")).status, 404);
      const response = await post("remove-me");
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { root, change: "remove-me" });
      assert.equal((await post("remove-me")).status, 404);
      assert.equal(await readFile(external, "utf8"), "outside");
      assert.equal(
        (
          await readFile(join(root, "openspec", "changes", "keep-me", "proposal.md"), "utf8")
        ).includes("Keep this change"),
        true,
      );
      assert.equal((await readdir(join(root, "openspec", "changes"))).includes("remove-me"), false);
    });
  });
});

test("delete rejects symlinked parent and target even when CLI lists the change", async () => {
  const directory = await mkdtemp(join(tempDirectory, "openspec-delete-links-"));
  const external = await mkdtemp(join(tempDirectory, "openspec-delete-external-"));
  const parent = join(directory, "openspec", "changes");
  const target = join(parent, "unsafe-change");
  const runner = async (_cwd, args) => ({
    ok: true,
    value:
      args[0] === "context"
        ? { root: { path: directory } }
        : args[0] === "list"
          ? {
              root: { path: directory },
              changes: [{ name: "unsafe-change", completedTasks: 0, totalTasks: 0 }],
            }
          : { root: { path: directory }, planningHome: { changesDir: parent }, changeRoot: target },
  });
  try {
    await mkdir(parent, { recursive: true });
    await writeFile(join(external, "sentinel"), "untouched");
    await symlink(external, target, "dir");
    await withService(async (url) => {
      const post = () =>
        fetch(`${url}/delete`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, expectedRoot: directory, change: "unsafe-change" }),
        });
      assert.equal((await post()).status, 409);
      await rm(target);
      await rm(parent, { recursive: true });
      await symlink(external, parent, "dir");
      assert.equal((await post()).status, 409);
      assert.equal(await readFile(join(external, "sentinel"), "utf8"), "untouched");
    }, runner);
  } finally {
    await rm(directory, { recursive: true, force: true });
    await rm(external, { recursive: true, force: true });
  }
});

test("delete refuses a directory whose OpenSpec root changes after status", async () => {
  const directory = await mkdtemp(join(tempDirectory, "openspec-delete-root-race-"));
  const target = join(directory, "openspec", "changes", "unsafe-change");
  await mkdir(target, { recursive: true });
  await writeFile(join(target, "sentinel"), "still here");
  let contexts = 0;
  let removals = 0;
  try {
    await withService(
      async (url) => {
        const response = await fetch(`${url}/delete`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, expectedRoot: directory, change: "unsafe-change" }),
        });
        assert.equal(response.status, 409);
        assert.equal((await response.json()).error.outcome, undefined);
        assert.equal(removals, 0);
        assert.equal(await readFile(join(target, "sentinel"), "utf8"), "still here");
      },
      async (_cwd, args) => ({
        ok: true,
        value:
          args[0] === "context"
            ? { root: { path: ++contexts === 1 ? directory : tempDirectory } }
            : args[0] === "list"
              ? { changes: [{ name: "unsafe-change", completedTasks: 0, totalTasks: 0 }] }
              : {
                  planningHome: { changesDir: join(directory, "openspec", "changes") },
                  changeRoot: target,
                },
      }),
      {
        remove: async () => {
          removals++;
        },
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("delete refuses a changes parent replaced during the final context check", async () => {
  const directory = await mkdtemp(join(tempDirectory, "openspec-delete-parent-race-"));
  const outside = await mkdtemp(join(tempDirectory, "openspec-delete-parent-outside-"));
  const parent = join(directory, "openspec", "changes");
  const target = join(parent, "unsafe-change");
  const sentinel = join(outside, "unsafe-change", "sentinel");
  let contexts = 0;
  let removals = 0;
  try {
    await mkdir(target, { recursive: true });
    await mkdir(join(outside, "unsafe-change"));
    await writeFile(sentinel, "outside stays intact");
    await withService(
      async (url) => {
        const response = await fetch(`${url}/delete`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, expectedRoot: directory, change: "unsafe-change" }),
        });
        assert.equal(response.status, 409);
        assert.equal((await response.json()).error.outcome, undefined);
        assert.equal(removals, 0);
        assert.equal(await readFile(sentinel, "utf8"), "outside stays intact");
        assert.equal(contexts, 2);
      },
      async (_cwd, args) => {
        if (args[0] === "context" && ++contexts === 2) {
          await rename(parent, `${parent}-original`);
          await symlink(outside, parent, "dir");
        }
        return {
          ok: true,
          value:
            args[0] === "context"
              ? { root: { path: directory } }
              : args[0] === "list"
                ? { changes: [{ name: "unsafe-change", completedTasks: 0, totalTasks: 0 }] }
                : { planningHome: { changesDir: parent }, changeRoot: target },
        };
      },
      {
        remove: async (path, options) => {
          removals++;
          await rm(path, options);
        },
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
    await rm(outside, { recursive: true, force: true });
  }
});

test("delete timeout after filesystem dispatch is unknown and does not retry", async () => {
  const directory = await mkdtemp(join(tempDirectory, "openspec-delete-timeout-"));
  const target = join(directory, "openspec", "changes", "slow-change");
  await mkdir(target, { recursive: true });
  let removals = 0;
  try {
    await withService(
      async (url) => {
        const response = await fetch(`${url}/delete`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, expectedRoot: directory, change: "slow-change" }),
        });
        assert.equal(response.status, 504);
        assert.equal((await response.json()).error.outcome, "unknown");
        assert.equal(removals, 1);
      },
      async (_cwd, args) => ({
        ok: true,
        value:
          args[0] === "context"
            ? { root: { path: directory } }
            : args[0] === "list"
              ? { changes: [{ name: "slow-change", completedTasks: 0, totalTasks: 0 }] }
              : {
                  planningHome: { changesDir: join(directory, "openspec", "changes") },
                  changeRoot: target,
                },
      }),
      {
        timeoutMs: 80,
        remove: async (path, options) => {
          removals++;
          await new Promise((resolve) => setTimeout(resolve, 120));
          await rm(path, options);
        },
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("filesystem failure after deletion dispatch reports an unknown outcome", async () => {
  const directory = await mkdtemp(join(tempDirectory, "openspec-delete-failure-"));
  const target = join(directory, "openspec", "changes", "failed-change");
  await mkdir(target, { recursive: true });
  let removals = 0;
  try {
    await withService(
      async (url) => {
        const response = await fetch(`${url}/delete`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory, expectedRoot: directory, change: "failed-change" }),
        });
        assert.equal(response.status, 500);
        assert.equal((await response.json()).error.outcome, "unknown");
        assert.equal(removals, 1);
        assert.equal(
          (await readdir(join(directory, "openspec", "changes"))).includes("failed-change"),
          true,
        );
      },
      async (_cwd, args) => ({
        ok: true,
        value:
          args[0] === "context"
            ? { root: { path: directory } }
            : args[0] === "list"
              ? { changes: [{ name: "failed-change", completedTasks: 0, totalTasks: 0 }] }
              : {
                  planningHome: { changesDir: join(directory, "openspec", "changes") },
                  changeRoot: target,
                },
      }),
      {
        remove: async () => {
          removals++;
          throw Object.assign(new Error("permission denied"), { code: "EACCES" });
        },
      },
    );
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("creation stays in the validated root after a selected-directory alias moves", async () => {
  await withProjects(async (first, second) => {
    const alias = join(first, "selected-alias");
    await symlink(first, alias, "dir");
    let writes = 0;
    await withService(
      async (url) => {
        const post = (expectedRoot) =>
          fetch(`${url}/create`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: alias,
              expectedRoot,
              name: "bound-change",
              goal: "Remain in the first root",
            }),
          });
        const rejected = await post(second);
        assert.equal(rejected.status, 409);
        assert.equal(writes, 0);
        const response = await post(first);
        assert.equal(response.status, 409);
        assert.equal((await response.json()).error.outcome, "unknown");
        assert.equal(writes, 1);
        assert.equal(
          (
            await readFile(
              join(first, "openspec", "changes", "bound-change", ".openspec.yaml"),
              "utf8",
            )
          ).includes("Remain in the first root"),
          true,
        );
        assert.equal(
          (await readdir(join(second, "openspec", "changes"))).includes("bound-change"),
          false,
        );
      },
      async (cwd, args, remaining) => {
        if (args[0] === "new") {
          writes++;
          await rm(alias);
          await symlink(second, alias, "dir");
        }
        return runOpenSpec(cwd, args, remaining);
      },
    );
  });
});

test("setup pins the originating canonical directory before a selected-directory alias retargets", async () => {
  const base = await mkdtemp(join(tempDirectory, "openspec-setup-alias-"));
  const home = join(base, "home");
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
  const savedEnvironment = Object.fromEntries(
    homeVariables.map((name) => [name, process.env[name]]),
  );
  for (const name of homeVariables)
    process.env[name] =
      name === "HOME" || name === "USERPROFILE" ? home : join(home, name.toLowerCase());
  await mkdir(home);
  const first = join(base, "first"),
    second = join(base, "second"),
    alias = join(base, "selected");
  await mkdir(first);
  await mkdir(second);
  await symlink(first, alias, "dir");
  const calls = [];
  let retargeted = false,
    writes = 0;
  try {
    await withService(
      async (url) => {
        const response = await fetch(`${url}/setup`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: alias }),
        });
        const value = await response.json();
        assert.equal(response.status, 200, JSON.stringify(value));
        assert.deepEqual(
          (await readdir(first)).filter((name) => name !== ".agents"),
          ["openspec"],
          "setup must initialise the originating directory",
        );
        assert.deepEqual(
          await readdir(second),
          [],
          "setup must not initialise the replacement alias target",
        );
        assert.equal(value.root, first);
        assert.equal(writes, 1);
        assert.deepEqual(calls.find((call) => call.args[0] === "init").args, [
          "init",
          "--tools",
          "opencode",
        ]);
        assert.equal(
          calls.every((call) => call.directory === first),
          true,
          "preflight, init and verification must all use the pinned directory",
        );
      },
      async (directory, args, remaining, options) => {
        calls.push({ directory, args });
        if (args[0] === "init") writes++;
        const result = await runOpenSpec(directory, args, remaining, options);
        if (args[0] === "context" && !retargeted) {
          retargeted = true;
          await rm(alias);
          await symlink(second, alias, "dir");
        }
        return result;
      },
    );
  } finally {
    for (const [name, value] of Object.entries(savedEnvironment)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
    await rm(base, { recursive: true, force: true });
  }
});

test("creation stays in the validated registered store when its pointer changes", async () => {
  const base = await mkdtemp(join(tempDirectory, "openspec-create-store-race-"));
  const env = {
    ...process.env,
    XDG_DATA_HOME: join(base, "data"),
    XDG_CONFIG_HOME: join(base, "config"),
  };
  const first = join(base, "first-store");
  const second = join(base, "second-store");
  const project = join(base, "checkout");
  const config = join(project, "openspec", "config.yaml");
  const cli = (cwd, args) => runFixtureCommand("openspec", args, { cwd, env });
  try {
    await mkdir(join(project, "openspec"), { recursive: true });
    await cli(base, ["store", "setup", "first-store", "--path", first, "--no-init-git", "--json"]);
    await cli(base, [
      "store",
      "setup",
      "second-store",
      "--path",
      second,
      "--no-init-git",
      "--json",
    ]);
    await writeFile(config, "store: first-store\n");
    let writes = 0;
    await withService(
      async (url) => {
        const response = await fetch(`${url}/create`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({
            directory: project,
            expectedRoot: first,
            name: "bound-change",
            goal: "Stay in the first store",
          }),
        });
        assert.equal(response.status, 409);
        assert.equal((await response.json()).error.outcome, "unknown");
        assert.equal(writes, 1);
        assert.equal(
          (await readdir(join(first, "openspec", "changes"))).includes("bound-change"),
          true,
        );
        assert.equal(
          (await readdir(join(second, "openspec", "changes"))).includes("bound-change"),
          false,
        );
      },
      async (cwd, args) => {
        if (args[0] === "new") {
          writes++;
          await writeFile(config, "store: second-store\n");
        }
        const { stdout } = await cli(cwd, [...args, "--json"]);
        return { ok: true, value: JSON.parse(stdout) };
      },
    );
  } finally {
    await rm(base, { recursive: true, force: true });
  }
});

test("creation accepts blank goals and preserves supplied inner text in exact CLI arguments", async (t) => {
  const root = await mockProject("openspec-optional-goal-");
  try {
    for (const [label, goal, expected] of [
      ["empty", "", ["new", "change", "optional-goal"]],
      ["whitespace", " \n\t ", ["new", "change", "optional-goal"]],
      [
        "multiline",
        ' \n Ship "A"  & 日本語\n  with B \n ',
        ["new", "change", "optional-goal", "--goal", 'Ship "A"  & 日本語\n  with B'],
      ],
    ]) {
      await t.test(label, async () => {
        const calls = [];
        await withService(
          async (url) => {
            const response = await fetch(`${url}/create`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({
                directory: root,
                expectedRoot: root,
                name: "optional-goal",
                goal,
              }),
            });
            assert.equal(response.status, 200, JSON.stringify(await response.clone().json()));
            assert.deepEqual(await response.json(), { root, change: "optional-goal" });
            assert.deepEqual(calls, [
              { directory: root, args: ["context"] },
              { directory: root, args: ["context"] },
              { directory: root, args: ["context"] },
              { directory: root, args: expected },
              { directory: root, args: ["context"] },
            ]);
          },
          async (directory, args) => {
            calls.push({ directory, args });
            return {
              ok: true,
              value: { root: { path: root }, change: { id: "optional-goal" } },
            };
          },
        );
      });
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("creation rejects missing or non-string goals without relaxing other required strings", async () => {
  const root = await mockProject("openspec-goal-type-");
  const calls = [];
  try {
    await withService(
      async (url) => {
        for (const goal of [undefined, null, 0, false, [], {}]) {
          const response = await fetch(`${url}/create`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              name: "optional-goal",
              goal,
            }),
          });
          assert.equal(response.status, 400);
          assert.equal((await response.json()).error.code, "BAD_REQUEST");
        }
        for (const [path, field] of [
          ["/create", "name"],
          ["/create", "expectedRoot"],
          ["/changes", "directory"],
          ["/tasks", "change"],
          ["/document", "artifactId"],
        ]) {
          const response = await fetch(`${url}${path}`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({
              directory: root,
              expectedRoot: root,
              name: "optional-goal",
              goal: "",
              change: "optional-goal",
              artifactId: "proposal",
              [field]: "",
            }),
          });
          assert.equal(response.status, 400, `${path} ${field}`);
          assert.equal((await response.json()).error.code, "BAD_REQUEST");
        }
        assert.deepEqual(calls, []);
      },
      async (_directory, args) => {
        calls.push(args);
        throw new Error("Invalid input must not dispatch a command.");
      },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("creation distinguishes local rejection from outcomes after dispatch", async () => {
  const root = await mockProject("openspec-outcome-");
  try {
    const script = join(root, "launched-cli");
    await writeFile(
      script,
      '#!/usr/bin/env node\nconsole.log(JSON.stringify({ status: [{ message: "CLI_UNSUPPORTED_LAUNCHER" }] })); process.exitCode = 2;\n',
    );
    await chmod(script, 0o700);
    for (const outcome of ["transport", "malformed", "unexpected", "launched"]) {
      const calls = [];
      await withService(
        async (url) => {
          const post = async (name) =>
            fetch(`${url}/create`, {
              method: "POST",
              headers: { authorization: "Bearer test-token" },
              body: JSON.stringify({
                directory: root,
                expectedRoot: root,
                name,
                goal: "Keep this goal",
              }),
            });
          const rejected = await post("Invalid Name");
          assert.equal(rejected.status, 400);
          assert.equal((await rejected.json()).error.outcome, undefined);
          const response = await post("valid-name");
          assert.notEqual(response.status, 200, outcome);
          assert.equal((await response.json()).error.outcome, "unknown", outcome);
          assert.deepEqual(calls, ["context", "context", "context", "new"], outcome);
        },
        async (_directory, args) => {
          calls.push(args[0]);
          if (args[0] === "context") return { ok: true, value: { root: { path: root } } };
          if (outcome === "launched") return runOpenSpec(root, args, 2000, { binary: script });
          if (outcome === "transport")
            return {
              ok: false,
              error: { code: "CLI_UNAVAILABLE", message: "Disconnected", status: 503 },
            };
          if (outcome === "unexpected") throw new Error("Lost response");
          return { ok: true, value: { change: { id: "wrong-name" }, root: { path: root } } };
        },
      );
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("creation timeout after dispatch has an unknown outcome and never retries", async () => {
  const root = await mockProject("openspec-slow-write-");
  let writes = 0;
  try {
    await withService(
      async (url) => {
        const response = await fetch(`${url}/create`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({
            directory: root,
            expectedRoot: root,
            name: "slow-change",
            goal: "Slow goal",
          }),
        });
        assert.equal(response.status, 504);
        assert.equal((await response.json()).error.outcome, "unknown");
        assert.equal(writes, 1);
      },
      async (_directory, args) => {
        if (args[0] === "context") return { ok: true, value: { root: { path: root } } };
        writes++;
        await new Promise((resolve) => setTimeout(resolve, 100));
        return { ok: true, value: { change: { id: "slow-change" } } };
      },
      { timeoutMs: 30 },
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("a disappeared document returns a structured error and leaves health available", async () => {
  const root = await mockProject("openspec-race-");
  const changeRoot = join(root, "openspec", "changes", "race-change");
  await mkdir(changeRoot);
  const runner = async (_directory, args) => {
    if (args[0] === "context") return { ok: true, value: { root: { path: root } } };
    if (args[0] === "status")
      return {
        ok: true,
        value: {
          root: { path: root },
          changeRoot,
          artifacts: [{ id: "proposal", status: "done", requires: [], outputPath: "proposal.md" }],
          applyRequires: ["proposal"],
          artifactPaths: { proposal: { existingOutputPaths: [join(root, "gone.md")] } },
        },
      };
    return { ok: true, value: {} };
  };
  try {
    await withService(async (url) => {
      const response = await fetch(`${url}/document`, {
        method: "POST",
        headers: { authorization: "Bearer test-token", "content-type": "application/json" },
        body: JSON.stringify({
          directory: root,
          expectedRoot: root,
          change: "race-change",
          artifactId: "proposal",
        }),
        signal: AbortSignal.timeout(2000),
      });
      assert.equal(response.status, 503);
      assert.equal((await response.json()).error.code, "DOCUMENT_UNAVAILABLE");
      const health = await fetch(`${url}/health`, {
        headers: { authorization: "Bearer test-token" },
      });
      assert.equal(health.status, 200);
    }, runner);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("malformed listing entries and count bounds fail explicitly", async () => {
  const root = await mkdtemp(join(tempDirectory, "openspec-invalid-"));
  try {
    for (const changes of [
      [{ name: 123, completedTasks: 0, totalTasks: 0 }],
      [{ name: "invalid-count", completedTasks: 2, totalTasks: 1 }],
    ]) {
      await withService(
        async (url) => {
          const response = await fetch(`${url}/changes`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root }),
          });
          assert.equal(response.status, 502);
          assert.equal((await response.json()).error.code, "BAD_CLI_OUTPUT");
        },
        async (_directory, args) => ({
          ok: true,
          value: { root: { path: root }, changes },
        }),
      );
    }
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("invalid status dependencies fail a change read, while skipped custom artifacts retain closure", async () => {
  const root = await mockProject("openspec-status-");
  const changeRoot = join(root, "openspec", "changes", "custom-change");
  await mkdir(changeRoot);
  const base = {
    root: { path: root },
    changeRoot,
    applyRequires: ["custom"],
    artifacts: [
      { id: "proposal", status: "skipped", outputPath: "proposal.md", requires: [] },
      { id: "custom", status: "done", outputPath: "custom.md", requires: ["proposal"] },
    ],
    artifactPaths: {},
  };
  try {
    for (const status of [
      { ...base, applyRequires: ["missing"] },
      { ...base, artifacts: [{ ...base.artifacts[1], requires: ["missing"] }] },
      { ...base, artifacts: [{ ...base.artifacts[0], status: "unsupported" }, base.artifacts[1]] },
    ]) {
      await withService(
        async (url) => {
          const response = await summaryResponse(`${url}/summaries`, {
            method: "POST",
            headers: { authorization: "Bearer test-token" },
            body: JSON.stringify({ directory: root, expectedRoot: root, change: "custom-change" }),
          });
          assert.equal(response.status, 200);
          assert.equal((await response.json()).error.code, "BAD_CLI_OUTPUT");
        },
        batchRunner(
          async (_directory, args) => ({
            ok: true,
            value: args[0] === "context" ? { root: { path: root } } : status,
          }),
          "custom-change",
        ),
      );
    }
    await withService(
      async (url) => {
        const response = await summaryResponse(`${url}/summaries`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root, expectedRoot: root, change: "custom-change" }),
        });
        assert.equal(response.status, 200);
        const summary = await response.json();
        assert.equal(summary.goal, null);
        assert.deepEqual(summary.applyRequires, ["custom"]);
      },
      batchRunner(
        async (_directory, args) => ({
          ok: true,
          value:
            args[0] === "context"
              ? { root: { path: root } }
              : args[0] === "list"
                ? { changes: [{ name: "custom-change", completedTasks: 0, totalTasks: 0 }] }
                : base,
        }),
        "custom-change",
      ),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("malformed detail tasks fail instead of fabricating partial detail", async () => {
  const root = await mockProject("openspec-detail-");
  try {
    await withService(
      async (url) => {
        const response = await fetch(`${url}/tasks`, {
          method: "POST",
          headers: { authorization: "Bearer test-token" },
          body: JSON.stringify({ directory: root, expectedRoot: root, change: "detail-change" }),
        });
        assert.equal(response.status, 502);
        assert.equal((await response.json()).error.code, "BAD_CLI_OUTPUT");
      },
      async (_directory, args) => ({
        ok: true,
        value:
          args[0] === "context"
            ? { root: { path: root } }
            : args[0] === "status"
              ? {
                  root: { path: root },
                  changeRoot: root,
                  artifacts: [],
                  applyRequires: [],
                  artifactPaths: {},
                }
              : {
                  root: { path: root },
                  tasks: [{ id: "1", description: "Invalid done", done: "yes" }],
                },
      }),
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("service rejects unauthenticated requests", async () => {
  await withService(async (url) => {
    const response = await fetch(`${url}/health`);
    assert.equal(response.status, 401);
    assert.equal((await response.json()).error.code, "UNAUTHORIZED");
  });
});

test("service refuses invalid change creation without writing", async () => {
  await withProjects(async (directory) => {
    const changesPath = join(directory, "openspec", "changes");
    const before = await readdir(changesPath);
    await withService(async (url) => {
      const response = await fetch(`${url}/create`, {
        method: "POST",
        headers: { authorization: "Bearer test-token", "content-type": "application/json" },
        body: JSON.stringify({
          directory,
          expectedRoot: join(directory, "openspec"),
          name: "Bad Name",
          goal: "No write",
        }),
      });
      assert.equal(response.status, 400);
      assert.equal((await response.json()).error.code, "BAD_CHANGE");
    });
    assert.deepEqual(await readdir(changesPath), before);
  });
});

test("service reads only the selected OpenSpec project", async () => {
  await withProjects(async (first, second) => {
    await fixtureChange(first, "first-change", "First project goal");
    await fixtureChange(second, "second-change", "Second project goal");
    await withService(async (url) => {
      for (const [directory, expected, excluded] of [
        [first, "first-change", "second-change"],
        [second, "second-change", "first-change"],
      ]) {
        const response = await fetch(`${url}/changes`, {
          method: "POST",
          headers: { authorization: "Bearer test-token", "content-type": "application/json" },
          body: JSON.stringify({ directory }),
        });
        assert.equal(response.status, 200);
        const board = await response.json();
        assert.equal(board.directory, directory);
        assert.deepEqual(
          board.changes.map((change) => change.id),
          [expected],
        );
        assert.equal(
          board.changes.some((change) => change.id === excluded),
          false,
        );
      }
    });
  });
});

test("service rejects a relative project directory", async () => {
  await withService(async (url) => {
    const response = await fetch(`${url}/changes`, {
      method: "POST",
      headers: { authorization: "Bearer test-token", "content-type": "application/json" },
      body: JSON.stringify({ directory: "." }),
    });
    assert.equal(response.status, 400);
    assert.equal((await response.json()).error.code, "BAD_DIRECTORY");
  });
});

test("service reads a document only from the selected change", async () => {
  await withProjects(async (first, second) => {
    await fixtureChange(first, "first-document", "First document goal");
    await fixtureChange(second, "other-document", "Other document goal");
    await withService(async (url) => {
      const response = await fetch(`${url}/document`, {
        method: "POST",
        headers: { authorization: "Bearer test-token", "content-type": "application/json" },
        body: JSON.stringify({
          directory: first,
          expectedRoot: first,
          change: "first-document",
          artifactId: "proposal",
        }),
      });
      assert.equal(response.status, 200);
      assert.match((await response.json()).content, /^# Proposal/m);
      const foreign = await fetch(`${url}/document`, {
        method: "POST",
        headers: { authorization: "Bearer test-token", "content-type": "application/json" },
        body: JSON.stringify({
          directory: second,
          expectedRoot: second,
          change: "first-document",
          artifactId: "proposal",
        }),
      });
      assert.notEqual(foreign.status, 200);
    });
  });
});

test("manifest declares the host-managed OpenSpec service", async () => {
  const manifest = await readFile(new URL("../package.json", import.meta.url), "utf8");
  assert.equal(parseManifestJson(manifest).ok, true);
  const source = JSON.parse(manifest);
  assert.equal(source.dependencies["@openchamber/sdk"], "2.9.0");
  assert.equal(source.openchamber.engines.openchamber, ">=2.9.0");
  const parsed = parseManifestJson(manifest);
  assert.equal(parsed.ok, true);
  for (const contributes of [source.openchamber.contributes, parsed.manifest.contributes]) {
    if (releaseFeatures.workStatus) {
      assert.deepEqual(contributes.statusSection, {
        entry: "panel/status.html",
        title: "OpenSpec",
        height: 160,
        requiresProject: true,
      });
    } else {
      assert.equal(
        Object.hasOwn(contributes, "statusSection"),
        false,
        "Work Status is disabled; omit its host contribution",
      );
    }
  }
  assert.equal(source.openchamber.contributes.panel.mobile, true);
  assert.deepEqual(source.openchamber.contributes.capabilities, ["prompt", "sessions", "model"]);
});

test("action-menu selection authenticates and notifies once without a project or CLI work", async () => {
  const selection = { ownerId: "o_1", openingId: "menu-2", itemId: "list" };
  const calls = [];
  let deliveryFails = false;
  await withService(
    async (url) => {
      const post = (body, token, path = "/action-menu/select") =>
        fetch(`${url}${path}`, {
          method: "POST",
          headers: { authorization: token ?? "Bearer test-token" },
          body: JSON.stringify(body),
        });
      assert.equal((await post(selection, "Bearer wrong-token")).status, 401);
      for (const invalid of [
        { ...selection, itemId: "" },
        { ...selection, itemId: {} },
        { ...selection, openingId: "x".repeat(81) },
        { ...selection, ownerId: "owner/escape" },
        { ...selection, directory: "/project" },
      ]) {
        const response = await post(invalid);
        assert.equal(response.status, 400);
        assert.equal((await response.json()).error.code, "BAD_REQUEST");
      }
      assert.equal((await post({}, undefined, "/changes")).status, 400);
      const badDirectory = await post({ directory: "relative" }, undefined, "/changes");
      assert.equal((await badDirectory.json()).error.code, "BAD_DIRECTORY");
      assert.deepEqual(calls, []);
      const success = await post(selection);
      assert.equal(success.status, 200);
      assert.deepEqual(await success.json(), { notified: true });
      assert.deepEqual(calls, [["action-menu-selection", selection]]);
      deliveryFails = true;
      const failure = await post(selection);
      assert.equal(failure.status, 502);
      assert.equal((await failure.json()).error.code, "NOTIFICATION_FAILED");
      assert.deepEqual(calls, [
        ["action-menu-selection", selection],
        ["action-menu-selection", selection],
      ]);
    },
    () => assert.fail("notification-only routes must not reach the CLI"),
    {
      remove: () => assert.fail("notification-only routes must not remove files"),
      notify: async (...args) => {
        calls.push(args);
        if (deliveryFails) throw Error("Host callback failed");
      },
    },
  );
});

test("hosted service emits native SDK notifications with its service token", async () => {
  const { createHostedService } = await import("../service/main.js");
  assert.equal(typeof createHostedService, "function");
  const requests = [];
  const callback = createServer(async (request, response) => {
    let body = "";
    for await (const chunk of request) body += chunk;
    requests.push({
      path: request.url,
      token: request.headers.authorization,
      body: JSON.parse(body),
    });
    response.setHeader("content-type", "application/json");
    response.end(JSON.stringify({ result: { delivered: true } }));
  });
  await new Promise((resolve) => callback.listen(0, "127.0.0.1", resolve));
  const service = createHostedService({
    OPENCHAMBER_SERVICE_TOKEN: "sdk-test-token",
    OPENCHAMBER_HOST_CALLBACK_URL: `http://127.0.0.1:${callback.address().port}`,
  });
  await new Promise((resolve) => service.listen(0, "127.0.0.1", resolve));
  try {
    const result = await fetch(`http://127.0.0.1:${service.address().port}/settings/notify`, {
      method: "POST",
      headers: { authorization: "Bearer sdk-test-token" },
      body: JSON.stringify({ directory: "/fixture", key: "tooltips" }),
    });
    assert.equal(result.status, 200);
    assert.deepEqual(requests, [
      {
        path: "/service/call",
        token: "Bearer sdk-test-token",
        body: {
          method: "panels.emit",
          input: { topic: "settings-changed", data: { key: "tooltips" } },
        },
      },
    ]);
  } finally {
    await Promise.all([
      new Promise((resolve) => service.close(resolve)),
      new Promise((resolve) => callback.close(resolve)),
    ]);
  }
});
