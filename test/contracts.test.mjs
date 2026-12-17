import assert from "node:assert/strict";
import test from "node:test";
import { build } from "esbuild";

const bundle = await build({
  entryPoints: ["src/panel/client.ts"],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const { createClient } = await import(
  `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`
);

test("action menu selection sends only bounded opening, owner and item identities", async () => {
  const selection = { ownerId: "owner_1", openingId: "open-2", itemId: "list" };
  const requests = [];
  let body = { notified: true };
  const client = createClient({
    serviceRequest: async (request) => {
      requests.push(request);
      return { status: 200, body: JSON.stringify(body) };
    },
  });
  await client.selectActionMenu(selection);
  assert.deepEqual(requests, [
    { method: "POST", path: "/action-menu/select", body: JSON.stringify(selection) },
  ]);
  for (const invalid of [
    null,
    [],
    { ...selection, itemId: "" },
    { ...selection, itemId: 1 },
    { ...selection, openingId: "x".repeat(81) },
    { ...selection, ownerId: "owner/escape" },
    { ...selection, execute: "send" },
  ]) {
    await assert.rejects(client.selectActionMenu(invalid), { code: "BAD_SERVICE_DATA" });
  }
  assert.equal(requests.length, 1);
  body = { notified: false };
  await assert.rejects(client.selectActionMenu(selection), { code: "BAD_SERVICE_DATA" });
  assert.equal(requests.length, 2);
});

test("summary decoding preserves area text, order and duplicates and rejects invalid fields", async () => {
  const scope = { directory: "/project", root: "/project", planning: "identity" };
  const entry = { id: "change", completedTasks: 1, totalTasks: 2 };
  let affectedAreas = ["auth", " api ", "auth", "<b>literal</b>"];
  const client = createClient({
    serviceRequest: async () => ({
      status: 200,
      body: JSON.stringify({
        root: scope.root,
        planning: scope.planning,
        changes: [
          {
            id: entry.id,
            summary: {
              id: entry.id,
              root: scope.root,
              goal: "Kept",
              affectedAreas,
              artifacts: [],
              applyRequires: [],
              documents: [],
            },
          },
        ],
      }),
    }),
  });
  const [{ summary }] = await client.summaries(scope, [entry]);
  assert.deepEqual(summary.affectedAreas, affectedAreas);
  assert.equal(summary.goal, "Kept");
  assert.equal(summary.completedTasks, 1);
  for (const invalid of [undefined, null, "auth", {}, [""], [1], ["auth", false]]) {
    affectedAreas = invalid;
    await assert.rejects(client.summaries(scope, [entry]), { code: "BAD_SERVICE_DATA" });
  }
});

test("batch decoding reconciles listing IDs and rejects malformed or mismatched entries", async () => {
  const scope = { directory: "/project", root: "/project", planning: "identity" };
  const summary = {
    id: "good",
    root: scope.root,
    goal: null,
    affectedAreas: [],
    artifacts: [],
    applyRequires: [],
    documents: [],
  };
  let value = {
    root: scope.root,
    planning: scope.planning,
    changes: [
      { id: "good", summary },
      { id: "bad", error: { code: "OPENSPEC_ERROR", message: "Bad schema" } },
      { id: "extra", summary: { ...summary, id: "extra" } },
    ],
  };
  const client = createClient({
    serviceRequest: async () => ({ status: 200, body: JSON.stringify(value) }),
  });
  const entries = ["good", "bad", "missing"].map((id) => ({
    id,
    completedTasks: 2,
    totalTasks: 3,
  }));
  const results = await client.summaries(scope, entries);
  assert.deepEqual(
    results.map((item) => item.id),
    ["good", "bad", "missing"],
  );
  assert.equal(results[0].summary.completedTasks, 2);
  assert.equal(results[1].error.message, "Bad schema");
  assert.equal(results[2].error.code, "CHANGE_UNAVAILABLE");
  for (const changes of [
    null,
    [
      { id: "good", summary },
      { id: "good", summary },
    ],
    [{ id: "good", summary: { ...summary, id: "wrong" } }],
    [{ id: "good", summary: { ...summary, root: "/other" } }],
    [{ id: "bad", error: { code: 1, message: "Bad" } }],
    [{ id: "bad" }],
    [{ id: "good", summary, error: { code: "BAD", message: "Bad" } }],
  ]) {
    value = { root: scope.root, planning: scope.planning, changes };
    await assert.rejects(client.summaries(scope, entries), { code: "BAD_SERVICE_DATA" });
  }
  value = { root: "/other", planning: scope.planning, changes: [] };
  await assert.rejects(client.summaries(scope, entries), { code: "ROOT_CHANGED" });
});

test("archived, metadata, project and settings contracts reject malformed used fields", async () => {
  const scope = { directory: "/project", root: "/project", planning: "identity" };
  let value;
  const client = createClient({
    serviceRequest: async () => ({ status: 200, body: JSON.stringify(value) }),
  });
  value = { ...scope, planningRoot: "/shared/openspec", changes: [] };
  assert.equal((await client.list(scope.directory)).planningRoot, "/shared/openspec");
  value = {
    root: scope.root,
    planning: scope.planning,
    changes: [
      {
        id: "2026-11-27-change",
        completedTasks: 1,
        totalTasks: 2,
        goal: "Goal",
        affectedAreas: ["api"],
      },
    ],
  };
  assert.equal((await client.archived(scope)).changes[0].goal, "Goal");
  value.changes[0].affectedAreas = [false];
  await assert.rejects(client.archived(scope), { code: "BAD_SERVICE_DATA" });
  value = { goal: "Canonical", affectedAreas: ["api"] };
  assert.deepEqual(await client.metadata(scope, "change", "goal", "Canonical"), value);
  assert.deepEqual(await client.getMetadata(scope, "change"), value);
  value = { goal: 1, affectedAreas: [] };
  await assert.rejects(client.getMetadata(scope, "change"), { code: "BAD_SERVICE_DATA" });
  value = { version: "2.1.0" };
  assert.deepEqual(await client.projectVersion(scope), value);
  value = { specs: ["api", "search"] };
  assert.deepEqual(await client.specs(scope), value.specs);
  value = { specs: ["../escape"] };
  await assert.rejects(client.specs(scope), { code: "BAD_SERVICE_DATA" });
  value = {
    location: "global",
    skills: ["openspec-propose", "openspec-ff-change", "openspec-continue-change"],
    profile: { name: "custom", workflows: ["ff", "verify"] },
  };
  assert.deepEqual(await client.skills(scope), value);
  for (const profile of [
    undefined,
    {},
    { name: "custom", workflows: ["ff", "ff"] },
    { name: "custom", workflows: [1] },
  ]) {
    value.profile = profile;
    await assert.rejects(client.skills(scope), { code: "BAD_SERVICE_DATA" });
  }
  value = { enabled: true };
  assert.equal(await client.telemetry(scope.directory), true);
  value = {
    version: "2.1.0",
    update: { status: "available", latest: "2.2.0", command: "openspec install" },
  };
  assert.deepEqual(await client.settingsVersion(scope.directory), value);
  assert.equal("install" in client, false);
  value.update.command = false;
  await assert.rejects(client.settingsVersion(scope.directory), { code: "BAD_SERVICE_DATA" });
});

test("settings version accepts available updates without a command and rejects malformed details", async () => {
  const value = {
    version: "2.1.1",
    update: { status: "available", latest: "2.3.0", command: null },
  };
  const client = createClient({
    serviceRequest: async () => ({ status: 200, body: JSON.stringify(value) }),
  });
  assert.deepEqual(await client.settingsVersion("/project"), value);
  const validUpdate = { ...value.update };
  for (const invalid of [
    { latest: null },
    { latest: "" },
    { latest: undefined },
    { latest: 1 },
    { command: undefined },
    { command: false },
    { command: 1 },
    { status: "unknown" },
  ]) {
    value.update = { ...validUpdate, ...invalid };
    await assert.rejects(client.settingsVersion("/project"), { code: "BAD_SERVICE_DATA" });
  }
});

test("workflow settings and skills sync contracts reject malformed used fields", async () => {
  const scope = { directory: "/project", root: "/project", planning: "identity" };
  let value;
  const client = createClient({
    serviceRequest: async () => ({ status: 200, body: JSON.stringify(value) }),
  });
  value = { enabled: true, profile: { name: "core", workflows: ["propose", "archive", "sync"] } };
  assert.deepEqual(await client.settingsConfig(scope.directory), value);
  value.profile.workflows = "propose";
  await assert.rejects(client.settingsConfig(scope.directory), { code: "BAD_SERVICE_DATA" });
  value = { saved: true, update: { status: "updated", message: null } };
  assert.deepEqual(await client.workflows(scope.directory, ["verify"], scope), value);
  for (const status of ["missing", "unverified"]) {
    value = { saved: true, update: { status, message: "Skills could not be verified." } };
    assert.deepEqual(await client.workflows(scope.directory, ["verify"], scope), value);
    value = value.update;
    assert.deepEqual(await client.sync(scope), value);
  }
  value = { saved: true, update: { status: "updated", message: null } };
  for (const update of [
    { status: "failed", message: 1 },
    { status: [], message: null },
    { status: "failed", message: null },
    { status: "missing", message: null },
    { status: "unverified", message: 2 },
    { status: "updated", message: "unexpected" },
  ]) {
    value.update = update;
    await assert.rejects(client.workflows(scope.directory, ["verify"], scope), {
      outcome: "unknown",
    });
  }
  value = { projectFiles: 3, global: true };
  assert.deepEqual(await client.skillsCheck(scope), value);
  value.projectFiles = -1;
  await assert.rejects(client.skillsCheck(scope), { code: "BAD_SERVICE_DATA" });
  value = { status: "updated", message: null };
  assert.deepEqual(await client.sync(scope), value);
  value.status = "unexpected";
  await assert.rejects(client.sync(scope), { outcome: "unknown" });
  value = { status: "skipped", message: null };
  await assert.rejects(client.sync(scope), { outcome: "unknown" });
});

test("dispatched mutation transport failures are unknown and root details survive", async () => {
  const scope = { directory: "/project", root: "/project", planning: "identity" };
  const failed = createClient({
    serviceRequest: async () => {
      throw new Error("Lost");
    },
  });
  for (const work of [
    () => failed.metadata(scope, "change", "goal", "Goal"),
    () => failed.setup(scope.directory),
    () => failed.telemetry(scope.directory, false),
    () => failed.workflows(scope.directory, ["verify"], scope),
    () => failed.sync(scope),
  ])
    await assert.rejects(work(), { outcome: "unknown" });
  const client = createClient({
    serviceRequest: async () => ({
      status: 404,
      body: JSON.stringify({
        error: { code: "NO_OPENSPEC_ROOT", message: "Missing", openspec: "absent" },
      }),
    }),
  });
  await assert.rejects(client.list(scope.directory), { openspec: "absent" });
});

test("enum contracts reject array-valued settings update statuses", async () => {
  let status = "offline";
  const client = createClient({
    serviceRequest: async () => ({
      status: 200,
      body: JSON.stringify({ version: "2.1.0", update: { status, latest: null, command: null } }),
    }),
  });
  assert.equal((await client.settingsVersion("/project")).update.status, "offline");
  for (status of [["offline"], ["current"], ["disabled"], [], {}, null, 1])
    await assert.rejects(client.settingsVersion("/project"), { code: "BAD_SERVICE_DATA" });
});

test("enum contracts reject array-valued skills locations", async () => {
  let location = "global";
  const client = createClient({
    serviceRequest: async () => ({
      status: 200,
      body: JSON.stringify({ location, skills: ["openspec-propose"], profile: null }),
    }),
  });
  assert.equal((await client.skills({ directory: "/project" })).location, "global");
  for (location of [["global"], ["project"], ["both"], ["none"], [], {}, null, 1])
    await assert.rejects(client.skills({ directory: "/project" }), { code: "BAD_SERVICE_DATA" });
});

test("project config contracts retain absence and yml and reject malformed or mismatched scope", async () => {
  const scope = { directory: "/project", root: "/project", planning: "identity" };
  let value;
  const calls = [];
  const client = createClient({
    serviceRequest: async (request) => {
      calls.push({ path: request.path, body: JSON.parse(request.body) });
      return { status: 200, body: JSON.stringify(value) };
    },
  });
  for (const config of [null, "config.yaml", "config.yml"]) {
    value = { root: scope.root, planning: scope.planning, config };
    assert.deepEqual(await client.projectConfig(scope), value);
  }
  assert.deepEqual(calls[0], {
    path: "/project/config",
    body: {
      directory: scope.directory,
      expectedRoot: scope.root,
      expectedPlanning: scope.planning,
    },
  });
  for (const invalid of [
    { config: false },
    { config: "../config.yaml" },
    { config: undefined },
    { root: null },
    { planning: "" },
    { planning: "\0" },
  ]) {
    value = { root: scope.root, planning: scope.planning, config: null, ...invalid };
    await assert.rejects(client.projectConfig(scope), { code: "BAD_SERVICE_DATA" });
  }
  for (const invalid of [{ root: "/other" }, { planning: "other" }]) {
    value = { root: scope.root, planning: scope.planning, config: null, ...invalid };
    await assert.rejects(client.projectConfig(scope), {
      code: invalid.root ? "ROOT_CHANGED" : "PLANNING_CHANGED",
    });
  }
});

test("Work Status listing contracts validate counts and exact context without a section summary client", async () => {
  const scope = { directory: "/project", root: "/project", planning: "identity" };
  const change = { id: "tracked", completedTasks: 1, totalTasks: 2 };
  let value = { ...scope, planningRoot: "/project/openspec", changes: [change] };
  const paths = [];
  const client = createClient({
    serviceRequest: async ({ path }) => {
      paths.push(path);
      return { status: 200, body: JSON.stringify(value) };
    },
  });
  assert.deepEqual((await client.list(scope.directory, scope.root, scope.planning)).changes, [
    change,
  ]);
  assert.equal("sectionSummary" in client, false);
  assert.deepEqual(paths, ["/changes"]);
  for (const invalid of [
    { id: "../escape" },
    { completedTasks: -1 },
    { completedTasks: 3 },
    { totalTasks: "2" },
    { totalTasks: undefined },
  ]) {
    value = { ...scope, planningRoot: "/project/openspec", changes: [{ ...change, ...invalid }] };
    await assert.rejects(client.list(scope.directory), { code: "BAD_SERVICE_DATA" });
  }
  for (const invalid of [{ directory: "/other" }, { root: "/other" }, { planning: "other" }]) {
    value = { ...scope, planningRoot: "/project/openspec", changes: [change], ...invalid };
    await assert.rejects(client.list(scope.directory, scope.root, scope.planning), {
      code: invalid.planning ? "PLANNING_CHANGED" : "ROOT_CHANGED",
    });
  }
});

test("settings notify and board request contracts validate scope action and consume responses without retry", async () => {
  const scope = {
    projectId: "project",
    sessionId: null,
    directory: "/project",
    root: "/project",
    planning: "identity",
  };
  let value;
  const calls = [];
  const client = createClient({
    serviceRequest: async (request) => {
      calls.push(request.path);
      return { status: 200, body: JSON.stringify(value) };
    },
  });
  value = { notified: true };
  await client.notifySettings(scope.directory, "tooltips");
  value = { notified: false };
  await assert.rejects(client.notifySettings(scope.directory, "tooltips"), {
    code: "BAD_SERVICE_DATA",
  });
  value = { requestId: "request-1" };
  await client.setBoardRequest(scope, "request-1", { action: "change", change: "tracked" });
  const request = { ...scope, requestId: "request-1", action: "change", change: "tracked" };
  value = { request };
  assert.deepEqual(await client.claimBoardRequest(scope), request);
  for (const invalid of [
    { action: "unknown" },
    { change: "../escape" },
    { projectId: "other" },
    { sessionId: "other" },
    { directory: "/other" },
    { root: "/other" },
    { planning: "other" },
    { requestId: "" },
  ]) {
    value = { request: { ...request, ...invalid } };
    await assert.rejects(client.claimBoardRequest(scope));
  }
  value = { request: { ...scope, requestId: "request-2", action: "create" } };
  assert.equal((await client.claimBoardRequest(scope)).action, "create");
  value = { request: null };
  assert.equal(await client.claimBoardRequest(scope), null);
  value = { cancelled: true };
  assert.equal(await client.cancelBoardRequest(scope, "request-1"), true);
  value = { cancelled: "yes" };
  await assert.rejects(client.cancelBoardRequest(scope, "request-1"), { outcome: "unknown" });
  assert.equal(calls.filter((path) => path === "/board-request").length, 1);
});
