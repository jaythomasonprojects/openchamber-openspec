import assert from "node:assert/strict";
import test from "node:test";
import { attachCandidates, linkedChanges } from "../build/attach.mjs";

const scope = {
  projectId: "project",
  directory: "/workspace",
  root: "/workspace/openspec",
  planning: "planning",
  sessionId: "session",
};
const item = (change, overrides = {}) => ({
  id: change,
  data: {
    directory: scope.directory,
    root: scope.root,
    planning: scope.planning,
    change,
    collection: "active",
    ...overrides,
  },
});
const snapshot = (items, coverage = "ready") => ({
  kind: "sessions",
  state: "ready",
  projectId: scope.projectId,
  coverage: [{ directory: scope.directory, state: coverage }],
  sessions: [
    { id: scope.sessionId, projectId: scope.projectId, directory: scope.directory, items },
    {
      id: "other-session",
      projectId: scope.projectId,
      directory: scope.directory,
      items: [item("beta")],
    },
  ],
});

test("linked changes are the session's own links in this scope only", () => {
  assert.deepEqual(
    [
      ...linkedChanges(
        scope,
        snapshot([
          item("alpha"),
          item("gamma", { planning: "other-planning" }),
          item("delta", { root: "/other/openspec" }),
          item("epsilon", { directory: "/other" }),
          item("zeta", { kind: "project", collection: "project" }),
          { id: "renamed", data: item("eta").data },
        ]),
      ),
    ],
    ["alpha"],
  );
});

test("linked changes are unknown until the directory's session coverage is ready", () => {
  assert.equal(linkedChanges(scope, snapshot([item("alpha")], "loading")), null);
  assert.equal(linkedChanges(scope, null), null);
  assert.deepEqual([...linkedChanges({ ...scope, sessionId: null }, null)], []);
});

test("candidates exclude linked changes and order the rest by task progress", () => {
  const changes = [
    { id: "complete", completedTasks: 2, totalTasks: 2 },
    { id: "taskless", completedTasks: 0, totalTasks: 0 },
    { id: "linked", completedTasks: 1, totalTasks: 3 },
    { id: "not-started", completedTasks: 0, totalTasks: 1 },
    { id: "partial-a", completedTasks: 1, totalTasks: 2 },
    { id: "partial-b", completedTasks: 2, totalTasks: 3 },
  ];
  assert.deepEqual(attachCandidates(changes, new Set(["linked"]), ""), [
    "partial-a",
    "partial-b",
    "not-started",
    "taskless",
    "complete",
  ]);
});

test("candidates match a trimmed, case-insensitive name substring", () => {
  const changes = ["add-login", "fix-login-copy", "fix-search"].map((id) => ({
    id,
    completedTasks: 0,
    totalTasks: 0,
  }));
  assert.deepEqual(attachCandidates(changes, new Set(["add-login"]), "  LOGIN "), [
    "fix-login-copy",
  ]);
  assert.deepEqual(attachCandidates(changes, new Set(), "missing"), []);
});
