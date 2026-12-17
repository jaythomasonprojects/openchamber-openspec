import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import test from "node:test";
import { build } from "esbuild";
import { launchLoopbackBrowser } from "./helpers/loopback-browser.mjs";
import releaseFeatures from "../src/release-features.json" with { type: "json" };

const projectAuthoringDisabled =
  !releaseFeatures.projectAuthoring && "Project authoring is disabled";
const workStatusDisabled = !releaseFeatures.workStatus && "Work Status is disabled";

const browserName = process.env.OPENSPEC_TEST_BROWSER ?? "chromium";
const browsers = { chromium, firefox, webkit };
const browserType = Object.hasOwn(browsers, browserName) ? browsers[browserName] : undefined;
if (!browserType) throw new Error(`Unsupported OPENSPEC_TEST_BROWSER: ${browserName}`);
const directory = "/tmp/fixture-project";
const root = `${directory}/openspec`;
const theme = (mode) => ({
  mode,
  tokens: {
    background: mode === "light" ? "#ffffff" : "#15191c",
    elevated: mode === "light" ? "#f5f7f8" : "#1d2226",
    foreground: mode === "light" ? "#161616" : "#e3e7ea",
    muted: mode === "light" ? "#555f67" : "#a0a9b1",
    subtle: mode === "light" ? "#727c84" : "#737b83",
    border: mode === "light" ? "#d4dbe0" : "#30363c",
    hover: mode === "light" ? "#e8eff0" : "#252b30",
    selection: mode === "light" ? "#dcece6" : "#253b35",
    focus: mode === "light" ? "#187659" : "#75b6a0",
    primary: mode === "light" ? "#cfe9dc" : "#253b35",
    mutedSurface: mode === "light" ? "#e9eff1" : "#20262a",
    elevatedForeground: mode === "light" ? "#161616" : "#e3e7ea",
    active: mode === "light" ? "#b8d7cb" : "#304f45",
    selectionForeground: mode === "light" ? "#163a2d" : "#e3e7ea",
    primaryForeground: mode === "light" ? "#163a2d" : "#e3e7ea",
    primaryText: mode === "light" ? "#19644b" : "#c2e1d7",
    successText: mode === "light" ? "#22704b" : "#9ed9b9",
    warningText: mode === "light" ? "#775617" : "#e4c775",
    errorText: mode === "light" ? "#a32727" : "#e3a1a1",
    infoText: mode === "light" ? "#245f91" : "#9bc2e5",
    success: mode === "light" ? "#d7edde" : "#276749",
    warning: mode === "light" ? "#f6eacd" : "#805d1b",
    error: mode === "light" ? "#f6dcdc" : "#8b3434",
    info: mode === "light" ? "#daeafb" : "#285e8e",
    font: "system-ui, sans-serif",
    mono: "ui-monospace, monospace",
    radius: "8px",
  },
});
const artifacts = [
  { id: "proposal", status: "done", outputPath: "proposal.md", requires: [] },
  { id: "specs", status: "done", outputPath: "specs/**/*.md", requires: ["proposal"] },
  { id: "tasks", status: "done", outputPath: "tasks.md", requires: ["specs"] },
];
function hostHtml(status = false) {
  const data = JSON.stringify({ directory, root, artifacts, theme: theme("dark") });
  const themes = JSON.stringify({ dark: theme("dark"), light: theme("light") });
  return `<!doctype html><script>
    const { directory, root, artifacts, theme } = ${data};
    let currentRoot = root;
    let currentPlanning = "fixture-planning";
    let projects = [{ id: "origin-project", name: "Origin", directory }];
    let holdProjectReads = location.search.includes("hold-projects");
    const pendingProjectReads = [];
    window.__holdProjectReads = () => { holdProjectReads = true; };
    window.__releaseProjectReads = () => { holdProjectReads = false; pendingProjectReads.splice(0).forEach(finish=>finish()); };
    let worktrees = [];
    let sessions = JSON.parse(localStorage.getItem("fixture-sessions") || "[]");
    const workflowLinks = location.search.includes("workflow-links");
    if (workflowLinks) sessions = [{
      id: "fixture-session", title: "Current chat", projectId: "origin-project", directory,
      createdAt: 1, updatedAt: 1, activity: "idle", outcome: null, archivedAt: null,
      parentId: null, worktree: null, items: [],
    }];
    let holdWorkspaceReads = false;
    const pendingWorkspaceReads = [];
    window.__holdWorkspaceReads = () => { holdWorkspaceReads = true; };
    window.__releaseWorkspaceReads = () => { holdWorkspaceReads = false; pendingWorkspaceReads.splice(0).forEach(finish => finish()); };
    const subscriptions = new Map();
    const stored = JSON.parse(localStorage.getItem("extension-storage") || "{}");
    let storageFailure = false;
    let deviceFailure = false;
    window.__deviceFailure = value => { deviceFailure = value; };
    let holdStorage = false;
    const pendingStorage = [];
    window.__holdStorage = () => { holdStorage = true; };
    window.__releaseStorage = () => { holdStorage = false; pendingStorage.splice(0).forEach(finish => finish()); };
    let archived = [];
    let archiveFailure = false;
    let skills = ["openspec-propose", "openspec-explore", "openspec-apply-change", "openspec-update-change", "openspec-sync-specs", "openspec-verify-change", "openspec-archive-change"];
    let specIds = ["search", "users"];
    let specFailure = false;
    let projectConfig = "config.yaml";
    let configFailure = false;
    let holdConfig = false;
    const pendingConfigs = [];
    window.__projectConfig = value => { projectConfig = value; };
    window.__configFailure = () => { configFailure = true; };
    window.__holdConfig = () => { holdConfig = true; };
    window.__releaseConfig = () => { holdConfig = false; pendingConfigs.splice(0).forEach(finish => finish()); };
    let metadataUnknown = false;
    let metadataFailure = false;
    let generated = "A generated goal";
    let generationError = "";
    let holdGeneration = false;
    let noRoot = false;
    let brokenRoot = false;
    let setupUnknown = false;
    let telemetry = true;
    let telemetryFailure = false;
    let notificationFailure = false;
    window.__notificationFailure = value => { notificationFailure = value; };
    let holdTooltipRead = location.search.includes("hold-tooltip-read");
    const pendingTooltipReads = [];
    window.__releaseTooltipReads = () => { holdTooltipRead = false; pendingTooltipReads.splice(0).forEach(finish => finish()); };
    let holdTooltipFailure = false;
    const pendingTooltipFailures = [];
    window.__holdTooltipFailure = () => { holdTooltipFailure = true; };
    window.__releaseTooltipFailures = () => pendingTooltipFailures.splice(0).forEach(finish => finish());
    let unknownTelemetry = false;
    let installedVersion = "2.0.0";
    let settingsReadFailure = false;
    let holdSettingsReads = false;
    const pendingSettingsReads = [];
    window.__unknownSettings = () => { unknownTelemetry = true; };
    window.__settingsReadFailure = value => { settingsReadFailure = value; };
    window.__holdSettingsReads = () => { holdSettingsReads = true; };
    window.__releaseSettingsReads = () => { holdSettingsReads = false; pendingSettingsReads.splice(0).forEach(finish => finish()); };
    window.__releaseOneSettingsRead = index => pendingSettingsReads.splice(index, 1)[0]?.();
    window.__settingsValues = (enabled, version) => { telemetry = enabled; installedVersion = version; };
    let updateCommand = "openspec install";
    let updateStatus = "available";
    window.__noRoot = (broken = false) => { noRoot = true; brokenRoot = broken; };
    window.__setupUnknown = () => { setupUnknown = true; };
    window.__rootAppeared = () => { noRoot = false; };
    window.__telemetryFailure = () => { telemetryFailure = true; };
    window.__updateCommand = (command, status = "available") => { updateCommand = command; updateStatus = status; };
    const pendingGeneration = [];
    let finishMetadata;
    window.__finishedGenerations = 0;
    window.__holdMetadata = () => { finishMetadata = null; };
    window.__releaseMetadata = () => {
      const finish = finishMetadata;
      finishMetadata = undefined;
      finish?.();
    };
    window.__metadataUnknown = () => { metadataUnknown = true; };
    window.__metadataFailure = (code = "BAD_GOAL", outcome) => { metadataFailure = { code, outcome }; };
    window.__generation = (value, error = "") => { generated = value; generationError = error; };
    window.__holdGeneration = () => { holdGeneration = true; };
    window.__releaseGeneration = () => { holdGeneration = false; pendingGeneration.splice(0).forEach(finish => finish()); };
    window.__releaseOneGeneration = index => { pendingGeneration.splice(index, 1)[0]?.(); };
    window.__archived = value => { archived = value; };
    window.__archiveFailure = value => { archiveFailure = value; };
    window.__skills = value => { skills = value; };
    let skillsReadFailure = false;
    window.__skillsFailure = value => {skillsReadFailure=value;};
    let profile = null;
    window.__profile = value => { profile = value; };
    const coreProfile = {name: "core", workflows: ["propose", "explore", "apply", "update", "sync", "archive"]};
    let skillsLocation = "project";
    window.__skillsLocation = value => { skillsLocation = value; };
    let skillsCheck = {projectFiles: 0, global: false};
    let checkFailure = false;
    let writeMode = "";
    let holdWorkflowWrites = false;
    let holdSkillsReads = false;
    const pendingSkillsReads = [];
    window.__holdSkillsReads = () => { holdSkillsReads = true; };
    window.__releaseOneSkillsRead = index => pendingSkillsReads.splice(index, 1)[0]?.();
    window.__releaseSkillsReads = () => { holdSkillsReads = false; pendingSkillsReads.splice(0).forEach(finish => finish()); };
    let holdTelemetryWrites = false;
    const pendingTelemetryWrites = [];
    window.__holdTelemetryWrites = () => { holdTelemetryWrites = true; };
    window.__releaseTelemetryWrites = () => { holdTelemetryWrites = false; pendingTelemetryWrites.splice(0).forEach(finish => finish()); };
    const pendingWorkflowWrites = [];
    window.__skillsCheck = value => { skillsCheck = value; };
    let holdSkillsChecks = false;
    const pendingSkillsChecks = [];
    window.__holdSkillsChecks = () => {holdSkillsChecks=true;};
    window.__releaseOneSkillsCheck = index => pendingSkillsChecks.splice(index,1)[0]?.();
    window.__releaseSkillsChecks = () => {holdSkillsChecks=false;pendingSkillsChecks.splice(0).forEach(finish=>finish());};
    window.__checkFailure = value => { checkFailure = value; };
    window.__workflowWriteMode = value => { writeMode = value; };
    window.__holdWorkflowWrites = () => { holdWorkflowWrites = true; };
    window.__releaseWorkflowWrites = () => { holdWorkflowWrites = false; pendingWorkflowWrites.splice(0).forEach(finish => finish()); };
    window.__specs = value => { specIds = value; };
    window.__specFailure = () => { specFailure = true; };
    window.__storageFailure = value => { storageFailure = value; };
    window.__storage = (key, value) => { stored[key] = value; localStorage.setItem("extension-storage", JSON.stringify(stored)); };
    window.__sessions = (value, { fixtureItems = statusMode } = {}) => {
      sessions = fixtureItems ? value.map(session => ({
        ...session,
        items: session.items.map(item => {
          if (typeof item === "string") {
            const data = { directory: session.directory, root: currentRoot, planning: currentPlanning,
              change: item, collection: "active" };
            return { id: trackingId(data), data };
          }
          return item.id === item.data?.change && !item.url
            ? { ...item, id: trackingId(item.data) } : item;
        }),
      })) : value;
      localStorage.setItem("fixture-sessions", JSON.stringify(sessions));
      for (const [subscriptionId, source] of subscriptions) source.postMessage({
        channel: "openchamber.sdk", v: 1, type: "workspace",
        payload: { subscriptionId, snapshot: { kind: "sessions", state: "ready", projectId: "origin-project", coverage: [{directory: ready.directory, state: coverageState}], sessions } },
      }, "*");
    };
    const trackingId = (data, providerId = "openspec-board") => {
      let hash = 0xcbf29ce484222325n;
      const identity = JSON.stringify([providerId, data.directory, data.root, data.planning, data.change]);
      for (const byte of new TextEncoder().encode(identity)) hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
      return "change:v1:" + hash.toString(16).padStart(16,"0");
    };
    let trackingReply = "ok";
    let holdTracking = false;
    const pendingTracking = [];
    window.__trackingHostToasts = [];
    window.__holdTracking = () => { holdTracking = true; };
    window.__releaseTracking = () => { holdTracking = false; pendingTracking.splice(0).forEach(finish => finish()); };
    window.__trackingReply = value => { trackingReply = value; };
    window.__projects = value => { projects = value; };
    window.__worktrees = value => { worktrees = value; };
    const guests = new Set();
    const disposedGuests = new Set();
    let actionPopover = null;
    const retiredPopovers = new Set();
    window.__popoverMessages = [];
    window.__menuRequests = [];
    const pendingPopoverOpens = [];
    const pendingMenuSelections = [];
    let holdPopoverOpen = false;
    let holdMenuSelection = false;
    let popoverOpenFailure = false;
    let menuSelectionFailure = false;
    window.__holdPopoverOpen = () => { holdPopoverOpen = true; };
    window.__releasePopoverOpen = () => { holdPopoverOpen = false; pendingPopoverOpens.splice(0).forEach(finish => finish()); };
    window.__holdMenuSelection = () => { holdMenuSelection = true; };
    window.__releaseMenuSelection = () => { holdMenuSelection = false; pendingMenuSelections.splice(0).forEach(finish => finish()); };
    window.__popoverOpenFailure = () => { popoverOpenFailure = true; };
    window.__menuSelectionFailure = () => { menuSelectionFailure = true; };
    window.__popoverClosed = (id, reason = "closed", owner = document.querySelector("#panel").contentWindow) =>
      owner.postMessage({ channel: "openchamber.sdk", v: 1, type: "popover-closed", payload: { id, reason } }, "*");
    window.__dismissActionPopover = (reason = "outside", id = actionPopover?.request.id) => {
      if (actionPopover?.request.id !== id || !actionPopover) return;
      const { frame, owner } = actionPopover;
      actionPopover = null;
      retiredPopovers.add(id);
      guests.delete(frame.contentWindow);
      frame.remove();
      __popoverClosed(id, reason, owner);
    };
    window.__mountActionPopover = (request, owner = document.querySelector("#panel").contentWindow) => {
      __dismissActionPopover("replaced");
      const frame = document.createElement("iframe");
      frame.id = "action-popover";
      frame.title = "Action popover";
      frame.src = owner === document.querySelector("#status")?.contentWindow
        ? "/panel/status.html" : "/panel/index.html";
      frame.setAttribute("sandbox", "allow-scripts");
      frame.style.cssText = "position:fixed;z-index:20;inset:0 0 auto auto;width:240px;height:140px";
      if (request.data?.kind === "filter" || request.data?.kind === "metadata") {
        const top = request.anchor.y + request.anchor.height;
        frame.style.top = top + "px";
        frame.style.width = "min(100vw, " + request.width + "px)";
        frame.style.height = request.height + "px";
        frame.style.maxHeight = "calc(100vh - " + top + "px)";
      }
      frame.dataset.placement = ready.device?.formFactor === "phone" ? "sheet" : "anchored";
      document.body.append(frame);
      actionPopover = { frame, owner, request };
    };
    function readyFor(source) {
      if (source === actionPopover?.frame.contentWindow) {
        const { id, data } = actionPopover.request;
        return { ...ready, surface: "popover", popover: { id, data } };
      }
      if (source === document.querySelector("#status")?.contentWindow)
        return { ...ready, surface: "status" };
      return { ...ready, surface: source === document.querySelector("#board")?.contentWindow && ready.surface === "status"
        ? "panel" : ready.surface };
    }
    window.__subscriptionIds = () => [...subscriptions.keys()];
    window.__disposedUnsubscribes = 0;
    const statusMode = ${status};
    let hasSpecsDelta = true;
    const stageCases = {};
    window.__stage = (id, stage) => {
      stageCases[id] = stage;
      const item = changes.find(item => item.id === id);
      item.completedTasks = stage === "complete" ? 2 : stage === "progress" ? 1 : 0;
      item.totalTasks = stage === "planning" ? 0 : 2;
    };
    window.__stored = () => stored;
    window.__deviceStored = () => deviceStored;
    window.__seedTracking = (sessionId, names, extra = {}) => {
      const identity = { projectId: "origin-project", directory: ready.directory, root: currentRoot,
        planning: currentPlanning, sessionId, ...extra };
      let hash = 0xcbf29ce484222325n;
      const text = JSON.stringify([identity.projectId,identity.directory,identity.root,identity.planning,identity.sessionId]);
      for (const byte of new TextEncoder().encode(text)) hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
      __storage("tracking:" + hash.toString(16).padStart(16,"0"), { identity, changes: names });
    };
    let coverageState = "ready";
    const deviceStored = JSON.parse(localStorage.getItem("device-storage") || "{}");
    window.__coverage = value => { coverageState = value; __sessions(sessions); };
    window.__hasSpecsDelta = value => { hasSpecsDelta = value; };
    window.__serviceEvent = (topic, data) => {
      for (const guest of guests) guest.postMessage({ channel: "openchamber.sdk", v: 1,
        type: "service-event", payload: { topic, data } }, "*");
    };
    window.__lifecycle = (phase, sessionId = ready.session?.id) => {
      for (const guest of guests) guest.postMessage({ channel: "openchamber.sdk", v: 1,
        type: "session-lifecycle", payload: { phase, sessionId } }, "*");
    };
    window.__mountBoard = () => {
      if (document.querySelector("#board")) return;
      const frame = document.createElement("iframe"); frame.id = "board";
      frame.src = "/panel/index.html"; frame.title = "OpenSpec board"; document.body.append(frame);
    };
    let boardRequest = null;
    window.__replaceBoardRequest = request => { boardRequest = request; };
    let openerFailure = false;
    window.__openerFailure = value => { openerFailure = value; };
    let lostHandoff = false;
    let holdBoardSets = false;
    const pendingBoardSets = [];
    window.__holdBoardSets = () => { holdBoardSets = true; };
    window.__releaseBoardSets = () => { holdBoardSets = false; pendingBoardSets.splice(0).forEach(finish => finish()); };
    let holdClaims = false;
    const pendingClaims = [];
    let unmountOnOpen = false;
    window.__lostHandoff = value => { lostHandoff = value; };
    window.__holdClaims = () => { holdClaims = true; };
    window.__releaseClaims = () => { holdClaims = false; pendingClaims.splice(0).forEach(finish => finish()); };
    window.__unmountOnOpen = () => { unmountOnOpen = true; };
    const changes = [
      { id: "first-change", goal: "Read the proposal", completedTasks: 1, totalTasks: 2 },
      { id: "second-change", goal: "Review the specs", completedTasks: 0, totalTasks: 0 },
    ];
    window.__addChanges = value => { changes.push(...value); };
    let proposal = "First version of proposal";
    const documents = {};
    let customSelector = "checklist.md";
    window.__document = (selector, text) => { documents[selector] = text; };
    window.__customSelector = (selector) => { customSelector = selector; custom = true; };
    let tasks = [{ id: "1", description: "1.1 CLI description", done: true },
      { id: "2", description: "Second description", done: false }];
    let holdFiles = false;
    let holdListing = false;
    let holdSummaries = location.search.includes("hold-summary");
    const pendingSummaries = [];
    let failSummary = location.search.includes("fail-summary");
    let batchReply = "";
    window.__batchReply = (value) => { batchReply = value; };
    let failDocument = false;
    let failTasks = false;
    let unavailable = false;
    let unavailableOnRelease = false;
    let rootErrorPath = "";
    let unknownCreate = false;
    let createReply = "success";
    let createWrites = true;
    let holdCreate = false;
    let holdDelete = false;
    let unknownDelete = false;
    let malformedDelete = false;
    let failNextListing = false;
    const pendingDeletes = [];
    const pendingCreates = [];
    let holdProposal = false;
    let holdTasks = false;
    let withDesign = false;
    let longSpec = false;
    let failSpec2 = false;
    let custom = false;
    let collidingLabels = false;
    let longArtifact = false;
    let readinessCase = "";
    let draft = "Earlier draft";
    let holdCompose = false;
    let failCompose = false;
    let failOpenUrl = false;
    let holdClipboard = false;
    let failClipboard = false;
    let failToast = false;
    const pendingClipboard = [];
    window.__holdClipboard = () => { holdClipboard = true; };
    window.__releaseClipboard = () => { holdClipboard = false; pendingClipboard.splice(0).forEach((finish) => finish()); };
    window.__failClipboard = () => { failClipboard = true; };
    window.__failToast = () => { failToast = true; };
    let holdStart = false;
    let startResult = { sessionId: "archive-session", directory, sent: "sent", linked: true };
    let startError = null;
    const pendingStarts = [];
    window.__startResult = (result) => { startResult = result; startError = null; };
    window.__startError = (code) => { startError = code; };
    window.__holdStart = () => { holdStart = true; };
    window.__releaseStart = () => { holdStart = false; pendingStarts.splice(0).forEach((finish) => finish()); };
    window.__surface = (surface) => { ready.surface = surface;
      for (const guest of guests) guest.postMessage({ channel: "openchamber.sdk", v: 1, type: "ready", payload: readyFor(guest) }, "*"); };
    const pendingCompose = [];
    const pending = [];
    window.__requests = [];
    window.__completed = [];
    window.__edit = (text) => { proposal = text; tasks[1].done = true; changes[0].completedTasks = 2; };
    window.__unedit = () => { tasks[1].done = false; changes[0].completedTasks = 1; };
    window.__goal = (id, value) => { changes.find((item) => item.id === id).goal = value; };
    window.__areas = (id, value) => { changes.find((item) => item.id === id).affectedAreas = value; };
    window.__rename = (before, after) => { changes.find((item) => item.id === before).id = after; };
    window.__remove = (id) => { const index = changes.findIndex((item) => item.id === id); changes.splice(index, 1); };
    window.__recreate = (id) => { changes.push({ id, goal: "Recreated goal", completedTasks: 0, totalTasks: 0 }); };
    window.__addSameStage = () => { changes.push({ id: "alpha-change", goal: "Another goal", completedTasks: 1, totalTasks: 2 }); };
     window.__theme = (mode) => { ready.theme = ${themes}[mode];
       if (${status}) document.body.style.backgroundColor = ready.theme.tokens.background;
         for (const guest of guests) guest.postMessage({ channel: "openchamber.sdk", v: 1,
        type: "ready", payload: readyFor(guest) }, "*"); };
    window.__failSummary = () => { failSummary = true; };
    window.__failDocument = () => { failDocument = true; };
    window.__failTasks = () => { failTasks = true; };
    window.__clearTasks = () => { tasks = []; changes[0].completedTasks = 0; changes[0].totalTasks = 0; };
    window.__unavailable = () => { unavailable = true; };
    window.__unavailableOnRelease = () => { unavailableOnRelease = true; };
    window.__rootErrorOn = (path) => { rootErrorPath = path; };
    window.__unknownCreate = () => { unknownCreate = true; };
    window.__createReply = (reply, writes = true) => { createReply = reply; createWrites = writes; };
    window.__holdCreate = () => { holdCreate = true; };
    window.__holdDelete = () => { holdDelete = true; };
    window.__releaseDelete = () => { holdDelete = false; pendingDeletes.splice(0).forEach((finish) => finish()); };
    window.__unknownDelete = () => { unknownDelete = true; };
    window.__malformedDelete = () => { malformedDelete = true; };
    window.__keepOnUnknownDelete = () => { unknownDelete = "present"; };
    window.__failNextListing = () => { failNextListing = true; };
    window.__releaseCreate = () => { holdCreate = false; pendingCreates.splice(0).forEach((finish) => finish()); };
    window.__holdProposal = () => { holdProposal = true; };
    window.__holdTasks = () => { holdTasks = true; };
    window.__releaseReads = () => { holdProposal = false; holdTasks = false; pending.splice(0).forEach((finish) => finish()); };
    window.__design = () => { withDesign = true; };
    window.__longSpec = () => { longSpec = true; };
    window.__failSpec2 = () => { failSpec2 = true; };
    window.__custom = () => { custom = true; };
    window.__collidingLabels = () => { collidingLabels = true; };
    window.__longArtifact = () => { longArtifact = true; };
    window.__readiness = (mode) => { readinessCase = mode; };
    window.__proposalStatus = (status) => { artifacts[0].status = status; };
    window.__draft = (text = draft) => (draft = text);
    window.__session = (id) => { ready.session = id ? { id } : null;
      for (const guest of guests) guest.postMessage({ channel: "openchamber.sdk", v: 1,
        type: "session", payload: { session: ready.session } }, "*"); };
    window.__holdCompose = () => { holdCompose = true; };
    window.__releaseCompose = () => { holdCompose = false; pendingCompose.splice(0).forEach((finish) => finish()); };
    window.__failCompose = () => { failCompose = true; };
    window.__failOpenUrl = () => { failOpenUrl = true; };
    window.__holdListing = () => { holdListing = true; };
    window.__releaseListing = () => { holdListing = false; pending.shift()?.(); };
    window.__releaseSummaries = () => { holdSummaries = false; pendingSummaries.splice(0).forEach((finish) => finish()); };
    window.__releaseOneSummary = (index) => { pendingSummaries.splice(index, 1)[0]?.(); };
    window.__holdSummaries = () => { holdSummaries = true; };
    window.__holdFiles = () => { holdFiles = true; };
    window.__releaseFile = () => { const finish = pending.shift(); finish?.(); };
    window.__directory = (next) => { ready.directory = next; for (const guest of guests) guest.postMessage({ channel: "openchamber.sdk", v: 1,
      type: "directory", payload: { directory: next } }, "*"); };
    window.__root = (next) => { currentRoot = next; };
    window.__planning = next => { currentPlanning = next; };
    window.__item = item => { ready.item = item; for (const guest of guests) guest.postMessage({channel:"openchamber.sdk",v:1,type:"item",payload:{item}}, "*"); };
    window.__retainedItem = item => { ready.item = item; };
    const ready = { directory, theme, locale: "en-AU", session: { id: "fixture-session" },
      surface: statusMode ? "status" : "panel", features: { deviceStorage: true, popovers: true, sessionLinks: true },
      connection: { connected: true, account: "" }, settings: {}, item: null };
    window.__features = value => { ready.features = value; __surface(ready.surface); };
    window.__device = (pointer, formFactor = pointer === "coarse" ? "phone" : "desktop", features = ready.features) => {
      ready.features = features;
      ready.device = { formFactor, pointer, insets: { top: 0, right: 0, bottom: 0, left: 0 }, keyboard: 0 };
      __surface(ready.surface);
    };
    window.__keyboard = (keyboard, bottom = 34, formFactor = "phone") => {
      if (keyboard === null) delete ready.device;
      else ready.device = { formFactor, pointer: "coarse",
        insets: { top: 47, right: 0, bottom, left: 0 }, keyboard };
      __surface(ready.surface);
    };
    window.__fontSize = value => { ready.theme.tokens.fontSize = value; __surface(ready.surface); };
    addEventListener("message", (event) => {
      const message = event.data;
        if (!message || message.channel !== "openchamber.sdk" || message.v !== 1) return;
        const source = event.source;
        if (!source) {
          // A retired popover can lose its sender before a queued message reaches the host.
          if (["popover-anchor", "popover-close"].includes(message.type) && retiredPopovers.has(message.payload.id)) return;
          if (["hello", "resize"].includes(message.type) && retiredPopovers.size) return;
          const owner = message.type === "workspace-unsubscribe" && subscriptions.get(message.payload.subscriptionId);
          if (owner && disposedGuests.has(owner)) {
            subscriptions.delete(message.payload.subscriptionId);
            window.__disposedUnsubscribes++;
            return;
          }
          throw new Error("SDK fixture message has no source: " + message.type);
        }
        const reply = (payload) => { if (message.type === "service-request") __completed.push(message.payload.path);
          source.postMessage({ channel: "openchamber.sdk", v: 1,
           type: "result", id: message.id, ok: true, payload }, "*"); };
      if (source === actionPopover?.frame.contentWindow) __popoverMessages.push(message.type);
      if (message.type === "hello") {
        guests.add(source);
        const show = () => source.postMessage({ channel: "openchamber.sdk", v: 1, type: "ready", payload:
          readyFor(source) }, "*");
        if (location.search.includes("hold-ready") && source !== actionPopover?.frame.contentWindow) window.__releaseReady = show;
        else show();
        return;
      }
      if (message.type === "popover-open") {
        __menuRequests.push({ path: message.type, body: message.payload });
        if (popoverOpenFailure) {
          source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id,
            ok: false, code: "HOST_REJECTED", error: "Cannot open fixture popover" }, "*");
          return;
        }
        __mountActionPopover(message.payload, source);
        if (holdPopoverOpen) pendingPopoverOpens.push(reply); else reply();
        return;
      }
      if (message.type === "popover-close") {
        __menuRequests.push({ path: message.type, body: message.payload });
        reply();
        __dismissActionPopover(message.payload.reason ?? "closed", message.payload.id);
        return;
      }
      if (message.type === "service-request") {
        const path = message.payload.path;
        const body = JSON.parse(message.payload.body);
        (path === "/action-menu/select" ? __menuRequests : __requests).push({ path, body });
        const send = (value, status = 200) => reply({ status, body: JSON.stringify(value && typeof value === "object" ? { planning: currentPlanning, planningRoot: currentRoot, ...value } : value) });
        if (path === "/action-menu/select") {
          const finish = () => {
            if (menuSelectionFailure) { send({ error: { code: "NOTIFICATION_FAILED", message: "Callback unavailable" } }, 502); return; }
            __serviceEvent("action-menu-selection", body); send({ notified: true });
          };
          if (holdMenuSelection) pendingMenuSelections.push(finish); else finish();
          return;
        }
        if (path === "/board-request") {
          boardRequest = { ...body, root: body.expectedRoot, planning: body.expectedPlanning };
          __serviceEvent("board-request", boardRequest);
          const finish = () => send(lostHandoff ? {} : { requestId: body.requestId });
          if (holdBoardSets) pendingBoardSets.push(finish); else finish(); return;
        }
        if (path === "/board-request/claim") {
          const match = boardRequest && ["projectId", "sessionId", "directory"].every(key => body[key] === boardRequest[key])
            && boardRequest.root === body.expectedRoot && boardRequest.planning === body.expectedPlanning;
          const selected = match ? boardRequest : null; if (match) boardRequest = null;
          const finish = () => send({ request: selected });
          if (holdClaims) pendingClaims.push(finish); else finish(); return;
        }
        if (path === "/board-request/cancel") {
          const cancelled = boardRequest?.requestId === body.requestId;
          if (cancelled) boardRequest = null; send({ cancelled }); return;
        }
        if (path === "/settings/notify") {
          if (notificationFailure) { send({ error: { code: "NOTIFICATION_FAILED", message: "Callback unavailable" } }, 503); return; }
          __serviceEvent("settings-changed", { key: "tooltips" }); send({ notified: true }); return;
        }
        if (body.expectedPlanning && body.expectedPlanning !== currentPlanning) {
          send({error:{code:"PLANNING_CHANGED",message:"Planning target changed. Refresh to establish the new scope."}},409); return;
        }
        if (path === "/project/skills") {
          const value = {location: skillsLocation, skills, profile};
          const failed = skillsReadFailure;
          const finish = () => failed ? send({error:{code:"CLI_UNAVAILABLE",message:"Skills read failed."}},503) : send(value);
          if (holdSkillsReads) pendingSkillsReads.push(finish); else finish();
          return;
        }
        if (path === "/project/skills-check") {
          const failed=checkFailure,value=skillsCheck;
          const finish=()=>failed?send({error: {code: "BAD_CLI_OUTPUT", message: "Skills check failed"}}, 502):send(value);
          if(holdSkillsChecks)pendingSkillsChecks.push(finish);else finish();
          return;
        }
        if (path === "/settings/workflows" || path === "/project/sync") {
          const finish = () => {
            if(path === "/project/sync" && writeMode === "sync-rejected-unknown") {
              send({error:{code:"OPENSPEC_ERROR",message:"Cannot update OpenCode skills: access denied",outcome:"unknown"}},422);return;
            }
            if (path === "/settings/workflows" && ["first-write-failed", "second-write-failed"].includes(writeMode)) {
              send({error: {code: "OPENSPEC_ERROR", message: writeMode === "first-write-failed" ? "Cannot write workflows" : "Cannot write profile", outcome: "unknown"}}, 422); return;
            }
            if (writeMode === "reject") { send({error: {code: "CLI_UNAVAILABLE", message: "Workflow write failed"}}, 503); return; }
            if (path === "/settings/workflows") {
              const core = body.workflows.length === 6 && coreProfile.workflows.every(w => body.workflows.includes(w));
              profile = {name: core ? "core" : "custom", workflows: body.workflows};
            }
            if (!["update-failed","missing","unverified"].includes(writeMode)) {
              const map = {propose: "openspec-propose", explore: "openspec-explore", new:"openspec-new-change", ff: "openspec-ff-change", continue: "openspec-continue-change", apply: "openspec-apply-change", update: "openspec-update-change", verify: "openspec-verify-change", archive: "openspec-archive-change",sync:"openspec-sync-specs","bulk-archive":"openspec-bulk-archive-change",onboard:"openspec-onboard"};
              skills = (profile ?? coreProfile).workflows.map(w => map[w]).filter(Boolean);
              if (skillsLocation === "none" && skills.length) skillsLocation = "project";
              skillsCheck = {projectFiles: 0, global: false};
            } else skillsCheck = {projectFiles: 0, global: writeMode === "update-failed"};
            if (writeMode === "lost") { send({error: {code: "MUTATION_UNKNOWN", message: "Lost workflow reply", outcome: "unknown"}}, 503); return; }
            const update = {status: writeMode === "update-failed" ? "failed" : ["missing","unverified"].includes(writeMode) ? writeMode : noRoot ? "skipped" : "updated",
              message: writeMode === "update-failed" ? "Update refused" : writeMode === "missing" ? "OpenSpec update cannot install skills when no tools or skills are configured. Expected skills are still missing." : writeMode === "unverified" ? "Verification read failed" : null};
            send(path === "/project/sync" ? update : {saved: true, update});
          };
          if (holdWorkflowWrites) pendingWorkflowWrites.push(finish); else finish();
          return;
        }
        if (path === "/project/config/document") {
          const finish = () => send({ root: body.expectedRoot, planning: body.expectedPlanning, config: projectConfig, content: projectConfig ? (documents[projectConfig] ?? "schema: spec-driven\\n") : null });
          if (holdConfig) pendingConfigs.push(finish); else finish();
          return;
        }
        if (path === "/project/config") {
          const value = { root: body.expectedRoot, planning: body.expectedPlanning, config: projectConfig };
          const finish = () => {
            if (configFailure) { configFailure = false; send({error:{code:"CONFIG_UNAVAILABLE",message:"Config inspection failed"}},503); }
            else send(value);
          };
          if (holdConfig) pendingConfigs.push(finish); else finish();
          return;
        }
        if (path === "/archived") {
          if (archiveFailure) send({ error: { code: "CLI_UNAVAILABLE", message: "Archived read failed" } }, 503);
          else send({ root: body.directory === directory ? currentRoot : body.directory + "/openspec", changes: archived });
          return;
        }
        if (path === "/archived/documents") { send({ documents: [
          { artifactId: "proposal", selector: "proposal.md", label: "proposal.md" },
          { artifactId: "tasks", selector: "tasks.md", label: "tasks.md" },
        ] }); return; }
        if (path === "/archived/document") { send({ artifactId: body.artifactId, selector: body.selector, content: "# Archived " + body.selector }); return; }
        if (path === "/project/version") { send({ version: "2.0.0" }); return; }
        if (path === "/specs") { send({ specs: specIds }); return; }
        if (path === "/spec") {
          if (specFailure) { specFailure = false; send({ error: { code: "DOCUMENT_UNAVAILABLE", message: "Spec failed" } }, 503); }
          else send({ id: body.id, content: documents[body.id] ?? "# " + body.id + "\\n\\nProject requirements" });
          return;
        }
        if (path === "/metadata" || path === "/metadata/get") {
          const change = changes.find(item => item.id === body.change);
          if (path === "/metadata") {
            if (metadataFailure) { const failure = metadataFailure; metadataFailure = false; send({ error: { ...failure, message: "Metadata rejected" } }, 400); return; }
            if (body.field === "goal") change.goal = body.value.trim();
            else change.affectedAreas = [...new Set(body.value.map(value => value.trim().toLowerCase()))];
            if (metadataUnknown) { metadataUnknown = false; send({ error: { code: "MUTATION_UNKNOWN", message: "Unknown save", outcome: "unknown" } }, 503); return; }
          }
          const finish = () => send({ goal: change.goal, affectedAreas: change.affectedAreas || [] });
          if (path === "/metadata" && finishMetadata === null) finishMetadata = finish;
          else finish();
          return;
        }
        if (path === "/setup") {
          if (!noRoot) {send({error:{code:"SETUP_REFUSED",message:"An openspec path already exists."}},409);return;}
          noRoot = false; skillsLocation = "project"; skills = ["openspec-propose", "openspec-explore", "openspec-apply-change", "openspec-update-change", "openspec-sync-specs", "openspec-archive-change"];
          if (setupUnknown) send({ error: { code: "MUTATION_UNKNOWN", message: "Setup unknown", outcome: "unknown" } }, 503);
           else send({ root: body.expectedRoot ?? body.directory });
          return;
        }
        if (path === "/settings/telemetry") {
          if (typeof body.enabled === "boolean") {
            const finish = () => {
              if (telemetryFailure) { telemetryFailure = false; send({ error: { code: "CLI_UNAVAILABLE", message: "Telemetry write failed" } }, 503); return; }
              telemetry = body.enabled;
              if (unknownTelemetry) { unknownTelemetry = false; send({error:{code:"MUTATION_UNKNOWN",message:"Lost telemetry reply",outcome:"unknown"}},503); return; }
              if (settingsReadFailure) send({error:{code:"CLI_UNAVAILABLE",message:"Settings read unavailable"}},503);
              else send({enabled: telemetry, profile: profile ?? coreProfile});
            };
            if (holdTelemetryWrites) pendingTelemetryWrites.push(finish); else finish();
            return;
          }
          const value = { enabled: telemetry, profile: profile ?? coreProfile };
          const finish = () => settingsReadFailure ? send({error:{code:"CLI_UNAVAILABLE",message:"Settings read unavailable"}},503) : send(value);
          if (holdSettingsReads && typeof body.enabled !== "boolean") pendingSettingsReads.push(finish); else finish();
          return;
        }
        if (path === "/settings/version") {
          const value = { version: installedVersion, update: { status: updateStatus, latest: "2.1.0", command: updateCommand } };
          const finish = () => settingsReadFailure ? send({error:{code:"CLI_UNAVAILABLE",message:"Settings read unavailable"}},503) : send(value);
          if (holdSettingsReads) pendingSettingsReads.push(finish); else finish(); return;
        }
        if (path === "/changes") {
           if (noRoot) {
             const value = { error: { code: "NO_OPENSPEC_ROOT", message: "No usable OpenSpec root", openspec: brokenRoot ? "present" : "absent" } };
             const finish = () => send(value, 404);
             if (holdListing) pending.push(finish); else finish();
             return;
           }
           if (failNextListing) { failNextListing = false;
             send({ error: { code: "CLI_UNAVAILABLE", message: "Cannot check listing" } }, 503); return; }
           const launchedTree = workflowLinks && body.directory === startResult.worktree?.directory;
           const finish = () => send({ directory: body.directory, root: body.directory === directory ? currentRoot : body.directory + "/openspec",
            ...(launchedTree ? {planning: "fixture-worktree-planning"} : {}),
            changes: body.directory === directory || launchedTree ? changes.map(({ id, completedTasks, totalTasks }) => ({ id, completedTasks, totalTasks })) : [] });
          if (holdListing) pending.push(finish); else finish();
        }
        else if (path === "/summaries") {
          if (body.directory !== directory) { send({ root: body.directory + "/openspec", changes: [] }); return; }
          if (batchReply) {
            const mode = batchReply; batchReply = "";
            if (mode === "malformed") send({ root: currentRoot, changes: null });
            else if (mode === "root") send({ error: { code: "ROOT_CHANGED", message: "Root changed" } }, 409);
            else send({ error: { code: "CLI_UNAVAILABLE", message: "Batch read failed" } }, 503);
            return;
          }
          const finish = () => {
            const results = changes.filter(item => body.changeIds === undefined || body.changeIds.includes(item.id)).map((item) => {
              let result;
              respondSummary({ ...body, change: item.id }, (value) => { result = value.error ? { id: item.id, error: value.error } : { id: item.id, summary: value }; });
              return result;
            });
            send({ root: currentRoot, changes: results });
          };
          if (holdSummaries) {
            pendingSummaries.push(finish);
          } else finish();
        }
        else if (path === "/tasks") {
          if (rootErrorPath === path) { rootErrorPath = ""; send({ error: { code: "ROOT_CHANGED", message: "Root changed" } }, 409); return; }
          if (unavailable) send({ error: { code: "CHANGE_UNAVAILABLE", message: "Change no longer exists." } }, 404);
           else if (failTasks) { failTasks = false; send({ error: { code: "TASKS_UNAVAILABLE", message: "Retry these tasks" } }, 503); }
            else {
              const finish = () => unavailableOnRelease
                ? send({ error: { code: "CHANGE_UNAVAILABLE", message: "Change no longer exists." } }, 404)
                : send({ tasks: body.change === "second-change" ? [] : tasks });
              if (holdTasks) pending.push(finish); else finish();
            }
        }
        else if (path === "/document") {
          const finish = () => unavailableOnRelease
            ? send({ error: { code: "CHANGE_UNAVAILABLE", message: "Change no longer exists." } }, 404)
            : send({ artifactId: body.artifactId, selector: body.selector,
              content: documents[body.selector] ?? (body.selector === "proposal.md" ? proposal
                : longSpec && body.selector === "specs/1.md" ? "Long document line\\n\\n".repeat(200)
                : "Content of " + body.selector) });
          if (rootErrorPath === path) { rootErrorPath = ""; send({ error: { code: "ROOT_CHANGED", message: "Root changed" } }, 409); return; }
          if (unavailable) send({ error: { code: "CHANGE_UNAVAILABLE", message: "Change no longer exists." } }, 404);
          else if (failDocument && body.selector === "proposal.md") { failDocument = false;
            send({ error: { code: "DOCUMENT_UNAVAILABLE", message: "Retry this document" } }, 503); }
          else if (failSpec2 && body.selector === "specs/2.md") { failSpec2 = false;
            send({ error: { code: "DOCUMENT_UNAVAILABLE", message: "Second file unavailable" } }, 503); }
          else if (holdFiles && body.artifactId === "specs" || holdProposal && body.artifactId === "proposal") pending.push(finish);
          else finish();
        }
        else if (path === "/create") {
          if (createWrites) changes.push({ id: body.name, goal: body.goal, completedTasks: 0, totalTasks: 0 });
          const finish = () => {
            if (createReply === "invalid-json") reply({ status: 200, body: "{" });
            else if (createReply === "null") send(null);
            else if (createReply === "bad-success") send({ root: "wrong-root", change: body.name });
            else if (createReply === "bad-error") send({ error: null }, 500);
            else if (createReply === "known-error") send({ error: { code: "BAD_GOAL", message: "Known rejection" } }, 400);
            else if (createReply === "duplicate") send({ error: { code: "CLI_FAILED", message: "Change '" + body.name + "' already exists", outcome: "unknown" } }, 409);
            else if (createReply === "unsupported-launcher") send({ error: { code: "CLI_UNSUPPORTED_LAUNCHER",
              message: "This Windows launcher cannot safely pass a multiline Goal. OpenSpec was not started for this attempt. Use a recognised standard npm launcher or standalone OpenSpec, or deliberately submit a single-line Goal. Report this limitation via Settings > About > OpenChamber OpenSpec extension on GitHub > Issues. code=CLI_UNSUPPORTED_LAUNCHER reason=unsupported-multiline" } }, 422);
            else if (unknownCreate) send({ error: { code: "CLI_TIMEOUT", message: "Write outcome unknown", outcome: "unknown" } }, 504);
            else send({ root, change: body.name });
          };
          if (holdCreate) pendingCreates.push(finish); else finish();
        }
        else if (path === "/delete") {
          const finish = () => {
            const index = changes.findIndex((item) => item.id === body.change);
            if (index >= 0 && unknownDelete !== "present") changes.splice(index, 1);
            if (unknownDelete) send({ error: { code: "CLI_TIMEOUT", message: "Deletion outcome unknown", outcome: "unknown" } }, 504);
            else send({ root: malformedDelete ? "wrong-root" : currentRoot, change: body.change });
          };
          if (holdDelete) pendingDeletes.push(finish); else finish();
        }
        else send({ error: { code: "UNEXPECTED", message: path } }, 500);
        return;
      }
      if (message.type === "compose") {
        window.__requests.push({ path: "compose", body: message.payload });
        const finish = () => {
          if (failCompose) { failCompose = false;
            source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result",
              id: message.id, ok: false, code: "HOST_REJECTED", error: "Composer unavailable" }, "*"); }
          else { draft = message.payload.mode === "replace" ? message.payload.text : draft + message.payload.text; reply(); }
        };
        if (holdCompose) pendingCompose.push(finish); else finish();
        return;
      }
      if (message.type === "start-session") {
        window.__requests.push({ path: "start-session", body: message.payload, directory: ready.directory });
        const finish = () => {
          if (startError) {
            source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id,
                ok: false, code: startError, error: "Launch refused" }, "*");
            return;
          }
          if (workflowLinks && startResult.sessionId && message.payload.data?.change) {
            const { id, data, url } = message.payload;
            __sessions([...sessions, {
              id: startResult.sessionId, title: message.payload.title, projectId: "origin-project",
              directory: startResult.directory, createdAt: 2, updatedAt: 2, activity: "running",
              outcome: null, archivedAt: null, parentId: null, worktree: startResult.worktree ?? null,
              items: startResult.linked === false ? [] : [{id, data, url}],
            }]);
          }
          reply(startResult);
        };
        if (holdStart) pendingStarts.push(finish); else finish();
        return;
      }
      if (message.type === "session-link" || message.type === "session-unlink") {
        const { sessionId, url, id, data, providerId } = message.payload;
        __requests.push({ path: message.type, body: message.payload });
        const session = sessions.find(item => item.id === sessionId);
        const finish = () => {
          if (session && trackingReply !== "rejected") {
            if (message.type === "session-link") {
              if (id !== trackingId(data, providerId)) throw new Error("Invalid tracking identity");
              if (!session.items.some(item => item.id === id)) session.items.push({ id, data, url });
              __trackingHostToasts.push("Linked to this session.");
            } else {
              session.items = session.items.filter(item => item.url !== url);
            }
            __sessions(sessions);
          }
          if (session && trackingReply === "ok") reply();
          else source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result",
            id: message.id, ok: false, code: trackingReply === "lost" ? "TIMEOUT" : "NOT_FOUND",
            error: "No confirmed link update" }, "*");
        };
        if (holdTracking) pendingTracking.push(finish); else finish();
        return;
      }
      if (message.type === "workspace-read") {
        window.__requests.push({path:message.type,body:message.payload});
        const query = message.payload;
        const value = query.kind === "projects" ? {kind:"projects",state:"ready",projects} :
           query.kind === "worktrees" ? {kind:"worktrees",projectId:query.projectId,state:"ready",worktrees} :
           {kind:"sessions",projectId:query.projectId,state:"ready",coverage:[
             { directory: ready.directory, state: coverageState },
             ...(workflowLinks && startResult.worktree ? [{directory: startResult.worktree.directory, state: "ready"}] : []),
           ],sessions};
        if (holdWorkspaceReads) pendingWorkspaceReads.push(() => reply(
          query.kind === "projects" ? {kind:"projects",state:"ready",projects} :
          query.kind === "worktrees" ? {kind:"worktrees",projectId:query.projectId,state:"ready",worktrees} :
          {kind:"sessions",projectId:query.projectId,state:"ready",coverage:[{directory:ready.directory,state:coverageState}],sessions}));
        else if (holdProjectReads && query.kind === "projects") pendingProjectReads.push(()=>reply(value));
        else reply(value);
        return;
      }
      if (message.type === "workspace-subscribe") {
        subscriptions.set(message.payload.subscriptionId, source);
        reply(); return;
      }
      if (message.type === "workspace-unsubscribe") {
        subscriptions.delete(message.payload.subscriptionId);
        if (disposedGuests.has(source)) { window.__disposedUnsubscribes++; return; }
        reply(); return;
      }
      if (message.type === "storage") {
        window.__requests.push({ path: "storage", body: message.payload });
        if (storageFailure || (deviceFailure && message.payload.scope === "device")) {
          source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id, ok: false, code: "HOST_REJECTED", error: "Storage unavailable" }, "*"); return;
        }
        const { op, key, value, scope } = message.payload;
        const values = scope === "device" ? deviceStored : stored;
        if (key === "settings:tooltips" && op === "get" && holdTooltipRead) {
          const found = key in values; const captured = values[key];
          pendingTooltipReads.push(() => { window.__tooltipReadReleased = true; reply({storage:true,op,found,...(found ? {value:captured} : {})}); }); return;
        }
        if (key === "settings:tooltips" && op === "set" && holdTooltipFailure) {
          holdTooltipFailure = false;
          pendingTooltipFailures.push(() => { window.__tooltipFailureReleased = true; source.postMessage({channel:"openchamber.sdk",v:1,type:"result",id:message.id,ok:false,code:"HOST_REJECTED",error:"Old tooltip write failed"}, "*"); }); return;
        }
        const finish = () => {
          if (op === "set") { values[key] = value; localStorage.setItem(scope === "device" ? "device-storage" : "extension-storage", JSON.stringify(values)); }
          reply({ storage: true, op, ...(op === "get" ? key in values ? { found: true, value: values[key] } : { found: false } : {}) });
        };
        if (holdStorage && ((op === "set" && key.startsWith("tracking:")) || key === "presentation:changes")) {
          const found = key in values, captured = values[key];
          pendingStorage.push(op === "get" ? () => reply({storage:true,op,found,...(found ? {value:captured} : {})}) : finish);
        }
        else finish();
        return;
      }
      if (message.type === "resize") {
        const frame = [...document.querySelectorAll("iframe")].find(frame => frame.contentWindow === source);
        (frame?.id === "action-popover" ? __menuRequests : __requests).push({ path: "resize", body: message.payload });
        if (frame?.id === "status" || frame?.id === "action-popover")
          frame.style.height = Math.min(480, Math.max(24, message.payload.height)) + "px";
        reply(); return;
      }
      if (message.type === "popover-anchor") { reply(); return; }
      if (message.type === "open-surface") {
        window.__requests.push({ path: "open-surface", body: message.payload });
        if (openerFailure) source.postMessage({ channel: "openchamber.sdk", v: 1,
          type: "result", id: message.id, ok: false, code: "UNSUPPORTED", error: "Cannot open board" }, "*");
        else {
          if (statusMode) __mountBoard();
          reply();
          if (unmountOnOpen) {
            const frame = document.querySelector("#status");
            if (frame) {
              const owner = frame.contentWindow;
              window.__phoneDisposedSubscriptions = [...subscriptions].filter(([, source]) => source === owner).map(([id]) => id);
              disposedGuests.add(owner);
              guests.delete(owner);
              frame.remove();
            }
          }
        } return;
      }
      if (message.type === "attach") {
        window.__requests.push({ path: "attach", body: message.payload }); reply(); return;
      }
      if (message.type === "generate") {
        window.__requests.push({ path: "generate", body: message.payload });
        const finish = () => {
          window.__finishedGenerations++;
          if (generationError) source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id, ok: false, code: generationError, error: "No Small Model" }, "*");
          else reply({ text: generated });
        };
        if (holdGeneration) pendingGeneration.push(finish); else finish(); return;
      }
      if (message.type === "open-session") {
        window.__requests.push({path:message.type,body:message.payload}); reply(); return;
      }
      if (message.type === "open-url") {
        window.__requests.push({ path: "open-url", body: message.payload });
        if (failOpenUrl) { failOpenUrl = false;
          source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result",
            id: message.id, ok: false, code: "HOST_REJECTED", error: "Cannot open quickstart" }, "*"); }
        else reply();
        return;
      }
      if (message.type === "prompt" || message.type === "toast") {
        window.__requests.push({ path: message.type, body: message.payload });
        if (message.type === "toast" && failToast) { failToast = false;
          source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id,
            ok: false, code: "HOST_REJECTED", error: "Toast unavailable" }, "*"); return; }
        reply(message.type === "prompt" ? { sent: "skipped" } : undefined);
      }
      if (message.type === "clipboard-write") {
        window.__requests.push({ path: message.type, body: message.payload });
        const finish = () => {
          if (failClipboard) { failClipboard = false;
            source.postMessage({ channel: "openchamber.sdk", v: 1, type: "result", id: message.id,
              ok: false, code: "HOST_REJECTED", error: "Clipboard unavailable" }, "*"); }
          else reply();
        };
        if (holdClipboard) pendingClipboard.push(finish); else finish();
      }
    });
    function respondSummary(body, send) {
           const reply = send;
           send = (value, status) => reply(value.error ? value : { affectedAreas: changes.find((change) => change.id === body.change)?.affectedAreas ?? [], ...value }, status);
           const item = changes.find((change) => change.id === body.change);
           if (stageCases[body.change]) {
             const stage = stageCases[body.change];
              send({ id: item.id, goal: item.goal, root: currentRoot,
                artifacts: artifacts.map(artifact => ({...artifact, status: stage === "planning" ? "ready" : "done"})),
                applyRequires: artifacts.length ? ["tasks"] : [], documents: [] }); return;
           }
           if (!item || (unavailable && item.id === "first-change")) send({ error: { code: "CHANGE_UNAVAILABLE", message: "Removed" } }, 404);
          else if (failSummary && item.id === "first-change") { failSummary = false;
            send({ error: { code: "UNAVAILABLE", message: "Read failed" } }, 503); }
           else if (readinessCase) send({ id: item.id, goal: item.goal, root: currentRoot,
             artifacts: [
                { id: "proposal", status: readinessCase === "unknown" ? "done" : "ready", outputPath: "proposal.md", requires: [] },
                 { id: "specs", status: "blocked", outputPath: "specs/**/*.md", requires: ["proposal"] },
                { id: "design", status: "skipped", outputPath: "design.md", requires: ["proposal"] },
                 { id: "tasks", status: readinessCase === "blocked-tasks" ? "blocked" : "done", outputPath: "tasks.md", requires: ["specs"] },
             ], applyRequires: ["tasks"], documents: readinessCase === "available" ?
               [{ artifactId: "proposal", selector: "proposal.md", label: "proposal.md" }] : [] });
           else if (longArtifact) send({ id: item.id, goal: item.goal, root: currentRoot,
              artifacts: [{ id: "long-artifact-name-that-must-wrap-at-sidebar-width", status: "ready", outputPath: "long.md", requires: [] }],
              applyRequires: ["long-artifact-name-that-must-wrap-at-sidebar-width"], documents: [] });
           else if (collidingLabels) send({ id: item.id, goal: item.goal, root: currentRoot,
            artifacts: [
              { id: "specs", status: "done", outputPath: "a:b", requires: [] },
              { id: "specs:a", status: "done", outputPath: "b", requires: [] },
            ], applyRequires: ["specs"], documents: [
              { artifactId: "specs", selector: "a:b", label: "a:b" },
              { artifactId: "specs:a", selector: "b", label: "b" },
            ] });
           else send({ id: item.id, goal: item.goal, root: currentRoot,
              artifacts: custom ? [artifacts[0], { id: "checklist", status: "done", outputPath: customSelector, requires: ["proposal"] }] :
               withDesign ? [artifacts[0], artifacts[1], { id: "design", status: "done", outputPath: "design.md", requires: ["specs"] }, artifacts[2]] : artifacts,
             applyRequires: artifacts.length ? (custom ? ["checklist"] : ["tasks"]) : [], documents: artifacts.length ? [
            { artifactId: "proposal", selector: "proposal.md", label: "proposal.md" },
             ...(custom ? [{ artifactId: "checklist", selector: customSelector, label: customSelector }] : [
               ...[1, 2, 3].map((n) => ({ artifactId: "specs", selector: "specs/" + n + ".md", label: "specs/" + n + ".md" })),
               ...(withDesign ? [{ artifactId: "design", selector: "design.md", label: "design.md" }] : []),
              { artifactId: "tasks", selector: "tasks.md", label: "tasks.md" }]),
           ] : [] });
    }
  </script><style>body{margin:0;${status ? "background:#15191c" : ""}}iframe{display:block;width:100%;height:100vh;border:0}</style><iframe id="${status ? "status" : "panel"}" src="/panel/${status ? "status" : "index"}.html" title="OpenSpec test panel"></iframe>`;
}

test("action popover entry renders only a fitted native menu and preserves keyboard focus on theme changes", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    await page
      .frameLocator("#panel")
      .getByRole("button", { name: "first-change", exact: true })
      .waitFor();
    await page.evaluate(() =>
      __mountActionPopover({
        id: "test-opening",
        data: {
          ownerId: "test-owner",
          label: "Run Apply in",
          items: [
            { id: "first", label: "New chat" },
            { id: "disabled", label: "Disabled choice", disabled: true },
            { separator: true },
            { id: "last", label: "New worktree" },
          ],
        },
      }),
    );
    const child = page.frameLocator("#action-popover");
    const menu = child.getByRole("menu", { name: "Run Apply in", exact: true });
    await menu.waitFor({ timeout: 3000 });
    assert.deepEqual(await menu.getByRole("menuitem").allTextContents(), [
      "New chat",
      "Disabled choice",
      "New worktree",
    ]);
    assert.equal(await menu.getByRole("separator").count(), 1);
    assert.equal(await menu.getByRole("menuitem", { name: "Disabled choice" }).isDisabled(), true);
    const first = menu.getByRole("menuitem", { name: "New chat", exact: true });
    const last = menu.getByRole("menuitem", { name: "New worktree", exact: true });
    assert.equal(await first.getAttribute("data-variant"), "ghost");
    await first.press("ArrowDown");
    assert.equal(await last.evaluate((el) => el === document.activeElement), true);
    await last.press("Home");
    assert.equal(await first.evaluate((el) => el === document.activeElement), true);
    await page.evaluate(() => __theme("light"));
    await child.locator('html[data-oc-theme="light"]').waitFor();
    assert.equal(await first.evaluate((el) => el === document.activeElement), true);
    const frame = await (await page.locator("#action-popover").elementHandle()).contentFrame();
    const fit = (minimum) =>
      frame
        .waitForFunction(
          (minimum) => {
            const height = Math.ceil(
              document.querySelector("#root").getBoundingClientRect().height,
            );
            return height > minimum && innerHeight === height ? height : false;
          },
          minimum,
          { timeout: 5000 },
        )
        .then((value) => value.jsonValue());
    const initialHeight = await fit(0);
    assert.equal(
      await page.evaluate(() => __menuRequests.some(({ path }) => path === "resize")),
      true,
    );
    await page.evaluate(() => __fontSize("24px"));
    const grown = await fit(initialHeight);
    assert.ok(grown > initialHeight);
    await first.press("End");
    await last.press("Space");
    await page.waitForFunction(() => __completed.includes("/action-menu/select"));
    assert.deepEqual(
      await page.evaluate(() =>
        __menuRequests.filter((req) => req.path === "/action-menu/select").map(({ body }) => body),
      ),
      [{ ownerId: "test-owner", openingId: "test-opening", itemId: "last" }],
    );
    assert.equal(await first.isDisabled(), true);
    assert.deepEqual(
      await page.evaluate(() =>
        __popoverMessages.filter((type) => !["resize", "popover-anchor"].includes(type)),
      ),
      ["hello", "service-request"],
    );
  });
});

test("workflow popovers open on explicit pointer, touch and keyboard activation", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ hasTouch });
      await page.goto(url);
      if (hasTouch) await page.evaluate(() => __device("coarse"));
      const panel = page.frameLocator("#panel");
      const card = panel.locator(".change-card").filter({
        has: panel.getByRole("button", { name: "first-change", exact: true }),
      });
      const more = card.getByRole("button", { name: "More", exact: true });
      const child = page.frameLocator("#action-popover");
      await more.waitFor();
      if (!hasTouch) await more.hover();
      await more.focus();
      assert.equal(await page.locator("#action-popover").count(), 0);
      if (hasTouch) await more.tap();
      else await more.press("Enter");
      const verify = child.getByRole("menuitem", { name: "Verify in current chat" });
      await verify.waitFor({ timeout: 3000 });
      if (hasTouch) {
        const box = await verify.boundingBox();
        assert.ok(box.width >= 44 && box.height >= 44);
      }
      assert.equal(
        await page.locator("#action-popover").getAttribute("data-placement"),
        hasTouch ? "sheet" : "anchored",
      );
      assert.deepEqual(await child.getByRole("menuitem").allTextContents(), [
        "Verify in current chat",
        "Verify in new chat",
        "Update in current chat",
        "Update in new chat",
      ]);
      if (hasTouch) await verify.tap();
      else await verify.press("Enter");
      await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
      await page.locator("#action-popover").waitFor({ state: "detached" });
      const directMenu = card.getByRole("button", { name: "Run Apply in" });
      await directMenu.click();
      await child.getByRole("menuitem", { name: "New worktree" }).waitFor();
      assert.deepEqual(await child.getByRole("menuitem").allTextContents(), [
        "New chat",
        "New worktree",
      ]);
      assert.deepEqual(
        await page.evaluate(() =>
          __requests.filter(({ path }) => ["start-session", "prompt"].includes(path)),
        ),
        [],
      );
      await page.close();
    }
  });
});

test("Board and Change action menus use desktop SDK dropdowns and host placement on other devices", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 850 }, hasTouch: true });
    await page.goto(url + "?hold-ready");
    await page.evaluate(() => {
      __device("coarse", "desktop");
      __releaseReady();
    });
    const panel = page.frameLocator("#panel");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const more = card.getByRole("button", { name: "More", exact: true });
    const menu = card.getByRole("menu", { name: "More", exact: true });
    const arrow = card.getByRole("button", { name: "Run Apply in", exact: true });
    const destinations = card.getByRole("menu", { name: "Run Apply in", exact: true });
    const popup = page.locator("#action-popover");
    const host = page.frameLocator("#action-popover");
    const choices = [
      "Verify in current chat",
      "Verify in new chat",
      "Update in current chat",
      "Update in new chat",
    ];
    const focusOnBoard = (trigger) =>
      trigger.evaluate(async (button) => {
        const body = button.closest(".board-body");
        const before = body.scrollTop;
        const listener = new AbortController();
        const scrolled = new Promise((resolve) =>
          body.addEventListener("scroll", resolve, { once: true, signal: listener.signal }),
        );
        // Bring the target into view before keyboard activation. WebKit can delay a focus scroll.
        button.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
        if (body.scrollTop !== before) await scrolled;
        else listener.abort();
        button.focus({ preventScroll: true });
      });
    await more.waitFor();
    for (const [mode, label] of [
      ["board", "Card"],
      ["compact", "Compact"],
      ["list", "List"],
    ]) {
      if (mode !== "board") {
        await panel.getByRole("button", { name: "View and section options" }).click();
        await panel.getByRole("menuitem", { name: `${label} view`, exact: true }).click();
      }
      await panel.locator(`.board-shell[data-presentation="${mode}"]`).waitFor();
      const split = await card.locator(".card-actions").evaluate((node) => {
        const more = node.querySelector(".workflow-more");
        const main = node.querySelector(".workflow-main");
        const arrow = node.querySelector(".workflow-destination");
        return {
          gap: main.getBoundingClientRect().left - more.getBoundingClientRect().right,
          seam: arrow.getBoundingClientRect().left - main.getBoundingClientRect().right,
          radii: [
            getComputedStyle(main).borderTopRightRadius,
            getComputedStyle(arrow).borderTopLeftRadius,
          ],
        };
      });
      assert.equal(split.gap, 6);
      assert.equal(split.seam, 0);
      assert.deepEqual(split.radii, ["0px", "0px"]);
      await focusOnBoard(arrow);
      await arrow.press("Enter");
      await destinations.waitFor({ timeout: 2500 });
      assert.equal(await popup.count(), 0);
      assert.deepEqual(await destinations.getByRole("menuitem").allTextContents(), [
        "New chat",
        "New worktree",
      ]);
      await destinations.press("Escape");
      await arrow.and(panel.locator(":focus")).waitFor();
      const composeCount = await page.evaluate(
        () => __requests.filter(({ path }) => path === "compose").length,
      );
      if (mode === "list") {
        await card.getByRole("button", { name: "first-change", exact: true }).focus();
        const revealed = await more.evaluate(async (trigger) => {
          const strip = trigger.closest(".card-actions");
          strip.style.maxInlineSize = "86px";
          strip.scrollLeft = strip.scrollWidth;
          await new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          );
          const panned = strip.scrollLeft;
          trigger.focus({ preventScroll: true });
          trigger.click();
          return {
            panned,
            left: strip.scrollLeft,
            expanded: trigger.getAttribute("aria-expanded"),
          };
        });
        assert.ok(revealed.panned > revealed.left);
        assert.equal(
          revealed.expanded,
          "false",
          "wait for the strip's reveal scroll before opening",
        );
      } else {
        await focusOnBoard(more);
        assert.equal(await menu.count(), 0);
        await more.press("Enter");
      }
      await menu.waitFor({ timeout: 2500 });
      assert.equal(await popup.count(), 0);
      assert.deepEqual(await menu.getByRole("menuitem").allTextContents(), choices);
      assert.deepEqual(
        await menu.evaluate((node) => [...node.children].map((n) => n.getAttribute("role"))),
        ["menuitem", "menuitem", null, "menuitem", "menuitem"],
      );
      assert.ok(
        await menu.evaluate((node) => {
          const box = node.getBoundingClientRect();
          return (
            box.left >= 0 &&
            box.right <= innerWidth &&
            box.top >= 0 &&
            box.bottom <= innerHeight &&
            [...node.querySelectorAll('[role="menuitem"]')].every((item) => {
              const r = item.getBoundingClientRect();
              return item.contains(
                document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
              );
            })
          );
        }),
      );
      await menu.press("End");
      assert.equal(
        await menu.evaluate(
          (node) => document.getElementById(node.getAttribute("aria-activedescendant")).textContent,
        ),
        choices.at(-1),
      );
      await menu.press("Home");
      assert.equal(
        await menu.evaluate(
          (node) => document.getElementById(node.getAttribute("aria-activedescendant")).textContent,
        ),
        choices[0],
      );
      await menu.press("Escape");
      await menu.waitFor({ state: "hidden" });
      await more.and(panel.locator(":focus")).waitFor();
      if (mode === "list") {
        const revealed = await arrow.evaluate((trigger) => {
          const strip = trigger.closest(".card-actions");
          const before = strip.scrollLeft;
          trigger.focus({ preventScroll: true });
          trigger.click();
          return [before, strip.scrollLeft, trigger.getAttribute("aria-expanded")];
        });
        assert.ok(revealed[1] > revealed[0]);
        assert.equal(revealed[2], "false");
        await destinations.waitFor();
        await destinations.press("Escape");
        await arrow.and(panel.locator(":focus")).waitFor();
      }
      assert.equal(
        await page.evaluate(() => __requests.filter(({ path }) => path === "compose").length),
        composeCount,
      );
    }
    await more.evaluate((trigger) => {
      trigger.closest(".card-actions").style.maxInlineSize = "";
    });
    await page.evaluate(() => {
      const frame = document.querySelector("#panel").contentWindow;
      window.__boardMoreResizes = [];
      frame.addEventListener("resize", () =>
        __boardMoreResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await page.setViewportSize({ width: 320, height: 430 });
    await page.waitForFunction(() => __boardMoreResizes.at(-1) === "320x430");
    await page.evaluate(() => __fontSize("24px"));
    await panel.locator('html[style*="font-size: 24px"]').waitFor();
    await more.evaluate(async (trigger) => {
      const box = trigger.getBoundingClientRect();
      trigger.closest(".board-body").scrollTop += (box.top + box.bottom - innerHeight) / 2;
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      trigger.click();
    });
    await menu.waitFor();
    assert.ok(
      await menu.evaluate((node) => {
        const box = node.getBoundingClientRect();
        return box.top >= 0 && box.bottom <= innerHeight && node.scrollHeight > node.clientHeight;
      }),
    );
    await menu.press("End");
    assert.ok(
      await menu.getByRole("menuitem", { name: choices.at(-1), exact: true }).evaluate((node) => {
        const box = node.getBoundingClientRect();
        return node.contains(
          document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2),
        );
      }),
    );
    await menu.press("Escape");
    await menu.waitFor({ state: "hidden" });
    await page.evaluate(() => __fontSize("14px"));
    await page.setViewportSize({ width: 1000, height: 850 });
    await page.waitForFunction(() => __boardMoreResizes.at(-1) === "1000x850");
    await card.getByRole("button", { name: "first-change", exact: true }).click();
    const detail = panel.locator(".detail-footer");
    for (const [name, rows] of [
      ["More", choices],
      ["Run Apply in", ["New chat", "New worktree"]],
    ]) {
      const trigger = detail.getByRole("button", { name, exact: true });
      await trigger.click();
      const menu = detail.getByRole("menu", { name, exact: true });
      await menu.waitFor();
      assert.deepEqual(await menu.getByRole("menuitem").allTextContents(), rows);
      await menu.press("Escape");
      await trigger.and(panel.locator(":focus")).waitFor();
    }
    assert.equal(await page.evaluate(() => __menuRequests.length), 0);
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    for (const [device, placement] of [
      ["tablet", "anchored"],
      ["phone", "sheet"],
      [null, "anchored"],
    ]) {
      await page.evaluate((device) => {
        if (device) __device("fine", device);
        else __keyboard(null);
      }, device);
      await more.click();
      const menu = host.getByRole("menu", { name: "More", exact: true });
      await menu.waitFor();
      assert.equal(await popup.getAttribute("data-placement"), placement);
      assert.deepEqual(await menu.getByRole("menuitem").allTextContents(), choices);
      assert.equal(await menu.getByRole("separator").count(), 1);
      await menu.press("Escape");
      await popup.waitFor({ state: "detached" });
    }
  });
});

test("Board More checks live desktop selections and invalidates obsolete openings", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 850 } });
    await page.goto(url + "?hold-ready");
    await page.evaluate(() => {
      __device("fine", "desktop", { popovers: false });
      __releaseReady();
    });
    const panel = page.frameLocator("#panel");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const title = card.getByRole("button", { name: "first-change", exact: true });
    const more = card.getByRole("button", { name: "More", exact: true });
    const menu = card.getByRole("menu", { name: "More", exact: true });
    const current = menu.getByRole("menuitem", { name: "Verify in current chat", exact: true });
    const host = page.frameLocator("#action-popover");
    const dispatches = () =>
      page.evaluate(() =>
        __requests
          .filter(({ path }) => path === "compose" || path === "start-session")
          .map(({ path }) => path),
      );
    await more.click();
    await current.waitFor({ timeout: 2500 });
    const former = await current.elementHandle();
    await page.evaluate(() => __theme("light"));
    await panel.locator('html[data-oc-theme="light"]').waitFor();
    assert.equal(await former.evaluate((n) => n.isConnected), true);
    await menu.press("Home");
    await menu.press("Enter");
    await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
    await more.and(panel.locator(":focus")).waitFor();
    await more.click();
    await menu.waitFor();
    await former.evaluate((n) => n.click());
    assert.deepEqual(await dispatches(), ["compose"]);
    assert.equal(
      await menu.isVisible(),
      true,
      "late desktop selection must not close the replacement",
    );
    assert.equal(await page.evaluate(() => __menuRequests.length), 0);

    const staleContext = await current.elementHandle();
    await page.evaluate(() => __session("replacement"));
    await menu.waitFor({ state: "hidden" });
    await more.and(panel.locator(":focus")).waitFor();
    await staleContext.evaluate((n) => n.click());
    assert.deepEqual(await dispatches(), ["compose"]);

    await more.click();
    await current.waitFor();
    const staleView = await current.elementHandle();
    await panel
      .getByRole("button", { name: "Compact view", exact: true })
      .evaluate((n) => n.click());
    await panel.locator('.board-shell[data-presentation="compact"]').waitFor();
    await menu.waitFor({ state: "hidden" });
    await more.and(panel.locator(":focus")).waitFor();
    await staleView.evaluate((n) => n.click());
    assert.deepEqual(await dispatches(), ["compose"]);

    await more.click();
    await current.waitFor();
    const staleDevice = await current.elementHandle();
    await page.evaluate(() => __device("fine", "tablet"));
    await menu.waitFor({ state: "hidden" });
    await more.and(panel.locator(":focus")).waitFor();
    await more.click();
    await page.waitForFunction(() =>
      __requests.some(({ path, body }) => path === "toast" && /popover support/.test(body.message)),
    );
    await page.evaluate(() => __device("fine", "tablet", { popovers: true }));
    await more.click();
    await host.getByRole("menu", { name: "More", exact: true }).waitFor();
    const opening = await page.evaluate(
      () => __menuRequests.find(({ path }) => path === "popover-open").body,
    );
    await staleDevice.evaluate((n) => n.click());
    assert.equal(await host.getByRole("menu").isVisible(), true);
    await page.evaluate(() => __device("coarse", "phone"));
    await page.locator("#action-popover").waitFor({ state: "detached" });
    await page.evaluate(
      ({ id, data }) =>
        __serviceEvent("action-menu-selection", {
          ownerId: data.ownerId,
          openingId: id,
          itemId: "0",
        }),
      opening,
    );
    assert.deepEqual(await dispatches(), ["compose"]);

    await page.evaluate(() => {
      __device("fine", "desktop");
      __holdStart();
    });
    await more.click();
    await current.waitFor();
    const stalePending = await current.elementHandle();
    await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
    await card.getByRole("menuitem", { name: "New chat", exact: true }).click();
    await more.and(panel.locator(":disabled")).waitFor();
    await stalePending.evaluate((n) => n.click());
    assert.deepEqual(await dispatches(), ["compose", "start-session"]);
    await page.evaluate(() => __releaseStart());
    await more.and(panel.locator(":enabled")).waitFor();

    await more.click();
    await current.waitFor();
    const staleRoute = await current.elementHandle();
    await title.evaluate((n) => n.click());
    await menu.waitFor({ state: "hidden" });
    await staleRoute.evaluate((n) => n.click());
    await panel.getByRole("button", { name: "More", exact: true }).click();
    await panel.getByRole("menu", { name: "More", exact: true }).waitFor();
    assert.deepEqual(await dispatches(), ["compose", "start-session"]);
  });
});

test("popover selection waits for live owner acceptance, ignores stale messages and retires removed triggers", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const more = card.getByRole("button", { name: "More", exact: true });
    const arrow = card.getByRole("button", { name: "Run Apply in", exact: true });
    const popover = page.frameLocator("#action-popover");
    await page.evaluate(() => __holdPopoverOpen());
    await more.click();
    const verify = popover.getByRole("menuitem", { name: "Verify in current chat" });
    await verify.waitFor();
    const first = await page.evaluate(
      () => __menuRequests.find(({ path }) => path === "popover-open").body,
    );
    const selection = { ownerId: first.data.ownerId, openingId: first.id, itemId: "0" };
    await page.evaluate((body) => {
      __serviceEvent("action-menu-selection", { ...body, ownerId: "unrelated-owner" });
      __serviceEvent("action-menu-selection", { ...body, itemId: "unknown-choice" });
      __holdMenuSelection();
    }, selection);
    await verify.press("Enter");
    await page.waitForFunction(() =>
      __menuRequests.some(({ path }) => path === "/action-menu/select"),
    );
    assert.equal(await verify.isDisabled(), true);
    assert.equal(
      await page.evaluate(() => __menuRequests.some(({ path }) => path === "popover-close")),
      false,
    );
    assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
    await page.evaluate(() => __releaseMenuSelection());
    await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
    await page.locator("#action-popover").waitFor({ state: "detached" });

    await arrow.click();
    const worktree = popover.getByRole("menuitem", { name: "New worktree" });
    await worktree.waitFor();
    await page.evaluate((body) => {
      __releasePopoverOpen();
      __popoverClosed(body.openingId);
      __serviceEvent("action-menu-selection", body);
    }, selection);
    assert.equal(await worktree.isVisible(), true);
    assert.equal(
      await page.evaluate(() => __requests.filter(({ path }) => path === "compose").length),
      1,
    );

    await arrow.evaluate((node) => node.remove());
    await page.locator("#action-popover").waitFor({ state: "detached" });
    assert.equal(
      await page.evaluate(() => __requests.some(({ path }) => path === "start-session")),
      false,
    );
  });
});

test("Escape in the owner can cancel an opening before its child takes keyboard focus", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const arrow = panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Run Apply in", exact: true });
    await page.evaluate(() => __holdPopoverOpen());
    await arrow.press("Enter");
    await page.waitForFunction(() => __menuRequests.some(({ path }) => path === "popover-open"));
    await arrow.press("Escape");
    await page.locator("#action-popover").waitFor({ state: "detached", timeout: 3000 });
    await page.evaluate(() => __releasePopoverOpen());
    assert.equal(await arrow.evaluate((node) => node === document.activeElement), true);
    assert.equal(
      await page.evaluate(() =>
        [...__requests, ...__menuRequests].some(({ path }) =>
          ["/action-menu/select", "start-session", "compose"].includes(path),
        ),
      ),
      false,
    );
  });
});

test("toolbar action menus change presentation without requiring an OpenSpec root", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 380, height: 850 } });
    await page.goto(url + "?hold-ready");
    await page.waitForFunction(() => typeof __releaseReady === "function");
    await page.evaluate(() => {
      __noRoot();
      __device("coarse", "desktop", { popovers: false });
      __releaseReady();
    });
    const panel = page.frameLocator("#panel");
    const trigger = panel.getByRole("button", { name: "View and section options" });
    await trigger.click();
    const popover = page.frameLocator("#action-popover");
    const menu = panel.getByRole("menu", { name: "View and section options" });
    await menu.waitFor({ timeout: 3000 });
    assert.deepEqual(await menu.getByRole("menuitem").allTextContents(), [
      "Card view",
      "Compact view",
      "List view",
      "Collapse all",
      "Expand all",
    ]);
    assert.equal(await menu.locator(".oc-sdk-separator").count(), 1);
    const before = await page.evaluate(
      () => __requests.filter(({ path }) => path === "/changes").length,
    );
    await menu.getByRole("menuitem", { name: "List view" }).click();
    await panel.locator('.board-shell[data-presentation="list"]').waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter(({ path }) => path === "/changes").length),
      before,
    );
    assert.equal(await page.evaluate(() => __menuRequests.length), 0);
    await trigger.click();
    const stale = await menu
      .getByRole("menuitem", { name: "Card view", exact: true })
      .elementHandle();
    await page.evaluate(() => {
      const frame = document.querySelector("#panel").contentWindow;
      window.__toolbarResizes = [];
      frame.addEventListener("resize", () =>
        __toolbarResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await page.setViewportSize({ width: 320, height: 420 });
    await page.waitForFunction(() => __toolbarResizes.at(-1) === "320x420");
    await trigger.and(panel.locator(":focus")).waitFor();
    await trigger.click();
    await menu.waitFor();
    await stale.evaluate((item) => item.click());
    assert.equal(await menu.isVisible(), true);
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.waitForFunction(() => __toolbarResizes.at(-1) === "1000x800");
    await panel
      .getByRole("button", { name: "List view", exact: true })
      .and(panel.locator(":focus"))
      .waitFor();
    await menu.waitFor({ state: "hidden" });
    assert.equal(await panel.locator(".board-shell").getAttribute("data-presentation"), "list");
    await page.setViewportSize({ width: 380, height: 850 });
    await page.waitForFunction(() => __toolbarResizes.at(-1) === "380x850");
    await page.evaluate(() => __device("fine", "tablet", { popovers: true }));
    await trigger.click();
    const hosted = popover.getByRole("menu", { name: "View and section options" });
    await hosted.waitFor();
    assert.equal(await hosted.getByRole("separator").count(), 1);
    await hosted.getByRole("menuitem", { name: "Card view" }).click();
    await panel.locator('.board-shell[data-presentation="board"]').waitFor();
  });
});

test("action menus report unsupported hosts, rejected opens and relay failures without retrying", async () => {
  await withPanel(async (browser, url) => {
    for (const failure of ["unsupported", "open", "delivery"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const card = panel.locator(".change-card").filter({ hasText: "first-change" });
      const trigger = card.getByRole("button", { name: "Run Apply in", exact: true });
      await trigger.waitFor();
      await page.evaluate((failure) => {
        if (failure === "unsupported") __features({ deviceStorage: true });
        if (failure === "open") __popoverOpenFailure();
        if (failure === "delivery") __menuSelectionFailure();
      }, failure);
      await trigger.click();
      const popover = page.frameLocator("#action-popover");
      if (failure === "delivery") await popover.getByRole("menuitem", { name: "New chat" }).click();
      const expected = {
        unsupported: "Action menus require an OpenChamber host with popover support.",
        open: "Could not open the action menu.",
        delivery: "Could not confirm delivery of the menu selection.",
      }[failure];
      await page.waitForFunction(
        (message) =>
          __requests.some(({ path, body }) => path === "toast" && body.message === message),
        expected,
      );
      assert.deepEqual(
        await page.evaluate(() =>
          [...__requests, ...__menuRequests]
            .map(({ path }) => path)
            .filter((path) =>
              ["start-session", "compose", "/action-menu/select", "popover-open"].includes(path),
            ),
        ),
        {
          unsupported: [],
          open: ["popover-open"],
          delivery: ["popover-open", "/action-menu/select"],
        }[failure],
      );
      if (failure === "delivery") {
        assert.equal(await popover.getByRole("menuitem", { name: "New chat" }).isDisabled(), true);
        await popover.getByRole("menu").press("Escape");
      }
      await page.locator("#action-popover").waitFor({ state: "detached" });
      assert.equal(await panel.getByRole("menu").count(), 0);
      await card.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(() => __draft().includes("openspec-apply-change"));
      assert.equal(
        await page.evaluate(() => __requests.some(({ path }) => path === "start-session")),
        false,
      );
      await page.close();
    }
  });
});

for (const [formFactor, expected] of [
  ["desktop", "board"],
  ["phone", "compact"],
  ["tablet", "list"],
  [null, "board"],
]) {
  test(`list view initial ${formFactor ?? "absent"} report chooses ${expected} once`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await page.goto(url + "?hold-ready");
      const panel = page.frameLocator("iframe");
      await page.waitForFunction(() => typeof __releaseReady === "function");
      await page.evaluate((factor) => {
        if (factor) __device(factor === "desktop" ? "fine" : "coarse", factor);
        __releaseReady();
      }, formFactor);
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      assert.equal(await panel.locator(".board-shell").getAttribute("data-presentation"), expected);
      assert.equal(
        await panel
          .getByRole("button", {
            name:
              expected === "board"
                ? "Card view"
                : expected === "list"
                  ? "List view"
                  : "Compact view",
            exact: true,
            includeHidden: true,
          })
          .getAttribute("aria-pressed"),
        "true",
      );
      await page.evaluate(() => {
        const frame = document.querySelector("iframe").contentWindow;
        window.__panelResizes = [];
        frame.addEventListener("resize", () =>
          __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
        );
        __keyboard(200);
        __theme("light");
        __device("fine", "desktop");
      });
      await page.setViewportSize({ width: 920, height: 700 });
      await page.waitForFunction(() => __panelResizes.at(-1) === "920x700");
      assert.equal(await panel.locator(".board-shell").getAttribute("data-presentation"), expected);
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter(
              (r) =>
                r.path === "storage" &&
                r.body.key === "presentation:changes" &&
                r.body.op === "set",
            ).length,
        ),
        0,
      );
      await page.close();
    });
  });
}

test("list view keyboard toggle retains search, keyed controls, disclosure, counts and reads", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "Ready 1", exact: true }).click();
    const input = await panel.getByRole("searchbox").elementHandle();
    const name = await panel
      .getByRole("button", { name: "first-change", exact: true })
      .elementHandle();
    await panel.getByRole("searchbox").fill("Read the proposal");
    const counts = await panel.locator(".stage h2").allTextContents();
    const reads = await page.evaluate(
      () => __requests.filter((r) => r.path.startsWith("/")).length,
    );
    for (const label of ["List view", "Compact view", "Card view"]) {
      const button = panel.getByRole("button", { name: label, exact: true });
      await button.focus();
      await page.keyboard.press("Enter");
      assert.equal(await button.getAttribute("aria-pressed"), "true");
      assert.equal(await button.evaluate((node) => node === document.activeElement), true);
      assert.equal(
        await input.evaluate((node) => node.isConnected && node.value === "Read the proposal"),
        true,
      );
      assert.equal(await name.evaluate((node) => node.isConnected), true);
      assert.deepEqual(await panel.locator(".stage h2").allTextContents(), counts);
      assert.equal(await panel.locator(".change-card:visible").count(), 1);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
        reads,
      );
    }
    await panel.getByRole("searchbox").fill("");
    assert.equal(
      await panel
        .getByRole("button", { name: "Ready 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await page.close();
  });
});

test("list view preference restores per profile across projects and serialises rapid choices", async () => {
  await withPanel(async (browser, url) => {
    for (const [factor, saved] of [
      ["phone", "board"],
      ["phone", "list"],
      ["phone", "compact"],
      ["desktop", "list"],
      ["desktop", "compact"],
    ]) {
      const page = await browser.newPage();
      await page.goto(url + "?hold-ready");
      await page.waitForFunction(() => typeof __releaseReady === "function");
      await page.evaluate(
        ([factor, saved]) => {
          localStorage.setItem("device-storage", JSON.stringify({ "presentation:changes": saved }));
        },
        [factor, saved],
      );
      await page.reload();
      await page.waitForFunction(() => typeof __releaseReady === "function");
      await page.evaluate((factor) => {
        __device("fine", factor);
        __releaseReady();
      }, factor);
      const panel = page.frameLocator("iframe");
      await panel.locator(`.board-shell[data-presentation="${saved}"]`).waitFor();
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => __directory("/other"));
      await panel.getByRole("button", { name: "Ready 0", exact: true }).waitFor();
      assert.equal(await panel.locator(".board-shell").getAttribute("data-presentation"), saved);
      await page.evaluate(() => __holdStorage());
      for (const name of ["Card view", "List view", "Compact view", "Card view", "Compact view"]) {
        await panel.getByRole("button", { name, exact: true }).click();
      }
      await page.evaluate(() => __releaseStorage());
      await page.waitForFunction(() => __deviceStored()["presentation:changes"] === "compact");
      const requests = await page.evaluate(() =>
        __requests.filter((r) => r.path === "storage" && r.body.key === "presentation:changes"),
      );
      assert.ok(requests.length > 1);
      assert.ok(requests.every((r) => r.body.scope === "device"));
      assert.deepEqual(
        requests.filter((r) => r.body.op === "set").map((r) => r.body.value),
        ["board", "list", "compact", "board", "compact"],
      );
      await page.reload();
      await page.waitForFunction(() => typeof __releaseReady === "function");
      await page.evaluate(() => __releaseReady());
      await panel.locator('.board-shell[data-presentation="compact"]').waitFor();
      await page.close();
    }
  });
});

for (const mode of ["pending", "unsupported", "invalid", "failed", "missing"]) {
  test(`list view ${mode} preference never blocks loading or overrides a click`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url + "?hold-ready");
      await page.waitForFunction(() => typeof __releaseReady === "function");
      await page.evaluate((mode) => {
        if (mode === "failed") __deviceFailure(true);
        if (mode === "pending") {
          __deviceStored()["presentation:changes"] = "board";
          __holdStorage();
        }
        if (mode === "invalid") __deviceStored()["presentation:changes"] = "invalid";
        __device("coarse", "phone", mode === "unsupported" ? {} : { deviceStorage: true });
        __releaseReady();
      }, mode);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      assert.equal(
        await panel.locator(".board-shell").getAttribute("data-presentation"),
        "compact",
      );
      await panel.getByRole("button", { name: "Card view", exact: true }).click();
      await panel.getByRole("button", { name: "Compact view", exact: true }).click();
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path.startsWith("/")).length,
      );
      if (mode === "pending") {
        await panel.locator("body").evaluate(() => {
          window.__presentationReadSettled = new Promise((resolve) => {
            const receive = (event) => {
              const message = event.data;
              if (
                message?.channel !== "openchamber.sdk" ||
                message.type !== "result" ||
                message.payload?.storage !== true ||
                message.payload.op !== "get" ||
                message.payload.value !== "board"
              )
                return;
              window.removeEventListener("message", receive);
              // Paint follows the message's SDK promise chain, not just the host posting its reply.
              requestAnimationFrame(resolve);
            };
            window.addEventListener("message", receive);
          });
        });
        await page.evaluate(() => __releaseStorage());
        await panel.locator("body").evaluate(() => window.__presentationReadSettled);
        assert.equal(
          await panel.locator(".board-shell").getAttribute("data-presentation"),
          "compact",
        );
      }
      await page.evaluate(() => __theme("light"));
      await panel.locator('.board-shell[data-presentation="compact"]').waitFor();
      const requests = await page.evaluate(() =>
        __requests.filter((r) => r.path === "storage" && r.body.key === "presentation:changes"),
      );
      assert.ok(requests.every((r) => r.body.scope === "device"));
      if (mode === "unsupported") assert.equal(requests.length, 0);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
        reads,
      );
      await page.close();
    });
  });
}

test("list view heading icon groups keep native focus and an inline search integration seam", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    assert.equal(await panel.locator(".heading .presentation-choice").count(), 0);
    assert.equal(await panel.locator(".toolbar .presentation-choice").count(), 1);
    assert.equal(await panel.locator(".toolbar .board-label-filter").count(), 1);
    const filter = panel.locator(".board-label-filter > .label-filter > span > button");
    assert.equal(await filter.count(), releaseFeatures.boardFiltering ? 1 : 0);
    if (releaseFeatures.boardFiltering) {
      await page.evaluate(() => __areas("first-change", ["feature", "api"]));
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await filter.click();
      const picker = panel.getByRole("region", { name: "Label filter", exact: true });
      await picker.getByRole("button", { name: "feature", exact: true }).click();
      await picker.getByRole("button", { name: "api", exact: true }).click();
      await filter.and(panel.locator('[aria-description="Contains, 2 labels selected"]')).waitFor();
      await page.keyboard.press("Escape");
      await picker.waitFor({ state: "hidden" });
      assert.equal(await filter.locator("svg").count(), 1);
      assert.equal(await filter.innerText(), "2");
      assert.match(await filter.getAttribute("aria-description"), /2 labels selected/);
      assert.match(await filter.getAttribute("title"), /2 labels selected/);
    }
    const search = panel.getByRole("searchbox", { name: "Search changes", exact: true });
    const retained = await search.elementHandle();
    const group = panel.getByRole("group", { name: "Change presentation", exact: true });
    await group.getByRole("button", { name: "Card view", exact: true }).focus();
    await page.keyboard.press("Tab");
    const compact = group.getByRole("button", { name: "Compact view", exact: true });
    assert.equal(await compact.evaluate((node) => node === document.activeElement), true);
    await page.keyboard.press("Tab");
    const list = group.getByRole("button", { name: "List view", exact: true });
    assert.equal(await list.evaluate((node) => node === document.activeElement), true);
    await list.press("Enter");
    assert.equal(await group.locator('[aria-pressed="true"]').count(), 1);
    await compact.press("Enter");
    assert.equal(await compact.getAttribute("aria-pressed"), "true");
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    for (const width of [311, 320, 360, 640, 720, 1080, 1280, 1000]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
      assert.equal(
        await search.getAttribute("placeholder"),
        width <= 640 ? "Search" : "Search changes",
      );
      for (const size of [14, 24]) {
        await page.evaluate((size) => __fontSize(`${size}px`), size);
        await panel.locator(`html[style*="font-size: ${size}px"]`).waitFor();
        const geometry = await panel.locator(".board-header").evaluate((node) => {
          const input = node.querySelector("input").getBoundingClientRect();
          const actions = [
            ...node.querySelectorAll(
              ".heading-actions button, .label-filter > span > button, .toolbar-overflow button",
            ),
          ]
            .filter((button) => button.getClientRects().length)
            .map((button) => ({
              top: button.getBoundingClientRect().top,
              native: button.classList.contains("oc-sdk-btn"),
              pressed: button.hasAttribute("aria-pressed"),
              width: button.getBoundingClientRect().width,
              height: button.getBoundingClientRect().height,
            }));
          return {
            input,
            actions,
            overflow: document.documentElement.scrollWidth > innerWidth,
            names: [...node.querySelectorAll(".presentation-choice button")].map((button) =>
              button.textContent.trim(),
            ),
          };
        });
        assert.equal(geometry.overflow, false);
        assert.deepEqual(geometry.names, ["", "", ""]);
        assert.ok(
          geometry.actions.every(
            (button) =>
              button.native && !button.pressed && button.width >= 44 && button.height >= 44,
          ),
        );
        if (size === 14)
          assert.ok(
            geometry.actions.every((button) => Math.abs(button.top - geometry.input.top) < 1),
          );
        assert.equal(await retained.evaluate((node) => node.isConnected), true);
      }
      await page.evaluate(() => __fontSize("14px"));
    }
    const operations = await page.evaluate(() => __requests.length);
    await compact.focus();
    await page.setViewportSize({ width: 640, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "640x800");
    const overflow = panel.getByRole("button", { name: "View and section options", exact: true });
    assert.equal(await overflow.evaluate((node) => node === document.activeElement), true);
    await overflow.press("Enter");
    await popover.getByRole("menu").waitFor();
    assert.deepEqual(await popover.getByRole("menuitem").allTextContents(), [
      "Card view",
      "Compact view",
      "List view",
      "Collapse all",
      "Expand all",
    ]);
    assert.equal(await popover.getByRole("menu").getByRole("separator").count(), 1);
    await popover.getByRole("menu").press("Escape");
    await overflow.and(panel.locator(":focus")).waitFor();
    await overflow.click();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "360x800");
    await popover.getByRole("menu").waitFor({ state: "hidden" });
    assert.equal(await overflow.evaluate((node) => node === document.activeElement), true);
    await overflow.click();
    await popover.getByRole("menuitem", { name: "Card view", exact: true }).waitFor();
    const obsolete = await page.evaluate(
      () => __menuRequests.filter(({ path }) => path === "popover-open").at(-1).body,
    );
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "1000x800");
    await popover.getByRole("menu").waitFor({ state: "hidden" });
    assert.equal(await compact.evaluate((node) => node === document.activeElement), true);
    await page.evaluate(
      ({ data, id }) =>
        __serviceEvent("action-menu-selection", {
          ownerId: data.ownerId,
          openingId: id,
          itemId: "0",
        }),
      obsolete,
    );
    assert.equal(await panel.locator(".board-shell").getAttribute("data-presentation"), "compact");
    assert.equal(await page.evaluate(() => __requests.length), operations);
    if (releaseFeatures.boardFiltering) {
      await filter.click();
      await panel.getByRole("button", { name: "Clear label filter", exact: true }).click();
      await page.keyboard.press("Escape");
    }
    await page.setViewportSize({ width: 640, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "640x800");
    await overflow.click();
    await popover.getByRole("menu").press("Home");
    await popover.getByRole("menu").press("Enter");
    await panel.locator('.board-shell[data-presentation="board"]').waitFor();
    await overflow.click();
    await popover.getByRole("menu").waitFor();
    assert.deepEqual(await popover.getByRole("menuitem").allTextContents(), [
      "Card view",
      "Compact view",
      "List view",
      "Collapse all",
      "Expand all",
    ]);
    await popover.getByRole("menuitem", { name: "Collapse all", exact: true }).click();
    await page.locator("#action-popover").waitFor({ state: "detached" });
    assert.equal(await panel.locator('.stage h2 button[aria-expanded="true"]').count(), 0);
    await overflow.click();
    await popover.getByRole("menuitem", { name: "Expand all", exact: true }).click();
    await page.locator("#action-popover").waitFor({ state: "detached" });
    assert.equal(await panel.locator('.stage h2 button[aria-expanded="false"]').count(), 0);
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "1000x800");
    if (releaseFeatures.boardFiltering) {
      await filter.click();
      await panel.getByRole("button", { name: "Clear label filter", exact: true }).click();
      await page.keyboard.press("Escape");
    }
    await panel.getByRole("button", { name: "Collapse all", exact: true }).click();
    assert.equal(await panel.locator('.stage h2 button[aria-expanded="true"]').count(), 0);
    await panel.getByRole("button", { name: "Expand all", exact: true }).click();
    assert.equal(await panel.locator('.stage h2 button[aria-expanded="false"]').count(), 0);
    await page.evaluate(() =>
      __directory("/tmp/a-very-long-project-identity-that-must-not-displace-the-view-buttons"),
    );
    await panel.getByRole("heading", { name: /a-very-long-project-identity/ }).waitFor();
    await page.setViewportSize({ width: 320, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "320x800");
    const name = await panel.locator(".heading h1 > span:first-child").evaluate((node) => ({
      truncated: node.scrollWidth > node.clientWidth,
      ellipsis: getComputedStyle(node).textOverflow,
    }));
    assert.equal(name.truncated, true);
    assert.equal(name.ellipsis, "ellipsis");
    await page.close();
  });
});

test("list indicator separates exact task counts from activity and retains representative navigation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?workflow-links`);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    assert.equal(await card.locator(".change-indicator").count(), 0);
    assert.equal(await card.locator(".list-task-count").isVisible(), false);
    assert.equal(await card.locator(".card-goal").isVisible(), false);
    assert.equal(await card.locator(".card-phase-progress").isVisible(), false);
    const taskless = panel.locator(".change-card").filter({ hasText: "second-change" });
    assert.equal(await taskless.getByRole("progressbar").count(), 0);
    assert.equal(await taskless.locator(".list-task-count").innerText(), "No tasks");
    assert.equal(
      await card.locator(".card-main").getAttribute("aria-description"),
      "1 of 2 tasks complete",
    );
    await card.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
    const reads = await page.evaluate(
      () => __requests.filter((r) => r.path.startsWith("/")).length,
    );
    for (const [activity, outcome, expected] of [
      ["running", null, "running"],
      ["waiting-question", null, "waiting"],
      ["idle", "failed", "failed"],
      ["idle", "completed", "idle"],
    ]) {
      await page.evaluate(
        ([activity, outcome]) => {
          const item = __requests.find((r) => r.path === "session-link").body;
          const base = {
            projectId: "origin-project",
            directory: "/tmp/fixture-project",
            createdAt: 1,
            updatedAt: 3,
            archivedAt: null,
            parentId: null,
            worktree: null,
            items: [item],
          };
          __sessions([
            { ...base, id: "busy", title: "Working", activity, outcome },
            {
              ...base,
              id: "other",
              title: "Other",
              updatedAt: 2,
              activity: "running",
              outcome: null,
              items: activity === "idle" && outcome === "completed" ? [] : [item],
            },
          ]);
        },
        [activity, outcome],
      );
      await card.locator(`.session-activity[data-state="${expected}"]`).waitFor();
      assert.equal(await card.locator(".list-task-count").innerText(), "1 of 2");
      if (expected !== "idle") {
        const label = `${expected[0].toUpperCase() + expected.slice(1)}: Working`;
        await card.getByRole("button", { name: label, exact: true }).click();
        await page.waitForFunction(() => __requests.some((r) => r.path === "open-session"));
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "open-session").at(-1).body.sessionId,
          ),
          "busy",
        );
      } else {
        const idle = card.getByRole("button", { name: "Track in this chat", exact: true });
        assert.equal(await idle.isVisible(), true);
        assert.equal(await idle.isDisabled(), true);
      }
    }
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
      reads,
    );
    await panel.getByRole("searchbox").fill("Read the proposal");
    assert.equal(await panel.locator(".change-card:visible").count(), 1);
    await panel.getByRole("searchbox").fill("");
    await page.evaluate(() => {
      __edit("Complete");
      __archived([
        {
          id: "2026-12-01-first-change",
          goal: "Archived goal",
          affectedAreas: ["feature"],
          completedTasks: 6,
          totalTasks: 10,
        },
      ]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.locator('.card-main[aria-description="2 of 2 tasks complete"]').waitFor();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).click();
    const archived = panel.locator(".change-card").filter({ hasText: "2026-12-01-first-change" });
    assert.equal(await archived.locator(".list-task-count").innerText(), "6 of 10");
    assert.equal(
      await archived.locator(".card-actions:visible, .session-activity button:visible").count(),
      0,
    );
    await archived.getByRole("button", { name: "2026-12-01-first-change", exact: true }).click();
    await panel.getByRole("heading", { name: "2026-12-01-first-change", exact: true }).waitFor();
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).isEditable(),
      false,
    );
    await page.waitForFunction(
      ({ directory, root }) =>
        __requests.some(
          (r) =>
            r.path === "/archived/documents" &&
            r.body.directory === directory &&
            r.body.expectedRoot === root &&
            r.body.expectedPlanning === "fixture-planning",
        ),
      { directory, root },
    );
    const archivedRead = await page.evaluate(
      () => __requests.find((r) => r.path === "/archived/documents").body,
    );
    assert.equal(archivedRead.change, "2026-12-01-first-change");
    await page.close();
  });
});

test("List identity matches unchanged card modes and retains More in every presentation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, hasTouch: true });
    await page.goto(`${url}?workflow-links`);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    await card.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
    await page.evaluate(() => {
      __archived([
        {
          id: "2026-12-10-no-slot",
          affectedAreas: [],
          goal: null,
          completedTasks: 0,
          totalTasks: 0,
        },
      ]);
      const frame = document.querySelector("iframe").contentWindow;
      window.__moreResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __moreResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).click();
    for (const width of [311, 320, 360, 640, 720, 1000]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForFunction((size) => __moreResizes.at(-1) === size, `${width}x900`);
      for (const [font, activity] of [
        [14, "idle"],
        [24, "idle"],
        [14, "running"],
        [24, "running"],
      ]) {
        await page.evaluate(
          ({ font, activity }) => {
            __fontSize(`${font}px`);
            const item = __requests.find((r) => r.path === "session-link").body;
            __sessions(
              activity === "idle"
                ? []
                : [
                    {
                      id: "alignment-active",
                      title: "Working",
                      projectId: "origin-project",
                      directory: "/tmp/fixture-project",
                      createdAt: 1,
                      updatedAt: 1,
                      archivedAt: null,
                      parentId: null,
                      worktree: null,
                      activity: "running",
                      outcome: null,
                      items: [item],
                    },
                  ],
            );
          },
          { font, activity },
        );
        await panel.locator(`html[style*="font-size: ${font}px"]`).waitFor();
        await card.locator(`.session-activity[data-state="${activity}"]`).waitFor();
        const identities = [];
        for (const mode of ["board", "compact", "list"]) {
          const modeLabel = { board: "Card view", compact: "Compact view", list: "List view" }[
            mode
          ];
          if (await panel.getByRole("button", { name: modeLabel, exact: true }).isVisible())
            await panel.getByRole("button", { name: modeLabel, exact: true }).click();
          else {
            await panel
              .getByRole("button", { name: "View and section options", exact: true })
              .click();
            await popover.getByRole("menuitem", { name: modeLabel, exact: true }).click();
            await page.locator("#action-popover").waitFor({ state: "detached" });
          }
          await panel.locator(`.board-shell[data-presentation="${mode}"]`).waitFor();
          const more = card.getByRole("button", { name: "More", exact: true });
          assert.equal(await more.isVisible(), true, `${mode}/${width}/${font} More`);
          const geometry = await card.evaluate((n) => {
            const r = (s) => n.querySelector(s).getBoundingClientRect(),
              box = n.getBoundingClientRect();
            return {
              inset: r(".session-activity").left - box.left,
              slot: r(".session-activity").width,
              name: r(".card-main").left - box.left,
              gap: r(".card-main").left - r(".session-activity").right,
              padding: getComputedStyle(n).paddingLeft,
              morePrimaryGap: r(".workflow-main").left - r(".workflow-more").right,
              splitGap: r(".workflow-destination").left - r(".workflow-main").right,
              overflow: document.documentElement.scrollWidth > innerWidth,
            };
          });
          const { morePrimaryGap, splitGap, ...identity } = geometry;
          identities.push(identity);
          assert.ok(
            Math.abs(morePrimaryGap - 6) <= 0.01,
            `${mode}/${width}/${font} keeps the reference More-primary gap`,
          );
          assert.ok(Math.abs(splitGap) <= 0.01, "primary and destination stay joined");
          assert.equal(geometry.overflow, false);
          await more.click();
          await popover.getByRole("menu").waitFor();
          assert.deepEqual(await popover.getByRole("menuitem").allTextContents(), [
            "Verify in current chat",
            "Verify in new chat",
            "Update in current chat",
            "Update in new chat",
          ]);
          await page.keyboard.press("Escape");
          const archived = panel.locator(".change-card.archived");
          assert.equal(await archived.locator(".card-actions:visible").count(), 0);
          if (mode === "list")
            assert.ok(
              await archived.evaluate((n) => {
                const box = n.getBoundingClientRect(),
                  name = n.querySelector(".card-main").getBoundingClientRect();
                return Math.abs(name.left - box.left - 13) < 1;
              }),
            );
        }
        assert.deepEqual(
          identities[0],
          identities[1],
          "Card/Compact identity geometry stays identical",
        );
        assert.deepEqual(
          identities[2],
          identities[1],
          "List adopts the unchanged identity inset and gap",
        );
      }
    }
    await page.close();
  });
});

test("List keeps all eight native captions in one line with local panning and keyboard reveal", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__moreResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __moreResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    for (const [workflow, label, stage, secondary] of [
      ["propose", "Propose", "planning", "explore"],
      ["ff", "Fast-forward", "planning", "continue"],
      ["continue", "Continue", "planning", "explore"],
      ["explore", "Explore", "planning", null],
      ["apply", "Apply", "progress", "verify"],
      ["update", "Update", "ready", "explore"],
      ["verify", "Verify", "complete", null],
      ["archive", "Archive", "complete", "verify"],
    ]) {
      await page.evaluate(
        ({ workflow, secondary, stage }) => {
          __skills([]);
          __profile({ name: "custom", workflows: [workflow, ...(secondary ? [secondary] : [])] });
          __stage("first-change", stage);
        },
        { workflow, secondary, stage },
      );
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await card.getByRole("button", { name: label, exact: true }).waitFor();
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.waitForFunction(() => __moreResizes.at(-1) === "1280x900");
      let referenceGap = null;
      for (const modeLabel of ["Card view", "Compact view"]) {
        await panel.getByRole("button", { name: modeLabel, exact: true }).click();
        if (secondary) {
          const gap = await card.evaluate(
            (n) =>
              n.querySelector(".workflow-main").getBoundingClientRect().left -
              n.querySelector(".workflow-more").getBoundingClientRect().right,
          );
          assert.ok(Math.abs(gap - 6) <= 0.01, `${label}/${modeLabel} reference gap`);
          referenceGap = gap;
        }
      }
      if (await panel.getByRole("button", { name: "List view", exact: true }).isVisible())
        await panel.getByRole("button", { name: "List view", exact: true }).click();
      else {
        await panel.getByRole("button", { name: "View and section options", exact: true }).click();
        await popover.getByRole("menuitem", { name: "List view", exact: true }).click();
        await page.locator("#action-popover").waitFor({ state: "detached" });
      }
      await panel.locator('.board-shell[data-presentation="list"]').waitFor();
      for (const width of [311, 320, 360]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForFunction((size) => __moreResizes.at(-1) === size, `${width}x900`);
        for (const font of [14, 24]) {
          await page.evaluate((font) => __fontSize(`${font}px`), font);
          await panel.locator(`html[style*="font-size: ${font}px"]`).waitFor();
          const main = card.getByRole("button", { name: label, exact: true });
          const arrow = card.getByRole("button", { name: `Run ${label} in`, exact: true });
          const strip = card.locator(".card-actions");
          assert.equal(
            await card.getByRole("button", { name: "More", exact: true }).isVisible(),
            !!secondary,
          );
          const g = await strip.evaluate((n, label) => {
            const buttons = [...n.querySelectorAll("button")].filter(
              (b) => b.getClientRects().length && b.closest('[role="menu"]') === null,
            );
            const main = buttons.find((b) => b.textContent === label),
              text = document.createRange();
            text.selectNodeContents(main.firstElementChild);
            return {
              viewport: n.clientWidth,
              content: n.scrollWidth,
              nameWidth: n
                .closest(".change-card")
                .querySelector(".card-main")
                .getBoundingClientRect().width,
              nameRight: n
                .closest(".change-card")
                .querySelector(".card-main")
                .getBoundingClientRect().right,
              actionLeft: n.getBoundingClientRect().left,
              overflow: document.documentElement.scrollWidth > innerWidth,
              boxes: buttons.map((b) => ({
                w: b.getBoundingClientRect().width,
                h: b.getBoundingClientRect().height,
                top: b.getBoundingClientRect().top,
              })),
              label: main.textContent,
              lines: text.getClientRects().length,
              clipped: main.scrollWidth > main.clientWidth,
              whiteSpace: getComputedStyle(main).whiteSpace,
              size: main.dataset.size,
              constrained: getComputedStyle(n).getPropertyValue("--constrained-actions"),
              font: getComputedStyle(main).fontSize,
              morePrimaryGap: n.querySelector(".workflow-more")
                ? main.getBoundingClientRect().left -
                  n.querySelector(".workflow-more").getBoundingClientRect().right
                : null,
              splitGap:
                n.querySelector(".workflow-destination").getBoundingClientRect().left -
                main.getBoundingClientRect().right,
            };
          }, label);
          assert.equal(g.label, label);
          assert.ok(
            g.morePrimaryGap === null
              ? referenceGap === null
              : Math.abs(g.morePrimaryGap - referenceGap) <= 0.01,
            `${width}/${font}/${label} More-primary gap matches Card/Compact`,
          );
          assert.ok(Math.abs(g.splitGap) <= 0.01, "split segments stay joined");
          assert.equal(g.lines, 1, JSON.stringify({ width, font, label, g }));
          assert.equal(g.clipped, false);
          assert.equal(g.overflow, false);
          assert.ok(
            g.nameRight <= g.actionLeft + 0.01,
            `name yields before action strip: ${JSON.stringify({ width, font, label, g })}`,
          );
          if (g.content > g.viewport + 1)
            assert.ok(
              g.nameWidth <= 0.01,
              "unavoidable action overflow consumes the name allocation first",
            );
          assert.ok(g.boxes.every((b) => b.w >= 44 && b.h >= 44));
          assert.ok(g.boxes.every((b) => Math.abs(b.top - g.boxes[0].top) < 1));
          if (font === 14 || width === 360)
            assert.ok(g.content <= g.viewport + 1, JSON.stringify({ width, font, label, g }));
          if (workflow === "ff" && width === 311 && font === 24) {
            const name = card.getByRole("button", { name: "first-change", exact: true });
            await name.focus();
            assert.equal(await name.evaluate((n) => n === document.activeElement), true);
            await page.keyboard.press("Enter");
            await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
            assert.equal(await name.evaluate((n) => n === document.activeElement), true);
          }
          await main.focus();
          await page.keyboard.press("Tab");
          assert.equal(await arrow.evaluate((n) => n === document.activeElement), true);
          assert.ok(
            await arrow.evaluate((n) => {
              const a = n.getBoundingClientRect(),
                s = n.closest(".card-actions").getBoundingClientRect();
              const main = n.closest(".card-actions").querySelector(".workflow-main"),
                more = n.closest(".card-actions").querySelector(".workflow-more");
              return (
                a.left >= s.left - 1 &&
                a.right <= s.right + 1 &&
                Math.abs(a.left - main.getBoundingClientRect().right) <= 0.01 &&
                (!more ||
                  Math.abs(
                    main.getBoundingClientRect().left - more.getBoundingClientRect().right - 6,
                  ) <= 0.01)
              );
            }),
            JSON.stringify({ width, font, label, g }),
          );
          await page.keyboard.press("Shift+Tab");
          assert.equal(await main.evaluate((n) => n === document.activeElement), true);
          assert.ok(
            await main.evaluate((n) => {
              const a = n.getBoundingClientRect(),
                s = n.closest(".card-actions").getBoundingClientRect();
              const more = n.closest(".card-actions").querySelector(".workflow-more");
              return (
                (!more || Math.abs(a.left - more.getBoundingClientRect().right - 6) <= 0.01) &&
                a.left >= s.left - 1 &&
                a.right <= s.right + 1 &&
                a.width >= 44 &&
                a.height >= 44
              );
            }),
            `reverse primary reveal ${width}/${font}/${label}`,
          );
          if (secondary) {
            await page.keyboard.press("Shift+Tab");
            assert.equal(
              await card
                .getByRole("button", { name: "More", exact: true })
                .evaluate((n) => n === document.activeElement),
              true,
            );
            assert.ok(
              await card.getByRole("button", { name: "More", exact: true }).evaluate((n) => {
                const a = n.getBoundingClientRect(),
                  s = n.closest(".card-actions").getBoundingClientRect();
                const main = n.closest(".card-actions").querySelector(".workflow-main");
                return (
                  Math.abs(main.getBoundingClientRect().left - a.right - 6) <= 0.01 &&
                  a.left >= s.left - 1 &&
                  a.right <= s.right + 1 &&
                  a.width >= 44 &&
                  a.height >= 44
                );
              }),
              `reverse More reveal ${width}/${font}/${label}`,
            );
          }
          if (g.content > g.viewport + 1) {
            await strip.evaluate(
              (n) =>
                new Promise((r) => {
                  n.addEventListener("scroll", r, { once: true });
                  n.scrollLeft = n.scrollWidth;
                }),
            );
            assert.ok(
              await arrow.evaluate((n) => {
                const a = n.getBoundingClientRect(),
                  s = n.closest(".card-actions").getBoundingClientRect();
                const main = n.closest(".card-actions").querySelector(".workflow-main"),
                  more = n.closest(".card-actions").querySelector(".workflow-more");
                return (
                  a.right <= s.right + 1 &&
                  (!more ||
                    Math.abs(
                      main.getBoundingClientRect().left - more.getBoundingClientRect().right - 6,
                    ) <= 0.01)
                );
              }),
            );
          }
        }
      }
    }
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter((r) => ["start-session", "prompt", "compose"].includes(r.path)).length,
      ),
      0,
    );
    await page.close();
  });
});

test("List defers first menu activation until owned reveal scroll and discards obsolete requests", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 311, height: 900 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    await page.evaluate(() => {
      __skills([]);
      __profile({ name: "custom", workflows: ["ff", "continue"] });
      __stage("first-change", "planning");
      __fontSize("24px");
      const frame = document.querySelector("iframe").contentWindow;
      window.__revealResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __revealResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByRole("button", { name: "Fast-forward", exact: true }).waitFor();
    await panel.getByRole("button", { name: "View and section options", exact: true }).click();
    await popover.getByRole("menuitem", { name: "List view", exact: true }).click();
    await panel.locator('.board-shell[data-presentation="list"]').waitFor();
    const arrow = card.getByRole("button", { name: "Run Fast-forward in", exact: true });
    const more = card.getByRole("button", { name: "More", exact: true });
    const immediate = await arrow.evaluate((n) => {
      n.closest(".card-actions").scrollLeft = 0;
      n.focus({ preventScroll: true });
      n.click();
      return n.getAttribute("aria-expanded");
    });
    assert.notEqual(
      immediate,
      "true",
      "first activation must wait for actual owned scroll, not open before queued dismissal",
    );
    await popover.getByRole("menu", { name: "Run Fast-forward in", exact: true }).waitFor();
    await arrow.evaluate(
      (n) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
    );
    assert.equal(await popover.getByRole("menu").count(), 1);
    assert.equal(
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).evaluate((n) => {
        const r = n.getBoundingClientRect();
        return n.contains(
          document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2),
        );
      }),
      true,
    );
    await popover.getByRole("menu").press("Escape");
    await arrow.and(panel.locator(":focus")).waitFor();
    const reverse = await more.evaluate((n) => {
      n.focus({ preventScroll: true });
      n.querySelector("svg").dispatchEvent(new MouseEvent("click", { bubbles: true }));
      return n.getAttribute("aria-expanded");
    });
    assert.notEqual(reverse, "true");
    await popover
      .getByRole("menuitem", { name: "Continue in current chat", exact: true })
      .waitFor();
    assert.ok(
      await popover
        .getByRole("menuitem", { name: "Continue in current chat", exact: true })
        .evaluate((n) => {
          const a = n.getBoundingClientRect();
          return n.contains(
            document.elementFromPoint((a.left + a.right) / 2, (a.top + a.bottom) / 2),
          );
        }),
    );
    await popover.getByRole("menu").press("Escape");
    await more.and(panel.locator(":focus")).waitFor();
    for (const [button, position, activity] of [
      [more, "end", "running"],
      [arrow, "start", "waiting-question"],
    ]) {
      await button.focus();
      await card.evaluate(
        (n) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      const panned = await card.locator(".card-actions").evaluate(
        (n, position) =>
          new Promise((resolve) => {
            n.addEventListener("scroll", () => resolve(n.scrollLeft), { once: true });
            n.scrollLeft = position === "end" ? n.scrollWidth : 0;
          }),
        position,
      );
      await page.evaluate(
        ({ directory, root, activity }) => {
          const data = {
            directory,
            root,
            planning: "fixture-planning",
            change: "first-change",
            collection: "active",
          };
          __sessions([
            {
              id: "pan-active",
              title: "Working",
              projectId: "origin-project",
              directory,
              createdAt: 1,
              updatedAt: 1,
              archivedAt: null,
              parentId: null,
              worktree: null,
              activity,
              outcome: null,
              items: [{ id: trackingId(data), data }],
            },
          ]);
        },
        { directory, root, activity },
      );
      await card
        .locator(
          `.session-activity[data-state="${activity === "running" ? "running" : "waiting"}"]`,
        )
        .waitFor();
      assert.equal(await button.evaluate((n) => n === document.activeElement), true);
      assert.equal(
        await card.locator(".card-actions").evaluate((n) => n.scrollLeft),
        panned,
        "activity renders preserve manual panning away from a focused action",
      );
    }
    await arrow.focus();
    for (const width of [1000, 311]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForFunction((size) => __revealResizes.at(-1) === size, `${width}x900`);
      assert.equal(await arrow.evaluate((n) => n === document.activeElement), true);
      assert.ok(
        await arrow.evaluate((n) => {
          const a = n.getBoundingClientRect(),
            s = n.closest(".card-actions").getBoundingClientRect();
          return a.left >= s.left - 1 && a.right <= s.right + 1;
        }),
      );
    }
    for (const font of [14, 24]) {
      await page.evaluate((font) => __fontSize(`${font}px`), font);
      await panel.locator(`html[style*="font-size: ${font}px"]`).waitFor();
      assert.ok(
        await arrow.evaluate((n) => {
          const a = n.getBoundingClientRect(),
            s = n.closest(".card-actions").getBoundingClientRect();
          return n === document.activeElement && a.left >= s.left - 1 && a.right <= s.right + 1;
        }),
      );
    }
    for (const mode of ["Compact view", "Card view", "List view"]) {
      await panel
        .locator(`.presentation-choice button[aria-label="${mode}"]`)
        .evaluate((n) => n.click());
      assert.equal(await arrow.evaluate((n) => n === document.activeElement), true);
    }
    assert.ok(
      await arrow.evaluate((n) => {
        const a = n.getBoundingClientRect(),
          s = n.closest(".card-actions").getBoundingClientRect();
        return a.left >= s.left - 1 && a.right <= s.right + 1;
      }),
    );
    for (const cancel of ["focus", "disabled", "mode", "detail", "directory"]) {
      await more.focus();
      await card.evaluate(
        (n) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
      );
      const sync = await arrow.evaluate((n, cancel) => {
        n.focus({ preventScroll: true });
        n.click();
        const expanded = n.getAttribute("aria-expanded");
        if (cancel === "focus")
          n.closest(".change-card").querySelector(".card-main").focus({ preventScroll: true });
        if (cancel === "disabled") n.disabled = true;
        if (cancel === "mode")
          document.querySelector('.presentation-choice button[aria-label="Compact view"]').click();
        if (cancel === "detail") n.closest(".change-card").querySelector(".card-main").click();
        if (cancel === "directory") parent.__directory("/tmp/replaced-context");
        return expanded;
      }, cancel);
      assert.notEqual(sync, "true", cancel);
      await panel
        .locator("html")
        .evaluate((n) => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
      assert.equal(await popover.getByRole("menu").count(), 0, cancel);
      if (cancel === "disabled") await arrow.evaluate((n) => (n.disabled = false));
      if (cancel === "detail")
        await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      if (cancel === "mode") {
        await panel.getByRole("button", { name: "View and section options", exact: true }).click();
        await popover.getByRole("menuitem", { name: "List view", exact: true }).click();
        await panel.locator('.board-shell[data-presentation="list"]').waitFor();
      }
    }
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter((r) => ["start-session", "prompt", "compose"].includes(r.path)).length,
      ),
      0,
    );
    await page.close();
  });
});

test("List labels follow natural names, yield before truncation and recover at every width", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const name = "a-natural-width-list-name";
    const longName = "a-very-long-list-name-" + "word-".repeat(40) + "end";
    const labels = [
      "feature",
      "1.5.0",
      ...Array.from({ length: 15 }, (_, i) => `label-${i}`),
      "x".repeat(200),
    ];
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(
      ({ name, longName, labels }) => {
        __rename("first-change", name);
        __areas(name, labels);
        __areas("second-change", []);
        __addSameStage();
        __rename("alpha-change", longName);
        __areas(longName, labels);
        __archived([
          {
            id: "2026-12-10-roomy-list",
            goal: null,
            affectedAreas: labels,
            completedTasks: 0,
            totalTasks: 0,
          },
        ]);
        const frame = document.querySelector("iframe").contentWindow;
        window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
        frame.addEventListener("resize", () =>
          __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
        );
      },
      { name, longName, labels },
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).click();
    const card = panel
      .locator(".change-card")
      .filter({ has: panel.getByRole("button", { name, exact: true }) });
    const row = card.locator(".affected-areas");
    assert.equal(await row.isVisible(), true, "labels use capacity after the natural name");
    const target = card.getByRole("button", { name, exact: true });
    await target.focus();
    const retained = await target.elementHandle();
    const reads = await page.evaluate(
      () => __requests.filter((r) => r.path.startsWith("/")).length,
    );
    let narrowPreview = false;
    let yieldedPreview = false;
    for (const width of [1200, 640, 360, 1200]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x900`);
      for (const font of [14, 24]) {
        await page.evaluate((font) => __fontSize(`${font}px`), font);
        await panel.locator(`html[style*="font-size: ${font}px"]`).waitFor();
        await card.evaluate(
          () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))),
        );
        const geometry = await card.evaluate((n) => {
          const r = (s) => n.querySelector(s).getBoundingClientRect();
          const text = n.querySelector(".card-title-text");
          const natural = document.createRange();
          natural.selectNodeContents(text);
          return {
            container: n.parentElement.clientWidth,
            name: r(".card-main").width,
            text: text.clientWidth,
            natural: natural.getBoundingClientRect().width,
            identity: r(".list-identity").width,
            labelGap: r(".affected-areas").left - r(".card-main").right,
            labels: r(".affected-areas").width,
            overflow: document.documentElement.scrollWidth > innerWidth,
            nameCentre: (r(".card-main").top + r(".card-main").bottom) / 2,
            actionCentre: (r(".card-actions").top + r(".card-actions").bottom) / 2,
          };
        });
        assert.equal(await row.evaluate((n) => getComputedStyle(n).display), "flex");
        assert.equal(geometry.overflow, false, JSON.stringify(geometry));
        assert.ok(
          Math.abs(geometry.nameCentre - geometry.actionCentre) < 1,
          JSON.stringify({ width, font, ...geometry }),
        );
        const shown = await row.locator(".area-label:visible .oc-sdk-badge").allTextContents();
        const countVisible = await row.locator(".area-count").isVisible();
        assert.deepEqual(shown, labels.slice(0, shown.length));
        if (countVisible)
          assert.equal(
            await row.locator(".area-count .oc-sdk-badge").innerText(),
            `+${labels.length - shown.length}`,
          );
        if (shown.length || countVisible) {
          assert.ok(geometry.text + 1 >= geometry.natural, JSON.stringify(geometry));
          assert.ok(Math.abs(geometry.labelGap - 8) < 1, JSON.stringify(geometry));
          if (geometry.container <= 640) narrowPreview = true;
        } else yieldedPreview = true;
        if (geometry.text + 1 < geometry.natural) {
          assert.equal(shown.length, 0);
          assert.equal(await row.locator(".area-count").isVisible(), false);
          assert.equal(geometry.labels, 0);
          assert.ok(Math.abs(geometry.identity - geometry.name) < 1, JSON.stringify(geometry));
        }
        const lines = await row
          .locator(":scope > span:visible")
          .evaluateAll(
            (ns) => new Set(ns.map((n) => Math.round(n.getBoundingClientRect().top))).size,
          );
        assert.ok(lines <= 1);
        assert.equal(await row.evaluate((n) => n.scrollWidth <= n.clientWidth + 1), true);
        assert.equal(
          await retained.evaluate((n) => n.isConnected && n === document.activeElement),
          true,
        );
        assert.equal(await card.getByRole("progressbar").count(), 0);
      }
    }
    assert.equal(narrowPreview, true, "short names can retain labels below the old cutoff");
    assert.equal(yieldedPreview, true, "constrained names reclaim the complete preview");
    const long = panel
      .locator(".change-card")
      .filter({ has: panel.getByRole("button", { name: longName, exact: true }) });
    assert.equal(await long.locator(".area-label:visible, .area-count:visible").count(), 0);
    assert.equal(
      await long.locator(".card-title-text").evaluate((n) => n.scrollWidth > n.clientWidth),
      true,
    );
    const noLabels = panel.locator(".change-card").filter({ hasText: "second-change" });
    assert.equal(await noLabels.locator(".affected-areas").isVisible(), false);
    assert.equal(
      await noLabels.locator(".card-title-text").evaluate((n) => n.scrollWidth <= n.clientWidth),
      true,
    );
    const archived = panel.locator(".change-card.archived");
    assert.equal(await archived.locator(".card-actions").isVisible(), false);
    assert.equal(await archived.locator(".affected-areas").isVisible(), true);
    const countWidth = await row
      .locator(".area-count")
      .evaluate((n) => n.getBoundingClientRect().width);
    await row.evaluate((n, width) => {
      n.style.width = `${width + 1}px`;
    }, countWidth);
    await row.locator(".area-count:visible .oc-sdk-badge").filter({ hasText: "+18" }).waitFor();
    assert.equal(await row.locator(".area-label:visible").count(), 0);
    await row.evaluate((n) => {
      n.style.width = "1px";
    });
    await row.locator(".area-count").waitFor({ state: "hidden" });
    assert.equal(await row.locator(".area-label:visible").count(), 0);
    await row.evaluate((n) => {
      n.style.removeProperty("width");
    });
    await row.locator(".area-count:visible").waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
      reads,
    );
    await page.close();
  });
});

test("cards retain one artefacts-first native phase bar with a scoped muted task track", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      artifacts.splice(
        0,
        artifacts.length,
        { id: "proposal", status: "done", outputPath: "proposal.md", requires: [] },
        { id: "specs", status: "skipped", outputPath: "specs/**/*.md", requires: ["proposal"] },
        { id: "custom-design", status: "ready", outputPath: "design.md", requires: ["specs"] },
        { id: "tasks", status: "blocked", outputPath: "tasks.md", requires: ["custom-design"] },
        { id: "optional", status: "ready", outputPath: "optional.md", requires: [] },
      );
      changes[0].completedTasks = 2;
      changes[0].totalTasks = 5;
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card
      .getByRole("progressbar", { name: "2 of 4 artefacts complete", exact: true })
      .waitFor();
    assert.equal(
      await card.getByRole("progressbar").count(),
      1,
      "unfinished artefacts must replace, not accompany, task progress",
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("switch", { name: "Tooltips", exact: true }).uncheck();
    await panel.getByRole("button", { name: "Close settings", exact: true }).click();
    for (const theme of ["light", "dark", "custom"]) {
      await page.evaluate((theme) => {
        __theme(theme === "custom" ? "dark" : theme);
        if (theme === "custom") {
          ready.theme = {
            ...ready.theme,
            tokens: { ...ready.theme.tokens, muted: "#356789", primary: "#ad43bc" },
          };
          __surface(ready.surface);
        }
      }, theme);
      if (theme === "custom") await panel.locator('html[style*="#356789"]').waitFor();
      else await panel.locator(`html[data-oc-theme="${theme}"]`).waitFor();
      for (const [satisfied, done, total, noArtifacts, phase, value, caption] of [
        [false, 2, 5, false, "artifacts", 50, "2 of 4 artefacts complete"],
        [false, 5, 5, false, "artifacts", 50, "2 of 4 artefacts complete"],
        [true, 2, 5, false, "tasks", 40, "2 of 5 tasks complete"],
        [true, 0, 5, false, "tasks", 0, "0 of 5 tasks complete"],
        [true, 5, 5, false, "tasks", 100, "5 of 5 tasks complete"],
        [true, 0, 0, false, "artifacts", 100, "4 of 4 artefacts complete"],
        [true, 2, 5, true, "tasks", 40, "2 of 5 tasks complete"],
        [true, 0, 0, true, null, 0, null],
      ]) {
        await page.evaluate(
          ({ satisfied, done, total, noArtifacts }) => {
            artifacts.splice(
              0,
              artifacts.length,
              ...(!noArtifacts
                ? [
                    { id: "proposal", status: "done", outputPath: "proposal.md", requires: [] },
                    {
                      id: "specs",
                      status: "skipped",
                      outputPath: "specs/**/*.md",
                      requires: ["proposal"],
                    },
                    {
                      id: "custom-design",
                      status: satisfied ? "done" : "ready",
                      outputPath: "design.md",
                      requires: ["specs"],
                    },
                    {
                      id: "tasks",
                      status: satisfied ? "skipped" : "blocked",
                      outputPath: "tasks.md",
                      requires: ["custom-design"],
                    },
                    { id: "optional", status: "ready", outputPath: "optional.md", requires: [] },
                  ]
                : []),
            );
            changes[0].completedTasks = done;
            changes[0].totalTasks = total;
          },
          { satisfied, done, total, noArtifacts },
        );
        await panel.getByRole("button", { name: "Refresh", exact: true }).click();
        await panel
          .locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]')
          .waitFor();
        for (const mode of ["Card view", "Compact view"]) {
          await panel.getByRole("button", { name: mode, exact: true }).click();
          if (!phase) {
            assert.equal(await card.getByRole("progressbar").count(), 0);
            continue;
          }
          const bar = card.getByRole("progressbar", { name: caption, exact: true });
          assert.deepEqual(
            await card
              .getByRole("progressbar")
              .evaluateAll((ns) => ns.map((n) => n.getAttribute("aria-label"))),
            [caption],
            JSON.stringify({ satisfied, done, total, noArtifacts, phase, value, mode, theme }),
          );
          assert.equal(await bar.getAttribute("aria-valuenow"), String(value));
          assert.equal(
            await card.locator(".card-phase-progress").getAttribute("data-phase"),
            phase,
          );
          assert.equal(
            await card.locator(".oc-sdk-progress-label").isVisible(),
            mode === "Card view",
          );
          assert.equal(await card.getByRole("group").count(), 0);
          assert.equal(await card.getByRole("progressbar").getAttribute("aria-label"), caption);
          const colours = await card.evaluate((n) => {
            const phase = n.querySelector(".card-phase-progress");
            const probe = document.createElement("span");
            document.body.append(probe);
            const colour = (token) => {
              probe.style.backgroundColor = `var(${token})`;
              return getComputedStyle(probe).backgroundColor;
            };
            const result = {
              fill: getComputedStyle(phase.querySelector(".oc-sdk-progress-fill")).backgroundColor,
              track: getComputedStyle(phase.querySelector(".oc-sdk-progress-track"))
                .backgroundColor,
              muted: colour("--surface-muted-foreground"),
              primary: colour("--primary"),
              success: colour("--status-success"),
            };
            probe.remove();
            return result;
          });
          if (phase === "artifacts") {
            assert.equal(colours.fill, colours.muted);
            assert.notEqual(colours.track, colours.muted);
          } else {
            assert.equal(colours.track, colours.muted);
            assert.equal(colours.fill, value === 100 ? colours.success : colours.primary);
          }
        }
      }
    }
    await page.close();
  });
});

test("full Card labels use two full-width rows below the goal before progress and actions", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const labels = Array.from({ length: 20 }, (_, index) =>
      index === 14 ? "x".repeat(200) : `label-${index}`,
    );
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate((labels) => {
      __areas("first-change", labels);
      __goal("first-change", "A bounded full card goal. ".repeat(20));
      __proposalStatus("ready");
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    }, labels);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.locator(".area-label").last().waitFor({ state: "attached" });
    assert.equal(
      await card.evaluate((node) => {
        const labels = node.querySelector(".affected-areas").getBoundingClientRect();
        const lower = node.querySelector(".card-lower").getBoundingClientRect();
        const progress = node.querySelector(".card-phase-progress").getBoundingClientRect();
        return Math.abs(labels.width - lower.width) < 1 && labels.bottom < progress.top;
      }),
      true,
      "full-width labels must precede progress, without sharing action width",
    );
    const reads = await page.evaluate(
      () => __requests.filter((r) => r.path.startsWith("/")).length,
    );
    for (const width of [311, 360, 640, 1000]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x900`);
      for (const size of [14, 24]) {
        await page.evaluate((size) => __fontSize(`${size}px`), size);
        await panel.locator(`html[style*="font-size: ${size}px"]`).waitFor();
        for (const mode of ["Card view", "Compact view", "Card view"]) {
          const direct = panel.getByRole("button", { name: mode, exact: true });
          if (await direct.isVisible()) await direct.click();
          else {
            await panel
              .getByRole("button", { name: "View and section options", exact: true })
              .click();
            await popover.getByRole("menuitem", { name: mode, exact: true }).click();
            await page.locator("#action-popover").waitFor({ state: "detached" });
          }
          await card.evaluate(
            () =>
              new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          );
          const row = card.locator(".affected-areas");
          const shown = await row.locator(".area-label:visible .oc-sdk-badge").allTextContents();
          assert.deepEqual(shown, labels.slice(0, shown.length));
          const hidden = labels.length - shown.length;
          if (await row.locator(".area-count").isVisible()) {
            assert.equal(await row.locator(".area-count .oc-sdk-badge").innerText(), `+${hidden}`);
            assert.equal(
              await row.locator(".area-count-text").textContent(),
              `${hidden} more labels`,
            );
          } else
            assert.ok(
              !shown.length || !hidden,
              "a partial label preview must retain its visible overflow count",
            );
          const geometry = await card.evaluate((node) => {
            const r = (selector) => node.querySelector(selector).getBoundingClientRect();
            const group = r(".affected-areas"),
              lower = r(".card-lower");
            const boxes = [...node.querySelectorAll(".affected-areas > span")]
              .filter((target) => target.getClientRects().length)
              .map((target) => target.getBoundingClientRect());
            return {
              rows: new Set(boxes.map((box) => Math.round(box.top))).size,
              fullWidth: lower.width,
              labelWidth: group.width,
              labelLeft: group.left,
              contentLeft: lower.left,
              goalBottom: r(".card-goal").bottom,
              labelTop: group.top,
              labelBottom: group.bottom,
              progressTop: r(".card-phase-progress").top,
              progressBottom: r(".card-phase-progress").bottom,
              actionTop: r(".card-actions").top,
              clipped: boxes.some(
                (box) =>
                  box.left < group.left - 1 ||
                  box.right > group.right + 1 ||
                  box.bottom > group.bottom + 1,
              ),
              gap: r(".card-actions").left - group.right,
              overflow: document.documentElement.scrollWidth > innerWidth,
              buttons: [...node.querySelectorAll(".card-actions button")]
                .filter((button) => button.getClientRects().length)
                .map((button) => ({
                  width: button.getBoundingClientRect().width,
                  height: button.getBoundingClientRect().height,
                })),
            };
          });
          assert.equal(geometry.overflow, false, JSON.stringify(geometry));
          assert.equal(geometry.clipped, false, JSON.stringify(geometry));
          assert.ok(geometry.buttons.every((box) => box.width >= 44 && box.height >= 44));
          if (mode === "Card view") {
            assert.equal(geometry.rows, 2, JSON.stringify(geometry));
            assert.ok(
              Math.abs(geometry.labelWidth - geometry.fullWidth) < 1,
              JSON.stringify(geometry),
            );
            assert.equal(geometry.labelLeft, geometry.contentLeft);
            assert.ok(
              geometry.goalBottom < geometry.labelTop &&
                geometry.labelBottom < geometry.progressTop &&
                geometry.progressBottom < geometry.actionTop,
              JSON.stringify(geometry),
            );
          } else {
            assert.ok(
              geometry.rows <= 1,
              "Compact's optional preview yields when restored More takes its capacity",
            );
            assert.ok(geometry.progressBottom < geometry.labelTop && geometry.gap >= 11);
          }
        }
      }
    }
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
      reads,
    );
    await page.close();
  });
});

test("Compact label capacity stays independent of hidden badges across resizing and presentation switches", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const names = ["feature", "1.5.0", "interface", "accessibility", "api", "web", "more-labels"];
    await page.evaluate((names) => __areas("first-change", names), names);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Compact view", exact: true }).click();
    await page.setViewportSize({ width: 640, height: 800 });
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.locator(".area-count:visible").waitFor();
    const reads = await page.evaluate(
      () => __requests.filter((r) => r.path.startsWith("/")).length,
    );
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    let roomyLabels = 0;
    for (const width of [640, 360, 320, 311, 640]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
      await card.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      const row = card.locator(".affected-areas");
      assert.equal(await row.isVisible(), true);
      const visible = await row.locator(".area-label:visible .oc-sdk-badge").allTextContents();
      assert.deepEqual(visible, names.slice(0, visible.length));
      const hidden = names.length - visible.length;
      if (hidden) {
        assert.equal(await row.locator(".area-count .oc-sdk-badge").innerText(), `+${hidden}`);
        assert.equal(await row.locator(".area-count-text").textContent(), `${hidden} more labels`);
      }
      if (width === 640) {
        roomyLabels = visible.length;
        const geometry = await row.evaluate((node) => ({
          width: node.getBoundingClientRect().width,
          labelCentre: (node.getBoundingClientRect().top + node.getBoundingClientRect().bottom) / 2,
          actionCentre: (() => {
            const box = node
              .closest(".card-lower")
              .querySelector(".card-actions")
              .getBoundingClientRect();
            return (box.top + box.bottom) / 2;
          })(),
          progressBottom: node
            .closest(".card-lower")
            .querySelector(".card-phase-progress")
            .getBoundingClientRect().bottom,
          labelTop: node.getBoundingClientRect().top,
          gap:
            node.closest(".card-lower").querySelector(".card-actions").getBoundingClientRect()
              .left - node.getBoundingClientRect().right,
        }));
        assert.ok(geometry.gap >= 12 - 1, JSON.stringify(geometry));
        assert.ok(geometry.width > 0);
        assert.ok(
          Math.abs(geometry.labelCentre - geometry.actionCentre) < 1,
          JSON.stringify(geometry),
        );
        assert.ok(geometry.labelTop >= geometry.progressBottom, JSON.stringify(geometry));
      }
    }
    for (const name of ["List view", "Compact view"]) {
      await panel.getByRole("button", { name: "View and section options" }).click();
      await popover.getByRole("menuitem", { name, exact: true }).click();
    }
    await card.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    );
    assert.equal(await card.locator(".area-label:visible").count(), roomyLabels);
    const row = card.locator(".affected-areas");
    await row.evaluate((node) => {
      node.style.width = "1px";
    });
    await row.locator(".area-count").waitFor({ state: "hidden" });
    assert.equal(await row.locator(".area-label:visible").count(), 0);
    await row.evaluate((node) => {
      node.style.removeProperty("width");
    });
    await row.locator(".area-count:visible").waitFor();
    assert.equal(await row.locator(".area-label:visible").count(), roomyLabels);
    const countWidth = await row
      .locator(".area-count")
      .evaluate((node) => node.getBoundingClientRect().width);
    await row.evaluate((node, width) => {
      node.style.width = `${width + 1}px`;
    }, countWidth);
    await row.locator(".area-count:visible .oc-sdk-badge").filter({ hasText: "+7" }).waitFor();
    await page.evaluate(() => __fontSize("24px"));
    await panel.locator('html[style*="font-size: 24px"]').waitFor();
    await row.locator(".area-count").waitFor({ state: "hidden" });
    assert.equal(await row.locator(".area-label:visible").count(), 0);
    await page.evaluate(() => __fontSize("14px"));
    await panel.locator('html[style*="font-size: 14px"]').waitFor();
    await row.locator(".area-count:visible .oc-sdk-badge").filter({ hasText: "+7" }).waitFor();
    await row.evaluate((node) => {
      node.style.removeProperty("width");
    });
    await panel.getByRole("button", { name: "In progress 1", exact: true }).click();
    await panel.getByRole("button", { name: "In progress 1", exact: true }).click();
    await row.locator(".area-count:visible").waitFor();
    assert.equal(await row.locator(".area-label:visible").count(), roomyLabels);
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "1000x800");
    await panel.getByRole("button", { name: "Card view", exact: true }).click();
    await row.locator(".area-count").waitFor({ state: "hidden" });
    assert.deepEqual(
      await row.locator(".area-label:visible .oc-sdk-badge").allTextContents(),
      names,
    );
    assert.equal(await row.evaluate((node) => getComputedStyle(node).flexWrap), "wrap");
    for (const width of [311, 320, 360, 640, 720, 1000]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
      await row.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      assert.deepEqual(
        await row.locator(".area-label:visible .oc-sdk-badge").allTextContents(),
        names,
      );
      assert.equal(await row.locator(".area-count").isVisible(), false);
      assert.equal(await row.evaluate((node) => getComputedStyle(node).flexWrap), "wrap");
      assert.equal(await card.getByRole("button", { name: "More", exact: true }).isVisible(), true);
      assert.equal(
        await panel.locator("html").evaluate((node) => node.scrollWidth <= innerWidth),
        true,
      );
    }
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    assert.equal(await row.isVisible(), true);
    await panel.getByRole("button", { name: "Card view", exact: true }).click();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
      reads,
    );
    await page.evaluate(() =>
      __archived([
        {
          id: "2026-12-10-mode-labels",
          goal: null,
          completedTasks: 0,
          totalTasks: 0,
          affectedAreas: [
            "alpha-label",
            "bravo-label",
            "charlie-label",
            "delta-label",
            "echo-label",
            "foxtrot-label",
            "golf-label",
          ],
        },
      ]),
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).click();
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "360x800");
    const archived = panel.locator(".change-card.archived");
    const archivedLabels = archived.locator(".affected-areas");
    const noModeReads = await page.evaluate(
      () => __requests.filter((r) => r.path.startsWith("/")).length,
    );
    for (const mode of ["Compact view", "Card view", "Compact view", "Card view"]) {
      await panel.getByRole("button", { name: "View and section options", exact: true }).click();
      await popover.getByRole("menuitem", { name: mode, exact: true }).click();
      await page.locator("#action-popover").waitFor({ state: "detached" });
      await archivedLabels.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      if (mode === "Compact view") {
        assert.equal(await archivedLabels.locator(".area-count").isVisible(), true);
        assert.ok((await archivedLabels.locator(".area-label:visible").count()) < 7);
      } else {
        assert.deepEqual(
          await archivedLabels.locator(".area-label:visible .oc-sdk-badge").allTextContents(),
          [
            "alpha-label",
            "bravo-label",
            "charlie-label",
            "delta-label",
            "echo-label",
            "foxtrot-label",
            "golf-label",
          ],
        );
        assert.equal(await archivedLabels.locator(".area-count").isVisible(), false);
      }
    }
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
      noModeReads,
    );
    await page.close();
  });
});

test("list view responsive labels and primary destinations preserve card and Change workflows", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __areas("first-change", ["feature", "api", "x".repeat(90), "last"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const labels = card.locator(".affected-areas-compact");
    assert.equal(await labels.isVisible(), true);
    assert.equal(await labels.locator("button,[tabindex],a").count(), 0);
    assert.ok((await labels.locator(".oc-sdk-badge:visible").count()) > 0);
    assert.equal(await card.getByRole("button", { name: "More", exact: true }).isVisible(), true);
    await card.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
    assert.match(await page.evaluate(() => __draft()), /openspec-apply-change/);
    await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
    await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "start-session").at(-1).body.worktree,
      ),
      undefined,
    );
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await page.setViewportSize({ width: 360, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "360x800");
    assert.equal(await card.getByRole("button", { name: "More", exact: true }).isVisible(), true);
    assert.equal(
      await card.locator(".affected-areas").evaluate((node) => getComputedStyle(node).display),
      "flex",
    );
    // The iframe resize can precede the label preview's ResizeObserver update.
    const owner = await (await page.locator("#panel").elementHandle()).contentFrame();
    await owner.waitForFunction(
      (node) => node.scrollWidth <= node.clientWidth,
      await card.locator(".affected-areas").elementHandle(),
    );
    assert.equal(
      await card
        .locator(".card-title-text")
        .evaluate((node) => getComputedStyle(node).textOverflow),
      "ellipsis",
    );
    await page.evaluate(() =>
      __startResult({
        sessionId: "apply-session",
        directory: "/apply-tree",
        worktree: { name: "first-change", directory: "/apply-tree" },
        sent: "sent",
        linked: true,
      }),
    );
    await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
    await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((r) => r.path === "start-session").length === 2,
    );
    assert.deepEqual(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "start-session").at(-1).body.worktree,
      ),
      { kind: "new", name: "first-change" },
    );
    await card.getByRole("button", { name: "first-change", exact: true }).click();
    const detail = panel.locator(".detail-footer");
    assert.deepEqual(await detail.locator(".workflow-main").allTextContents(), ["Apply"]);
    await detail.getByRole("button", { name: "More", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Verify in current chat", exact: true }).click();
    await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => __proposalStatus("ready"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByRole("button", { name: "Propose", exact: true }).waitFor();
    await page.evaluate(() => {
      __profile({ name: "custom", workflows: ["explore", "update"] });
      __skills(["openspec-explore", "openspec-update-change"]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByRole("button", { name: "Explore", exact: true }).waitFor();
    await page.evaluate(() => __profile(null));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByRole("button", { name: "Propose", exact: true }).waitFor();
    await panel.getByRole("button", { name: "View and section options", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Card view", exact: true }).click();
    await page.locator("#action-popover").waitFor({ state: "detached" });
    assert.equal(await card.getByRole("button", { name: "More", exact: true }).isVisible(), true);
    assert.equal(await card.locator(".card-goal").isVisible(), true);
    await page.close();
  });
});

test("list view retains stale and unavailable messages and disables unavailable workflows", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "Apply", exact: true }).waitFor();
    await page.evaluate(() => __failSummary());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card
      .getByText("first-change is stale; latest summary unavailable.", { exact: true })
      .waitFor();
    await page.evaluate(() => __unavailable());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByText("first-change is no longer available.", { exact: true }).waitFor();
    assert.equal(await card.getByRole("button", { name: "Apply", exact: true }).isDisabled(), true);
    assert.equal(
      await card.getByRole("button", { name: "Run Apply in", exact: true }).isDisabled(),
      true,
    );
    await page.close();
  });
});

test("Card and Compact keep stale and unavailable messages below unchanged titles", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 900 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "Apply", exact: true }).waitFor();
    const baselines = new Map();
    for (const state of ["fresh", "stale", "unavailable"]) {
      if (state !== "fresh") {
        await page.evaluate((state) => {
          if (state === "stale") __failSummary();
          else __unavailable();
        }, state);
        await panel.getByRole("button", { name: "Refresh", exact: true }).click();
        await card
          .getByText(
            state === "stale"
              ? "first-change is stale; latest summary unavailable."
              : "first-change is no longer available.",
            { exact: true },
          )
          .waitFor();
      }
      for (const mode of ["Card view", "Compact view", "List view"]) {
        await panel.getByRole("button", { name: "View and section options", exact: true }).click();
        await popover.getByRole("menuitem", { name: mode, exact: true }).click();
        await page.locator("#action-popover").waitFor({ state: "detached" });
        const geometry = await card.evaluate((n) => {
          const title = n.querySelector(".card-title-text").getBoundingClientRect();
          const row = n.querySelector(".card-title-row").getBoundingClientRect();
          const status = n.querySelector(".stale-label");
          const message = status.getBoundingClientRect();
          return {
            width: title.width,
            height: title.height,
            inline: !!status.closest(".card-main"),
            below: message.top >= row.bottom,
            font: getComputedStyle(status).fontSize,
          };
        });
        if (state === "fresh") baselines.set(mode, geometry);
        else if (mode === "List view") assert.equal(geometry.inline, true);
        else {
          assert.equal(geometry.inline, false, `${state}/${mode}: message is outside the title`);
          assert.equal(geometry.below, true, `${state}/${mode}: message has its own line`);
          assert.equal(geometry.width, baselines.get(mode).width, `${state}/${mode}: name width`);
          assert.equal(
            geometry.height,
            baselines.get(mode).height,
            `${state}/${mode}: name height`,
          );
          assert.equal(geometry.font, baselines.get(mode).font, `${state}/${mode}: message size`);
        }
      }
    }
    await page.close();
  });
});

test("list view accessible retained focus, phone geometry and disabled hints", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, hasTouch: true });
    await page.goto(`${url}?workflow-links`);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const longName = "a-long-list-change-" + "descriptive-name-".repeat(10) + "end";
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate((name) => {
      __rename("first-change", name);
      __areas(name, ["feature", "api", "long-label-".repeat(15), "more"]);
    }, longName);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: longName });
    await card.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
    await page.evaluate(() => {
      const item = __requests.find((r) => r.path === "session-link").body;
      __sessions([
        {
          id: "working",
          title: "Working",
          projectId: "origin-project",
          directory: "/tmp/fixture-project",
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          parentId: null,
          worktree: null,
          activity: "running",
          outcome: null,
          items: [item],
        },
      ]);
    });
    await card.locator('.session-activity[data-state="running"]').waitFor();
    const session = card.getByRole("button", { name: "Running: Working", exact: true });
    await session.focus();
    const retained = await session.elementHandle();
    await page.evaluate(() => __theme("light"));
    await panel.locator('html[data-oc-theme="light"]').waitFor();
    assert.equal(
      await retained.evaluate((node) => node.isConnected && node === document.activeElement),
      true,
    );
    const name = card.getByRole("button", { name: longName, exact: true });
    await panel
      .getByRole("button", { name: "Card view", exact: true })
      .evaluate((node) => node.click());
    assert.equal(await session.evaluate((node) => node === document.activeElement), true);
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    await name.focus();
    const shared = await name.elementHandle();
    await page.evaluate(() => __theme("dark"));
    await panel.locator('html[data-oc-theme="dark"]').waitFor();
    assert.equal(
      await shared.evaluate((node) => node.isConnected && node === document.activeElement),
      true,
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("switch", { name: "Tooltips", exact: true }).uncheck();
    await panel.getByRole("button", { name: "Close settings", exact: true }).click();
    assert.equal(await panel.locator("[title]").count(), 0);
    assert.match(await name.getAttribute("aria-description"), /1 of 2 tasks complete/);
    assert.match(await session.ariaSnapshot(), /Running: Working/);
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    const more = card.getByRole("button", { name: "More", exact: true });
    await more.focus();
    await page.setViewportSize({ width: 320, height: 800 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "320x800");
    assert.equal(await more.evaluate((node) => node === document.activeElement), true);
    for (const width of [311, 320, 360, 640, 720, 1000]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
      for (const size of [14, 24]) {
        await page.evaluate((size) => __fontSize(`${size}px`), size);
        await panel.locator(`html[style*="font-size: ${size}px"]`).waitFor();
        await card.evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        const overflow = await panel.locator("html").evaluate((node) => ({
          scroll: node.scrollWidth,
          width: node.clientWidth,
          outside: [...document.querySelectorAll("body *")]
            .flatMap((element) => {
              const box = element.getBoundingClientRect();
              return box.width && box.right > innerWidth + 0.5
                ? [
                    {
                      name: element.className?.baseVal ?? element.className,
                      right: box.right,
                      width: box.width,
                    },
                  ]
                : [];
            })
            .slice(0, 12),
        }));
        assert.equal(
          overflow.scroll <= overflow.width,
          true,
          JSON.stringify({ size, ...overflow }),
        );
        const bodyOverflow = await panel.locator(".board-body").evaluate((node) => ({
          width: node.clientWidth,
          scroll: node.scrollWidth,
          outside: [...node.querySelectorAll("*")]
            .filter((child) => {
              const box = child.getBoundingClientRect();
              return box.width && box.right > node.getBoundingClientRect().right;
            })
            .map((child) => ({
              name: child.className?.baseVal ?? child.className,
              box: child.getBoundingClientRect().toJSON(),
            }))
            .slice(0, 15),
        }));
        assert.ok(
          bodyOverflow.scroll <= bodyOverflow.width,
          JSON.stringify({ size, ...bodyOverflow }),
        );
        const geometry = await card.evaluate((node) => {
          const box = node.getBoundingClientRect();
          return [...node.querySelectorAll("button")]
            .filter((button) => button.getBoundingClientRect().width)
            .map((button) => ({
              height: button.getBoundingClientRect().height,
              left: button.getBoundingClientRect().left,
              right: button.getBoundingClientRect().right,
              containerLeft: box.left,
              containerRight: box.right,
            }));
        });
        assert.ok(
          geometry.every(
            (box) =>
              box.height >= 44 &&
              box.left >= box.containerLeft &&
              box.right <= box.containerRight + 1,
          ),
          JSON.stringify(geometry),
        );
        assert.deepEqual(await panel.locator(".board-shell").evaluate(smallTouchTargets), []);
        const wrapped = await card.locator(".card-actions").evaluate((node) => ({
          row: getComputedStyle(node.closest(".card-lower")).gridRowStart,
          top: node.getBoundingClientRect().top,
          rowBottom: Math.max(
            ...[
              ...node
                .closest(".change-card")
                .querySelectorAll(".card-main, .session-activity:not([hidden])"),
            ].map((n) => n.getBoundingClientRect().bottom),
          ),
          actionCentre:
            (node.getBoundingClientRect().top + node.getBoundingClientRect().bottom) / 2,
          nameCentre: (() => {
            const box = node
              .closest(".change-card")
              .querySelector(".card-main")
              .getBoundingClientRect();
            return (box.top + box.bottom) / 2;
          })(),
        }));
        assert.ok(wrapped.top < wrapped.rowBottom, JSON.stringify(wrapped));
        assert.ok(Math.abs(wrapped.actionCentre - wrapped.nameCentre) < 1, JSON.stringify(wrapped));
        assert.equal(
          await card.locator(".affected-areas").evaluate((n) => getComputedStyle(n).display),
          "flex",
        );
        assert.equal(await card.locator(".area-label:visible, .area-count:visible").count(), 0);
        assert.equal(
          await card.locator(".affected-areas").evaluate((n) => n.getBoundingClientRect().width),
          0,
        );
        assert.equal(await card.locator(".list-task-count").isVisible(), false);
        await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
        await popover.getByRole("menuitem", { name: "New worktree", exact: true }).waitFor();
        await page.keyboard.press("Escape");
        if (width <= 768) {
          await panel.getByRole("button", { name: "View and section options" }).click();
          await popover.getByRole("menu").waitFor();
          assert.deepEqual(await popover.getByRole("menuitem").allTextContents(), [
            "Card view",
            "Compact view",
            "List view",
            "Collapse all",
            "Expand all",
          ]);
          await page.keyboard.press("Escape");
        }
      }
    }
    await page.close();
  });
});

test("list indicator session controls preserve neutral name alignment and themed centre activity glyphs", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, hasTouch });
      await page.goto(`${url}?workflow-links`);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "List view", exact: true }).click();
      const card = panel.locator(".change-card").filter({ hasText: "first-change" });
      await card.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path.startsWith("/")).length,
      );
      for (const size of [14, 24]) {
        await page.evaluate((size) => __fontSize(`${size}px`), size);
        await panel.locator(`html[style*="font-size: ${size}px"]`).waitFor();
        await page.evaluate(() => __sessions([]));
        await card.locator('.session-activity[data-state="idle"] button:disabled').waitFor();
        const neutral = await card
          .locator(".card-main")
          .evaluate((node) => node.getBoundingClientRect().left);
        for (const mode of ["light", "dark"]) {
          await page.evaluate(
            ([mode, size]) => {
              __theme(mode);
              __fontSize(`${size}px`);
            },
            [mode, size],
          );
          await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
          for (const [activity, outcome, state, token] of [
            ["running", null, "running", "--oc-success-text"],
            ["waiting-question", null, "waiting", "--oc-warning-text"],
            ["idle", "failed", "failed", "--oc-error-text"],
          ]) {
            await page.evaluate(
              ([activity, outcome]) => {
                const item = __requests.find((r) => r.path === "session-link").body;
                __sessions([
                  {
                    id: "working",
                    title: "Working",
                    projectId: "origin-project",
                    directory: "/tmp/fixture-project",
                    createdAt: 1,
                    updatedAt: 1,
                    archivedAt: null,
                    parentId: null,
                    worktree: null,
                    activity,
                    outcome,
                    items: [item],
                  },
                ]);
              },
              [activity, outcome],
            );
            await card.locator(`.session-activity[data-state="${state}"]`).waitFor();
            const geometry = await card.evaluate((node) => ({
              name: node.querySelector(".card-main").getBoundingClientRect().left,
              emptyLabel: getComputedStyle(
                node.querySelector(".session-activity button > span:empty"),
              ).display,
            }));
            assert.ok(
              Math.abs(geometry.name - neutral) < 1,
              JSON.stringify({ neutral, ...geometry }),
            );
            assert.equal(geometry.emptyLabel, "none");
            await card.locator(".session-activity button").evaluate(async (node) => {
              getComputedStyle(node).color;
              await Promise.allSettled(node.getAnimations().map((animation) => animation.finished));
            });
            const colours = await card
              .locator(".session-activity button")
              .evaluate((node, token) => {
                const probe = document.createElement("span");
                probe.style.color = `var(${token})`;
                document.body.append(probe);
                const result = {
                  actual: getComputedStyle(node).color,
                  expected: getComputedStyle(probe).color,
                };
                probe.remove();
                return result;
              }, token);
            assert.equal(colours.actual, colours.expected, `${mode} ${state}`);
            if (state === "failed") {
              const square = await card
                .locator(".session-activity button path")
                .evaluate((path) => {
                  const box = path.getBBox();
                  return {
                    filled: getComputedStyle(path).fill !== "none",
                    square: box.width > 0 && Math.abs(box.width - box.height) < 0.01,
                    perimeter: Math.abs(path.getTotalLength() - 4 * box.width) < 0.01,
                    centred: box.x + box.width / 2 === 12 && box.y + box.height / 2 === 12,
                  };
                });
              assert.deepEqual(square, {
                filled: true,
                square: true,
                perimeter: true,
                centred: true,
              });
            }
          }
        }
      }
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
        reads,
      );
      await page.close();
    }
  });
});

test("list taskless activity keeps exact text without inventing progress", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 1000, height: 844 }, hasTouch });
      await page.goto(`${url}?workflow-links`);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "List view", exact: true }).click();
      const card = panel.locator(".change-card").filter({ hasText: "first-change" });
      await card.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
      await page.evaluate(() => __stage("first-change", "planning"));
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await card.locator('.card-main[aria-description="No tasks"]').waitFor();
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path.startsWith("/")).length,
      );
      for (const mode of ["light", "dark"]) {
        await page.evaluate((mode) => __theme(mode), mode);
        await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
        for (const [activity, outcome, state] of [
          ["idle", "completed", "idle"],
          ["waiting-question", null, "waiting"],
          ["idle", "failed", "failed"],
        ]) {
          await page.evaluate(
            ([activity, outcome]) => {
              const item = __requests.find((r) => r.path === "session-link").body;
              __sessions([
                {
                  id: "taskless",
                  title: "Taskless activity",
                  projectId: "origin-project",
                  directory: "/tmp/fixture-project",
                  createdAt: 1,
                  updatedAt: 1,
                  archivedAt: null,
                  parentId: null,
                  worktree: null,
                  activity,
                  outcome,
                  items: [item],
                },
              ]);
            },
            [activity, outcome],
          );
          const activitySlot = card.locator(".session-activity");
          if (state === "idle") {
            const idle = activitySlot.getByRole("button", {
              name: "Track in this chat",
              exact: true,
            });
            await idle.waitFor();
            assert.equal(await idle.isDisabled(), true);
          } else
            await card
              .getByRole("button", {
                name: `${state[0].toUpperCase() + state.slice(1)}: Taskless activity`,
                exact: true,
              })
              .waitFor();
          assert.equal(await card.getByRole("progressbar").count(), 0);
          assert.equal(await card.locator(".change-indicator").count(), 0);
          assert.equal(await card.locator(".list-task-count").innerText(), "No tasks");
          assert.doesNotMatch(await card.locator(".card-main").ariaSnapshot(), /0%|0 of 0/);
          if (process.env.LIST_VIEW_SCREENSHOTS) {
            await card.screenshot({
              path: `${process.env.LIST_VIEW_SCREENSHOTS}-taskless-${state}-${hasTouch ? "coarse" : "fine"}-${mode}.png`,
              animations: "disabled",
            });
          }
        }
      }
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
        reads,
      );
      await page.close();
    }
  });
});

test("list indicator waiting session aligns icon and name with normal rows at phone and desktop widths", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, hasTouch });
      await page.goto(`${url}?workflow-links`);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "List view", exact: true }).click();
      const card = panel.locator(".change-card").filter({ hasText: "first-change" });
      const peer = panel.locator(".change-card").filter({ hasText: "second-change" });
      await card.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path.startsWith("/")).length,
      );
      await page.evaluate(() => {
        const frame = document.querySelector("iframe").contentWindow;
        window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
        frame.addEventListener("resize", () =>
          __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
        );
      });
      for (const width of [1000, 640, 390, 360, 320]) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
        for (const mode of ["light", "dark"]) {
          await page.evaluate((mode) => {
            __theme(mode);
            __sessions([]);
          }, mode);
          await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
          await card.locator('.session-activity[data-state="idle"] button:disabled').waitFor();
          const neutral = await card.evaluate((node) => ({
            icon: node.querySelector(".session-activity").getBoundingClientRect().left,
            name: node.querySelector(".card-main").getBoundingClientRect().left,
          }));
          const normal = await peer.evaluate((node) => ({
            icon: node.querySelector(".session-activity").getBoundingClientRect().left,
            name: node.querySelector(".card-main").getBoundingClientRect().left,
          }));
          await page.evaluate(() => {
            const item = __requests.find((r) => r.path === "session-link").body;
            __sessions([
              {
                id: "waiting-review",
                title: "Waiting review",
                projectId: "origin-project",
                directory: "/tmp/fixture-project",
                createdAt: 1,
                updatedAt: 1,
                archivedAt: null,
                parentId: null,
                worktree: null,
                activity: "waiting-question",
                outcome: null,
                items: [item],
              },
            ]);
          });
          await card.locator('.session-activity[data-state="waiting"]').waitFor();
          const session = card.getByRole("button", {
            name: "Waiting: Waiting review",
            exact: true,
          });
          await session.evaluate(async (node) => {
            getComputedStyle(node).color;
            await Promise.allSettled(node.getAnimations().map((animation) => animation.finished));
          });
          const waiting = await session.evaluate((button) => {
            const row = button.closest(".change-card");
            const probe = document.createElement("span");
            probe.style.color = "var(--oc-warning-text)";
            row.append(probe);
            const warning = getComputedStyle(probe).color;
            probe.remove();
            const box = button.getBoundingClientRect();
            const rowBox = row.getBoundingClientRect();
            const indicator = button.getBoundingClientRect();
            const title = row.querySelector(".card-main").getBoundingClientRect();
            const actions = row.querySelector(".card-actions").getBoundingClientRect();
            return {
              icon: button.closest(".session-activity").getBoundingClientRect().left,
              name: row.querySelector(".card-main").getBoundingClientRect().left,
              width: box.width,
              height: box.height,
              native: button.classList.contains("oc-sdk-btn"),
              variant: button.dataset.variant,
              size: button.dataset.size,
              glyph: getComputedStyle(button).color,
              warning,
              inset: indicator.left - rowBox.left,
              titleCentre: (title.top + title.bottom) / 2,
              indicatorCentre: (indicator.top + indicator.bottom) / 2,
              actionCentre: (actions.top + actions.bottom) / 2,
              titleInset: title.left - rowBox.left,
              trailing: rowBox.right - actions.right,
              rowHeight: rowBox.height,
              gap: parseFloat(getComputedStyle(row).columnGap),
            };
          });
          for (const baseline of [neutral, normal]) {
            assert.ok(
              Math.abs(waiting.icon - baseline.icon) < 1,
              JSON.stringify({ width, mode, hasTouch, baseline, waiting }),
            );
            assert.ok(
              Math.abs(waiting.name - baseline.name) < 1,
              JSON.stringify({ width, mode, hasTouch, baseline, waiting }),
            );
          }
          assert.equal(waiting.native, true);
          assert.equal(waiting.variant, "outline");
          assert.equal(waiting.size, "sm");
          assert.equal(waiting.glyph, waiting.warning);
          assert.ok(Math.abs(waiting.inset - 13) < 1, JSON.stringify(waiting));
          assert.ok(Math.abs(waiting.titleCentre - waiting.indicatorCentre) < 1);
          assert.ok(Math.abs(waiting.titleCentre - waiting.actionCentre) < 1);
          assert.ok(waiting.titleInset >= waiting.inset + waiting.width + waiting.gap - 1);
          assert.ok(Math.abs(waiting.trailing - 13) < 1);
          assert.equal(waiting.gap, width <= 640 ? 0 : 8);
          assert.ok(Math.abs(waiting.titleInset - waiting.inset - waiting.width - 8) < 1);
          assert.ok(waiting.rowHeight >= (hasTouch ? 58 : 44));
          assert.ok(waiting.height >= (hasTouch ? 44 : 28));
          assert.ok(waiting.width >= (hasTouch ? 44 : 28));
          assert.equal(
            await card.locator(".card-main").getAttribute("aria-description"),
            "1 of 2 tasks complete",
          );
          const opened = await page.evaluate(
            () => __requests.filter((r) => r.path === "open-session").length,
          );
          await session.click();
          await page.waitForFunction(
            (count) => __requests.filter((r) => r.path === "open-session").length === count + 1,
            opened,
          );
          assert.equal(
            await page.evaluate(
              () => __requests.filter((r) => r.path === "open-session").at(-1).body.sessionId,
            ),
            "waiting-review",
          );
        }
      }
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
        reads,
      );
      await page.close();
    }
  });
});

test("list view archived identities use all available width without reserving actions", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __archived([
        {
          id: "2026-12-01-with-labels",
          goal: null,
          completedTasks: 1,
          totalTasks: 2,
          affectedAreas: ["archived"],
        },
        {
          id: "2026-12-02-no-labels",
          goal: null,
          completedTasks: 0,
          totalTasks: 0,
          affectedAreas: [],
        },
      ]);
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 2", exact: true }).click();
    for (const width of [1000, 320]) {
      await page.setViewportSize({ width, height: 800 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
      for (const id of ["2026-12-01-with-labels", "2026-12-02-no-labels"]) {
        const card = panel.locator(".change-card").filter({ hasText: id });
        const geometry = await card.evaluate((node) => {
          const box = node.getBoundingClientRect(),
            style = getComputedStyle(node);
          return {
            contentRight:
              box.right - parseFloat(style.paddingRight) - parseFloat(style.borderRightWidth),
            paddingLeft: parseFloat(style.paddingLeft),
            paddingRight: parseFloat(style.paddingRight),
            rowRight: node.querySelector(".list-identity").getBoundingClientRect().right,
          };
        });
        assert.ok(
          Math.abs(geometry.contentRight - geometry.rowRight) < 1,
          JSON.stringify({ width, id, ...geometry }),
        );
        assert.equal(geometry.paddingRight, 12, JSON.stringify({ width, id, ...geometry }));
        assert.equal(geometry.paddingLeft, 12);
        assert.equal(
          await card.locator(".card-actions:visible,.session-activity button:visible").count(),
          0,
        );
      }
    }
    await page.close();
  });
});

test("list view visual evidence uses retained real controls in light and dark layouts", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 1000, height: 800 }, hasTouch });
      await page.goto(`${url}?workflow-links`);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => {
        __addChanges([
          {
            id: "a-long-list-change-with-a-descriptive-name-that-must-truncate-without-hiding-actions",
            goal: "A full goal stays in Change.",
            completedTasks: 6,
            totalTasks: 10,
            affectedAreas: ["feature", "1.5.0", "panel", "accessibility"],
          },
          { id: "zero-tasks", goal: null, completedTasks: 0, totalTasks: 10, affectedAreas: [] },
          { id: "full-tasks", goal: null, completedTasks: 10, totalTasks: 10, affectedAreas: [] },
          {
            id: "long-count",
            goal: null,
            completedTasks: 999999,
            totalTasks: 9999999,
            affectedAreas: ["feature"],
          },
        ]);
        __areas("first-change", ["feature", "1.5.0", "api", "web", "more-labels"]);
      });
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      const card = panel.locator(".change-card").filter({ hasText: "first-change" });
      await card.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
      await page.evaluate(() => {
        const item = __requests.find((r) => r.path === "session-link").body;
        __sessions([
          {
            id: "working",
            title: "Review implementation",
            projectId: "origin-project",
            directory: "/tmp/fixture-project",
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            parentId: null,
            worktree: null,
            activity: "waiting-question",
            outcome: null,
            items: [item],
          },
        ]);
        const frame = document.querySelector("iframe").contentWindow;
        window.__panelResizes = [];
        frame.addEventListener("resize", () =>
          __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
        );
      });
      for (const width of hasTouch ? [311, 320, 360, 640] : [1000]) {
        if (width !== 1000) {
          await page.setViewportSize({ width, height: 800 });
          await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
        }
        for (const mode of ["light", "dark"]) {
          await page.evaluate((mode) => __theme(mode), mode);
          await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
          for (const view of ["List view", "Card view", "Compact view"]) {
            if (width <= 640) {
              await panel.getByRole("button", { name: "View and section options" }).click();
              await popover.getByRole("menuitem", { name: new RegExp(`^${view}`) }).click();
              await page.locator("#action-popover").waitFor({ state: "detached" });
            } else await panel.getByRole("button", { name: view, exact: true }).click();
            if (hasTouch) {
              for (const name of ["Planning 0"]) {
                const section = panel.getByRole("button", { name, exact: true });
                if ((await section.getAttribute("aria-expanded")) === "true") await section.click();
              }
            }
            await panel.locator(".board-body").evaluate((node) => {
              node.scrollTop = 0;
            });
            await panel
              .locator(".board-shell")
              .evaluate(
                () =>
                  new Promise((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve)),
                  ),
              );
            assert.equal(
              await panel
                .locator(".board-body")
                .evaluate((node) => node.scrollWidth <= node.clientWidth),
              true,
            );
            if (view === "List view") {
              assert.equal(await panel.locator(".change-indicator").count(), 0);
              for (const [id, count] of [
                ["zero-tasks", "0 of 10"],
                ["full-tasks", "10 of 10"],
                ["long-count", "999999 of 9999999"],
                ["second-change", "No tasks"],
              ]) {
                const row = panel.locator(".change-card").filter({ hasText: id });
                assert.equal(await row.locator(".list-task-count").innerText(), count);
                assert.equal(await row.locator(".list-task-count").isVisible(), false);
                assert.equal(
                  await row.locator(".card-main").getAttribute("aria-description"),
                  count === "No tasks" ? count : `${count} tasks complete`,
                );
                assert.equal(await row.getByRole("progressbar").count(), 0);
              }
            }
            await page.mouse.move(0, 0);
            await panel.locator(".presentation-choice").evaluate(async (node) => {
              await Promise.all(
                node.getAnimations({ subtree: true }).map((animation) => animation.finished),
              );
            });
            const pressed = await panel.locator(".presentation-choice").evaluate((node) => {
              const buttons = [...node.querySelectorAll("button")];
              const selected = buttons.filter(
                (button) => button.getAttribute("aria-pressed") === "true",
              );
              const probe = document.createElement("span");
              probe.style.backgroundColor = "var(--oc-selection)";
              node.append(probe);
              const selectedBackground = getComputedStyle(probe).backgroundColor;
              probe.style.backgroundColor = "var(--oc-sdk-raised-bg)";
              const unselectedBackground = getComputedStyle(probe).backgroundColor;
              probe.remove();
              return {
                selected: selected.map((button) => button.getAttribute("aria-label")),
                selectedBackground: selected.map(
                  (button) => getComputedStyle(button).backgroundColor,
                ),
                unselectedBackground: buttons
                  .filter((button) => !selected.includes(button))
                  .map((button) => getComputedStyle(button).backgroundColor),
                expectedSelected: selectedBackground,
                expectedUnselected: unselectedBackground,
              };
            });
            assert.deepEqual(pressed.selected, [view]);
            assert.deepEqual(pressed.selectedBackground, [pressed.expectedSelected]);
            assert.deepEqual(pressed.unselectedBackground, [
              pressed.expectedUnselected,
              pressed.expectedUnselected,
            ]);
            if (process.env.LIST_VIEW_SCREENSHOTS) {
              const prefix =
                process.env.LIST_VIEW_SCREENSHOTS === "1"
                  ? "/tmp/opencode/list-view"
                  : process.env.LIST_VIEW_SCREENSHOTS;
              await page.screenshot({
                path: `${prefix}-${view.toLowerCase()}-${width}-${mode}.png`,
                animations: "disabled",
              });
              if (view === "List view")
                await panel
                  .locator(".stage")
                  .filter({
                    has: panel.getByRole("button", { name: "In progress 2", exact: true }),
                  })
                  .screenshot({
                    path: `${prefix}-waiting-rows-${width}-${mode}.png`,
                    animations: "disabled",
                  });
            }
          }
        }
      }
      await page.close();
    }
  });
});

const deviceBundle = await build({
  entryPoints: ["src/panel/device.ts"],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const { deviceLayout } = await import(
  `data:text/javascript;base64,${Buffer.from(deviceBundle.outputFiles[0].text).toString("base64")}`
);

test("safe-area mapping uses the reported keyboard, not remaining overlap", () => {
  const closed = { tallest: { width: 390, height: 844 }, latest: { width: 390, height: 844 } };
  for (const [keyboard, bottom, expected] of [
    [0, 34, 34],
    [0, -1, 0],
    [0, 0, 0],
    [336, 34, 0],
  ]) {
    assert.equal(
      deviceLayout({ keyboard, insets: { bottom } }, { width: 390, height: 508 }, closed)
        .insetBottom,
      expected,
    );
  }
  assert.equal(deviceLayout(undefined, { width: 390, height: 844 }, closed).insetBottom, 0);
});

test("safe-area mapping excludes host-reserved insets without changing keyboard compensation", () => {
  const closed = { tallest: { width: 390, height: 844 }, latest: { width: 390, height: 844 } };
  for (const [keyboard, bottom, height] of [
    [0, 34, 810],
    [0, 0, 844],
    [0, -1, 844],
    [336, 34, 844],
    [336, 34, 508],
    [336, 34, 744],
  ]) {
    const device = { keyboard, insets: { bottom } };
    const frame = { width: 390, height };
    const ordinary = deviceLayout(device, frame, closed);
    const reserved = deviceLayout(device, frame, closed, true);
    assert.deepEqual(reserved, { ...ordinary, insetBottom: 0 });
  }
  assert.equal(deviceLayout(undefined, { width: 390, height: 844 }, closed, true).insetBottom, 0);
});

test("safe-area footer updates in place without reads, scroll or focus loss", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() =>
      __document(
        "proposal.md",
        "# First version of proposal\n\n" + "Reading position paragraph.\n\n".repeat(80),
      ),
    );
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByText("First version of proposal").waitFor();
    const refresh = panel
      .locator(".detail-footer")
      .getByRole("button", { name: "Refresh", exact: true });
    await refresh.focus();
    const retained = await refresh.elementHandle();
    const scroll = panel.locator(".detail .view-scroll");
    await scroll.evaluate((node) => {
      node.scrollTop = 20;
    });
    const position = await scroll.evaluate((node) => node.scrollTop);
    assert.ok(position > 0, "the document has a reading position to preserve");
    const reads = await page.evaluate(
      () => __requests.filter((item) => ["/changes", "/summaries"].includes(item.path)).length,
    );
    for (const [keyboard, bottom, expected] of [
      [0, 34, 46],
      [336, 34, 12],
      [0, 20, 32],
      [0, 0, 12],
      [null, 34, 12],
    ]) {
      await page.evaluate(([keyboard, bottom]) => __keyboard(keyboard, bottom), [keyboard, bottom]);
      await panel
        .locator(".detail-footer")
        .evaluate((node) => new Promise((resolve) => requestAnimationFrame(() => resolve(node))));
      assert.equal(
        await panel
          .locator(".detail-footer")
          .evaluate((node) => parseFloat(getComputedStyle(node).paddingBottom)),
        expected,
      );
      assert.equal(
        await panel
          .locator(".detail-footer")
          .evaluate((node) => parseFloat(getComputedStyle(node).paddingTop)),
        12,
      );
      assert.equal(
        await retained.evaluate((node) => node.isConnected && node === document.activeElement),
        true,
      );
      assert.equal(await scroll.evaluate((node) => node.scrollTop), position);
      assert.equal(
        await page.evaluate(
          () => __requests.filter((item) => ["/changes", "/summaries"].includes(item.path)).length,
        ),
        reads,
      );
    }
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "New change", exact: true }).click();
    const dialog = panel.locator("dialog[open]");
    const input = dialog.getByLabel("Change name", { exact: true });
    await input.fill("retained-draft");
    await input.evaluate((node) => node.setSelectionRange(2, 7));
    const field = await input.elementHandle();
    await page.setViewportSize({ width: 320, height: 508 });
    await page.evaluate(() => __keyboard(200));
    await panel.locator('html[style*="--oc-keyboard: 200px"]').waitFor();
    await dialog.evaluate((node) => {
      node.scrollTop = 20;
    });
    let dialogScroll = await dialog.evaluate((node) => node.scrollTop);
    assert.ok(dialogScroll > 0, "the constrained dialogue remains scrollable");
    const combinedReads = await page.evaluate(
      () => __requests.filter((item) => ["/changes", "/summaries"].includes(item.path)).length,
    );
    for (const [keyboard, bottom] of [
      [210, 34],
      [200, 20],
      [200, 0],
      [0, 34],
      [200, 34],
    ]) {
      await page.evaluate(([keyboard, bottom]) => __keyboard(keyboard, bottom), [keyboard, bottom]);
      await panel
        .locator("html")
        .evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
      assert.deepEqual(
        await field.evaluate((node) => ({
          connected: node.isConnected,
          focused: node === document.activeElement,
          value: node.value,
          start: node.selectionStart,
          end: node.selectionEnd,
        })),
        { connected: true, focused: true, value: "retained-draft", start: 2, end: 7 },
      );
      // Closing the keyboard can remove the scroll range, but must not reset a retained range.
      dialogScroll = await dialog.evaluate(
        (node, previous) => Math.min(previous, node.scrollHeight - node.clientHeight),
        dialogScroll,
      );
      assert.equal(await dialog.evaluate((node) => node.scrollTop), dialogScroll);
      assert.equal(
        await page.evaluate(
          () => __requests.filter((item) => ["/changes", "/summaries"].includes(item.path)).length,
        ),
        combinedReads,
      );
    }
    await page.keyboard.press("Escape");
    await page.close();
  });
});

for (const [platform, formFactor] of [
  ["Android", "phone"],
  ["Android", "tablet"],
  ["iOS", "phone"],
]) {
  test(`safe-area ${platform} ${formFactor} reserves the bottom inset once across views`, async () => {
    await withPanel(async (browser, url) => {
      const android = platform === "Android";
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        hasTouch: true,
        userAgent: android
          ? "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36"
          : "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
      });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(
        ({ android, formFactor }) => {
          // Android's real drawer pads outside the frame; iOS leaves this to the guest.
          const reserved = android ? 34 : 0;
          document.body.style.paddingBottom = `${reserved}px`;
          document.querySelector("iframe").style.height = `calc(100vh - ${reserved}px)`;
          __keyboard(0, 34, formFactor);
          __document("proposal.md", "# Safe-area document\n\n" + "Paragraph.\n\n".repeat(80));
        },
        { android, formFactor },
      );
      const inset = android ? 0 : 34;
      await panel.locator(`html[style*="--oc-inset-bottom: ${inset}px"]`).waitFor();
      for (const view of [".board-shell", ".detail", ".project-page"]) {
        if (view === ".detail") {
          await panel.getByRole("button", { name: "first-change", exact: true }).click();
          await panel.getByText("Safe-area document").waitFor();
        } else if (view === ".project-page") {
          await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
          await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
          await panel.getByRole("tab", { name: "Config", exact: true }).waitFor();
        }
        const footer = panel.locator(`${view} .view-footer`);
        const geometry = await footer.evaluate((node) => {
          const row = node.querySelector(".view-footer-row").getBoundingClientRect();
          const box = node.getBoundingClientRect();
          return {
            padding: Number.parseFloat(getComputedStyle(node).paddingBottom),
            gap: box.bottom - row.bottom,
            bottom: box.bottom,
            height: innerHeight,
          };
        });
        assert.equal(geometry.padding, 12 + inset, view);
        assert.equal(geometry.gap, 12 + inset, view);
        assert.equal(geometry.bottom, geometry.height, view);
        assert.equal(geometry.height, 844 - (android ? 34 : 0), view);
        assert.deepEqual(await panel.locator(view).evaluate(smallTouchTargets), []);
        if (view !== ".detail") continue;
        const refresh = footer.getByRole("button", { name: "Refresh", exact: true });
        await refresh.focus();
        const retained = await refresh.elementHandle();
        const scroll = panel.locator(".detail .view-scroll");
        await scroll.evaluate((node) => {
          node.scrollTop = 20;
        });
        const position = await scroll.evaluate((node) => node.scrollTop);
        assert.ok(position > 0);
        const reads = await page.evaluate(
          () => __requests.filter((item) => ["/changes", "/summaries"].includes(item.path)).length,
        );
        for (const [keyboard, bottom] of [
          [0, 20],
          [200, 34],
          [0, 0],
          [null, 34],
          [0, 34],
        ]) {
          await page.evaluate(
            ({ keyboard, bottom, formFactor }) => __keyboard(keyboard, bottom, formFactor),
            { keyboard, bottom, formFactor },
          );
          const expected = !android && keyboard === 0 ? bottom : 0;
          await panel.locator(`html[style*="--oc-inset-bottom: ${expected}px"]`).waitFor();
          assert.equal(
            await footer.evaluate((node) =>
              Number.parseFloat(getComputedStyle(node).paddingBottom),
            ),
            12 + expected,
          );
          assert.equal(
            await retained.evaluate((node) => node.isConnected && node === document.activeElement),
            true,
          );
          assert.equal(await scroll.evaluate((node) => node.scrollTop), position);
          assert.equal(
            await page.evaluate(
              () =>
                __requests.filter((item) => ["/changes", "/summaries"].includes(item.path)).length,
            ),
            reads,
          );
        }
        if (!android) continue;
        for (const [surface, factor, expected] of [
          ["page", formFactor, 34],
          ["panel", "desktop", 34],
          ["panel", formFactor, 0],
        ]) {
          await page.evaluate(
            ({ surface, factor }) => {
              __keyboard(0, 34, factor);
              __surface(surface);
            },
            { surface, factor },
          );
          await panel.locator(`html[style*="--oc-inset-bottom: ${expected}px"]`).waitFor();
          assert.equal(
            await footer.evaluate((node) =>
              Number.parseFloat(getComputedStyle(node).paddingBottom),
            ),
            12 + expected,
          );
          assert.equal(await scroll.evaluate((node) => node.scrollTop), position);
          assert.equal(
            await retained.evaluate((node) => node.isConnected && node === document.activeElement),
            true,
          );
          assert.equal(
            await page.evaluate(
              () =>
                __requests.filter((item) => ["/changes", "/summaries"].includes(item.path)).length,
            ),
            reads,
          );
        }
      }
      await page.close();
    });
  });
}

// Prose links are not standalone controls. Collapsed Add label fields are revealed by their box.
async function smallTouchTargets() {
  // A touch page whose emulation was dropped restores it before measuring (see keepTouchEmulation).
  if (navigator.maxTouchPoints === 0 && typeof window.__restoreTouchEmulation === "function")
    await window.__restoreTouchEmulation();
  const selector =
    'button,a[href],input:not([type=hidden]),textarea,select,summary,[role="button"],[role="tab"],[role="switch"],[role="menuitem"],[role="option"],[role="checkbox"],[tabindex]:not([tabindex="-1"])';
  const modal = document.querySelector("dialog:modal");
  return [...(modal ?? document).querySelectorAll(selector)]
    .filter(
      (node) =>
        !node.closest(".document-content p, .document-content li, .document-content td") &&
        node.checkVisibility({ visibilityProperty: true, opacityProperty: true }),
    )
    .flatMap((node) => {
      const field = node.closest(".metadata-label-box > .oc-sdk-field");
      if (field && field.getBoundingClientRect().height === 0) return [];
      let { left, top, right, bottom } = node.getBoundingClientRect();
      // Reachable scrolling content is not permanently clipped. Hidden/clip ancestors are.
      for (let box = node.parentElement; box; box = box.parentElement) {
        const { overflowX, overflowY } = getComputedStyle(box);
        if ([overflowX, overflowY].some((value) => value === "auto" || value === "scroll")) break;
        const clip = box.getBoundingClientRect();
        if (["hidden", "clip"].includes(overflowX)) {
          left = Math.max(left, clip.left);
          right = Math.min(right, clip.right);
        }
        if (["hidden", "clip"].includes(overflowY)) {
          top = Math.max(top, clip.top);
          bottom = Math.min(bottom, clip.bottom);
        }
      }
      const width = Math.max(0, right - left),
        height = Math.max(0, bottom - top);
      const strip =
        node.matches(".card-main") && node.closest('.board-shell[data-presentation="list"]')
          ? node.closest(".change-card")?.querySelector(".card-actions")
          : null;
      const yieldingName =
        strip && getComputedStyle(strip).getPropertyValue("--constrained-actions").trim() === "1";
      // Only constrained List names yield their width floor; their height and every action stay native.
      if ((width >= 43.5 || yieldingName) && height >= 43.5) return [];
      const name =
        node.getAttribute("aria-label") ||
        node.textContent.trim().slice(0, 30) ||
        node.getAttribute("placeholder") ||
        node.className;
      return [`${node.tagName.toLowerCase()} "${name}" ${Math.round(width)}x${Math.round(height)}`];
    });
}

test("coarse pointers give every visible control in the main views and dialogues a 44px touch target", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    const small = {};
    const sweep = async (view) => {
      await panel.locator("html").evaluate(async () => {
        await Promise.all(
          document
            .getAnimations()
            .filter((animation) => animation.effect.getTiming().iterations !== Infinity)
            .map((animation) => animation.finished.catch(() => {})),
        );
      });
      const found = await panel.locator("html").evaluate(smallTouchTargets);
      if (found.length) small[view] = found;
    };
    await page.goto(`${url}?workflow-links`);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __areas("first-change", ["alpha", "beta"]);
      __archived([
        { id: "2026-01-01-old", goal: "Old", affectedAreas: [], completedTasks: 1, totalTasks: 1 },
      ]);
      __addChanges([{ id: "done-change", goal: "Done", completedTasks: 2, totalTasks: 2 }]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator(".area-label").first().waitFor();
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(() => __requests.some((item) => item.path === "session-link"));
    await page.evaluate(() =>
      __sessions([
        {
          id: "touch-activity",
          title: "Working",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "running",
          outcome: null,
          items: [__requests.find((item) => item.path === "session-link").body],
        },
      ]),
    );
    await panel.getByRole("button", { name: "Running: Working", exact: true }).waitFor();
    await sweep("board");
    await panel.getByRole("searchbox", { name: "Search changes" }).fill("change");
    await sweep("board-search");
    await panel.getByRole("searchbox", { name: "Search changes" }).fill("");
    assert.equal(await panel.locator(".change-card .primary-more:visible").count(), 3);
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Run Apply in", exact: true })
      .click();
    await popover.getByRole("menuitem").first().waitFor();
    await sweep("board-menu");
    await page.keyboard.press("Escape");
    for (const [name, view] of [
      ["New change", "create"],
      ["Archive all", "archive-all"],
      ["Settings", "settings"],
    ]) {
      await panel.getByRole("button", { name, exact: true }).click();
      await panel.locator("dialog[open]").waitFor();
      await sweep(view);
      await page.keyboard.press("Escape");
    }
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByText("First version of proposal").waitFor();
    await sweep("detail");
    await panel.getByRole("tab", { name: /^Specs/ }).click();
    await panel.locator("summary").filter({ hasText: "specs/1.md" }).click();
    await panel.getByText("Content of specs/1.md").waitFor();
    await sweep("detail-specs");
    await panel.getByRole("tab", { name: /^Tasks/ }).click();
    await sweep("detail-tasks");
    await panel.locator(".view-footer .workflow-destination").last().click();
    await popover.getByRole("menuitem").first().waitFor();
    await sweep("detail-menu");
    await page.keyboard.press("Escape");
    await panel.getByRole("button", { name: "Delete change", exact: true }).click();
    await panel.locator("dialog[open]").waitFor();
    await sweep("delete");
    await page.keyboard.press("Escape");
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "done-change", exact: true }).click();
    await panel.getByRole("button", { name: "Archive", exact: true }).waitFor();
    await sweep("done-detail");
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: /^Archived/ }).click();
    await sweep("board-archived-open");
    await panel.getByRole("button", { name: "2026-01-01-old", exact: true }).click();
    await panel.getByRole("button", { name: "Back to changes" }).waitFor();
    await sweep("archived-detail");
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await panel.getByRole("tab", { name: "Config" }).waitFor();
    await sweep("project");
    await panel.getByRole("tab", { name: /^Specs/ }).click();
    await panel.locator(".project-page summary").filter({ hasText: "search" }).click();
    await panel.getByText("Project requirements").first().waitFor();
    await sweep("project-specs");
    assert.deepEqual(small, {});
    await page.close();
  });
});

test("coarse narrow typography retains targets, split joins, scrolling tabs and document ends", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByText("First version of proposal").waitFor();
    const more = panel.locator(".detail-footer").getByRole("button", { name: "More", exact: true });
    const retained = await more.elementHandle();
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const fontSize of [14, 16, 20]) {
        await page.evaluate((size) => __fontSize(`${size}px`), fontSize);
        await panel.locator(`html[style*="font-size: ${fontSize}px"]`).waitFor();
        await more.focus();
        assert.deepEqual(
          await panel.locator("html").evaluate(smallTouchTargets),
          [],
          `${width}/${fontSize}`,
        );
        assert.equal(
          await retained.evaluate((node) => node.isConnected && node === document.activeElement),
          true,
        );
        assert.equal(
          await panel.locator("html").evaluate((node) => node.scrollWidth <= node.clientWidth),
          true,
        );
        assert.equal(
          await panel.locator(".detail-footer").evaluate((node) =>
            [...node.querySelectorAll(".workflow-button")].every((group) => {
              const [main, arrow] = group.querySelectorAll("button");
              return (
                Math.abs(main.getBoundingClientRect().right - arrow.getBoundingClientRect().left) <
                1
              );
            }),
          ),
          true,
        );
        const tabs = panel.getByRole("tab");
        for (const tab of await tabs.all()) {
          await tab.click();
          assert.equal(await tab.getAttribute("aria-selected"), "true");
          await tab.evaluate((node) =>
            node.scrollIntoView({ block: "nearest", inline: "nearest" }),
          );
          assert.equal(
            await tab.evaluate((node) => {
              const rect = node.getBoundingClientRect(),
                parent = node.parentElement.getBoundingClientRect();
              return rect.left >= parent.left - 1 && rect.right <= parent.right + 1;
            }),
            true,
          );
        }
        await panel.getByRole("tab", { name: /^Specs/ }).click();
        const summary = panel.locator("summary").filter({ hasText: "specs/1.md" });
        if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
        await panel.getByText("Content of specs/1.md").waitFor();
        await summary.focus();
        assert.deepEqual(await panel.locator("html").evaluate(smallTouchTargets), []);
        await panel.locator(".detail .view-scroll").evaluate((node) => {
          node.scrollTop = node.scrollHeight;
        });
        assert.equal(
          await panel
            .getByText("Content of specs/1.md")
            .evaluate(
              (node) =>
                node.getBoundingClientRect().bottom <=
                document.querySelector(".detail-footer").getBoundingClientRect().top + 1,
            ),
          true,
        );
        await panel.getByRole("tab", { name: /^Proposal/ }).click();
      }
    }
    await panel.getByRole("button", { name: "Back to changes" }).click();
    for (const view of ["board", "project"]) {
      if (view === "project") {
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await panel.getByRole("tab", { name: "Config", exact: true }).waitFor();
      }
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 844 });
        for (const fontSize of [14, 16, 20]) {
          await page.evaluate((size) => __fontSize(`${size}px`), fontSize);
          await panel.locator(`html[style*="font-size: ${fontSize}px"]`).waitFor();
          assert.deepEqual(
            await panel.locator("html").evaluate(smallTouchTargets),
            [],
            `${view}/${width}/${fontSize}`,
          );
          assert.equal(
            await panel.locator("html").evaluate((node) => node.scrollWidth <= node.clientWidth),
            true,
          );
          if (view === "project") {
            await panel.getByRole("tab", { name: /^Specs/ }).click();
            const summary = panel.locator(".project-page summary").filter({ hasText: "search" });
            if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
            await panel.getByText("Project requirements").first().waitFor();
            assert.deepEqual(await panel.locator("html").evaluate(smallTouchTargets), []);
            await panel.locator(".project-page .view-scroll").evaluate((node) => {
              node.scrollTop = node.scrollHeight;
            });
            assert.equal(
              await panel
                .getByText("Project requirements")
                .first()
                .evaluate(
                  (node) =>
                    node.getBoundingClientRect().bottom <=
                    document.querySelector(".project-page .view-footer").getBoundingClientRect()
                      .top +
                      1,
                ),
              true,
            );
            await panel.getByRole("tab", { name: "Config", exact: true }).click();
          }
        }
      }
    }
    await page.close();
  });
});

for (const [name, steps, expected] of [
  [
    "full height",
    [
      [0, 390, 844],
      [336, 390, 844],
    ],
    336,
  ],
  [
    "report before resize",
    [
      [0, 390, 844],
      [336, 390, 844],
      [336, 390, 508],
    ],
    0,
  ],
  [
    "resize before report",
    [
      [0, 390, 844],
      [0, 390, 508],
      [336, 390, 508],
    ],
    0,
  ],
  [
    "partial shrink",
    [
      [0, 390, 844],
      [336, 390, 744],
    ],
    236,
  ],
  [
    "smaller closed frame",
    [
      [0, 390, 844],
      [0, 390, 794],
      [336, 390, 794],
    ],
    336,
  ],
  [
    "width change",
    [
      [0, 390, 844],
      [200, 844, 300],
    ],
    200,
  ],
  ["unknown closed size", [[336, 390, 508]], 336],
  [
    "absent report",
    [
      [0, 390, 844],
      [undefined, 390, 508],
    ],
    0,
  ],
]) {
  test(`keyboard layout: ${name}`, () => {
    let closed = { tallest: null, latest: null };
    let keyboard;
    for (const [reported, width, height] of steps)
      ({ closed, keyboard } = deviceLayout(
        reported === undefined
          ? undefined
          : { keyboard: reported, insets: { top: 0, right: 0, bottom: 0, left: 0 } },
        { width, height },
        closed,
      ));
    assert.equal(keyboard, expected);
  });
}

test("keyboard full-height dialogue keeps actions above the visible boundary", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __keyboard(0));
    await panel.getByRole("button", { name: "New change", exact: true }).click();
    const dialog = panel.getByRole("dialog", { name: "New change" });
    await dialog.getByLabel("Change name", { exact: true }).fill("keyboard-draft");
    await page.evaluate(() => __keyboard(336));
    await page.waitForFunction(
      () => {
        const frame = document.querySelector("iframe").contentDocument;
        return frame.querySelector("dialog[open]").getBoundingClientRect().bottom <= 508;
      },
      undefined,
      { timeout: 2000 },
    );
    for (const name of ["Create", "Cancel"]) {
      const button = dialog.getByRole("button", { name, exact: true });
      await button.scrollIntoViewIfNeeded();
      const box = await button.boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= 508);
    }
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
      0,
    );
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await dialog.waitFor({ state: "hidden" });
  });
});

for (const order of ["report before resize", "resize before report", "partial shrink"]) {
  test(`keyboard browser ordering: ${order}`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => __keyboard(0));
      await panel.getByRole("button", { name: "New change", exact: true }).click();
      const dialog = panel.getByRole("dialog");
      const originalHeight = (await dialog.boundingBox()).height;
      if (order !== "resize before report") {
        await page.evaluate(() => __keyboard(336));
        await page.waitForFunction(
          () =>
            document
              .querySelector("iframe")
              .contentDocument.documentElement.style.getPropertyValue("--oc-keyboard") === "336px",
        );
      }
      const height = order === "partial shrink" ? 744 : 508;
      await page.evaluate((height) => {
        document.querySelector("iframe").style.height = `${height}px`;
        const frame = document.querySelector("iframe").contentWindow;
        return new Promise((done) =>
          frame.requestAnimationFrame(() => frame.requestAnimationFrame(done)),
        );
      }, height);
      if (order === "resize before report") await page.evaluate(() => __keyboard(336));
      const expected = order === "partial shrink" ? "236px" : "0px";
      await page.waitForFunction(
        (expected) =>
          document
            .querySelector("iframe")
            .contentDocument.documentElement.style.getPropertyValue("--oc-keyboard") === expected,
        expected,
        { timeout: 2000 },
      );
      const box = await dialog.boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= 508);
      assert.ok(Math.abs(box.height - originalHeight) < 1);
    });
  });
}

test("keyboard lifecycle preserves drafts and ordinary layout without a report", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "New change", exact: true }).click();
    const dialog = panel.getByRole("dialog");
    const ordinary = await dialog.boundingBox();
    await dialog.getByLabel("Change name", { exact: true }).fill("retained-draft");
    await dialog.getByLabel("Goal", { exact: true }).fill("Retained goal");
    await page.evaluate(() => __keyboard(336));
    await page.waitForFunction(
      () =>
        document
          .querySelector("iframe")
          .contentDocument.documentElement.style.getPropertyValue("--oc-keyboard") === "336px",
    );
    for (const keyboard of [0, 336, null]) {
      await page.evaluate((keyboard) => __keyboard(keyboard), keyboard);
      await page.waitForFunction(
        (expected) =>
          document
            .querySelector("iframe")
            .contentDocument.documentElement.style.getPropertyValue("--oc-keyboard") === expected,
        `${keyboard ?? 0}px`,
      );
    }
    assert.deepEqual(await dialog.boundingBox(), ordinary);
    assert.equal(
      await dialog.getByLabel("Change name", { exact: true }).inputValue(),
      "retained-draft",
    );
    assert.equal(await dialog.getByLabel("Goal", { exact: true }).inputValue(), "Retained goal");
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
      0,
    );
    await dialog.press("Escape");
    await dialog.waitFor({ state: "hidden" });
  });
});

test("keyboard unknown baseline scrolls and pagehide releases the layout listener", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 508 } });
    await page.goto(url + "?hold-ready");
    await page.waitForFunction(() => typeof __releaseReady === "function");
    await page.evaluate(() => {
      __keyboard(336);
      __releaseReady();
    });
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change", exact: true }).click();
    const dialog = panel.getByRole("dialog");
    await page.waitForFunction(
      () =>
        document
          .querySelector("iframe")
          .contentDocument.documentElement.style.getPropertyValue("--oc-keyboard") === "336px",
    );
    const geometry = await dialog.evaluate((node) => ({
      bottom: node.getBoundingClientRect().bottom,
      overflow: getComputedStyle(node).overflowY,
      scrolls: node.scrollHeight > node.clientHeight,
    }));
    assert.ok(geometry.bottom <= 172);
    assert.equal(geometry.overflow, "auto");
    assert.equal(geometry.scrolls, true);
    for (const name of ["Create", "Cancel"]) {
      const button = dialog.getByRole("button", { name, exact: true });
      await button.scrollIntoViewIfNeeded();
      const box = await button.boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= 172);
    }
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      frame.dispatchEvent(new Event("pagehide"));
      frame.document.documentElement.style.setProperty("--oc-keyboard", "17px");
      frame.dispatchEvent(new Event("resize"));
    });
    assert.equal(
      await panel.locator("html").evaluate((node) => node.style.getPropertyValue("--oc-keyboard")),
      "17px",
    );
  });
});

// Native macOS Chromium can drop Playwright's hasTouch emulation partway through a page: both frames
// then report maxTouchPoints 0 and a fine pointer, and touch styling no longer applies. Reapplying
// it on the same target restores the same elements without a resize or CSS change, so touch pages
// restore the emulated device as soon as the pointer query reports the loss. The session is never
// detached, because detaching a session that set touch emulation resets it for the whole page.
async function keepTouchEmulation(page) {
  const session = await page.context().newCDPSession(page);
  await page.exposeBinding("__restoreTouchEmulation", async () => {
    await session.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    console.warn("Restored touch emulation that the browser dropped");
  });
  await page.addInitScript(() => {
    if (window !== window.top) return;
    const coarse = matchMedia("(pointer: coarse)");
    coarse.addEventListener("change", () => {
      if (!coarse.matches) window.__restoreTouchEmulation();
    });
  });
}

const filteringCandidate = await build({
  entryPoints: ["src/panel.ts"],
  bundle: true,
  format: "iife",
  platform: "browser",
  write: false,
  plugins: [
    {
      name: "filtering-candidate",
      setup(build) {
        build.onLoad({ filter: /release-features\.json$/ }, () => ({
          contents: JSON.stringify({ ...releaseFeatures, boardFiltering: true }),
          loader: "json",
        }));
      },
    },
  ],
});

async function withPanel(run, filtering = false) {
  const [html, js] = await Promise.all([
    readFile(new URL("../panel/index.html", import.meta.url)),
    readFile(new URL("../panel/main.js", import.meta.url)),
  ]);
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, "http://127.0.0.1").pathname;
    if (path === "/") {
      response.setHeader("content-type", "text/html");
      response.end(hostHtml(new URL(request.url, "http://localhost").searchParams.has("status")));
    } else if (path === "/panel/index.html") {
      response.setHeader("content-type", "text/html");
      response.end(html);
    } else if (path === "/panel/main.js") {
      response.setHeader("content-type", "text/javascript");
      response.end(filtering ? filteringCandidate.outputFiles[0].text : js);
    } else if (path === "/panel/status.html" || path === "/panel/status.js") {
      response.setHeader("content-type", path.endsWith(".html") ? "text/html" : "text/javascript");
      try {
        response.end(await readFile(new URL(".." + path, import.meta.url)));
      } catch {
        response.statusCode = 404;
        response.end();
      }
    } else {
      response.statusCode = 404;
      response.end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  let browser;
  const pageErrors = [];
  try {
    browser = await launchLoopbackBrowser(browserType);
    await run(
      {
        newPage: async (...args) => {
          const page = await browser.newPage(...args);
          page.on("pageerror", (error) => pageErrors.push(error.message));
          if (args[0]?.hasTouch && browserName === "chromium") await keepTouchEmulation(page);
          return page;
        },
      },
      `http://127.0.0.1:${server.address().port}`,
    );
    if (pageErrors.length) throw new Error(`Browser page error: ${pageErrors.join("; ")}`);
  } finally {
    const cleanup = await Promise.allSettled([
      ...(browser ? [browser.close()] : []),
      new Promise((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      ),
    ]);
    const failures = cleanup.filter((result) => result.status === "rejected");
    if (failures.length) throw new AggregateError(failures.map((result) => result.reason));
  }
}

const manifestPath = fileURLToPath(new URL("../package.json", import.meta.url));

test("inline label filter searches the full loaded catalogue with no service or popover requests", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __areas(
        "first-change",
        Array.from({ length: 180 }, (_, i) => `common-${i}-${"x".repeat(100)}`),
      );
      __areas("second-change", ["z-last-label"]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    await page.evaluate(() => __device("fine", "desktop", { popovers: false }));
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    const input = picker.getByRole("textbox", { name: "Search labels", exact: true });
    const last = picker.getByRole("button", { name: "z-last-label", exact: true });
    const counts = () => page.evaluate(() => [__requests.length, __menuRequests.length]);
    const before = await counts();
    await trigger.click();
    assert.equal(await picker.locator(".metadata-suggestions button").count(), 181);
    await input.fill("Z-LAST");
    assert.equal(await picker.locator(".metadata-suggestions button").count(), 1);
    await last.click();
    await trigger.and(panel.locator('[aria-description="Contains, 1 label selected"]')).waitFor();
    await panel
      .getByRole("button", { name: "first-change", exact: true })
      .waitFor({ state: "hidden" });
    await input.press("Escape");
    await trigger.and(panel.locator('[aria-expanded="false"]')).waitFor();
    await trigger.click();
    await picker.getByRole("button", { name: "Remove z-last-label", exact: true }).waitFor();
    assert.equal(await trigger.innerText(), "1");
    assert.deepEqual(await counts(), before);
  }, true);
});

test("inline label draft survives internal focus, saves once on blur and discards on context change", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const editor = panel.locator(".detail-metadata .label-selector");
    const input = editor.getByRole("textbox", { name: "Add label", exact: true });
    const goal = panel.getByRole("textbox", { name: "Goal", exact: true });
    const select = (change) => panel.getByRole("button", { name: change, exact: true }).click();
    const writes = () =>
      page.evaluate(() =>
        __requests
          .filter(({ path }) => path === "/metadata")
          .map(({ body }) => [body.change, body.value]),
      );
    await page.evaluate(() => __device("fine", "desktop", { popovers: false }));
    await select("first-change");
    await input.fill("stale");
    await input.press("Enter");
    await editor.getByRole("button", { name: "Remove stale", exact: true }).focus();
    assert.deepEqual(await writes(), []);
    const originalDirectory = await page.evaluate(() => ready.directory);
    await page.evaluate(() => __directory("/tmp/replacement"));
    await editor.waitFor({ state: "hidden" });
    await page.evaluate((directory) => __directory(directory), originalDirectory);
    await select("second-change");
    await input.fill("saved");
    await input.press("Enter");
    await editor.getByRole("button", { name: "Remove saved", exact: true }).focus();
    assert.deepEqual(await writes(), []);
    await page.evaluate(() => __holdMetadata());
    await goal.focus();
    await editor.locator("input:disabled").waitFor();
    assert.equal(await goal.evaluate((node) => node === document.activeElement), true);
    await input.evaluate((node) => node.focus());
    assert.equal(await goal.evaluate((node) => node === document.activeElement), true);
    assert.deepEqual(await writes(), [["second-change", ["saved"]]]);
    await page.evaluate(() => __releaseMetadata());
    await editor.locator("input:enabled").waitFor();
    await editor.getByRole("button", { name: "Remove saved", exact: true }).waitFor();
    assert.deepEqual(await writes(), [["second-change", ["saved"]]]);
    assert.equal(await page.locator("#action-popover").count(), 0);
  }, true);
});

test("board filtering picker keeps repeated pointer and keyboard selections inside its boundary", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({
        viewport: { width: hasTouch ? 360 : 1000, height: 800 },
        hasTouch,
      });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => {
        __areas("first-change", ["bug", "1.5.0", "literal <img src=x>"]);
        __areas("second-change", ["maintenance"]);
      });
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
      const boardSearch = panel.getByRole("searchbox", { name: "Search changes", exact: true });
      await boardSearch.fill("change");
      const trigger = panel.getByRole("button", { name: "Labels", exact: true });
      assert.equal(await trigger.count(), 1);
      await trigger.click();
      const picker = panel.getByRole("region", { name: "Label filter", exact: true });
      const input = picker.getByRole("textbox", { name: "Search labels", exact: true });
      const condition = picker.getByRole("button", { name: "Label condition", exact: true });
      assert.equal(await trigger.evaluate((node) => node === document.activeElement), true);
      const reads = await page.evaluate(() => __requests.length);
      const bug = picker.getByRole("button", { name: "bug", exact: true });
      if (hasTouch) await bug.tap();
      else await bug.click();
      assert.equal(await input.evaluate((node) => node === document.activeElement), false);
      assert.equal(await trigger.evaluate((node) => node === document.activeElement), true);
      await picker.getByRole("button", { name: "1.5.0", exact: true }).focus();
      await page.keyboard.press("Enter");
      assert.equal(await picker.isVisible(), true);
      assert.equal(await condition.evaluate((node) => node === document.activeElement), true);
      await picker.getByRole("button", { name: "maintenance", exact: true }).focus();
      await page.keyboard.press("Space");
      assert.equal(await picker.isVisible(), true);
      assert.equal(await condition.evaluate((n) => document.activeElement === n), true);
      assert.deepEqual(await picker.locator(".metadata-chips button").allTextContents(), [
        "bug ×",
        "1.5.0 ×",
        "maintenance ×",
      ]);
      await picker.getByRole("button", { name: "Remove bug", exact: true }).click();
      assert.equal(await picker.isVisible(), true);
      assert.equal(await condition.evaluate((n) => document.activeElement === n), true);
      await picker.getByRole("button", { name: "Remove maintenance", exact: true }).focus();
      await page.keyboard.press("Space");
      assert.equal(await picker.isVisible(), true);
      assert.equal(await condition.evaluate((n) => document.activeElement === n), true);
      await picker.getByRole("button", { name: "maintenance", exact: true }).click();
      await input.fill("LITERAL");
      assert.equal(await picker.locator(".metadata-suggestions button").count(), 1);
      const literal = picker.getByRole("button", { name: "literal <img src=x>", exact: true });
      if (hasTouch) await literal.tap();
      else await literal.click();
      assert.equal(await input.evaluate((node) => node === document.activeElement), true);
      assert.equal(await input.inputValue(), "");
      await input.fill("bug");
      await input.press("Enter");
      assert.equal(await input.evaluate((node) => node === document.activeElement), true);
      assert.equal(await input.inputValue(), "");
      await picker.getByRole("button", { name: "Remove bug", exact: true }).focus();
      await page.keyboard.press("Enter");
      assert.equal(await condition.evaluate((node) => node === document.activeElement), true);
      assert.equal(await picker.locator("img").count(), 0);
      if (process.env.OPENSPEC_FILTER_SCREENSHOTS) {
        await page.screenshot({
          path: `/tmp/opencode/filtering-${browserName}-dark-wide.png`,
          fullPage: true,
        });
      }
      await input.fill("unknown");
      await picker.getByText("No matching labels", { exact: true }).waitFor();
      await input.press("Enter");
      assert.equal(await picker.locator(".metadata-chips button").count(), 3);
      await condition.click();
      await panel.getByRole("option", { name: "Is empty", exact: true }).waitFor();
      await page.keyboard.press("Escape");
      assert.equal(await picker.isVisible(), true, "inner Escape closes only the condition menu");
      assert.equal(await condition.getAttribute("aria-expanded"), "false");
      await condition.click();
      await panel.getByRole("option", { name: "Is empty", exact: true }).click();
      assert.equal(await input.isVisible(), false);
      if (process.env.OPENSPEC_FILTER_SCREENSHOTS) {
        await page.screenshot({
          path: `/tmp/opencode/filtering-${browserName}-empty-wide.png`,
          fullPage: true,
        });
      }
      await condition.click();
      await panel.getByRole("option", { name: "Contains", exact: true }).click();
      assert.equal(await picker.locator(".metadata-chips button").count(), 3);
      assert.equal(await input.inputValue(), "unknown");
      assert.equal(await picker.locator('input[type="checkbox"], [role="checkbox"]').count(), 0);
      assert.equal(
        await picker.getByRole("button", { name: /Done|Any|All|Generate|Add “/ }).count(),
        0,
      );
      await input.press("Escape");
      assert.equal(await trigger.evaluate((n) => document.activeElement === n), true);
      assert.equal(await picker.isVisible(), false);
      assert.match(await trigger.innerText(), /3/);
      await trigger.click();
      assert.equal(await input.inputValue(), "");
      await trigger.click();
      assert.equal(await picker.isVisible(), false);
      await trigger.click();
      const clear = picker.getByRole("button", { name: "Clear label filter", exact: true });
      await clear.click();
      assert.equal(await picker.isVisible(), true);
      assert.equal(await input.evaluate((node) => node === document.activeElement), false);
      assert.equal(await clear.evaluate((node) => node === document.activeElement), true);
      assert.equal(await picker.locator(".metadata-chips button").count(), 0);
      assert.equal(await condition.locator(".oc-sdk-trigger-value").innerText(), "Contains");
      assert.equal(await boardSearch.inputValue(), "change");
      await page.keyboard.press("Tab");
      await picker.waitFor({ state: "hidden" });
      assert.equal(await trigger.evaluate((n) => document.activeElement === n), false);
      await trigger.click();
      await panel.getByRole("searchbox", { name: "Search changes", exact: true }).focus();
      await picker.waitFor({ state: "hidden" });
      await trigger.click();
      await panel.getByRole("searchbox", { name: "Search changes", exact: true }).click();
      await picker.waitFor({ state: "hidden" });
      assert.equal(await page.evaluate(() => __requests.length), reads);
      await page.close();
    }
  }, true);
});

test("board filtering descriptions report applied conditions and singular or plural label counts", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() =>
      __areas("first-change", [
        "bug",
        "feature",
        ...Array.from({ length: 10 }, (_, i) => `label-${i}`),
      ]),
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    const initial = await trigger.boundingBox();
    await trigger.click();
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    const condition = picker.getByRole("button", { name: "Label condition", exact: true });
    await picker.getByRole("button", { name: "bug", exact: true }).click();
    const requests = await page.evaluate(() => __requests.length);
    const descriptions = [];
    for (const count of [1, 12]) {
      if (count === 12) {
        await picker.getByRole("button", { name: "feature", exact: true }).click();
        for (let i = 0; i < 10; i++)
          await picker.getByRole("button", { name: `label-${i}`, exact: true }).click();
      }
      for (const label of ["Contains", "Does not contain", "Is empty", "Is not empty"]) {
        await condition.click();
        await panel.getByRole("option", { name: label, exact: true }).click();
        const unary = label === "Is empty" || label === "Is not empty";
        descriptions.push([
          await trigger.getAttribute("aria-description"),
          await trigger.getAttribute("title"),
        ]);
        assert.equal(await trigger.innerText(), unary ? "•" : String(count));
        const badge = await trigger.evaluate((node) => {
          const button = node.getBoundingClientRect();
          const badge = node.querySelector(".oc-sdk-badge");
          const box = badge.getBoundingClientRect();
          return {
            tone: badge.dataset.tone,
            dx: (box.left + box.right) / 2 - button.right,
            dy: (box.top + box.bottom) / 2 - button.top,
          };
        });
        assert.equal(badge.tone, "primary");
        assert.ok(Math.abs(badge.dx) < 1 && Math.abs(badge.dy) < 1, JSON.stringify(badge));
        assert.deepEqual(await trigger.boundingBox(), initial);
        assert.equal(
          await trigger.locator(".label-filter-count").getAttribute("aria-hidden"),
          "true",
        );
        assert.equal(
          await trigger
            .locator(".label-filter-count")
            .evaluate((node) => getComputedStyle(node).pointerEvents),
          "none",
        );
        assert.equal(
          await picker.getByRole("textbox", { name: "Search labels", exact: true }).isVisible(),
          !unary,
        );
        assert.deepEqual(
          await panel.locator(".change-card:visible .card-title-text").allTextContents(),
          [label === "Does not contain" || label === "Is empty" ? "second-change" : "first-change"],
        );
      }
      await condition.click();
      await panel.getByRole("option", { name: "Contains", exact: true }).click();
      assert.deepEqual(
        await picker.locator(".metadata-chips button").allTextContents(),
        count === 1
          ? ["bug ×"]
          : ["bug ×", "feature ×", ...Array.from({ length: 10 }, (_, i) => `label-${i} ×`)],
      );
    }
    assert.deepEqual(
      descriptions,
      [1, 12].flatMap((count) =>
        ["Contains", "Does not contain", "Is empty", "Is not empty"].map((label) => {
          const text =
            label === "Is empty" || label === "Is not empty"
              ? label
              : `${label}, ${count} ${count === 1 ? "label" : "labels"} selected`;
          return [text, `Labels: ${text}`];
        }),
      ),
    );
    assert.equal(await page.evaluate(() => __requests.length), requests);
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await page.setViewportSize({ width: 311, height: 844 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "311x844");
    for (const size of [14, 20]) {
      for (const mode of ["light", "dark"]) {
        await page.evaluate(
          ([size, mode]) => {
            __theme(mode);
            __fontSize(`${size}px`);
          },
          [size, mode],
        );
        await panel
          .locator(`html[data-oc-theme="${mode}"][style*="font-size: ${size}px"]`)
          .waitFor();
        const before = await panel
          .locator(".toolbar")
          .evaluate((node) =>
            [...node.querySelectorAll("input,button")]
              .filter((n) => n.getClientRects().length && !n.closest(".label-filter-dropdown"))
              .map((n) => n.getBoundingClientRect().toJSON()),
          );
        const geometry = await trigger.evaluate((node) => {
          const trigger = node.getBoundingClientRect(),
            badge = node.querySelector(".oc-sdk-badge").getBoundingClientRect();
          const neighbour = node
            .closest(".toolbar")
            .querySelector(".toolbar-overflow button path")
            .getBoundingClientRect();
          return {
            dx: (badge.left + badge.right) / 2 - trigger.right,
            dy: (badge.top + badge.bottom) / 2 - trigger.top,
            clear:
              badge.right <= neighbour.left ||
              badge.bottom <= neighbour.top ||
              badge.left >= neighbour.right ||
              badge.top >= neighbour.bottom,
            badge: badge.toJSON(),
            neighbour: neighbour.toJSON(),
            fits: badge.left >= 0 && badge.right <= innerWidth,
            overflow: document.documentElement.scrollWidth > innerWidth,
          };
        });
        assert.ok(
          Math.abs(geometry.dx) < 1 &&
            Math.abs(geometry.dy) < 1 &&
            geometry.clear &&
            geometry.fits &&
            !geometry.overflow,
          JSON.stringify(geometry),
        );
        await picker.getByRole("button", { name: "Clear label filter", exact: true }).click();
        assert.equal(await trigger.locator(".label-filter-count").isVisible(), false);
        const after = await panel
          .locator(".toolbar")
          .evaluate((node) =>
            [...node.querySelectorAll("input,button")]
              .filter((n) => n.getClientRects().length && !n.closest(".label-filter-dropdown"))
              .map((n) => n.getBoundingClientRect().toJSON()),
          );
        assert.deepEqual(after, before);
        await picker.getByRole("button", { name: "bug", exact: true }).click();
      }
    }
    await page.close();
  }, true);
});

test("board filtering keeps non-focusable inside clicks open and preserves outside destination focus", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __areas("first-change", ["bug", "feature"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    await trigger.click();
    const input = picker.getByRole("textbox", { name: "Search labels", exact: true });
    for (const [index, target] of [
      () => picker.click({ position: { x: 3, y: 3 } }),
      () => picker.locator(".label-filter-condition > span").first().click(),
      async () => {
        await picker.getByRole("button", { name: "bug", exact: true }).click();
        await picker.locator(".label-selector").click({ position: { x: 3, y: 3 } });
      },
      async () => {
        await input.fill("unknown");
        await picker.getByText("No matching labels", { exact: true }).click();
      },
    ].entries()) {
      await target();
      assert.equal(await picker.isVisible(), true);
      assert.equal(
        await (index === 3 ? input : trigger).evaluate((n) => document.activeElement === n),
        true,
      );
    }
    const search = panel.getByRole("searchbox", { name: "Search changes", exact: true });
    await search.click();
    assert.equal(await picker.isVisible(), false);
    assert.equal(await search.evaluate((n) => document.activeElement === n), true);
    await trigger.click();
    await picker.getByRole("button", { name: "Clear label filter", exact: true }).focus();
    await page.keyboard.press("Tab");
    await picker.waitFor({ state: "hidden" });
    assert.equal(await trigger.evaluate((n) => document.activeElement === n), false);
  }, true);
});

test("board filtering contains twenty selections without overlap at narrow and short viewport sizes", async () => {
  await withPanel(async (browser, url) => {
    for (const height of [700, 480, 360]) {
      const page = await browser.newPage({ viewport: { width: 320, height }, hasTouch: true });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() =>
        __areas(
          "first-change",
          Array.from({ length: 35 }, (_, i) => `label-${i}-long`),
        ),
      );
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
      const trigger = panel.getByRole("button", { name: "Labels", exact: true });
      await trigger.click();
      const picker = panel.getByRole("region", { name: "Label filter", exact: true });
      for (let i = 0; i < 20; i++)
        await picker.getByRole("button", { name: `label-${i}-long`, exact: true }).click();
      const geometry = await picker.evaluate((n) => {
        const chips = n.querySelector(".metadata-chips");
        const input = n.querySelector("input");
        const choices = n.querySelector(".metadata-suggestions");
        const clear = [...n.querySelectorAll("button")].find(
          (n) => n.textContent === "Clear label filter",
        );
        const chipButtons = [...chips.querySelectorAll("button")];
        return {
          top: n.getBoundingClientRect().top,
          bottom: n.getBoundingClientRect().bottom,
          height: innerHeight,
          overflowX: n.scrollWidth > n.clientWidth,
          chipOverflow:
            chips.scrollHeight > chips.clientHeight + 1 &&
            !["auto", "scroll"].includes(getComputedStyle(chips).overflowY),
          lastChipBottom: Math.max(...chipButtons.map((n) => n.getBoundingClientRect().bottom)),
          inputTop: input.getBoundingClientRect().top,
          inputBottom: input.getBoundingClientRect().bottom,
          choicesTop: choices.getBoundingClientRect().top,
          choicesBottom: choices.getBoundingClientRect().bottom,
          clearTop: clear.getBoundingClientRect().top,
        };
      });
      assert.equal(geometry.chipOverflow, false, JSON.stringify(geometry));
      assert.ok(geometry.lastChipBottom <= geometry.inputTop + 1, JSON.stringify(geometry));
      assert.ok(geometry.inputBottom <= geometry.choicesTop + 1, JSON.stringify(geometry));
      assert.ok(geometry.choicesBottom <= geometry.clearTop + 1, JSON.stringify(geometry));
      assert.ok(geometry.top >= 0 && geometry.bottom <= geometry.height, JSON.stringify(geometry));
      assert.equal(geometry.overflowX, false);
      assert.deepEqual(await picker.evaluate(smallTouchTargets), []);
      // Native input clientWidth differs across engines; the toolbar promises rendered bounds.
      const searchGeometry = await panel.locator(".toolbar").evaluate((node) => ({
        toolbar: node.clientWidth,
        gap: parseFloat(getComputedStyle(node).columnGap),
        search: node.querySelector(".board-search").getBoundingClientRect().width,
        input: node.querySelector("input").getBoundingClientRect().width,
        filter: node.querySelector(".board-label-filter").getBoundingClientRect().width,
        actions: node.querySelector(".toolbar-overflow").getBoundingClientRect().width,
      }));
      console.info(
        "Compact search geometry",
        JSON.stringify({ browserName, height, ...searchGeometry }),
      );
      assert.ok(
        Math.abs(
          searchGeometry.search -
            (searchGeometry.toolbar -
              searchGeometry.filter -
              searchGeometry.actions -
              2 * searchGeometry.gap),
        ) < 1,
        JSON.stringify(searchGeometry),
      );
      assert.ok(
        Math.abs(searchGeometry.input - searchGeometry.search) < 1,
        JSON.stringify(searchGeometry),
      );
      if (process.env.OPENSPEC_FILTER_SCREENSHOTS) {
        await picker.evaluate((n) => {
          n.scrollTop = 0;
        });
        await page.screenshot({
          path: `/tmp/opencode/filtering-many-${browserName}-320x${height}.png`,
        });
      }
      await picker.getByRole("button", { name: "Remove label-0-long", exact: true }).click();
      assert.equal(await picker.isVisible(), true);
      await picker.getByRole("textbox", { name: "Search labels", exact: true }).fill("unknown");
      await picker.getByRole("button", { name: "Clear label filter", exact: true }).click();
      assert.equal(await picker.locator(".metadata-chips button").count(), 0);
      const search = panel.getByRole("searchbox", { name: "Search changes", exact: true });
      await search.fill("first-change");
      assert.equal(await search.inputValue(), "first-change");
      assert.deepEqual(
        await panel.locator(".change-card:visible .card-title-text").allTextContents(),
        ["first-change"],
      );
      await page.close();
    }
  }, true);
});

test("board filtering matches exact loaded labels with search and preserves totals, archive scope and collapse preferences", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __areas("first-change", ["bug", "1.5.0"]);
      __areas("second-change", ["bugfix", "Feature"]);
      __addChanges([
        {
          id: "empty-change",
          goal: "No labels",
          affectedAreas: [],
          completedTasks: 0,
          totalTasks: 0,
        },
      ]);
      __stage("first-change", "complete");
      __archived([
        {
          id: "2026-01-01-old",
          goal: "Old",
          affectedAreas: ["archived-only", "bug"],
          completedTasks: 1,
          totalTasks: 1,
        },
      ]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).waitFor();
    const tally = await panel.locator(".board-tally").innerText();
    const saved = await page.evaluate(() => JSON.stringify(__stored()));
    const search = panel.getByRole("searchbox", { name: "Search changes", exact: true });
    await search.fill("second");
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    assert.equal(await trigger.count(), 1);
    await trigger.click();
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    assert.deepEqual(await picker.locator(".metadata-suggestions button").allTextContents(), [
      "1.5.0",
      "Feature",
      "archived-only",
      "bug",
      "bugfix",
    ]);
    const choiceSearch = picker.getByRole("textbox", { name: "Search labels", exact: true });
    await choiceSearch.fill("ARCH");
    assert.deepEqual(await picker.locator(".metadata-suggestions button").allTextContents(), [
      "archived-only",
    ]);
    assert.equal(await search.inputValue(), "second");
    await choiceSearch.fill("");
    const before = await page.evaluate(() => __requests.length);
    await picker.getByRole("button", { name: "bug", exact: true }).click();
    assert.equal(await panel.locator(".change-card:visible").count(), 0);
    assert.equal(
      (await panel.locator(".stage h2 button").allTextContents()).every((text) =>
        /\b0$/.test(text),
      ),
      true,
    );
    await search.fill("");
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["first-change", "2026-01-01-old"],
    );
    await trigger.click();
    await picker.getByRole("button", { name: "Feature", exact: true }).click();
    assert.equal(
      await panel.locator(".change-card:visible").count(),
      3,
      "Contains uses any exact selected label",
    );
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Does not contain", exact: true }).click();
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["empty-change"],
    );
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Is empty", exact: true }).click();
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["empty-change"],
    );
    assert.equal(
      await panel.getByRole("button", { name: "Archive all", exact: true }).isEnabled(),
      true,
    );
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Is not empty", exact: true }).click();
    assert.equal(await panel.locator(".change-card:visible").count(), 3);
    await search.fill("empty");
    await trigger.click();
    await picker.getByRole("button", { name: "Clear label filter", exact: true }).click();
    assert.equal(await search.inputValue(), "empty", "clearing labels retains Board search");
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["empty-change"],
    );
    await search.fill("");
    await trigger.click();
    assert.equal(
      await panel
        .getByRole("button", { name: "Archived 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    assert.equal(await panel.locator(".change-card:visible").count(), 3);
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Does not contain", exact: true }).click();
    assert.equal(
      await panel.locator(".change-card:visible").count(),
      3,
      "empty membership selection is inactive",
    );
    await picker.getByRole("button", { name: "archived-only", exact: true }).click();
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Contains", exact: true }).click();
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["2026-01-01-old"],
    );
    assert.equal(await panel.locator(".board-tally").innerText(), tally);
    assert.equal(await page.evaluate(() => JSON.stringify(__stored())), saved);
    assert.equal(
      await page.evaluate(() => __requests.length),
      before,
      "filtering performs no host/service/preference operations",
    );
    await panel.getByRole("button", { name: "Archive all", exact: true }).click();
    await panel.getByRole("button", { name: "Start archiving", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
    const request = await page.evaluate(
      () => __requests.find((r) => r.path === "start-session").body,
    );
    assert.match(request.text, /openspec-archive-change/);
    assert.doesNotMatch(request.text, /archived-only/);
  }, true);
});

test("board filtering and list view retain combined restrictions, disclosure and board-wide archive scope", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __areas("first-change", ["feature", "api"]);
      __areas("second-change", ["maintenance"]);
      __stage("first-change", "complete");
      __archived([
        {
          id: "2026-01-01-first-old",
          goal: "Old",
          affectedAreas: ["feature"],
          completedTasks: 1,
          totalTasks: 1,
        },
      ]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).waitFor();
    await panel.getByRole("button", { name: "Collapse all", exact: true }).click();
    await page.waitForFunction(() =>
      Object.keys(__stored()).some((key) => key.startsWith("collapse:")),
    );
    const stored = await page.evaluate(() => JSON.stringify(__stored()));
    const tally = await panel.locator(".board-tally").innerText();
    await panel.getByRole("searchbox").fill("first");
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    await trigger.click();
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    await picker.getByRole("button", { name: "feature", exact: true }).click();
    await trigger.locator(".label-filter-count").waitFor();
    await page.keyboard.press("Escape");
    await picker.waitFor({ state: "hidden" });
    const requests = await page.evaluate(
      () => __requests.filter((r) => r.path !== "resize").length,
    );
    const sections = await panel
      .locator(".stage h2 button")
      .evaluateAll((nodes) => nodes.map((n) => [n.textContent, n.getAttribute("aria-expanded")]));
    for (const label of ["List view", "Card view", "List view"]) {
      await panel.getByRole("button", { name: label, exact: true }).click();
      assert.equal(await panel.getByRole("searchbox").inputValue(), "first");
      assert.equal(await trigger.innerText(), "1");
      assert.deepEqual(
        await panel.locator(".change-card:visible .card-title-text").allTextContents(),
        ["first-change", "2026-01-01-first-old"],
      );
      assert.deepEqual(
        await panel
          .locator(".stage h2 button")
          .evaluateAll((nodes) =>
            nodes.map((n) => [n.textContent, n.getAttribute("aria-expanded")]),
          ),
        sections,
      );
      assert.equal(await panel.locator(".board-tally").innerText(), tally);
      assert.equal(await page.evaluate(() => JSON.stringify(__stored())), stored);
    }
    await page.waitForFunction(() => __deviceStored()["presentation:changes"] === "list");
    const extra = await page.evaluate(
      (start) => __requests.filter((r) => r.path !== "resize").slice(start),
      requests,
    );
    assert.equal(extra.length, 3);
    assert.ok(
      extra.every(
        (r) =>
          r.path === "storage" &&
          r.body.op === "set" &&
          r.body.key === "presentation:changes" &&
          r.body.scope === "device",
      ),
    );
    await panel.getByRole("searchbox").fill("second");
    assert.equal(await panel.locator(".change-card:visible").count(), 0);
    await panel.getByRole("button", { name: "Archive all", exact: true }).click();
    await panel.getByRole("button", { name: "Start archiving", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
    const request = await page.evaluate(
      () => __requests.find((r) => r.path === "start-session").body,
    );
    assert.match(request.text, /openspec-archive-change/);
    assert.doesNotMatch(request.text, /maintenance|feature|second/);
    await trigger.click();
    await picker.getByRole("button", { name: "Clear label filter", exact: true }).click();
    await trigger.locator(".label-filter-count").waitFor({ state: "hidden" });
    await panel.getByRole("searchbox").fill("");
    assert.equal(await panel.locator('.stage h2 button[aria-expanded="true"]').count(), 0);
    await page.close();
  });
});

test("board filtering keeps stale labels and failure reporting without inventing unlabelled cards", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __areas("first-change", ["retained"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    await page.evaluate(() => __failSummary());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel
      .getByText("first-change is stale; latest summary unavailable.", { exact: true })
      .waitFor();
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    assert.equal(await trigger.count(), 1);
    await trigger.click();
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    const before = await page.evaluate(() => __requests.length);
    await picker.getByRole("button", { name: "retained", exact: true }).click();
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["first-change"],
    );
    assert.equal(
      await panel
        .getByText("first-change is stale; latest summary unavailable.", { exact: true })
        .isVisible(),
      true,
    );
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Is empty", exact: true }).click();
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["second-change"],
    );
    assert.equal(await page.evaluate(() => __requests.length), before);
    await page.goto(`${url}/?fail-summary`);
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    await panel.getByRole("button", { name: "second-change", exact: true }).waitFor();
    await trigger.click();
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Is empty", exact: true }).click();
    assert.deepEqual(
      await panel.locator(".change-card:visible .card-title-text").allTextContents(),
      ["second-change"],
    );
    assert.equal(
      await page.evaluate(() =>
        __requests.some(
          (r) => r.path === "toast" && r.body.message.includes("first-change could not be read"),
        ),
      ),
      true,
    );
  }, true);
});

test("board filtering retains same-context state but resets replaced contexts and reopening without storage", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "List view", exact: true }).click();
    await page.evaluate(() => __areas("first-change", ["bug"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    assert.equal(await trigger.count(), 1);
    await trigger.click();
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    await picker.getByRole("button", { name: "bug", exact: true }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    assert.equal(await picker.isVisible(), false);
    assert.match(await trigger.innerText(), /1/);
    await trigger.click();
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Does not contain", exact: true }).click();
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    assert.equal(await picker.isVisible(), false);
    assert.match(await trigger.innerText(), /1/);
    await trigger.click();
    assert.match(
      await picker.getByRole("button", { name: "Label condition", exact: true }).innerText(),
      /Does not contain/,
    );
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Contains", exact: true }).click();
    await page.evaluate(() => __areas("first-change", []));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    assert.equal(await panel.locator(".change-card:visible").count(), 0);
    await trigger.click();
    await picker.getByRole("button", { name: "Remove bug", exact: true }).click();
    assert.equal(await panel.locator(".change-card:visible").count(), 2);
    for (const replacement of ["planning", "root", "directory"]) {
      await picker.getByRole("button", { name: "Label condition", exact: true }).click();
      await panel.getByRole("option", { name: "Is empty", exact: true }).click();
      await page.evaluate((replacement) => {
        if (replacement === "planning") __planning("replacement-planning");
        else if (replacement === "root") __root("/replacement-root");
        else __directory("/replacement-project");
      }, replacement);
      if (replacement !== "directory")
        await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
      await picker.waitFor({ state: "hidden" });
      assert.equal(await panel.locator(".board-shell").getAttribute("data-presentation"), "list");
      assert.equal(await trigger.getAttribute("aria-description"), "Contains, 0 labels selected");
      assert.equal(await trigger.locator(".label-filter-count:visible").count(), 0);
      await trigger.click();
    }
    await picker.getByRole("button", { name: "Label condition", exact: true }).click();
    await panel.getByRole("option", { name: "Is empty", exact: true }).click();
    await page.reload();
    await trigger.waitFor();
    assert.equal(await trigger.getAttribute("aria-description"), "Contains, 0 labels selected");
    assert.equal(
      await page.evaluate(() => Object.keys(__stored()).some((key) => /filter/i.test(key))),
      false,
    );
  }, true);
});

test("board filtering retains focus and caret through themes and updates with bounded narrow touch layout", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() =>
      __areas(
        "first-change",
        Array.from({ length: 35 }, (_, i) => `label-${i}-long`),
      ),
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    await panel.locator("html").evaluate(() => new Promise(requestAnimationFrame));
    const initialDocumentWidth = await panel.locator("html").evaluate((n) => n.scrollWidth);
    assert.ok(initialDocumentWidth <= (await panel.locator("html").evaluate(() => innerWidth)));
    const trigger = panel.getByRole("button", { name: "Labels", exact: true });
    assert.equal(await trigger.count(), 1);
    await trigger.focus();
    await page.keyboard.press("Enter");
    const picker = panel.getByRole("region", { name: "Label filter", exact: true });
    const input = picker.getByRole("textbox", { name: "Search labels", exact: true });
    await picker.getByRole("button", { name: "label-0-long", exact: true }).click();
    await picker.getByRole("button", { name: "label-1-long", exact: true }).click();
    await picker.getByRole("button", { name: "label-2-long", exact: true }).click();
    await input.fill("label");
    await input.evaluate((n) => n.setSelectionRange(1, 3));
    const retained = await input.elementHandle();
    const before = await page.evaluate(() => __requests.length);
    for (const mode of ["light", "dark"]) {
      await page.evaluate((mode) => __theme(mode), mode);
      await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
      assert.deepEqual(
        await retained.evaluate((n) => ({
          connected: n.isConnected,
          focus: n === document.activeElement,
          value: n.value,
          start: n.selectionStart,
          end: n.selectionEnd,
        })),
        { connected: true, focus: true, value: "label", start: 1, end: 3 },
      );
      const geometry = await picker.evaluate((n) => {
        const box = n.getBoundingClientRect();
        const choices = n.querySelector(".metadata-suggestions");
        const chips = [...n.querySelectorAll(".metadata-chips > span")].map(
          (n) => n.getBoundingClientRect().top,
        );
        return {
          left: box.left,
          right: box.right,
          width: innerWidth,
          scroll: choices.scrollHeight > choices.clientHeight,
          wraps: new Set(chips).size > 1,
          overflow: n.scrollWidth > n.clientWidth,
          documentWidth: document.documentElement.scrollWidth,
        };
      });
      assert.ok(geometry.left >= 0 && geometry.right <= geometry.width);
      assert.equal(geometry.scroll, true);
      assert.equal(geometry.wraps, true);
      assert.equal(geometry.overflow, false, JSON.stringify(geometry));
      assert.ok(
        geometry.documentWidth <= geometry.width,
        JSON.stringify({ initialDocumentWidth, geometry }),
      );
      console.info(
        "35-label/320px geometry",
        JSON.stringify({ browserName, mode, initialDocumentWidth, ...geometry }),
      );
      assert.deepEqual(await picker.evaluate(smallTouchTargets), []);
      if (process.env.OPENSPEC_FILTER_SCREENSHOTS) {
        await page.screenshot({
          path: `/tmp/opencode/filtering-${browserName}-${mode}-320.png`,
          fullPage: true,
        });
      }
    }
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__filterResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __filterResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    for (const width of [1000, 320]) {
      await page.setViewportSize({ width, height: 700 });
      await page.waitForFunction((size) => __filterResizes.at(-1) === size, `${width}x700`);
      assert.deepEqual(
        await retained.evaluate((n) => ({
          connected: n.isConnected,
          focus: n === document.activeElement,
          value: n.value,
          start: n.selectionStart,
          end: n.selectionEnd,
        })),
        { connected: true, focus: true, value: "label", start: 1, end: 3 },
      );
      assert.equal(await picker.isVisible(), true);
      assert.equal(await picker.locator(".metadata-chips button").count(), 3);
      assert.ok(
        await picker.evaluate((node) => {
          const box = node.getBoundingClientRect();
          return box.left >= 0 && box.right <= innerWidth && node.scrollWidth <= node.clientWidth;
        }),
      );
    }
    assert.equal(await page.evaluate(() => __requests.length), before);
    await panel.getByRole("button", { name: "Refresh", exact: true }).dispatchEvent("click");
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    assert.deepEqual(
      await retained.evaluate((n) => [
        n.isConnected,
        n === document.activeElement,
        n.selectionStart,
        n.selectionEnd,
      ]),
      [true, true, 1, 3],
    );
    for (const mode of ["light", "dark"]) {
      await page.evaluate((mode) => __theme(mode), mode);
      await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
      await picker.getByRole("button", { name: "Label condition", exact: true }).click();
      const surfaces = await picker.evaluate((node) => {
        const surface = (element) => {
          const style = getComputedStyle(element);
          return {
            edge: style.borderColor,
            shadow: style.boxShadow,
            clip: style.backgroundClip,
          };
        };
        return { filter: surface(node), native: surface(document.querySelector(".oc-sdk-popup")) };
      });
      assert.deepEqual(surfaces.filter, surfaces.native, `${mode} floating surface`);
      assert.notEqual(surfaces.filter.shadow, "none");
      await page.keyboard.press("Escape");
      assert.equal(await picker.isVisible(), true);
    }
    await page.keyboard.press("Escape");
    assert.equal(await trigger.evaluate((n) => n === document.activeElement), true);
  }, true);
});

test("a build under another manifest panel id references only that id", async () => {
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  const releaseId = manifest.openchamber.contributes.panel.id;
  manifest.openchamber.contributes.panel.id = "side-by-side-copy";
  const alternateManifest = {
    name: "alternate-manifest",
    setup(build) {
      build.onLoad({ filter: /package\.json$/ }, (args) =>
        args.path === manifestPath
          ? { contents: JSON.stringify(manifest), loader: "json" }
          : undefined,
      );
    },
  };
  for (const entry of ["src/panel.ts", "src/status.ts"]) {
    const result = await build({
      entryPoints: [entry],
      bundle: true,
      format: "iife",
      platform: "browser",
      write: false,
      plugins: [alternateManifest],
    });
    const text = result.outputFiles[0].text;
    assert.ok(text.includes('"side-by-side-copy"'), entry);
    assert.ok(!text.includes(releaseId), `${entry} still names ${releaseId}`);
    if (entry === "src/panel.ts") {
      await withPanel(async (browser, url) => {
        const page = await browser.newPage();
        await page.route("**/panel/main.js", (route) =>
          route.fulfill({ contentType: "text/javascript", body: text }),
        );
        await page.goto(`${url}?workflow-links`);
        const panel = page.frameLocator("#panel");
        const popover = page.frameLocator("#action-popover");
        const card = panel
          .locator(".change-card")
          .filter({ has: panel.getByRole("button", { name: "first-change", exact: true }) });
        await card.getByRole("button", { name: "Apply", exact: true }).click();
        await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
        const link = await page.evaluate(
          () => __requests.find((r) => r.path === "session-link").body,
        );
        assert.equal(link.providerId, "side-by-side-copy");
        assert.deepEqual(link.data, {
          directory,
          root,
          planning: "fixture-planning",
          change: "first-change",
          collection: "active",
        });
        await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
        await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
        await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
        const launch = await page.evaluate(
          () => __requests.find((r) => r.path === "start-session").body,
        );
        assert.equal(launch.providerId, link.providerId);
        assert.deepEqual(launch.data, link.data);
        assert.equal(launch.worktree, undefined);
        await page.evaluate(() =>
          __startResult({
            sessionId: "apply-session",
            directory: "/apply-tree",
            worktree: { name: "first-change", directory: "/apply-tree" },
            sent: "sent",
            linked: true,
          }),
        );
        await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
        await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
        await page.waitForFunction(
          () => __requests.filter((r) => r.path === "start-session").length === 2,
        );
        const worktree = await page.evaluate(
          () => __requests.filter((r) => r.path === "start-session").at(-1).body,
        );
        assert.equal(worktree.providerId, link.providerId);
        assert.deepEqual(worktree.data, link.data);
        assert.deepEqual(worktree.worktree, { kind: "new", name: "first-change" });
        await readyArchive(page, url);
        await confirmArchive(panel);
        await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
        const archive = await page.evaluate(
          () => __requests.find((r) => r.path === "start-session").body,
        );
        assert.equal(archive.providerId, "side-by-side-copy");
        assert.equal(archive.id, "archive-all");
        assert.equal(archive.navigation, "preserve");
      });
    }
  }
});

test("board card bounds previews and top-aligns natural cards with footers at their own bottoms", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 900, height: 900 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const longName = "a-long-change-" + "descriptive-title-".repeat(14) + "end";
    const goal = "A complete goal remains available in detail. ".repeat(18);
    await page.evaluate(
      ({ longName, goal }) => {
        __rename("first-change", longName);
        __goal(longName, goal);
        __goal("second-change", null);
        __areas(longName, ["api", "web"]);
        __proposalStatus("ready");
        __archived([
          {
            id: "2026-01-01-" + longName,
            goal,
            affectedAreas: ["legacy"],
            completedTasks: 1,
            totalTasks: 1,
          },
          {
            id: "2026-01-02-taskless",
            goal: null,
            affectedAreas: [],
            completedTasks: 0,
            totalTasks: 0,
          },
        ]);
      },
      { longName, goal },
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const busy = panel
      .locator(".change-card")
      .filter({ has: panel.getByRole("button", { name: longName, exact: true }) });
    const sparse = panel.locator(".change-card").filter({ hasText: "second-change" });
    await busy.getByText("2 of 3 artefacts complete", { exact: true }).waitFor();
    assert.equal(await busy.getByText("1 of 2 tasks complete", { exact: true }).count(), 0);
    assert.equal(await busy.locator(".card-footer").count(), 1, "shared card footer");
    const geometry = await panel
      .locator(".stage")
      .filter({ has: panel.getByRole("button", { name: "Planning 2", exact: true }) })
      .evaluate((section) =>
        [...section.querySelectorAll(".change-card")].map((card) => {
          const rect = (selector) => card.querySelector(selector).getBoundingClientRect();
          const title = card.querySelector(".card-title-text");
          const goal = card.querySelector(".card-goal");
          return {
            titleHeight: rect(".card-title-row").height,
            goalHeight: rect(".card-goal").height,
            titleClamp: getComputedStyle(title).webkitLineClamp,
            goalClamp: getComputedStyle(goal).webkitLineClamp,
            goalTop: rect(".card-goal").top,
            footerBottom: rect(".card-lower").bottom,
            cardTop: card.getBoundingClientRect().top,
            cardBottom: card.getBoundingClientRect().bottom,
            cardHeight: card.getBoundingClientRect().height,
            footerGap: rect(".card-lower").top - rect(".card-title-row").bottom,
            direction: getComputedStyle(card).flexDirection,
            gap: getComputedStyle(card).gap,
          };
        }),
      );
    assert.equal(geometry.length, 2);
    assert.equal(geometry[0].direction, "column");
    assert.ok(Math.abs(geometry[0].cardTop - geometry[1].cardTop) < 1);
    assert.equal(
      geometry[0].cardBottom - geometry[0].footerBottom,
      geometry[1].cardBottom - geometry[1].footerBottom,
    );
    assert.ok(geometry[0].cardHeight > geometry[1].cardHeight);
    assert.ok(geometry[0].titleHeight > geometry[1].titleHeight);
    assert.ok(geometry[0].goalHeight > geometry[1].goalHeight);
    assert.equal(geometry[1].goalHeight, 0);
    assert.equal(geometry[1].footerGap, parseFloat(geometry[1].gap));
    assert.equal(geometry[0].titleClamp, "2");
    assert.equal(geometry[0].goalClamp, "3");
    assert.equal(await sparse.locator(".card-goal").textContent(), "");
    assert.equal(await sparse.locator(".card-goal").isVisible(), false);
    assert.equal(await sparse.getByRole("progressbar").count(), 1);
    await page.evaluate(() => __goal("second-change", "Short goal"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await sparse.getByText("Short goal", { exact: true }).waitFor();
    assert.ok(
      (await sparse.locator(".card-goal").boundingBox()).height <
        (await busy.locator(".card-goal").boundingBox()).height,
    );
    await page.evaluate(() => __goal("second-change", null));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await sparse.locator(".card-goal").waitFor({ state: "hidden" });
    await busy.getByRole("button", { name: longName, exact: true }).click();
    assert.equal(
      await panel.getByRole("heading", { name: longName, exact: true }).textContent(),
      longName,
    );
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).inputValue(),
      goal,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 2", exact: true }).click();
    const archived = panel.locator(".change-card").filter({ hasText: "2026-01-01-" });
    await archived.getByText("1 of 1 tasks complete", { exact: true }).waitFor();
    assert.equal(await archived.getByText("1 of 1 tasks complete", { exact: true }).count(), 1);
    assert.equal(
      await archived.locator(".card-phase-progress").getAttribute("data-phase"),
      "tasks",
    );
    assert.equal(await archived.locator(".card-actions").isVisible(), false);
    assert.equal(await archived.locator(".session-activity").isVisible(), false);
    const taskless = panel.locator(".change-card").filter({ hasText: "2026-01-02-taskless" });
    assert.equal(await taskless.locator(".card-phase-progress").isVisible(), false);
    assert.equal(await taskless.locator(".card-actions").isVisible(), false);
    assert.equal(await taskless.locator(".card-footer").isVisible(), false);
    await page.evaluate(() => __proposalStatus("done"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await sparse
      .getByRole("progressbar", { name: "3 of 3 artefacts complete", exact: true })
      .waitFor();
    assert.equal(
      await sparse
        .getByText(/No tasks|No progress/)
        .filter({ visible: true })
        .count(),
      0,
    );
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await page.setViewportSize({ width: 320, height: 900 });
    await page.waitForFunction(() => __panelResizes.at(-1) === "320x900");
    const absent = await taskless.evaluate((node) => {
      const style = getComputedStyle(node);
      return {
        innerBottom:
          node.getBoundingClientRect().bottom -
          parseFloat(style.paddingBottom) -
          parseFloat(style.borderBottomWidth),
        titleBottom: node.querySelector(".card-title-row").getBoundingClientRect().bottom,
      };
    });
    assert.equal(absent.innerBottom, absent.titleBottom, JSON.stringify(absent));
  });
});

test("board card labels fit an ordered prefix with passive counts and full labels in detail", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    assert.equal(await card.locator(".affected-areas-compact").count(), 1, "compact label row");
    await panel.getByRole("button", { name: "View and section options", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Compact view", exact: true }).click();
    await page.locator("#action-popover").waitFor({ state: "detached" });
    const labels = [
      "one",
      "two",
      "a-label-too-long-to-fit-" + "x".repeat(90),
      "tiny",
      "<img src=x onerror=alert(1)>",
    ];
    await page.evaluate((labels) => __areas("first-change", labels), labels);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const row = card.locator(".affected-areas-compact");
    const counter = row.locator(".area-count");
    await counter.waitFor();
    assert.deepEqual(
      await row.locator(".area-label .oc-sdk-badge:visible").allTextContents(),
      labels.slice(0, 2),
    );
    assert.equal(await counter.locator(".oc-sdk-badge").textContent(), "+3");
    assert.equal(await counter.locator(".area-count-text").textContent(), "3 more labels");
    assert.match(await row.ariaSnapshot(), /3 more labels/);
    assert.equal(await row.locator("button, a, [tabindex], [popover]").count(), 0);
    const height = (await card.boundingBox()).height;
    const reads = await page.evaluate(
      () => __requests.filter((r) => ["/changes", "/summaries"].includes(r.path)).length,
    );
    await counter.hover();
    await counter.click();
    assert.equal(await panel.locator("[popover], .area-popover").count(), 0);
    assert.equal((await card.boundingBox()).height, height);
    await card.getByRole("button", { name: "first-change", exact: true }).focus();
    await page.keyboard.press("Tab");
    assert.equal(
      await card
        .getByRole("button", { name: "More", exact: true })
        .evaluate((node) => node === document.activeElement),
      true,
    );
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    assert.equal(
      await card
        .getByRole("button", { name: "More", exact: true })
        .evaluate((node) => node === document.activeElement),
      true,
    );
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => ["compose", "start-session", "/metadata"].includes(r.path)),
      ),
      false,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => ["/changes", "/summaries"].includes(r.path)).length,
      ),
      reads,
    );
    await panel.getByRole("searchbox").fill("onerror");
    assert.equal(await panel.locator(".change-card:visible").count(), 1);
    await panel.getByRole("searchbox").fill("");
    await card.getByRole("button", { name: "first-change", exact: true }).click();
    assert.deepEqual(
      await panel
        .locator(".metadata-chips button")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
      labels,
    );
    assert.equal(await panel.locator(".metadata-chips img").count(), 0);
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => __areas("first-change", ["short", "labels"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await row.getByText("short", { exact: true }).waitFor();
    await counter.waitFor({ state: "hidden" });
    assert.deepEqual(await row.locator(".area-label .oc-sdk-badge:visible").allTextContents(), [
      "short",
      "labels",
    ]);
    await page.evaluate((labels) => __areas("first-change", [labels[2], "small"]), labels);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await counter.waitFor();
    assert.equal(await counter.locator(".oc-sdk-badge").textContent(), "+2");
    assert.equal(await row.locator(".area-label .oc-sdk-badge:visible").count(), 0);
    await card.getByRole("button", { name: "first-change", exact: true }).click();
    assert.deepEqual(
      await panel
        .locator(".metadata-chips button")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
      [labels[2], "small"],
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => __areas("first-change", []));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await row.waitFor({ state: "hidden" });
    assert.equal(await row.locator(".area-label").count(), 0);
    assert.equal(await row.boundingBox(), null);
  });
});

test("board card label measurement follows resize, host typography and retained hidden sections without reads", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 360, height: 800 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "View and section options", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Compact view", exact: true }).click();
    await page.locator("#action-popover").waitFor({ state: "detached" });
    const labels = ["first", "second", "third", "fourth", "fifth"];
    await page.evaluate((labels) => {
      __areas("first-change", labels);
      __archived([
        {
          id: "2026-01-01-labels",
          goal: null,
          completedTasks: 0,
          totalTasks: 0,
          affectedAreas: [...labels, "long-archived-label".repeat(20)],
        },
      ]);
    }, labels);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const row = card.locator(".affected-areas-compact");
    assert.equal(await row.count(), 1, "compact label row");
    await row.locator(".oc-sdk-badge").first().waitFor();
    const reads = await page.evaluate(
      () => __requests.filter((r) => ["/changes", "/summaries"].includes(r.path)).length,
    );
    await card.evaluate((node) => {
      window.__retainedCard = node;
      window.__retainedBadge = node.querySelector(".oc-sdk-badge");
    });
    for (const [width, fontSize] of [
      [320, 24],
      [580, 14],
      [320, 14],
    ]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate((size) => __fontSize(size + "px"), fontSize);
      await row.evaluate(
        (node) =>
          new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      const measured = await row.evaluate((node) => {
        const badges = [...node.querySelectorAll(".area-label")];
        const widths = badges.map((target) => {
          const hidden = target.hidden;
          target.hidden = false;
          const width = target.getBoundingClientRect().width;
          target.hidden = hidden;
          return width;
        });
        const gap = parseFloat(getComputedStyle(node).columnGap);
        const counter = node.querySelector(".area-count");
        const shown = badges.filter((n) => !n.hidden).length;
        const used =
          widths.slice(0, shown).reduce((sum, width) => sum + width, 0) +
          Math.max(0, shown - 1) * gap;
        return {
          shown,
          used,
          gap,
          next: widths[shown],
          available: node.clientWidth,
          counter: counter.getBoundingClientRect().width,
          text: counter.querySelector(".oc-sdk-badge").textContent,
        };
      });
      assert.equal(
        await panel.locator("html").evaluate((node) => getComputedStyle(node).fontSize),
        fontSize + "px",
      );
      if (measured.shown < labels.length) {
        assert.equal(measured.text, `+${labels.length - measured.shown}`);
        assert.ok(
          measured.used + (measured.shown ? measured.gap : 0) + measured.counter <=
            measured.available + 1,
        );
        assert.ok(
          measured.used +
            measured.next +
            (measured.shown ? measured.gap : 0) +
            measured.gap +
            measured.counter >
            measured.available - 1,
        );
      } else assert.equal(await row.locator(".area-count").isVisible(), false);
      assert.equal(await row.evaluate((node) => node.scrollWidth <= node.clientWidth + 1), true);
      assert.equal(
        await card.evaluate(
          (node) =>
            node === window.__retainedCard &&
            node.querySelector(".oc-sdk-badge") === window.__retainedBadge,
        ),
        true,
      );
    }
    await panel.getByRole("button", { name: "Archived 1", exact: true }).click();
    const archived = panel.locator(".change-card").filter({ hasText: "2026-01-01-labels" });
    await archived.locator(".affected-areas-compact").locator(".area-count").waitFor();
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => ["/changes", "/summaries"].includes(r.path)).length,
      ),
      reads,
    );
    await page.evaluate(() => __remove("first-change"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.waitFor({ state: "detached" });
    assert.equal(
      await panel.locator("body").evaluate(() => window.__retainedBadge.isConnected),
      false,
    );
  });
});

test("card and detail Primary and More expose matching stage workflows and destinations", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    assert.equal(
      await card.getByRole("button", { name: "More", exact: true }).count(),
      1,
      "board More control",
    );
    for (const [stage, workflows] of [
      ["planning", ["Propose", "Explore"]],
      ["ready", ["Apply", "Update", "Explore"]],
      ["progress", ["Apply", "Verify", "Update"]],
      ["complete", ["Archive", "Verify"]],
    ]) {
      await page.evaluate((stage) => __stage("first-change", stage), stage);
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await card.getByRole("button", { name: workflows[0], exact: true }).waitFor();
      assert.deepEqual(
        await card.locator(".workflow-main").allTextContents(),
        workflows.slice(0, 1),
      );
      const more = card.getByRole("button", { name: "More", exact: true });
      assert.equal(await more.getAttribute("data-variant"), "secondary");
      assert.equal(await more.textContent(), "");
      assert.equal(await more.locator("svg").count(), 1);
      assert.equal(await more.getAttribute("title"), "More");
      const dots = await more.locator("path").getAttribute("d");
      await more.scrollIntoViewIfNeeded();
      await more.focus();
      await more.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
      await more.press("Enter");
      const menu = popover.getByRole("menu");
      await menu.waitFor();
      assert.deepEqual(
        await menu.getByRole("menuitem").allTextContents(),
        workflows
          .slice(1)
          .flatMap((workflow) =>
            ["current chat", "new chat"].map((place) => `${workflow} in ${place}`),
          ),
      );
      assert.equal(await menu.getByRole("separator").count(), workflows.length - 2);
      await page.keyboard.press("Escape");
      await more.and(panel.locator(":focus")).waitFor();
      await card
        .getByRole("button", { name: `Run ${workflows[0]} in`, exact: true })
        .press("Space");
      await menu.waitFor();
      assert.deepEqual(
        await popover.getByRole("menuitem").allTextContents(),
        workflows[0] === "Apply" ? ["New chat", "New worktree"] : ["New chat"],
      );
      assert.equal(
        await card.getByRole("button", { name: workflows[0], exact: true }).getAttribute("title"),
        `Add ${workflows[0]} to the current chat. Use the arrow to run it in a new chat${workflows[0] === "Apply" ? " or worktree" : ""}.`,
      );
      await popover.getByRole("menu").press("Escape");
      await card.getByRole("button", { name: "first-change", exact: true }).click();
      assert.deepEqual(await panel.locator(".detail .workflow-main").allTextContents(), [
        workflows[0],
      ]);
      assert.equal(
        await panel.locator(".detail").getByRole("button", { name: "More", exact: true }).count(),
        1,
      );
      const detailMore = panel
        .locator(".detail")
        .getByRole("button", { name: "More", exact: true });
      assert.equal(await detailMore.textContent(), "");
      assert.equal(await detailMore.locator("svg").count(), 1);
      assert.equal(await detailMore.locator("path").getAttribute("d"), dots);
      assert.equal(await detailMore.getAttribute("title"), "More");
      await detailMore.click();
      await menu.waitFor();
      assert.deepEqual(
        await popover.getByRole("menuitem").allTextContents(),
        workflows
          .slice(1)
          .flatMap((workflow) =>
            ["current chat", "new chat"].map((place) => `${workflow} in ${place}`),
          ),
      );
      assert.equal(
        await popover.getByRole("menu").getByRole("separator").count(),
        workflows.length - 2,
      );
      await popover.getByRole("menu").press("Escape");
      for (const workflow of workflows.slice(0, 1)) {
        const arrow = panel
          .locator(".detail")
          .getByRole("button", { name: `Run ${workflow} in`, exact: true });
        assert.equal(
          await arrow.getAttribute("title"),
          `Add ${workflow} to the current chat. Use the arrow to run it in a new chat${workflow === "Apply" ? " or worktree" : ""}.`,
        );
        await arrow.click();
        await menu.waitFor();
        assert.deepEqual(
          await popover.getByRole("menuitem").allTextContents(),
          workflow === "Apply" ? ["New chat", "New worktree"] : ["New chat"],
        );
        await popover.getByRole("menu").press("Escape");
        await arrow.and(panel.locator(":focus")).waitFor();
      }
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    }
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => ["compose", "start-session"].includes(r.path)),
      ),
      false,
    );
  });
});

test("field groups form top-aligned columns and retain single-column dialogs and phone layouts", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() =>
      __goal("first-change", "A long multiline goal measured at the column width. ".repeat(25)),
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((path) => path === "/summaries").length === 2,
    );
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    const fields = panel.locator(".detail .detail-metadata > .field-group");
    const wide = await fields.evaluate((node) => {
      const [goal, labels] = [...node.children].map((n) => n.getBoundingClientRect());
      return { top: Math.abs(goal.top - labels.top), gap: labels.left - goal.right };
    });
    assert.ok(wide.top < 1, JSON.stringify(wide));
    assert.ok(Math.abs(wide.gap - 8) < 1, JSON.stringify(wide));
    await page.waitForFunction(() => {
      const goal = document
        .querySelector("iframe")
        .contentDocument.querySelector('textarea[aria-label="Goal"]');
      return goal.clientHeight > 80 && goal.scrollHeight <= goal.clientHeight + 2;
    });
    await page.setViewportSize({ width: 360, height: 640 });
    const narrow = await fields.evaluate((node) => {
      const [goal, labels] = [...node.children].map((n) => n.getBoundingClientRect());
      return {
        left: Math.abs(goal.left - labels.left),
        gap: labels.top - goal.bottom,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    assert.ok(
      narrow.left < 1 && Math.abs(narrow.gap - 8) < 1 && !narrow.overflow,
      JSON.stringify(narrow),
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.setViewportSize({ width: 1000, height: 900 });
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    assert.equal(
      await panel
        .locator(".settings-about .field-group")
        .evaluate((n) => getComputedStyle(n).gridTemplateColumns.split(" ").length),
      1,
    );
    await panel.getByRole("button", { name: "Close settings", exact: true }).click();
    await panel.getByRole("button", { name: "New change", exact: true }).click();
    assert.equal(
      await panel
        .locator("dialog[open] .field-group")
        .evaluate((n) => getComputedStyle(n).gridTemplateColumns.split(" ").length),
      1,
    );
  });
});

test("Settings workflow checkboxes lock core, save optionals and refresh actions without listing", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 900, height: 1000 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await page.waitForFunction(
      () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
    );
    await page.evaluate(() => {
      __skills([
        "openspec-propose",
        "openspec-explore",
        "openspec-apply-change",
        "openspec-update-change",
        "openspec-archive-change",
      ]);
      __profile({
        name: "core",
        workflows: ["propose", "explore", "apply", "update", "sync", "archive"],
      });
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills").length === 2,
    );
    const listings = await page.evaluate(
      () => __requests.filter((r) => r.path === "/changes").length,
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
    await dialog.getByRole("checkbox", { name: "Propose change", exact: true }).waitFor();
    await page.waitForFunction(() => __completed.includes("/settings/telemetry"));
    assert.match(
      await dialog.innerText(),
      /Choose the OpenSpec workflows your agents get. Applies to every project on this OpenChamber server./,
    );
    const names = [
      "Propose change",
      "Explore ideas",
      "New change",
      "Continue change",
      "Apply tasks",
      "Update change",
      "Fast-forward",
      "Sync specs",
      "Archive change",
      "Bulk archive",
      "Verify change",
      "Onboard",
    ];
    assert.deepEqual(await dialog.getByRole("checkbox").allTextContents(), names);
    for (const name of names) {
      const core = [
        "Propose change",
        "Explore ideas",
        "Apply tasks",
        "Update change",
        "Sync specs",
        "Archive change",
      ].includes(name);
      assert.equal(await dialog.getByRole("checkbox", { name, exact: true }).isChecked(), core);
      assert.equal(await dialog.getByRole("checkbox", { name, exact: true }).isDisabled(), core);
    }
    const apply = dialog.getByRole("button", { name: "Apply", exact: true });
    assert.equal(await apply.isDisabled(), true);
    assert.deepEqual(await dialog.locator("h2,h3,h4").allTextContents(), [
      "Settings",
      "Extension",
      "OpenSpec",
      "About",
    ]);
    assert.equal(await dialog.getByRole("group", { name: "Workflows", exact: true }).count(), 1);
    assert.equal(
      await dialog.locator('[aria-label="Tooltips"] .oc-sdk-check-desc').textContent(),
      "Show hints on hover.",
    );
    const newChange = dialog.getByRole("checkbox", { name: "New change", exact: true });
    const continueChange = dialog.getByRole("checkbox", { name: "Continue change", exact: true });
    await newChange.check();
    await newChange.focus();
    const retainedChoice = await newChange.elementHandle();
    const beforeResize = await page.evaluate(() => __requests.length);
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__settingsResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __settingsResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    for (const [width, size] of [
      [311, 20],
      [900, 14],
    ]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.waitForFunction((size) => __settingsResizes.at(-1) === size, `${width}x1000`);
      await page.evaluate((size) => __fontSize(`${size}px`), size);
      await panel.locator(`html[style*="font-size: ${size}px"]`).waitFor();
      assert.equal(await newChange.isChecked(), true);
      assert.equal(
        await retainedChoice.evaluate(
          (node) => node.isConnected && node === document.activeElement,
        ),
        true,
      );
    }
    assert.equal(await page.evaluate(() => __requests.length), beforeResize);
    await newChange.uncheck();
    for (const focus of ["new", "continue", "neither"]) {
      let original;
      for (const [left, right] of [
        [false, false],
        [false, true],
        [true, false],
        [true, true],
      ]) {
        await newChange.setChecked(left);
        await continueChange.setChecked(right);
        await newChange.focus();
        await newChange.press("Tab");
        if (focus === "new") await continueChange.press("Shift+Tab");
        if (focus === "neither")
          await dialog.getByRole("button", { name: "Close settings" }).focus();
        const geometry = await dialog.locator(".workflow-picker").evaluate((grid) => ({
          grid: grid.getBoundingClientRect().toJSON(),
          controls: [...grid.children].map((host) => {
            const button = host.querySelector("button");
            return {
              host: host.getBoundingClientRect().toJSON(),
              button: button.getBoundingClientRect().toJSON(),
              label: button.querySelector(".oc-sdk-check-label").getBoundingClientRect().toJSON(),
              square: button.querySelector(".oc-sdk-check-box").getBoundingClientRect().toJSON(),
            };
          }),
        }));
        if (!original) original = geometry;
        assert.deepEqual(geometry, original);
        if (focus !== "neither") {
          assert.equal(
            await (focus === "new" ? newChange : continueChange).evaluate(
              (node) => node === document.activeElement && node.matches(":focus-visible"),
            ),
            true,
          );
        }
      }
    }
    await newChange.uncheck();
    await continueChange.uncheck();
    const sync = dialog.getByRole("checkbox", { name: "Sync specs", exact: true });
    assert.equal(await sync.isDisabled(), true);
    assert.equal(await sync.getAttribute("title"), "Sync change artefacts with specs");
    assert.equal(
      await dialog
        .getByRole("checkbox", { name: "Fast-forward", exact: true })
        .getAttribute("title"),
      "Create all of a change's planning artefacts in one go",
    );
    assert.ok(
      await dialog
        .locator(".workflow-picker")
        .evaluate((n) => getComputedStyle(n).gridTemplateColumns.split(" ").length > 1),
    );
    await dialog.getByRole("checkbox", { name: "Bulk archive", exact: true }).check();
    assert.equal(await sync.isDisabled(), true);
    assert.equal(await sync.isChecked(), true);
    await dialog.getByRole("checkbox", { name: "Bulk archive", exact: true }).uncheck();
    assert.equal(await apply.isDisabled(), true, "set comparison ignores click order");
    await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).check();
    const idleWidth = await apply.evaluate((node) => node.getBoundingClientRect().width);
    await page.evaluate(() => __holdWorkflowWrites());
    await apply.click();
    assert.equal(await apply.isDisabled(), true);
    assert.equal(await apply.getAttribute("aria-busy"), "true");
    assert.equal(await apply.textContent(), "Apply");
    assert.equal(await apply.evaluate((node) => node.getBoundingClientRect().width), idleWidth);
    await page.evaluate(() => __releaseWorkflowWrites());
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills").length === 3,
    );
    await apply.locator(':scope[aria-busy="false"]').waitFor();
    assert.equal(await apply.getAttribute("aria-busy"), "false");
    assert.equal(await apply.evaluate((node) => node.getBoundingClientRect().width), idleWidth);
    assert.equal(
      await page.evaluate(() =>
        __requests.some(
          (r) => r.path === "toast" && /Workflows saved and skills updated/.test(r.body.message),
        ),
      ),
      true,
    );
    await dialog.getByRole("button", { name: "Close settings", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "More", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Verify in current chat", exact: true }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      listings,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/settings/workflows").length),
      1,
    );
  });
});

test("Settings drafts locked core against the actual external custom profile without writing on open", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(
      () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
    );
    await page.evaluate(() => {
      __profile({ name: "custom", workflows: ["ff"] });
      __skills(["openspec-ff-change"]);
      __stage("second-change", "planning");
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills").length === 2,
    );
    const card = panel.locator(".change-card").filter({ hasText: "second-change" });
    assert.deepEqual(await card.locator(".workflow-main:visible").allTextContents(), [
      "Fast-forward",
    ]);
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
    await page.waitForFunction(() => __completed.includes("/settings/telemetry"));
    for (const name of [
      "Propose change",
      "Explore ideas",
      "Apply tasks",
      "Update change",
      "Sync specs",
      "Archive change",
    ]) {
      const checkbox = dialog.getByRole("checkbox", { name, exact: true });
      assert.equal(await checkbox.isChecked(), true, name);
      assert.equal(await checkbox.isDisabled(), true, name);
    }
    assert.equal(
      await dialog.getByRole("checkbox", { name: "Fast-forward", exact: true }).isChecked(),
      true,
    );
    assert.equal(
      await dialog.getByRole("button", { name: "Apply", exact: true }).isEnabled(),
      true,
    );
    await dialog.getByRole("button", { name: "Close settings", exact: true }).click();
    assert.deepEqual(await card.locator(".workflow-main:visible").allTextContents(), [
      "Fast-forward",
    ]);
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await page.waitForFunction(() => __completed.includes("/project/skills-check"));
    assert.equal(
      await panel.locator(".project-notices").getByRole("alert").count(),
      0,
      "Project compares installed skills with the actual custom profile, not the Settings draft",
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/settings/workflows").length),
      0,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      2,
    );
  });
});

test("Apply keeps rejected drafts, reports saved update failures and reconciles lost responses once", async () => {
  for (const mode of ["reject", "update-failed", "lost"]) {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await page.waitForFunction(
        () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
      );
      await page.evaluate((mode) => __workflowWriteMode(mode), mode);
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
      const verify = dialog.getByRole("checkbox", { name: "Verify change", exact: true });
      await verify.check();
      await dialog.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) =>
            r.path === "toast" &&
            /Workflow write failed|saved.*not updated|uncertain/i.test(r.body.message),
        ),
      );
      assert.equal(await verify.isChecked(), true);
      assert.equal(
        await dialog.getByRole("button", { name: "Apply", exact: true }).isDisabled(),
        mode !== "reject",
      );
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/settings/workflows").length,
        ),
        1,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        1,
      );
    });
  }
});

test("Apply reconciles actual service-shaped profile write failures without discarding submitted selections", async () => {
  for (const mode of ["first-write-failed", "second-write-failed"]) {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await page.waitForFunction(() =>
        ["/summaries", "/project/skills"].every(
          (path) => __completed.filter((p) => p === path).length === 1,
        ),
      );
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
      const verify = dialog.getByRole("checkbox", { name: "Verify change", exact: true });
      await verify.check();
      await page.evaluate((mode) => __workflowWriteMode(mode), mode);
      await dialog.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(
        () => __completed.filter((p) => p === "/settings/telemetry").length === 2,
      );
      await dialog
        .getByRole("button", { name: "Apply", exact: true })
        .locator(':scope[aria-busy="false"]')
        .waitFor();
      assert.equal(await verify.isChecked(), true, mode);
      assert.equal(
        await dialog.getByRole("button", { name: "Apply", exact: true }).isEnabled(),
        true,
        mode,
      );
      const message =
        mode === "first-write-failed" ? "Cannot write workflows" : "Cannot write profile";
      assert.equal(
        await page.evaluate(
          (message) =>
            __requests.some((r) => r.path === "toast" && r.body.message.includes(message)),
          message,
        ),
        true,
      );
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/settings/workflows").length,
        ),
        1,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        1,
      );
    });
  }
});

test("a replacement context keeps its profile read when old skills reconciliation finishes", async () => {
  for (const mode of ["success", "first-write-failed"]) {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await page.waitForFunction(() =>
        ["/summaries", "/project/skills"].every(
          (path) => __completed.filter((p) => p === path).length === 1,
        ),
      );
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
      await page.waitForFunction(() =>
        ["/settings/telemetry", "/settings/version"].every(
          (path) => __completed.filter((p) => p === path).length === 1,
        ),
      );
      await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).check();
      await page.evaluate((mode) => {
        __workflowWriteMode(mode);
        __holdSkillsReads();
      }, mode);
      await dialog.getByRole("button", { name: "Apply", exact: true }).click();
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "/project/skills").length === 2,
      );
      await page.evaluate(() => {
        __holdSettingsReads();
        __directory("/replacement");
      });
      await page.waitForFunction(
        () =>
          __requests.filter((r) => r.path === "/settings/telemetry").length === 2 &&
          __requests.filter((r) => r.path === "/settings/version").length === 2 &&
          __requests.some(
            (r) => r.path === "/project/skills" && r.body.directory === "/replacement",
          ),
      );
      await page.evaluate(() => __releaseOneSkillsRead(0));
      await page.waitForFunction(
        () =>
          __requests.filter((r) => r.path === "/settings/telemetry").length === 3 ||
          document
            .querySelector("iframe")
            .contentDocument.querySelector(".settings-workflows button[aria-busy='false']"),
      );
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/settings/telemetry").length,
        ),
        2,
        mode,
      );
      await page.evaluate(() => {
        __releaseSettingsReads();
        __releaseSkillsReads();
      });
      const verify = dialog.getByRole("checkbox", { name: "Verify change", exact: true });
      await verify.locator(":scope:not(:disabled)").waitFor();
      assert.equal(await verify.isChecked(), mode === "success");
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/settings/workflows").length,
        ),
        1,
      );
    });
  }
});

test("newer profile observations retain a failed mutation's draft and original error", async (t) => {
  for (const mode of ["first-write-failed", "second-write-failed"]) {
    await t.test(mode, async () =>
      withPanel(async (browser, url) => {
        const page = await browser.newPage();
        await page.goto(url);
        const panel = page.frameLocator("iframe");
        await page.waitForFunction(() =>
          ["/summaries", "/project/skills"].every(
            (path) => __completed.filter((p) => p === path).length === 1,
          ),
        );
        await panel.getByRole("button", { name: "Settings", exact: true }).click();
        const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
        await page.waitForFunction(() =>
          ["/settings/telemetry", "/settings/version"].every(
            (path) => __completed.filter((p) => p === path).length === 1,
          ),
        );
        await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).check();
        await page.evaluate((mode) => {
          __workflowWriteMode(mode);
          __holdSettingsReads();
        }, mode);
        await dialog.getByRole("button", { name: "Apply", exact: true }).click();
        await page.waitForFunction(
          () => __requests.filter((r) => r.path === "/settings/telemetry").length === 2,
        );
        for (let observation = 1; observation <= 2; observation++) {
          await dialog.getByRole("button", { name: "Close settings", exact: true }).click();
          await panel.getByRole("button", { name: "Settings", exact: true }).click();
          await page.waitForFunction(
            (observation) =>
              __requests.filter((r) => r.path === "/settings/telemetry").length ===
                observation + 2 &&
              __requests.filter((r) => r.path === "/settings/version").length === observation + 1,
            observation,
          );
          await page.evaluate(() => {
            __releaseOneSettingsRead(1);
            __releaseOneSettingsRead(1);
          });
          await page.waitForFunction(
            (observation) =>
              __completed.filter((p) => p === "/settings/telemetry").length === observation + 1 &&
              __completed.filter((p) => p === "/settings/version").length === observation + 1,
            observation,
          );
          assert.equal(
            await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).isChecked(),
            true,
            `${mode}, accepted observation ${observation}`,
          );
          assert.equal(
            await dialog
              .getByRole("button", { name: "Apply", exact: true })
              .getAttribute("aria-busy"),
            "true",
          );
        }
        await page.evaluate(() => {
          __releaseOneSettingsRead(0);
        });
        await dialog
          .getByRole("button", { name: "Apply", exact: true })
          .locator(':scope[aria-busy="false"]')
          .waitFor();
        assert.equal(
          await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).isChecked(),
          true,
        );
        assert.equal(
          await dialog.getByRole("button", { name: "Apply", exact: true }).isEnabled(),
          true,
        );
        const message =
          mode === "first-write-failed" ? "Cannot write workflows" : "Cannot write profile";
        assert.equal(
          await page.evaluate(
            (message) =>
              __requests.some((r) => r.path === "toast" && r.body.message.includes(message)),
            message,
          ),
          true,
        );
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "/settings/workflows").length,
          ),
          1,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          1,
        );
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "/settings/telemetry").length,
          ),
          4,
        );
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "/settings/version").length,
          ),
          3,
        );
      }),
    );
  }
});

test("profile observations cannot release or overwrite an independent telemetry mutation", async () => {
  for (const observation of ["during", "after", "reopen"]) {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await page.waitForFunction(() =>
        ["/summaries", "/project/skills"].every(
          (path) => __completed.filter((p) => p === path).length === 1,
        ),
      );
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
      await page.waitForFunction(() =>
        ["/settings/telemetry", "/settings/version"].every(
          (path) => __completed.filter((p) => p === path).length === 1,
        ),
      );
      const telemetry = dialog.getByRole("switch", { name: "OpenSpec telemetry", exact: true });
      await page.evaluate(() => __holdTelemetryWrites());
      await telemetry.click();
      assert.equal(await telemetry.isChecked(), false);
      assert.equal(await telemetry.isDisabled(), true);
      if (observation === "reopen") {
        await dialog.getByRole("button", { name: "Close settings", exact: true }).click();
        await panel.getByRole("button", { name: "Settings", exact: true }).click();
      } else {
        await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).check();
        if (observation === "after") await page.evaluate(() => __holdSettingsReads());
        await dialog.getByRole("button", { name: "Apply", exact: true }).click();
      }
      await page.waitForFunction(
        () =>
          __requests.filter(
            (r) => r.path === "/settings/telemetry" && typeof r.body.enabled !== "boolean",
          ).length === 2,
      );
      if (observation !== "after") {
        await page.waitForFunction(
          () => __completed.filter((p) => p === "/settings/telemetry").length === 2,
        );
        assert.equal(await telemetry.isDisabled(), true, observation);
        assert.equal(await telemetry.isChecked(), false, observation);
        await telemetry.evaluate((node) => node.click());
      }
      await page.evaluate(() => __releaseTelemetryWrites());
      await telemetry.locator(":scope:not(:disabled)").waitFor();
      assert.equal(await telemetry.isChecked(), false);
      if (observation === "after") {
        await page.evaluate(() => __releaseSettingsReads());
        await dialog
          .getByRole("button", { name: "Apply", exact: true })
          .locator(':scope[aria-busy="false"]')
          .waitFor();
        assert.equal(
          await telemetry.isChecked(),
          false,
          "pre-write profile data must not replace the settled setting",
        );
      }
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter(
              (r) => r.path === "/settings/telemetry" && typeof r.body.enabled === "boolean",
            ).length,
        ),
        1,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        1,
      );
    });
  }
});

test("reopening Settings during held Apply reconciles after an earlier profile read", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(() =>
      ["/summaries", "/project/skills"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
    const verify = dialog.getByRole("checkbox", { name: "Verify change", exact: true });
    await verify.check();
    await page.evaluate(() => __holdWorkflowWrites());
    await dialog.getByRole("button", { name: "Apply", exact: true }).click();
    await dialog.getByRole("button", { name: "Close settings", exact: true }).click();
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/settings/telemetry").length === 2,
    );
    assert.equal(await verify.isChecked(), false, "the read finishes before the held write");
    assert.equal(
      await dialog.getByRole("button", { name: "Apply", exact: true }).isDisabled(),
      true,
    );
    await page.evaluate(() => __releaseWorkflowWrites());
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/settings/telemetry").length === 3,
    );
    assert.equal(await verify.isChecked(), true);
    assert.equal(
      await dialog.getByRole("button", { name: "Apply", exact: true }).isDisabled(),
      true,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/settings/workflows").length),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/project/skills").length),
      2,
    );
  });
});

test("Sync joins the current post-write check when Refresh supersedes its awaited read", async (t) => {
  for (const replacement of ["in-sync", "failed", "out-of-sync"])
    await t.test(replacement, async () =>
      withPanel(async (browser, url) => {
        const page = await browser.newPage();
        await page.goto(url);
        const panel = page.frameLocator("iframe");
        await page.waitForFunction(() =>
          ["/summaries", "/project/skills"].every(
            (path) => __completed.filter((p) => p === path).length === 1,
          ),
        );
        await page.evaluate(() => __skillsCheck({ projectFiles: 1, global: false }));
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await page.waitForFunction(() =>
          ["/specs", "/project/config/document", "/project/skills-check"].every(
            (path) => __completed.filter((p) => p === path).length === 1,
          ),
        );
        await page.evaluate(() => __holdSkillsChecks());
        await panel
          .locator(".project-notices")
          .getByRole("button", { name: "Sync", exact: true })
          .click();
        await page.waitForFunction(
          () =>
            __requests.filter((r) => r.path === "/project/skills-check").length === 2 &&
            __completed.filter((p) => p === "/project/skills").length === 2,
        );
        await page.evaluate((replacement) => {
          if (replacement === "failed") __checkFailure(true);
          if (replacement === "out-of-sync") __skillsCheck({ projectFiles: 1, global: false });
        }, replacement);
        await panel.getByRole("button", { name: "Refresh", exact: true }).click();
        await page.waitForFunction(
          () =>
            __requests.filter((r) => r.path === "/project/skills-check").length === 3 &&
            __completed.filter((p) => p === "/project/skills").length === 3,
        );
        await page.evaluate(() => __releaseOneSkillsCheck(0));
        await page.waitForFunction(
          () => __completed.filter((p) => p === "/project/skills-check").length === 2,
        );
        await panel
          .locator(".project-page")
          .evaluate(
            () =>
              new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          );
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "toast" && r.body.kind === "success").length,
          ),
          0,
          "discarded evidence cannot settle Sync while its current replacement is pending",
        );
        await page.evaluate(() => __releaseSkillsChecks());
        await page.waitForFunction(
          () => __completed.filter((p) => p === "/project/skills-check").length === 3,
        );
        if (replacement === "in-sync") {
          await panel.locator(".project-notices").waitFor({ state: "hidden" });
          assert.equal(
            await page.evaluate(
              () =>
                __requests.filter(
                  (r) => r.path === "toast" && r.body.message === "OpenSpec skills synced.",
                ).length,
            ),
            1,
          );
        } else {
          await panel
            .locator(".project-notices")
            .getByRole("button", { name: "Sync", exact: true })
            .locator(":scope:not(:disabled)")
            .waitFor();
          assert.equal(
            await page.evaluate(
              () =>
                __requests.filter((r) => r.path === "toast" && r.body.kind === "success").length,
            ),
            0,
          );
          assert.match(
            await panel.locator(".project-notices").innerText(),
            replacement === "failed" ? /Skills check failed/ : /out of sync/,
          );
        }
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/project/sync").length),
          1,
        );
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "/project/skills-check").length,
          ),
          3,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/project/skills").length),
          3,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          2,
        );
      }),
    );
});

test("Sync retains actual service-shaped failed-command text after uncertain reconciliation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(() =>
      ["/summaries", "/project/skills"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await page.evaluate(() => {
      __skillsCheck({ projectFiles: 1, global: false });
      __workflowWriteMode("sync-rejected-unknown");
    });
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await page.waitForFunction(() =>
      ["/specs", "/project/config/document", "/project/skills-check"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    const sync = panel
      .locator(".project-notices")
      .getByRole("button", { name: "Sync", exact: true });
    await sync.click();
    await page.waitForFunction(
      () =>
        __completed.filter((p) => p === "/project/skills").length === 2 &&
        __completed.filter((p) => p === "/project/skills-check").length === 2,
    );
    await sync.locator(":scope:not(:disabled)").waitFor();
    assert.equal(
      await page.evaluate(() =>
        __requests.some(
          (r) =>
            r.path === "toast" &&
            r.body.message.includes("Cannot update OpenCode skills: access denied"),
        ),
      ),
      true,
    );
    assert.match(
      await panel.locator(".project-notices").innerText(),
      /Cannot update OpenCode skills: access denied/,
    );
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => r.path === "toast" && /uncertain/i.test(r.body.message)),
      ),
      true,
    );
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => r.path === "toast" && r.body.kind === "success"),
      ),
      false,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/project/sync").length),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/project/skills").length),
      2,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/project/skills-check").length,
      ),
      2,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      1,
    );
  });
});

test("Project Refresh during held Sync discards its pre-write check after completion", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(() =>
      ["/summaries", "/project/skills"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await page.evaluate(() => __skillsCheck({ projectFiles: 2, global: false }));
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    const alert = panel.locator(".project-notices");
    await alert.getByRole("button", { name: "Sync", exact: true }).waitFor();
    await page.waitForFunction(() =>
      ["/specs", "/project/config/document", "/project/skills-check"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await page.evaluate(() => __holdWorkflowWrites());
    await alert.getByRole("button", { name: "Sync", exact: true }).click();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() =>
      [
        "/changes",
        "/summaries",
        "/project/skills",
        "/specs",
        "/project/config/document",
        "/project/skills-check",
      ].every((path) => __completed.filter((p) => p === path).length === 2),
    );
    assert.equal(await alert.getByRole("button", { name: "Sync", exact: true }).isDisabled(), true);
    await page.evaluate(() => __releaseWorkflowWrites());
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills-check").length === 3,
    );
    await alert.waitFor({ state: "hidden" });
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/project/sync").length),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      2,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/project/skills").length),
      3,
    );
  });
});

test("held workflow completions do not reconcile into a replacement context", async () => {
  for (const operation of ["apply", "sync"]) {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await page.waitForFunction(() =>
        ["/summaries", "/project/skills"].every(
          (path) => __completed.filter((p) => p === path).length === 1,
        ),
      );
      await page.evaluate(() => __holdWorkflowWrites());
      if (operation === "apply") {
        await panel.getByRole("button", { name: "Settings", exact: true }).click();
        await panel.getByRole("checkbox", { name: "Verify change", exact: true }).check();
        await panel
          .getByRole("dialog", { name: "Settings", exact: true })
          .getByRole("button", { name: "Apply", exact: true })
          .click();
      } else {
        await page.evaluate(() => __skillsCheck({ projectFiles: 2, global: false }));
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await panel
          .locator(".project-notices")
          .getByRole("button", { name: "Sync", exact: true })
          .click();
      }
      await page.evaluate(() => __directory("/replacement"));
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "/project/skills" && r.body.directory === "/replacement"),
      );
      if (operation === "apply") {
        await page.waitForFunction(
          () => __completed.filter((p) => p === "/settings/telemetry").length === 2,
        );
        assert.equal(
          await panel.getByRole("checkbox", { name: "Verify change", exact: true }).isChecked(),
          false,
        );
      }
      await page.evaluate(() => __releaseWorkflowWrites());
      await page.waitForFunction(
        (operation) =>
          __completed.filter(
            (p) => p === (operation === "apply" ? "/settings/workflows" : "/project/sync"),
          ).length === 1,
        operation,
      );
      await panel
        .locator("body")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter(
              (r) => r.path === "/project/skills" && r.body.directory === "/tmp/fixture-project",
            ).length,
        ),
        1,
      );
      assert.equal(
        await page.evaluate(() =>
          __requests.some(
            (r) =>
              r.path === "toast" && /Workflows saved|OpenSpec skills synced/.test(r.body.message),
          ),
        ),
        false,
      );
      if (operation === "apply") {
        assert.equal(
          await panel.getByRole("checkbox", { name: "Verify change", exact: true }).isChecked(),
          false,
        );
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "/settings/telemetry").length,
          ),
          2,
        );
      } else {
        assert.equal(await panel.locator(".project-page").isVisible(), false);
        assert.equal(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "/project/skills-check").length,
          ),
          1,
        );
      }
    });
  }
});

test("failed fresh skills reads never report Apply or Sync success or retry a lost mutation", async (t) => {
  for (const operation of ["apply", "sync"])
    for (const mode of ["success", "lost"])
      await t.test(`${operation} ${mode}`, async () =>
        withPanel(async (browser, url) => {
          const page = await browser.newPage();
          await page.goto(url);
          const panel = page.frameLocator("iframe");
          await page.waitForFunction(
            () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
          );
          await page.evaluate(() => {
            __profile({
              name: "core",
              workflows: ["propose", "explore", "apply", "update", "sync", "archive"],
            });
            __skillsCheck({ projectFiles: 2, global: false });
          });
          await panel.getByRole("button", { name: "Refresh", exact: true }).click();
          await page.waitForFunction(
            () => __completed.filter((p) => p === "/project/skills").length === 2,
          );
          if (operation === "apply") {
            await panel.getByRole("button", { name: "Settings", exact: true }).click();
            const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
            await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).check();
            await page.evaluate((mode) => {
              __workflowWriteMode(mode);
              __skillsFailure(true);
            }, mode);
            const apply = dialog.getByRole("button", { name: "Apply", exact: true });
            await apply.click();
            await apply.locator(':scope[aria-busy="false"]').waitFor();
          } else {
            await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
            await page.waitForFunction(() => __completed.includes("/project/skills-check"));
            await page.evaluate((mode) => {
              __workflowWriteMode(mode);
              __skillsFailure(true);
            }, mode);
            await panel
              .locator(".project-notices")
              .getByRole("button", { name: "Sync", exact: true })
              .click();
          }
          await page.waitForFunction(
            () => __completed.filter((p) => p === "/project/skills").length === 3,
          );
          await page.waitForFunction(() =>
            __requests.some(
              (r) =>
                r.path === "toast" &&
                r.body.kind === "error" &&
                r.body.message.includes("Skills read failed"),
            ),
          );
          assert.equal(
            await page.evaluate(() =>
              __requests.some((r) => r.path === "toast" && r.body.kind === "success"),
            ),
            false,
          );
          assert.equal(
            await page.evaluate(
              (operation) =>
                __requests.filter(
                  (r) =>
                    r.path === (operation === "apply" ? "/settings/workflows" : "/project/sync"),
                ).length,
              operation,
            ),
            1,
          );
          assert.equal(
            await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
            2,
          );
          assert.equal(
            await page.evaluate(() => __requests.filter((r) => r.path === "/setup").length),
            0,
          );
        }),
      );
});

test("Project Sync remains available for zero and partial expected skills despite an empty dry run", async (t) => {
  for (const partial of [false, true])
    await t.test(partial ? "partial" : "none", async () =>
      withPanel(async (browser, url) => {
        const page = await browser.newPage();
        await page.goto(url);
        const panel = page.frameLocator("iframe");
        await page.waitForFunction(
          () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
        );
        await page.evaluate((partial) => {
          __profile({
            name: "custom",
            workflows: ["propose", "explore", "apply", "update", "sync", "archive", "verify"],
          });
          __skills(
            partial
              ? [
                  "openspec-propose",
                  "openspec-explore",
                  "openspec-apply-change",
                  "openspec-update-change",
                  "openspec-sync-specs",
                  "openspec-archive-change",
                ]
              : [],
          );
          __skillsLocation(partial ? "project" : "none");
          __skillsCheck({ projectFiles: 0, global: false });
        }, partial);
        await panel.getByRole("button", { name: "Refresh", exact: true }).click();
        await page.waitForFunction(
          () => __completed.filter((p) => p === "/project/skills").length === 2,
        );
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await page.waitForFunction(
          () =>
            __completed.includes("/project/skills-check") &&
            __completed.includes("/project/config/document"),
        );
        assert.equal(
          await panel
            .locator(".project-notices")
            .getByRole("button", { name: "Sync", exact: true })
            .count(),
          1,
        );
        assert.match(await panel.locator(".project-notices").innerText(), /openspec-verify-change/);
        assert.doesNotMatch(
          await panel.locator(".project-notices").innerText(),
          /Settings.*set up/i,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/setup").length),
          0,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          2,
        );
      }),
    );
});

test("Apply and Sync report missing or unverified skills without success or init repair", async (t) => {
  for (const operation of ["apply", "sync"])
    for (const mode of ["missing", "unverified"])
      await t.test(`${operation} ${mode}`, async () =>
        withPanel(async (browser, url) => {
          const page = await browser.newPage();
          await page.goto(url);
          const panel = page.frameLocator("iframe");
          await page.waitForFunction(
            () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
          );
          await page.evaluate((mode) => {
            __profile({
              name: "core",
              workflows: ["propose", "explore", "apply", "update", "sync", "archive"],
            });
            __skills([]);
            __skillsLocation("none");
            __skillsCheck({ projectFiles: 0, global: false });
            __workflowWriteMode(mode);
          }, mode);
          await panel.getByRole("button", { name: "Refresh", exact: true }).click();
          await page.waitForFunction(
            () => __completed.filter((p) => p === "/project/skills").length === 2,
          );
          if (operation === "apply") {
            await panel.getByRole("button", { name: "Settings", exact: true }).click();
            const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
            await dialog.getByRole("checkbox", { name: "Verify change", exact: true }).check();
            const apply = dialog.getByRole("button", { name: "Apply", exact: true });
            await apply.click();
            await apply.locator(':scope[aria-busy="false"]').waitFor();
            await dialog.getByRole("button", { name: "Close settings", exact: true }).click();
            await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
          } else {
            await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
            await page.waitForFunction(() => __completed.includes("/project/skills-check"));
            const sync = panel
              .locator(".project-notices")
              .getByRole("button", { name: "Sync", exact: true });
            assert.equal(await sync.count(), 1);
            await sync.click();
            await page.waitForFunction(
              () => __completed.filter((p) => p === "/project/skills").length === 3,
            );
            await sync.locator(":scope:not(:disabled)").waitFor();
          }
          await page.waitForFunction(() => __completed.includes("/project/skills-check"));
          const feedback = await page.evaluate(() => __requests.filter((r) => r.path === "toast"));
          const message =
            mode === "missing" ? "no tools or skills are configured" : "Verification read failed";
          assert.equal(
            feedback.some((r) => r.body.message.includes(message)),
            true,
          );
          if (operation === "apply")
            assert.equal(
              feedback.some((r) => /Workflows saved/.test(r.body.message)),
              true,
            );
          assert.equal(
            feedback.some((r) => r.body.kind === "success"),
            false,
          );
          assert.equal(
            await panel
              .locator(".project-notices")
              .getByRole("button", { name: "Sync", exact: true })
              .count(),
            1,
          );
          assert.equal(
            await page.evaluate(() => __requests.filter((r) => r.path === "/setup").length),
            0,
          );
          assert.equal(
            await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
            2,
          );
          assert.equal(
            await page.evaluate(
              (operation) =>
                __requests.filter(
                  (r) =>
                    r.path === (operation === "apply" ? "/settings/workflows" : "/project/sync"),
                ).length,
              operation,
            ),
            1,
          );
        }),
      );
});

test("Project sync alerts use location wording, retain reads and reconcile Sync without a listing", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(
      () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
    );
    await page.evaluate(() => __skillsCheck({ projectFiles: 3, global: true }));
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await page.waitForFunction(() =>
      ["/specs", "/project/config/document", "/project/skills-check"].every(
        (p) => __completed.filter((r) => r === p).length === 1,
      ),
    );
    const project = panel.locator(".project-page");
    const alert = project.locator(".project-notices");
    await alert.getByRole("button", { name: "Sync", exact: true }).waitFor();
    assert.match(await alert.innerText(), /3 project files/);
    assert.match(await alert.innerText(), /machine/);
    assert.equal(await project.getByRole("textbox").count(), 1);
    const gap = await project.evaluate(
      (n) =>
        n.querySelector(".document-properties > .field-group").getBoundingClientRect().top -
        n.querySelector(".project-notices").getBoundingClientRect().bottom,
    );
    assert.ok(Math.abs(gap - 16) < 1, String(gap));
    await project.getByRole("button", { name: "Back to changes", exact: true }).click();
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/project/skills-check").length,
      ),
      1,
    );
    for (const mode of ["reject", "lost"]) {
      await page.evaluate((mode) => __workflowWriteMode(mode), mode);
      await alert.getByRole("button", { name: "Sync", exact: true }).click();
      await page.waitForFunction(
        (mode) =>
          __requests.some(
            (r) =>
              r.path === "toast" &&
              (mode === "reject"
                ? /Workflow write failed/.test(r.body.message)
                : /uncertain/i.test(r.body.message)),
          ),
        mode,
      );
      if (mode === "reject")
        await alert.getByRole("button", { name: "Sync", exact: true }).waitFor();
      else {
        await alert
          .getByRole("button", { name: "Sync", exact: true })
          .locator(":scope:not(:disabled)")
          .waitFor();
        assert.match(await alert.innerText(), /Lost workflow reply/);
        assert.match(await alert.innerText(), /Sync outcome was uncertain/);
        assert.equal(
          await page.evaluate(() =>
            __requests.some(
              (r) =>
                r.path === "toast" &&
                r.body.kind === "error" &&
                r.body.message.includes("Lost workflow reply"),
            ),
          ),
          true,
        );
      }
    }
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/project/sync").length),
      2,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      1,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/project/skills-check").length,
      ),
      2,
    );
  });
});

test("Project skills check failures retain properties and Sync success refreshes only skills reads", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(() =>
      ["/project/skills", "/summaries"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await page.evaluate(() => __checkFailure(true));
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /Skills check failed/.test(r.body.message)),
    );
    assert.equal(
      await panel.getByRole("textbox", { name: "Planning root", exact: true }).inputValue(),
      root,
    );
    await page.waitForFunction(() =>
      ["/specs", "/project/config/document", "/project/skills-check"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/project/skills-check").length,
      ),
      1,
    );
    await page.evaluate(() => {
      __checkFailure(false);
      __skillsCheck({ projectFiles: 2, global: false });
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const sync = panel
      .locator(".project-notices")
      .getByRole("button", { name: "Sync", exact: true });
    await sync.waitFor();
    await page.waitForFunction(
      () =>
        __completed.filter((p) => p === "/changes").length === 2 &&
        __completed.filter((p) => p === "/project/skills").length === 2,
    );
    await page.evaluate(() => __holdWorkflowWrites());
    await sync.click();
    assert.equal(await sync.isDisabled(), true);
    await page.evaluate(() => __releaseWorkflowWrites());
    await panel.locator(".project-notices").waitFor({ state: "hidden" });
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills").length === 3,
    );
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => r.path === "toast" && /OpenSpec skills synced/.test(r.body.message)),
      ),
      true,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      2,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/project/skills-check").length,
      ),
      3,
    );
  });
});

test("Settings never offers setup for existing roots with zero or partial skills", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(
      () => __completed.includes("/project/skills") && __completed.includes("/summaries"),
    );
    await page.evaluate(() => {
      __skills([]);
      __skillsLocation("none");
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills").length === 2,
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    assert.equal(
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).count(),
      0,
    );
    await panel.getByRole("button", { name: "Close settings", exact: true }).click();
    await page.evaluate(() => {
      __skills(["openspec-propose"]);
      __skillsLocation("project");
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills").length === 3,
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    assert.equal(
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).count(),
      0,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/setup").length),
      0,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      3,
    );
  });
});

test("stage actions follow the configured and installed workflows, else the defaults", async () => {
  const bundle = await build({
    entryPoints: ["src/panel/workflow.ts"],
    bundle: true,
    format: "esm",
    platform: "neutral",
    write: false,
  });
  const { availableWorkflows, stageWorkflows } = await import(
    `data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`
  );
  const offer = (profile, skills = []) =>
    Object.fromEntries(
      ["planning", "ready", "progress", "complete"].map((stage) => [
        stage,
        stageWorkflows(
          stage,
          availableWorkflows(profile === undefined ? null : { skills, profile }),
        ),
      ]),
    );
  const defaults = {
    planning: ["propose", "explore"],
    ready: ["apply", "update", "explore"],
    progress: ["apply", "verify", "update"],
    complete: ["archive", "verify"],
  };
  assert.deepEqual(offer(undefined), defaults);
  assert.deepEqual(offer(null), defaults);
  const core = ["propose", "explore", "apply", "update", "sync", "archive"];
  assert.deepEqual(offer({ name: "core", workflows: core }), {
    ...defaults,
    progress: ["apply", "update"],
    complete: ["archive"],
  });
  assert.deepEqual(offer({ name: "core", workflows: core }, ["openspec-verify-change"]).complete, [
    "archive",
    "verify",
  ]);
  assert.deepEqual(offer({ name: "custom", workflows: ["continue", "ff"] }).planning, [
    "ff",
    "continue",
  ]);
  assert.deepEqual(offer({ name: "custom", workflows: ["ff"] }).ready, defaults.ready);
});

test("Change and all board modes share the native More-primary gap when closed and open", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__spacingResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __spacingResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    for (const width of [1000, 640, 311]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForFunction((size) => __spacingResizes.at(-1) === size, `${width}x900`);
      for (const font of [14, 24]) {
        await page.evaluate((font) => __fontSize(`${font}px`), font);
        await panel.locator(`html[style*="font-size: ${font}px"]`).waitFor();
        for (const theme of ["dark", "light"]) {
          await page.evaluate((theme) => __theme(theme), theme);
          await panel.locator(`html[data-oc-theme="${theme}"]`).waitFor();
          let reference = null;
          for (const mode of ["Card view", "Compact view", "List view", "Change"]) {
            if (mode === "Change") {
              await card.getByRole("button", { name: "first-change", exact: true }).press("Enter");
            } else if (await panel.getByRole("button", { name: mode, exact: true }).isVisible()) {
              await panel.getByRole("button", { name: mode, exact: true }).click();
            } else {
              await panel
                .getByRole("button", { name: "View and section options", exact: true })
                .click();
              await popover.getByRole("menuitem", { name: mode, exact: true }).click();
              await page.locator("#action-popover").waitFor({ state: "detached" });
            }
            const surface = mode === "Change" ? panel.locator(".detail-footer") : card;
            const more = surface.getByRole("button", { name: "More", exact: true });
            for (const open of [false, true]) {
              if (open) {
                await more.click();
                await popover.getByRole("menu").waitFor();
              }
              const measured = await surface.evaluate((n) => {
                const controls = [".workflow-more", ".workflow-main", ".workflow-destination"].map(
                  (selector) => n.querySelector(selector).getBoundingClientRect(),
                );
                return {
                  gap: controls[1].left - controls[0].right,
                  split: controls[2].left - controls[1].right,
                  targets: controls.map(({ width, height }) => ({ width, height })),
                };
              });
              reference ??= measured.gap;
              const context = JSON.stringify({ width, font, theme, mode, open, measured });
              assert.ok(reference > 0 && Math.abs(reference - 6) <= 0.01, context);
              assert.ok(Math.abs(measured.gap - reference) <= 0.01, context);
              assert.ok(Math.abs(measured.split) <= 0.01, context);
              assert.ok(
                measured.targets.every(({ width, height }) => width >= 44 && height >= 44),
                context,
              );
              if (open) {
                await more.click();
                await page.locator("#action-popover").waitFor({ state: "detached" });
              }
            }
            if (mode === "Change")
              await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
          }
        }
      }
    }
    await page.close();
  });
});

test("profile actions match card and detail, plan existing changes and preserve destinations", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    await page.evaluate(() => {
      __skills(["openspec-explore"]);
      __profile({ name: "custom", workflows: ["ff", "continue", "apply", "archive"] });
      __stage("first-change", "planning");
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByRole("button", { name: "Fast-forward", exact: true }).waitFor();
    for (const surface of [card, panel.locator(".detail")]) {
      if (surface !== card)
        await card.getByRole("button", { name: "first-change", exact: true }).click();
      await surface.getByRole("button", { name: "Run Fast-forward in", exact: true }).click();
      await popover.getByRole("menu").waitFor();
      assert.deepEqual(await popover.getByRole("menuitem").allTextContents(), ["New chat"]);
      await page.keyboard.press("Escape");
      await surface.getByRole("button", { name: "Fast-forward", exact: true }).click();
      await page.waitForFunction(() => __draft().includes("openspec-ff-change"));
      const ff = await page.evaluate(() => __draft());
      assert.match(ff, /existing|already exists/);
      assert.match(ff, /Goal: Read the proposal/);
      assert.match(ff, /Do not create another change or implement code/);
      await surface.getByRole("button", { name: "More", exact: true }).click();
      await popover.getByRole("menu").waitFor();
      assert.deepEqual(await popover.getByRole("menuitem").allTextContents(), [
        "Continue in current chat",
        "Continue in new chat",
        "Explore in current chat",
        "Explore in new chat",
      ]);
      await popover
        .getByRole("menuitem", { name: "Continue in current chat", exact: true })
        .click();
      await page.waitForFunction(() => __draft().includes("openspec-continue-change"));
      const next = await page.evaluate(() => __draft());
      assert.match(next, /next ready planning artefact.*then stop/);
      assert.match(next, /Do not create another change or implement code/);
      assert.match(next, /Goal: Read the proposal/);
    }
    assert.equal(
      (await page.evaluate(() => __requests)).filter((r) => r.path === "start-session").length,
      0,
    );
    await panel
      .locator(".detail")
      .getByRole("button", { name: "Run Fast-forward in", exact: true })
      .click();
    await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((r) => r.path === "start-session").length === 1,
    );
    assert.match(
      await page.evaluate(() => __requests.find((r) => r.path === "start-session").body.text),
      /openspec-ff-change/,
    );
    await panel.locator(".detail").getByRole("button", { name: "More", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Continue in new chat", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((r) => r.path === "start-session").length === 2,
    );
    assert.match(
      await page.evaluate(() => __requests.filter((r) => r.path === "start-session")[1].body.text),
      /openspec-continue-change/,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => __stage("first-change", "complete"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByRole("button", { name: "Archive", exact: true }).waitFor();
    assert.equal(await card.getByRole("button", { name: "More", exact: true }).count(), 0);
    await card.getByRole("button", { name: "first-change", exact: true }).click();
    assert.equal(
      await panel.locator(".detail").getByRole("button", { name: "More", exact: true }).count(),
      0,
    );
  });
});

test("a profile change during destination inspection refuses a stale workflow before dispatch", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await page.waitForFunction(() =>
      ["/project/skills", "/summaries"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await page.evaluate(() => {
      __skills([]);
      __profile({ name: "custom", workflows: ["ff", "continue"] });
      __stage("first-change", "planning");
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "Fast-forward", exact: true }).waitFor();
    await page.evaluate(() => __holdProjectReads());
    await card.getByRole("button", { name: "Run Fast-forward in", exact: true }).click();
    await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
    await page.evaluate(() => __profile({ name: "custom", workflows: ["continue"] }));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((p) => p === "/project/skills").length === 3,
    );
    await page.evaluate(() => __releaseProjectReads());
    await card
      .getByRole("button", { name: "Continue", exact: true })
      .locator(":scope:not(:disabled)")
      .waitFor();
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "start-session" || r.path === "compose").length,
      ),
      0,
    );
  });
});

test("detail compact controls retain footer utilities and focus across themes, refresh and narrow layouts", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ hasTouch });
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      const footer = panel.locator(".detail-footer");
      const more = footer.getByRole("button", { name: "More", exact: true });
      assert.equal(await more.count(), 1, "detail uses the compact More control");
      const utilities = await footer.locator(".detail-heading-actions").elementHandle();
      for (const [stage, primary] of [
        ["planning", "Propose"],
        ["ready", "Apply"],
        ["progress", "Apply"],
        ["complete", "Archive"],
      ]) {
        await page.evaluate((stage) => __stage("first-change", stage), stage);
        await footer.getByRole("button", { name: "Refresh", exact: true }).click();
        await footer.getByRole("button", { name: primary, exact: true }).waitFor();
        const retained = await more.elementHandle();
        const main = await footer
          .getByRole("button", { name: primary, exact: true })
          .elementHandle();
        await more.focus();
        for (const width of [900, 320]) {
          await page.setViewportSize({ width, height: 900 });
          for (const mode of ["light", "dark"]) {
            await page.evaluate((mode) => __theme(mode), mode);
            await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
            assert.equal(
              await retained.evaluate(
                (node) => node.isConnected && node === document.activeElement,
              ),
              true,
            );
            assert.equal(await main.evaluate((node) => node.isConnected), true);
            assert.equal(await utilities.evaluate((node) => node.isConnected), true);
            assert.deepEqual(
              await footer
                .locator(".workflow-actions button")
                .evaluateAll((nodes) =>
                  nodes.map((node) => node.getAttribute("aria-label") ?? node.textContent),
                ),
              ["More", primary, `Run ${primary} in`],
            );
            assert.equal(
              await footer.evaluate((node) => {
                const row = node.querySelector(".view-actions");
                const controls = row.querySelector(".workflow-actions");
                const [more, main] = controls.children;
                return (
                  more.getBoundingClientRect().right <= main.getBoundingClientRect().left &&
                  Math.abs(
                    controls.getBoundingClientRect().right - row.getBoundingClientRect().right,
                  ) < 1 &&
                  node.scrollWidth <= node.clientWidth
                );
              }),
              true,
            );
            assert.equal(
              await panel.locator("html").evaluate((node) => node.scrollWidth <= node.clientWidth),
              true,
            );
            await page.keyboard.press("Tab");
            assert.equal(await main.evaluate((node) => node === document.activeElement), true);
            await page.keyboard.press("Tab");
            assert.equal(
              await footer
                .getByRole("button", { name: `Run ${primary} in`, exact: true })
                .evaluate((node) => node === document.activeElement),
              true,
            );
            await more.focus();
            assert.equal(await more.textContent(), "");
            assert.equal(await more.evaluate((node) => !!node.closest(".workflow-button")), false);
            for (const activation of ["pointer", "keyboard"]) {
              if (activation === "pointer") await more.click();
              else await more.press("Enter");
              await popover.getByRole("menu").press("Escape");
              await more.and(panel.locator(":focus")).waitFor();
            }
            assert.equal(
              await footer.getByRole("button", { name: "Delete change", exact: true }).isEnabled(),
              true,
            );
            assert.equal(
              await footer.getByRole("button", { name: "Refresh", exact: true }).isEnabled(),
              true,
            );
          }
        }
        const reads = await page.evaluate(
          () => __completed.filter((path) => path === "/summaries").length,
        );
        await footer.getByRole("button", { name: "Refresh", exact: true }).dispatchEvent("click");
        await page.waitForFunction(
          (reads) => __completed.filter((path) => path === "/summaries").length === reads + 1,
          reads,
        );
        await footer.locator(".refresh-control button:enabled").waitFor();
        assert.equal(await retained.evaluate((node) => node === document.activeElement), true);
      }
      await footer.getByRole("button", { name: "Delete change", exact: true }).click();
      await panel.getByRole("dialog").getByRole("button", { name: "Cancel", exact: true }).click();
      assert.equal(
        await page.evaluate(() =>
          __requests.some((r) => ["/delete", "compose", "start-session"].includes(r.path)),
        ),
        false,
      );
      await page.close();
    }
  });
});

for (const surface of ["card", "detail"])
  test(`${surface} More retains launch guards for stale stages, contexts, removals and pending actions`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      if (surface === "detail")
        await panel.getByRole("button", { name: "first-change", exact: true }).click();
      const card = panel
        .locator(surface === "card" ? ".change-card" : ".detail")
        .filter({ hasText: "first-change" });
      const more = card.getByRole("button", { name: "More", exact: true });
      await card.waitFor();
      assert.equal(await more.count(), 1, "board More control");
      await more.click();
      await popover.getByRole("menuitem", { name: "Verify in current chat", exact: true }).click();
      await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        0,
      );
      await more.click();
      await popover.getByRole("menuitem", { name: "Update in new chat", exact: true }).click();
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "start-session").length === 1,
      );
      const launch = await page.evaluate(
        () => __requests.find((r) => r.path === "start-session").body,
      );
      assert.match(launch.text, /openspec-update-change/);
      assert.equal(launch.worktree, undefined);
      await page.evaluate(() => __holdStart());
      const arrow = card.getByRole("button", { name: "Run Apply in", exact: true });
      await arrow.press("Enter");
      await popover.getByRole("menu").press("End");
      await popover.getByRole("menu").press("Enter");
      await card.locator("button.workflow-main:disabled").waitFor();
      assert.equal(
        await arrow.evaluate(
          (node) => document.activeElement === node || document.activeElement === document.body,
        ),
        true,
        "busy disabling must not redirect focus to the change name",
      );
      assert.equal(await more.isDisabled(), true);
      assert.equal(
        await card.getByRole("button", { name: "Run Apply in", exact: true }).isDisabled(),
        true,
      );
      await page.evaluate(() => __releaseStart());
      await card.locator("button.workflow-main:not(:disabled)").waitFor();
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "start-session").at(-1).body.worktree.name,
        ),
        "first-change",
      );
      for (const replacement of ["session", "stage", "removed", "directory"]) {
        if (replacement === "directory") {
          await page.evaluate(() => __recreate("first-change"));
          await panel.getByRole("button", { name: "Refresh", exact: true }).click();
        }
        await more.click();
        await popover.getByRole("menuitem").first().waitFor();
        const obsolete = await page.evaluate(
          () => __menuRequests.filter(({ path }) => path === "popover-open").at(-1).body,
        );
        const before = await page.evaluate(
          () => __requests.filter((r) => ["compose", "start-session"].includes(r.path)).length,
        );
        if (replacement === "session") {
          await panel.locator("body").evaluate(() => {
            window.__sessionDelivered = new Promise((resolve) => {
              const delivered = (event) => {
                if (
                  event.data?.channel === "openchamber.sdk" &&
                  event.data.type === "session" &&
                  event.data.payload.session?.id === "replacement"
                ) {
                  window.removeEventListener("message", delivered);
                  resolve();
                }
              };
              window.addEventListener("message", delivered);
            });
          });
          await page.evaluate(() => __session("replacement"));
          await panel.locator("body").evaluate(() => window.__sessionDelivered);
        }
        if (replacement === "stage") {
          await page.evaluate(() => __stage("first-change", "complete"));
          await panel
            .getByRole("button", { name: "Refresh", exact: true })
            .evaluate((node) => node.click());
          await card.getByRole("button", { name: "Archive", exact: true }).waitFor();
        }
        if (replacement === "removed") {
          await page.evaluate(() => __remove("first-change"));
          await panel
            .getByRole("button", { name: "Refresh", exact: true })
            .evaluate((node) => node.click());
          if (surface === "card") await card.waitFor({ state: "detached" });
          else await card.locator(".workflow-main:disabled").waitFor();
        }
        if (replacement === "directory") {
          await page.evaluate(() => __directory("/other-project"));
          await panel.getByText("other-project", { exact: true }).waitFor();
        }
        await page.locator("#action-popover").waitFor({ state: "detached" });
        await page.evaluate(
          ({ data, id }) =>
            __serviceEvent("action-menu-selection", {
              ownerId: data.ownerId,
              openingId: id,
              itemId: "0",
            }),
          obsolete,
        );
        await panel
          .locator("body")
          .evaluate(
            () =>
              new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          );
        assert.deepEqual(
          await page.evaluate(
            (before) =>
              __requests.filter((r) => ["compose", "start-session"].includes(r.path)).slice(before),
            before,
          ),
          [],
          `${surface}: ${replacement} replacement must not dispatch a retained selection`,
        );
      }
    });
  });

test("board card activity retains its title slot, geometry and focused controls", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 800 } });
    await page.goto(`${url}?workflow-links`);
    const panel = page.frameLocator("iframe");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
    await page.evaluate(() => __session(null));
    await card.locator(".session-activity button:disabled").waitFor();
    const primary = card.getByRole("button", { name: "Apply", exact: true });
    await primary.focus();
    const idle = await card.evaluate((node) => {
      window.__cardActivity = node.querySelector(".session-activity button");
      return {
        height: node.getBoundingClientRect().height,
        titleWidth: node.querySelector(".card-main").getBoundingClientRect().width,
        titleHeight: node.querySelector(".card-title-row").getBoundingClientRect().height,
      };
    });
    assert.equal(
      await card
        .locator(".session-activity")
        .evaluate(
          (node) =>
            node.querySelector("button").disabled &&
            node.querySelector("button").getClientRects().length > 0 &&
            node.querySelector("button").getAttribute("aria-label") === "Track in this chat" &&
            node.querySelector("button path").getAttribute("d") !== "M6 12h12",
        ),
      true,
    );
    for (const activity of ["running", "waiting-question", "idle"]) {
      await page.evaluate(
        (activity) =>
          __sessions([
            {
              id: "board-activity",
              title: "Working",
              projectId: "origin-project",
              directory: "/tmp/fixture-project",
              parentId: null,
              createdAt: 1,
              updatedAt: 2,
              archivedAt: null,
              worktree: null,
              activity,
              outcome: null,
              items: [__requests.find((r) => r.path === "session-link").body],
            },
          ]),
        activity,
      );
      if (activity !== "idle")
        await card
          .getByRole("button", {
            name: activity === "running" ? "Running: Working" : "Waiting: Working",
            exact: true,
          })
          .waitFor();
      else await card.locator('.session-activity[data-state="idle"] button:disabled').waitFor();
      assert.deepEqual(
        await card.evaluate((node) => ({
          height: node.getBoundingClientRect().height,
          titleWidth: node.querySelector(".card-main").getBoundingClientRect().width,
          titleHeight: node.querySelector(".card-title-row").getBoundingClientRect().height,
        })),
        idle,
      );
      assert.equal(await primary.evaluate((node) => node === document.activeElement), true);
      assert.equal(
        await card
          .locator(".session-activity button")
          .evaluate((node) => node === window.__cardActivity),
        true,
      );
    }
  });
});

test("board card layout retains native sizes and focus at 320px, host text sizes and both themes", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 900, height: 900 }, hasTouch });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      const card = panel.locator(".change-card").filter({ hasText: "first-change" });
      const more = card.getByRole("button", { name: "More", exact: true });
      await card.waitFor();
      assert.equal(await more.count(), 1, "board More control");
      await more.waitFor();
      await page.evaluate(() =>
        __areas("first-change", ["alpha", "beta", "long-label-".repeat(10)]),
      );
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await card.locator(".area-label").getByText("alpha", { exact: true }).waitFor();
      const reads = await page.evaluate(
        () => __requests.filter((r) => ["/changes", "/summaries"].includes(r.path)).length,
      );
      await more.focus();
      for (const width of [320, 900]) {
        await page.setViewportSize({ width, height: 900 });
        for (const mode of ["light", "dark"]) {
          await page.evaluate((mode) => __theme(mode), mode);
          for (const size of [14, 22]) {
            await page.evaluate((size) => __fontSize(size + "px"), size);
            await panel
              .locator("html")
              .evaluate(
                () =>
                  new Promise((resolve) =>
                    requestAnimationFrame(() => requestAnimationFrame(resolve)),
                  ),
              );
            assert.equal(await more.isVisible(), true);
            await more.focus();
            assert.deepEqual(
              await card
                .locator(".card-actions button")
                .evaluateAll((nodes) =>
                  nodes.map((node) => node.getAttribute("aria-label") ?? node.textContent),
                ),
              ["More", "Apply", "Run Apply in"],
            );
            assert.equal(
              await card.locator(".card-actions").evaluate((node) => {
                const [more, primary] = node.children;
                return (
                  getComputedStyle(node).justifyContent === "flex-end" &&
                  more.getBoundingClientRect().right <= primary.getBoundingClientRect().left &&
                  Math.abs(
                    primary.getBoundingClientRect().right - node.getBoundingClientRect().right,
                  ) < 1
                );
              }),
              true,
              "card controls align to the right in DOM and visual order",
            );
            await more.focus();
            await page.keyboard.press("Tab");
            assert.equal(
              await card
                .getByRole("button", { name: "Apply", exact: true })
                .evaluate((node) => node === document.activeElement),
              true,
            );
            await page.keyboard.press("Tab");
            assert.equal(
              await card
                .getByRole("button", { name: "Run Apply in", exact: true })
                .evaluate((node) => node === document.activeElement),
              true,
            );
            await page.keyboard.press("Shift+Tab");
            await page.keyboard.press("Shift+Tab");
            assert.ok(
              await more.evaluate(
                (node) =>
                  node.getBoundingClientRect().height >=
                  (parseFloat(getComputedStyle(document.documentElement).fontSize) *
                    (matchMedia("(pointer: coarse)").matches ? 36 : 28)) /
                    14 -
                    1,
              ),
            );
            assert.equal(
              await panel
                .locator(".board-body")
                .evaluate((node) => node.scrollWidth <= node.clientWidth),
              true,
            );
          }
        }
      }
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => ["/changes", "/summaries"].includes(r.path)).length,
        ),
        reads,
      );
      await page.close();
    }
  });
});

test("board card More discloses from one plain undivided trigger", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const more = card.getByRole("button", { name: "More", exact: true });
    await more.waitFor();
    assert.equal(await more.textContent(), "");
    assert.equal(await more.locator("svg").count(), 1);
    assert.equal(await more.locator("path").getAttribute("d"), "M5 12h.01M12 12h.01M19 12h.01");
    assert.equal(await more.getAttribute("title"), "More");
    assert.equal(await more.evaluate((node) => node.closest(".workflow-button")), null);
    assert.equal(await more.locator("button, [tabindex], .oc-sdk-separator").count(), 0);
    for (const width of [900, 1000]) {
      await page.setViewportSize({ width, height: 900 });
      for (const mode of ["light", "dark"]) {
        await page.evaluate((mode) => __theme(mode), mode);
        await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
        assert.equal(
          await more.evaluate((node) => {
            const style = getComputedStyle(node);
            return (
              parseFloat(style.borderTopLeftRadius) > 0 &&
              style.borderTopLeftRadius === style.borderTopRightRadius
            );
          }),
          true,
        );
        assert.equal(
          await card
            .getByRole("button", { name: "Run Apply in", exact: true })
            .evaluate((node) => getComputedStyle(node).borderTopLeftRadius),
          "0px",
          "the primary split retains its join and divider",
        );
        for (const activation of ["pointer", "keyboard"]) {
          if (activation === "pointer") await more.click();
          else await more.press("Enter");
          await popover.getByRole("menu").waitFor();
          await popover.getByRole("menu").press("Escape");
          await more.and(panel.locator(":focus")).waitFor();
        }
      }
    }
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => ["compose", "start-session"].includes(r.path)),
      ),
      false,
    );
  });
});

test("cards keep native active-phase captions and retained geometry across modes and widths", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const taskless = panel.locator(".change-card").filter({ hasText: "second-change" });
    await card.waitFor();
    assert.equal(
      await card.getByRole("progressbar", { name: "1 of 2 tasks complete", exact: true }).count(),
      1,
    );
    assert.equal(await card.getByRole("progressbar").count(), 1);
    assert.equal(
      await taskless.getByRole("progressbar", { name: "3 of 3 artefacts complete" }).count(),
      1,
    );
    assert.equal(await taskless.getByText("No tasks yet").count(), 0);
    await page.evaluate(() => __proposalStatus("ready"));
    await panel.getByRole("button", { name: "Refresh" }).click();
    await card.getByText("2 of 3 artefacts complete", { exact: true }).waitFor();
    assert.equal(
      await card.locator(".card-phase-progress").getAttribute("data-phase"),
      "artifacts",
    );
    assert.equal(
      await card
        .locator(".card-phase-progress .oc-sdk-progress-label")
        .evaluate((n) => getComputedStyle(n).fontSize),
      "10.5px",
    );
    await page.evaluate(() => __proposalStatus("done"));
    await panel.getByRole("button", { name: "Refresh" }).click();
    await card.getByText("1 of 2 tasks complete", { exact: true }).waitFor();
    await page.evaluate(() => {
      artifacts.splice(
        0,
        artifacts.length,
        { id: "proposal", status: "done", outputPath: "proposal.md", requires: [] },
        { id: "specs", status: "done", outputPath: "specs/**/*.md", requires: ["proposal"] },
        { id: "design", status: "ready", outputPath: "design.md", requires: ["specs"] },
        { id: "tasks", status: "blocked", outputPath: "tasks.md", requires: ["design"] },
        { id: "optional", status: "ready", outputPath: "optional.md", requires: [] },
      );
      changes[0].completedTasks = 0;
      changes[0].totalTasks = 0;
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card
      .getByRole("progressbar", { name: "2 of 4 artefacts complete", exact: true })
      .waitFor();
    assert.equal(await card.getByRole("progressbar").count(), 1);
    await page.evaluate(() => {
      artifacts[1].status = "skipped";
      artifacts[2].id = "custom-design";
      artifacts[3].requires = ["custom-design"];
      changes[0].completedTasks = 2;
      changes[0].totalTasks = 5;
      __areas("first-change", ["one", "two", "three", "four", "five"]);
      __stage("second-change", "ready");
      changes[1].completedTasks = 0;
      changes[1].totalTasks = 0;
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card
      .getByRole("progressbar", { name: "2 of 4 artefacts complete", exact: true })
      .waitFor();
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("switch", { name: "Tooltips", exact: true }).uncheck();
    await panel.getByRole("button", { name: "Close settings", exact: true }).click();
    const reads = await page.evaluate(() => __requests.filter((r) => r.path !== "storage").length);
    for (const presentation of ["compact", "board"]) {
      await panel
        .getByRole("button", {
          name: presentation === "board" ? "Card view" : "Compact view",
          exact: true,
        })
        .click();
      await page.waitForFunction(
        (value) => __deviceStored()["presentation:changes"] === value,
        presentation,
      );
      const writes = await page.evaluate(
        () => __requests.filter((r) => r.path === "storage" && r.body.op === "set").length,
      );
      for (const width of [1000, 720, 640, 360, 320, 311, 1000]) {
        await page.setViewportSize({ width, height: 800 });
        await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x800`);
        for (const mode of ["light", "dark"]) {
          await page.evaluate((mode) => __theme(mode), mode);
          await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
          const compact = presentation === "compact";
          assert.equal(await card.locator(".card-goal").isVisible(), !compact);
          assert.equal(
            await card.getByRole("button", { name: "More", exact: true }).isVisible(),
            true,
          );
          {
            const rows = await card.evaluate((node) => {
              const bounds = (selector) => node.querySelector(selector).getBoundingClientRect();
              const progress = bounds(".card-phase-progress");
              const labels = bounds(".affected-areas");
              const actions = bounds(".card-actions");
              return {
                progressBottom: progress.bottom,
                progressTop: progress.top,
                labelBottom: labels.bottom,
                actionTop: actions.top,
                lowerTop: Math.min(labels.top, actions.top),
                labelCentre: (labels.top + labels.bottom) / 2,
                actionCentre: (actions.top + actions.bottom) / 2,
                gap: actions.left - labels.right,
              };
            });
            if (compact) {
              assert.ok(rows.progressBottom < rows.lowerTop, JSON.stringify(rows));
              assert.ok(Math.abs(rows.labelCentre - rows.actionCentre) < 1, JSON.stringify(rows));
              assert.ok(rows.gap >= 12 - 1, JSON.stringify(rows));
            } else {
              assert.ok(
                rows.labelBottom < rows.progressTop && rows.progressBottom < rows.actionTop,
                JSON.stringify(rows),
              );
            }
            const empty = await taskless.evaluate((node) => ({
              lower: node.querySelector(".card-lower").getBoundingClientRect().height,
              actions: node.querySelector(".card-actions").getBoundingClientRect().height,
              progress: node.querySelector(".card-phase-progress").getBoundingClientRect().height,
            }));
            assert.ok(empty.lower >= empty.progress + empty.actions, JSON.stringify(empty));
          }
          const metric = card.locator(".card-phase-progress");
          assert.equal(await card.getByRole("group").count(), 0);
          assert.equal(await metric.getAttribute("aria-label"), null);
          assert.equal(await card.getByRole("progressbar").count(), 1);
          assert.equal(await metric.locator(".oc-sdk-progress-label").isVisible(), !compact);
          assert.equal(await metric.getAttribute("title"), null);
          assert.equal(
            await metric.getByRole("progressbar").getAttribute("aria-label"),
            "2 of 4 artefacts complete",
          );
          assert.match(await metric.ariaSnapshot(), /2 of 4 artefacts complete/);
          const geometry = await card.evaluate((node) => ({
            muted: getComputedStyle(
              node.querySelector(".card-phase-progress .oc-sdk-progress-fill"),
            ).backgroundColor,
            expected: getComputedStyle(document.documentElement)
              .getPropertyValue("--oc-muted")
              .trim(),
            overflow: document.documentElement.scrollWidth > innerWidth,
            captions: node.querySelector(".card-phase-progress .oc-sdk-progress-label").textContent,
          }));
          assert.equal(geometry.overflow, false);
          const colour = await card.evaluate((node) => {
            const probe = document.createElement("span");
            probe.style.color = "var(--oc-muted)";
            node.append(probe);
            const expected = getComputedStyle(probe).color;
            probe.remove();
            return expected;
          });
          assert.equal(geometry.muted, colour);
          assert.equal(
            await panel.locator(".board-shell").getAttribute("data-presentation"),
            presentation,
          );
        }
      }
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "storage" && r.body.op === "set").length,
        ),
        writes,
      );
    }
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path !== "storage").length),
      reads,
    );
    await page.evaluate(() => {
      artifacts[2].status = "done";
      artifacts[3].status = "skipped";
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.locator('.card-phase-progress[data-phase="tasks"]').waitFor();
    assert.equal(await card.getByRole("progressbar").count(), 1);
    await card.getByText("2 of 5 tasks complete", { exact: true }).waitFor();
    await page.close();
  });
});

test("approved archived long Goal stays uncapped with reachable documents and a fixed footer", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const goal = "Archived goals remain fully readable. ".repeat(30);
    await page.evaluate(
      (goal) =>
        __archived([
          {
            id: "2026-01-01-long-goal",
            completedTasks: 1,
            totalTasks: 1,
            goal,
            affectedAreas: ["literal label"],
          },
        ]),
      goal,
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).click();
    await panel.getByRole("button", { name: "2026-01-01-long-goal", exact: true }).click();
    const input = panel.getByRole("textbox", { name: "Goal", exact: true });
    assert.equal(await input.inputValue(), goal);
    assert.equal(await input.isEditable(), false);
    assert.equal(
      await input.evaluate((n) => n.clientHeight > 80 && n.scrollHeight <= n.clientHeight + 2),
      true,
    );
    assert.equal(await panel.locator(".detail-content").evaluate((n) => n.scrollTop), 0);
    assert.equal(await panel.getByRole("button", { name: /^Generate (goal|labels)/ }).count(), 0);
    await panel.getByRole("tab", { name: /^Tasks/ }).click();
    await panel.getByRole("heading", { name: "Archived tasks.md", exact: true }).waitFor();
    await panel.locator(".detail-content").evaluate((n) => {
      n.scrollTop = n.scrollHeight;
    });
    const end = await panel
      .getByRole("heading", { name: "Archived tasks.md", exact: true })
      .evaluate((n) => {
        const rect = n.getBoundingClientRect();
        return {
          top: rect.top,
          bottom: rect.bottom,
          tabs: document.querySelector(".detail-toolbar").getBoundingClientRect().bottom,
          footer: document.querySelector(".detail-footer").getBoundingClientRect().top,
          visible:
            rect.top >=
              document.querySelector(".detail-toolbar").getBoundingClientRect().bottom - 1 &&
            rect.bottom <= document.querySelector(".detail-footer").getBoundingClientRect().top + 1,
        };
      });
    assert.equal(end.visible, true, JSON.stringify(end));
    assert.equal(
      await panel
        .locator(".detail-footer")
        .evaluate((n) => n.getBoundingClientRect().bottom <= innerHeight),
      true,
    );
    assert.equal(
      await page.evaluate(() => __requests.some((r) => ["/metadata", "/tasks"].includes(r.path))),
      false,
    );
  });
});

test("release flags retain search, collapse controls and read-only Config and Specs", async (t) => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 360, height: 640 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await t.test(
      "disabled Board filtering omits its entry point",
      {
        skip: releaseFeatures.boardFiltering && "Board filtering is enabled",
      },
      async () => {
        assert.equal(await panel.getByRole("button", { name: /Filter/i }).count(), 0);
        assert.equal(await panel.locator('button[aria-label="Filter"]').count(), 0);
        assert.equal(await panel.locator('button[aria-label="Labels"]').count(), 0);
        assert.equal(await page.locator("#action-popover").count(), 0);
      },
    );
    for (const name of ["Collapse all", "Expand all"]) {
      await panel.getByRole("button", { name: "View and section options", exact: true }).click();
      await popover.getByRole("menuitem", { name, exact: true }).click();
    }
    await panel.getByRole("searchbox").fill("first");
    assert.equal(await panel.locator(".change-card").count(), 1);
    await page.evaluate((authoring) => {
      if (!authoring) __configFailure();
      __document("config.yaml", "schema: spec-driven\n" + "context: long config\n".repeat(100));
      __document(
        "search",
        "# search\n\n" + "Project requirements.\n\n".repeat(100) + "End of spec",
      );
    }, releaseFeatures.projectAuthoring);
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await panel.getByRole("tab", { name: "Config", exact: true }).waitFor();
    assert.equal(
      await panel.getByRole("tab", { name: "Config", exact: true }).getAttribute("aria-selected"),
      "true",
    );
    await panel.locator(".project-page pre").filter({ hasText: "schema: spec-driven" }).waitFor();
    assert.deepEqual(
      await panel.locator(".project-page").evaluate((view) => {
        const fields = view.querySelectorAll(".oc-sdk-field");
        const tabs = view.querySelector(".artifact-tabs");
        const active = tabs.querySelector('[aria-selected="true"]');
        const content = view.querySelector('[role="tabpanel"]');
        return {
          fields: fields.length,
          tabsGap: tabs.getBoundingClientRect().top - fields[0].getBoundingClientRect().bottom,
          scrollingProperties: !!fields[0].closest(".view-scroll"),
          titleOnly: view.querySelector(".view-header").children.length === 1,
          linked:
            !!content &&
            active.getAttribute("aria-controls") === content.id &&
            content.getAttribute("aria-labelledby") === active.id &&
            !content.contains(tabs),
        };
      }),
      { fields: 1, tabsGap: 16, scrollingProperties: true, titleOnly: true, linked: true },
    );
    await t.test(
      "disabled Project authoring omits controls and config-presence reads",
      {
        skip: releaseFeatures.projectAuthoring && "Project authoring is enabled",
      },
      async () => {
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/project/config").length),
          0,
          "hidden authoring must not inspect config presence",
        );
        assert.equal(
          await panel.locator(".project-page .workflow-button, .project-page [role=menu]").count(),
          0,
        );
        assert.equal(
          await panel
            .getByRole("button", {
              name: /^(Create config|Update config|Generate specs|Run .* in)$/,
            })
            .count(),
          0,
        );
      },
    );
    assert.equal(await page.evaluate(() => __requests.some((r) => r.path === "/spec")), false);
    const project = panel.locator(".project-page");
    const scroller = project.locator(".view-scroll");
    const fixed = await project.locator(".view-header, .view-footer").evaluateAll((nodes) =>
      nodes.map((n) => ({
        top: n.getBoundingClientRect().top,
        bottom: n.getBoundingClientRect().bottom,
      })),
    );
    await scroller.evaluate((n) => {
      n.scrollTop = n.scrollHeight;
    });
    const configScroll = await scroller.evaluate((n) => n.scrollTop);
    assert.ok(configScroll > 0);
    const configReads = await page.evaluate(
      () => __completed.filter((path) => path === "/project/config/document").length,
    );
    const refresh = project.getByRole("button", { name: "Refresh", exact: true });
    await refresh.click();
    await page.waitForFunction(
      (count) =>
        __completed.filter((path) => path === "/project/config/document").length === count + 1,
      configReads,
    );
    assert.equal(await scroller.evaluate((node) => node.scrollTop), configScroll);
    assert.equal(await refresh.evaluate((node) => node === document.activeElement), true);
    assert.equal(
      await project.evaluate((view) => {
        const scroll = view.querySelector(".view-scroll");
        const toolbar = view.querySelector(".document-toolbar");
        const properties = view.querySelector(".document-properties");
        const pre = view.querySelector("pre");
        return (
          Math.abs(toolbar.getBoundingClientRect().top - scroll.getBoundingClientRect().top) < 1 &&
          properties.getBoundingClientRect().bottom <= toolbar.getBoundingClientRect().top &&
          pre.getBoundingClientRect().bottom <=
            view.querySelector(".view-footer").getBoundingClientRect().top &&
          pre.scrollHeight <= pre.clientHeight + 1
        );
      }),
      true,
    );
    await panel.getByRole("tab", { name: /^Specs/ }).click();
    await panel.locator(".project-page summary").filter({ hasText: "search" }).click();
    await panel.getByRole("heading", { name: "search", exact: true }).waitFor();
    const specNode = await panel
      .getByRole("heading", { name: "search", exact: true })
      .elementHandle();
    const summary = panel.locator(".project-page summary").filter({ hasText: "search" });
    await summary.focus();
    await scroller.evaluate((n) => {
      n.scrollTop = n.scrollHeight;
    });
    assert.equal(
      await project
        .getByText("End of spec", { exact: true })
        .evaluate(
          (n) =>
            n.getBoundingClientRect().bottom <=
            document.querySelector(".project-page .view-footer").getBoundingClientRect().top,
        ),
      true,
    );
    const specScroll = await scroller.evaluate((n) => n.scrollTop);
    await page.evaluate(() => __theme("light"));
    assert.equal(await scroller.evaluate((n) => n.scrollTop), specScroll);
    assert.equal(await summary.evaluate((n) => document.activeElement === n), true);
    assert.equal(await specNode.evaluate((n) => n.isConnected), true);
    await panel.getByRole("tab", { name: "Config", exact: true }).click();
    assert.equal(
      await project.evaluate((view) => {
        const scroll = view.querySelector(".view-scroll");
        const tabs = view.querySelector(".document-toolbar");
        const panel = view.querySelector('[role="tabpanel"]');
        return (
          Math.abs(tabs.getBoundingClientRect().top - scroll.getBoundingClientRect().top) < 1 &&
          Math.abs(panel.getBoundingClientRect().top - tabs.getBoundingClientRect().bottom) < 1
        );
      }),
      true,
    );
    await panel.getByRole("tab", { name: /^Specs/ }).click();
    const selectedScroll = await scroller.evaluate((n) => n.scrollTop);
    assert.ok(
      selectedScroll < specScroll,
      "selecting a tab starts its document rather than restoring deep scroll",
    );
    assert.deepEqual(
      await project.locator(".view-header, .view-footer").evaluateAll((nodes) =>
        nodes.map((n) => ({
          top: n.getBoundingClientRect().top,
          bottom: n.getBoundingClientRect().bottom,
        })),
      ),
      fixed,
    );
    assert.equal(await page.evaluate(() => __requests.filter((r) => r.path === "/spec").length), 1);
    assert.equal(
      await panel.getByRole("textbox", { name: "Planning root", exact: true }).isDisabled(),
      true,
    );
    assert.equal(await panel.getByRole("textbox", { name: "Skills", exact: true }).count(), 0);
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => ["compose", "start-session", "generate"].includes(r.path)),
      ),
      false,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    assert.equal(await scroller.evaluate((n) => n.scrollTop), selectedScroll);
    assert.equal(await specNode.evaluate((n) => n.isConnected), true);
    const reads = await page.evaluate(
      () => __completed.filter((path) => path === "/project/config/document").length,
    );
    await panel
      .locator(".project-page")
      .getByRole("button", { name: "Refresh", exact: true })
      .click();
    await page.waitForFunction(
      (n) => __completed.filter((path) => path === "/project/config/document").length === n + 1,
      reads,
    );
    await t.test(
      "disabled Project authoring keeps presence reads gated on reopen and Refresh",
      {
        skip: releaseFeatures.projectAuthoring && "Project authoring is enabled",
      },
      async () => {
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/project/config").length),
          0,
          "reopening and refreshing read-only Project must not inspect config presence",
        );
      },
    );
    assert.equal(await page.evaluate(() => __requests.some((r) => r.path === "toast")), false);
  });
});

test("Project tab changes pin the document start for pointer, touch and keyboard with short, empty or loading content", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      for (const content of ["short", "empty", "loading"]) {
        const page = await browser.newPage({ viewport: { width: 360, height: 640 }, hasTouch });
        await page.goto(url);
        const panel = page.frameLocator("iframe");
        await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
        await page.evaluate((content) => {
          if (content === "empty") {
            __projectConfig(null);
            __specs([]);
          }
          if (content === "loading") __holdConfig();
        }, content);
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        const project = panel.locator(".project-page");
        if (content === "short") await project.locator("pre").waitFor();
        if (content === "empty")
          await project.getByText("No config yet", { exact: true }).waitFor();
        if (content === "loading")
          await project.getByText("Loading config…", { exact: true }).waitFor();
        const scroll = project.locator(".view-scroll");
        assert.equal(await scroll.evaluate((node) => node.scrollTop), 0);
        const original = await project.locator('[role="tabpanel"]').elementHandle();
        await page.waitForFunction(() =>
          ["/specs", "/project/config/document"].every((path) =>
            __requests.some((r) => r.path === path),
          ),
        );
        const reads = await page.evaluate(
          () =>
            __requests.filter((r) =>
              ["/project/config/document", "/specs", "/spec"].includes(r.path),
            ).length,
        );
        assert.equal(reads, 2);
        for (const mode of ["dark", "light"]) {
          await page.evaluate((mode) => __theme(mode), mode);
          await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
          for (const name of ["Specs", "Config"]) {
            const tab = project.getByRole("tab", { name: name === "Config" ? "Config" : /^Specs/ });
            if (hasTouch) await tab.tap();
            else await tab.click();
            assert.deepEqual(
              await project.evaluate((view) => {
                const scroll = view.querySelector(".view-scroll");
                const bar = view.querySelector(".document-toolbar");
                const panel = view.querySelector('[role="tabpanel"]');
                const active = view.querySelector('[role="tab"][aria-selected="true"]');
                return {
                  pinned:
                    Math.abs(bar.getBoundingClientRect().top - scroll.getBoundingClientRect().top) <
                    1,
                  documentStart:
                    Math.abs(
                      panel.getBoundingClientRect().top - bar.getBoundingClientRect().bottom,
                    ) < 1,
                  linked:
                    active.getAttribute("aria-controls") === panel.id &&
                    panel.getAttribute("aria-labelledby") === active.id,
                  focused: active === document.activeElement,
                };
              }),
              { pinned: true, documentStart: true, linked: true, focused: true },
            );
          }
          for (const key of ["ArrowRight", "ArrowLeft"]) {
            await project.locator('[role="tab"][aria-selected="true"]').press(key);
            assert.equal(
              await project
                .locator(".document-toolbar")
                .evaluate(
                  (node) =>
                    Math.abs(
                      node.getBoundingClientRect().top -
                        node.closest(".view-scroll").getBoundingClientRect().top,
                    ) < 1,
                ),
              true,
            );
          }
        }
        assert.equal(await original.evaluate((node) => node.isConnected), true);
        assert.equal(
          await page.evaluate(
            () =>
              __requests.filter((r) =>
                ["/project/config/document", "/specs", "/spec"].includes(r.path),
              ).length,
          ),
          reads,
          "tab selection reuses scoped reads",
        );
        if (content === "loading") {
          await page.evaluate(() => __releaseConfig());
          await project.locator("pre").waitFor();
          assert.equal(
            await project
              .locator(".document-toolbar")
              .evaluate(
                (node) =>
                  Math.abs(
                    node.getBoundingClientRect().top -
                      node.closest(".view-scroll").getBoundingClientRect().top,
                  ) < 1,
              ),
            true,
          );
        }
        await page.close();
      }
    }
  });
});

test("Track and Untrack target one current-chat link without changing its draft or older links", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status`);
    const status = page.frameLocator("#status");
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    await page.evaluate(() => {
      const data = {
        directory,
        root,
        planning: "fixture-planning",
        change: "first-change",
        collection: "active",
      };
      const legacy = { id: data.change, url: "https://openspec.dev/docs/quickstart", data };
      const linkId = trackingId(data);
      const otherLink = {
        id: linkId,
        url: `https://openspec.dev/docs/quickstart#openchamber-change-v1-${linkId.split(":").at(-1)}`,
        data,
      };
      __sessions([
        ...["fixture-session", "other-session"].map((id) => ({
          id,
          title: id,
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "idle",
          outcome: null,
          items: id === "fixture-session" ? [legacy] : [legacy, otherLink],
        })),
      ]);
    });
    await status.getByRole("button", { name: "Open board", exact: true }).click();
    const board = page.frameLocator("#board");
    const popup = page.frameLocator("#action-popover");
    const firstCard = board.locator(".change-card").filter({
      has: board.getByRole("button", { name: "first-change", exact: true }),
    });
    const firstTrack = firstCard.getByRole("button", { name: "Track in this chat", exact: true });
    const secondTrack = board
      .locator(".change-card")
      .filter({
        has: board.getByRole("button", { name: "second-change", exact: true }),
      })
      .getByRole("button", { name: "Track in this chat", exact: true });
    const before = await page.evaluate(() => __draft());
    await firstTrack.click();
    const row = status.locator('article[data-change="first-change"]');
    await row.getByRole("button", { name: "More", exact: true }).waitFor();
    await secondTrack.click();
    const second = status.locator('article[data-change="second-change"]');
    await second.getByRole("button", { name: "More", exact: true }).waitFor();
    await firstTrack.click();
    await row.getByRole("button", { name: "More", exact: true }).press("Enter");
    await popup.getByRole("menuitem", { name: "Untrack in this chat" }).waitFor();
    await page.evaluate(() => __trackingReply("lost"));
    await popup.getByRole("menuitem", { name: "Untrack in this chat" }).click();
    await row.waitFor({ state: "detached" });
    await page.waitForFunction(() =>
      __requests.some(
        ({ path, body }) => path === "/summaries" && body.changeIds?.join() === "second-change",
      ),
    );
    assert.equal(await second.isVisible(), true);
    assert.equal(
      await status
        .getByRole("button", { name: "Open board", exact: true })
        .evaluate((button) => button === document.activeElement),
      true,
    );
    const { mutations, otherEffects, items, draft, trackingToasts } = await page.evaluate(() => ({
      mutations: __requests.filter(
        ({ path }) => path === "session-link" || path === "session-unlink",
      ),
      otherEffects: __requests.filter(({ path }) =>
        ["compose", "attach", "start-session", "send", "open-session"].includes(path),
      ),
      items: JSON.parse(localStorage.getItem("fixture-sessions")).map((session) => session.items),
      draft: __draft(),
      trackingToasts: [
        ...__trackingHostToasts,
        ...__requests
          .filter(({ path, body }) => path === "toast" && body.kind === "success")
          .map(({ body }) => body.message),
      ],
    }));
    assert.equal(draft, before);
    assert.deepEqual(otherEffects, []);
    assert.deepEqual(trackingToasts, [
      "Linked to this session.",
      "Linked to this session.",
      "Change untracked from this chat.",
    ]);
    assert.deepEqual(
      mutations.map(({ path }) => path),
      ["session-link", "session-link", "session-unlink"],
    );
    const [first, secondLink, removed] = mutations.map(({ body }) => body);
    assert.notEqual(first.url, secondLink.url);
    assert.notEqual(first.id, first.data.change);
    assert.deepEqual(removed, { url: first.url, sessionId: "fixture-session" });
    assert.deepEqual(
      items.map((links) => links.map(({ url }) => url)),
      [
        ["https://openspec.dev/docs/quickstart", secondLink.url],
        ["https://openspec.dev/docs/quickstart", first.url],
      ],
    );
    const selectedReads = await page.evaluate(() =>
      __requests
        .filter(({ path, body }) => path === "/summaries" && body.changeIds)
        .map(({ body }) => body.changeIds),
    );
    assert.deepEqual(selectedReads.at(-1), ["second-change"]);
    await page.evaluate(() => __session("other-session"));
    await row.getByRole("button", { name: "More", exact: true }).waitFor();
    assert.equal(await second.isVisible(), false);
    const beforeHeld = await page.evaluate(
      () => __requests.filter(({ path }) => path === "/summaries").length,
    );
    await page.evaluate(() => __holdSummaries());
    const refresh = status.getByRole("button", { name: "Refresh", exact: true });
    await refresh.click();
    await page.waitForFunction(
      (count) => __requests.filter(({ path }) => path === "/summaries").length > count,
      beforeHeld,
    );
    await firstCard.getByRole("button", { name: "More", exact: true }).click();
    await popup.getByRole("menuitem", { name: "Untrack in this chat", exact: true }).click();
    await row.waitFor({ state: "detached" });
    await page.evaluate(() => __releaseSummaries());
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    assert.equal(await row.count(), 0);
  });
});

test("tracking guards pending operations, coverage, retired menus and late replies", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status`);
    const status = page.frameLocator("#status");
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    await page.evaluate(() => {
      __sessions(
        ["fixture-session", "replacement"].map((id) => ({
          id,
          title: id,
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: id === "fixture-session" ? "running" : "idle",
          outcome: null,
          items: id === "replacement" ? ["first-change"] : [],
        })),
      );
    });
    await status.getByRole("button", { name: "Open board", exact: true }).click();
    const board = page.frameLocator("#board");
    const card = board.locator(".change-card").filter({
      has: board.getByRole("button", { name: "first-change", exact: true }),
    });
    const track = card.getByRole("button", { name: "Track in this chat", exact: true });
    await track.locator(":scope:enabled").waitFor();
    assert.match(await track.locator("svg path").getAttribute("d"), /^M10 13a4/);
    await page.evaluate(() => __features({ popovers: true }));
    await track.locator(":scope:disabled").waitFor();
    await page.evaluate(() => {
      __features({ popovers: true, sessionLinks: true });
      __coverage("loading");
    });
    await track.locator(":scope:disabled").waitFor();
    await page.evaluate(() => __coverage("ready"));
    await track.locator(":scope:enabled").waitFor();
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    const snapshotReads = await page.evaluate(
      () =>
        __requests.filter(({ path, body }) => path === "workspace-read" && body.kind === "sessions")
          .length,
    );
    await page.evaluate(() => __holdWorkspaceReads());
    await track.click();
    await page.waitForFunction(
      (count) =>
        __requests.filter(({ path, body }) => path === "workspace-read" && body.kind === "sessions")
          .length > count,
      snapshotReads,
    );
    await page.evaluate(() => {
      __session("replacement");
      __releaseWorkspaceReads();
    });
    await status
      .getByRole("button", { name: "first-change", exact: true })
      .locator(":scope:enabled")
      .waitFor();
    assert.equal(
      await page.evaluate(() => __requests.some(({ path }) => path === "session-link")),
      false,
    );
    await page.evaluate(() => __session("fixture-session"));
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    await track.locator(":scope:enabled").waitFor();
    await page.evaluate(() => {
      __trackingReply("lost");
      __holdTracking();
    });
    await track.click();
    await page.waitForFunction(() => __requests.some(({ path }) => path === "session-link"));
    assert.equal(await track.isDisabled(), true);
    await track.evaluate((button) => button.click());
    await page.evaluate(() => __session("replacement"));
    const row = status.locator('article[data-change="first-change"]');
    const more = row.getByRole("button", { name: "More", exact: true });
    await more.locator(":scope:enabled").waitFor();
    await page.evaluate(() => __releaseTracking());
    await page.waitForFunction(
      () => JSON.parse(localStorage.getItem("fixture-sessions"))[0].items.length === 1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter(({ path }) => path === "session-link").length),
      1,
    );
    assert.equal(
      await page.evaluate(() =>
        __requests.some(
          ({ path, body }) => path === "toast" && body.message === "Change tracked in this chat.",
        ),
      ),
      false,
    );
    await more.click();
    const child = page.frameLocator("#action-popover");
    await page.evaluate(() => __holdMenuSelection());
    await child.getByRole("menuitem", { name: "Untrack in this chat", exact: true }).click();
    await page.waitForFunction(() =>
      __menuRequests.some(({ path }) => path === "/action-menu/select"),
    );
    const reads = await page.evaluate(
      () => __requests.filter(({ path }) => path === "/changes").length,
    );
    await page.evaluate(() => {
      __session("fixture-session");
      __releaseMenuSelection();
    });
    await page.locator("#action-popover").waitFor({ state: "detached" });
    await page.waitForFunction(
      (reads) => __requests.filter(({ path }) => path === "/changes").length > reads,
      reads,
    );
    await more.locator(":scope:enabled").waitFor();
    await row.getByRole("img", { name: "Running", exact: true }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.some(({ path }) => path === "session-unlink")),
      false,
    );
    await page.evaluate(() => {
      __trackingReply("rejected");
      __holdTracking();
    });
    await more.click();
    await child.getByRole("menuitem", { name: "Untrack in this chat", exact: true }).click();
    await page.waitForFunction(() => __requests.some(({ path }) => path === "session-unlink"));
    assert.equal(await more.isDisabled(), true);
    await page.evaluate(() => __releaseTracking());
    await page.waitForFunction(() =>
      __requests.some(
        ({ path, body }) =>
          path === "toast" && body.kind === "error" && body.message === "No confirmed link update",
      ),
    );
    assert.equal(await row.isVisible(), true);
    assert.equal(
      await page.evaluate(() => __requests.filter(({ path }) => path === "session-unlink").length),
      1,
    );
  });
});

test("current-chat workflow tracks after accepted composition and retains the link across discard", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status`);
    await page.evaluate(() =>
      __sessions(
        ["fixture-session", "replacement"].map((id) => ({
          id,
          title: id,
          projectId: "origin-project",
          directory,
          createdAt: 1,
          updatedAt: 1,
          activity: "idle",
          outcome: null,
          parentId: null,
          archivedAt: null,
          worktree: null,
          items: [],
        })),
      ),
    );
    const status = page.frameLocator("#status");
    await status.getByRole("button", { name: "Open board", exact: true }).click();
    const panel = page.frameLocator("#board");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card
      .getByRole("button", { name: "Track in this chat", exact: true })
      .locator(":scope:enabled")
      .waitFor();
    const apply = card.getByRole("button", { name: "Apply", exact: true });
    const row = status.locator('article[data-change="first-change"]');
    await page.evaluate(() => __failCompose());
    await apply.click();
    await page.waitForFunction(() =>
      __requests.some(
        ({ path, body }) => path === "toast" && body.message === "Composer unavailable",
      ),
    );
    assert.deepEqual(
      await page.evaluate(() => [
        __draft(),
        __requests.filter(({ path }) => path === "session-link").length,
      ]),
      ["Earlier draft", 0],
    );

    await page.evaluate(() => __trackingReply("rejected"));
    await apply.click();
    await page.waitForFunction(
      () =>
        __requests.some(
          ({ path, body }) => path === "toast" && body.message === "No confirmed link update",
        ),
      null,
      { timeout: 5000 },
    );
    assert.match(await page.evaluate(() => __draft()), /openspec-apply-change.*first-change/s);
    assert.equal(await row.count(), 0);

    await page.evaluate(() => {
      __trackingReply("lost");
      __holdCompose();
    });
    await apply.click();
    await page.waitForFunction(
      () => __requests.filter(({ path }) => path === "compose").length === 3,
    );
    await apply.evaluate((button) => button.click());
    await page.evaluate(() => __releaseCompose());
    await row.waitFor();
    const link = await page.evaluate(
      () => __requests.filter(({ path }) => path === "session-link").at(-1).body,
    );
    assert.equal(link.sessionId, "fixture-session");
    assert.equal(link.data.change, "first-change");
    assert.match(link.url, /#openchamber-change-v1-/);
    await page.evaluate(() => __draft(""));
    assert.equal(await row.isVisible(), true);

    await row.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() => __draft().includes("openspec-apply-change"));
    await row.getByRole("button", { name: "More", exact: true }).click();
    await page
      .frameLocator("#action-popover")
      .getByRole("menuitem", { name: "Untrack in this chat" })
      .click();
    await row.waitFor({ state: "detached" });
    assert.match(await page.evaluate(() => __draft()), /openspec-apply-change/);

    await page.evaluate(() => __holdCompose());
    await apply.click();
    await page.waitForFunction(
      () => __requests.filter(({ path }) => path === "compose").length === 5,
    );
    await page.evaluate(() => {
      __session("replacement");
      __releaseCompose();
    });
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    assert.deepEqual(
      await page.evaluate(() =>
        __requests
          .filter(({ path }) =>
            ["session-link", "session-unlink", "attach", "start-session", "prompt"].includes(path),
          )
          .map(({ path, body }) => [path, body.sessionId]),
      ),
      [
        ["session-link", "fixture-session"],
        ["session-link", "fixture-session"],
        ["session-unlink", "fixture-session"],
      ],
    );
  });
});

test("Work Status uses a separate fitted host popover for workflow destinations", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 340, height: 700 }, hasTouch });
      await page.goto(`${url}?status`);
      const status = page.frameLocator("#status");
      const empty = status.getByText("Nothing tracked", { exact: true });
      await empty.waitFor();
      for (const theme of ["light", "dark"]) {
        await page.evaluate((theme) => __theme(theme), theme);
        await status.locator(`html[data-oc-theme="${theme}"]`).waitFor();
        const colours = await empty.evaluate((node) => {
          const muted = document.createElement("span");
          muted.className = "status-stale";
          muted.hidden = true;
          node.parentElement.append(muted);
          const actual = getComputedStyle(node).color;
          const secondary = getComputedStyle(muted).color;
          muted.remove();
          return { actual, secondary, foreground: getComputedStyle(document.body).color };
        });
        assert.equal(colours.actual, colours.secondary);
        assert.notEqual(colours.actual, colours.foreground);
      }
      await page.evaluate((touch) => {
        __device(touch ? "coarse" : "fine", touch ? "phone" : "desktop");
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change"],
          },
        ]);
      }, hasTouch);
      const trigger = status.getByRole("button", { name: "More", exact: true });
      await trigger.locator(":scope:enabled").waitFor();
      assert.equal(await trigger.getAttribute("data-variant"), "ghost");
      assert.equal(await trigger.getAttribute("data-size"), "xs");
      const apply = status.getByRole("button", { name: "Apply", exact: true });
      assert.equal(await apply.getAttribute("data-size"), "xs");
      assert.equal(await apply.getAttribute("data-variant"), "default");
      const geometry = await status.locator(".status-actions").evaluate((node) =>
        [...node.querySelectorAll("button")].map((button) => {
          const { left, right, width, height } = button.getBoundingClientRect();
          return {
            name: button.getAttribute("aria-label") ?? button.textContent,
            left,
            right,
            width,
            height,
          };
        }),
      );
      assert.deepEqual(
        geometry.map(({ name }) => name),
        ["More", "Apply"],
      );
      assert.ok(geometry[0].right < geometry[1].left);
      if (hasTouch) assert.ok(geometry.every(({ width, height }) => width >= 44 && height >= 44));
      const utilities = status.locator(".status-utilities button");
      assert.ok((await utilities.count()) > 0);
      assert.equal(
        await utilities.evaluateAll((buttons) =>
          buttons.every(
            (button) => button.dataset.size === "xs" && button.dataset.variant === "ghost",
          ),
        ),
        true,
      );
      assert.equal(
        await status.getByRole("button", { name: "Run Apply in", exact: true }).count(),
        0,
      );
      await page.waitForFunction(() => {
        const frame = document.querySelector("#status");
        const root = frame.contentDocument.querySelector("#root");
        return frame.clientHeight === Math.ceil(root.getBoundingClientRect().height);
      });
      await status
        .locator("body")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      const before = await page.evaluate(() => __requests.length);
      const popover = page.locator("#action-popover");
      const child = page.frameLocator("#action-popover");
      const menu = child.getByRole("menu", { name: "More", exact: true });
      await trigger.focus();
      if (!hasTouch) {
        await page.keyboard.press("Tab");
        await apply.and(status.locator(":focus")).waitFor();
        await page.keyboard.press("Shift+Tab");
        await trigger.and(status.locator(":focus")).waitFor();
      }
      assert.equal(await popover.count(), 0);
      if (hasTouch) await trigger.tap();
      else await trigger.press("Enter");
      await menu.waitFor();
      assert.equal(await popover.getAttribute("data-placement"), hasTouch ? "sheet" : "anchored");
      assert.deepEqual(await menu.getByRole("menuitem").allTextContents(), [
        "Apply in new chat",
        "Apply in new worktree",
        "Verify in current chat",
        "Verify in new chat",
        "Update in current chat",
        "Update in new chat",
        "Untrack in this chat",
      ]);
      assert.equal(await menu.getByRole("separator").count(), 3);
      assert.equal(await child.locator("article, footer").count(), 0);
      const chat = menu.getByRole("menuitem", { name: "Apply in new chat", exact: true });
      if (hasTouch) assert.ok((await chat.boundingBox()).height >= 44);
      await page.evaluate(() => __theme("light"));
      await child.locator('html[data-oc-theme="light"]').waitFor();
      await chat.press("ArrowDown");
      const tree = menu.getByRole("menuitem", { name: "Apply in new worktree", exact: true });
      assert.equal(await tree.evaluate((button) => button === document.activeElement), true);
      await tree.press("Escape");
      await popover.waitFor({ state: "detached" });
      assert.equal(await trigger.evaluate((button) => button === document.activeElement), true);
      assert.deepEqual(
        await page.evaluate(
          (start) =>
            __requests
              .slice(start)
              .filter(({ path }) =>
                [
                  "/changes",
                  "/summaries",
                  "compose",
                  "start-session",
                  "session-link",
                  "session-unlink",
                ].includes(path),
              ),
          before,
        ),
        [],
      );
      await trigger.click();
      await menu.waitFor();
      await chat.click();
      await page.waitForFunction(() => __requests.some(({ path }) => path === "start-session"));
      const operations = await page.evaluate(() => ({
        opens: __menuRequests
          .filter(({ path }) => path === "popover-open")
          .map(({ body }) => body.id),
        starts: __requests.filter(({ path }) => path === "start-session").map(({ body }) => body),
      }));
      assert.equal(new Set(operations.opens).size, 2);
      assert.equal(operations.starts.length, 1);
      assert.match(operations.starts[0].url, /#openchamber-change-v1-/);
      assert.equal(operations.starts[0].data.change, "first-change");
      assert.equal(operations.starts[0].worktree, undefined);
      await page.close();
    }
  });
});

test(
  "status entry themes before paint, sizes its frame and gates absent projects",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByRole("button", { name: "Refresh", exact: true }).waitFor();
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      assert.equal(
        await section.locator("#root").evaluate((n) => getComputedStyle(n).visibility),
        "visible",
      );
      await page.waitForFunction(() => __requests.some((r) => r.path === "resize"));
      await page.evaluate(() => __directory(null));
      await section.locator("#root[hidden]").waitFor({ state: "attached" });
    });
  },
);

test(
  "status automatic references ignore legacy saved choices without tracking writes",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      await page.evaluate(() => {
        __seedTracking("fixture-session", ["second-change"]);
        __storageFailure(true);
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: [
              {
                id: "first-change",
                data: {
                  directory,
                  root,
                  planning: "fixture-planning",
                  change: "first-change",
                  collection: "active",
                },
              },
            ],
          },
        ]);
      });
      await section.locator('article[data-change="first-change"]').waitFor();
      assert.equal(await section.locator("article").count(), 1);
      assert.equal(
        await section.getByRole("button", { name: /Track|Untrack|workflow/i }).count(),
        0,
      );
      assert.equal(
        await page.evaluate(() =>
          __requests.some(
            (r) =>
              r.path === "storage" && r.body.op === "set" && r.body.key.startsWith("tracking:"),
          ),
        ),
        false,
      );
      await page.evaluate(() => __sessions([]));
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      assert.equal(await section.locator("article").count(), 0);
    });
  },
);

test(
  "status lists every linked change and coalesces shown-session turns",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["second-change", "first-change", "second-change"].map((id) => ({
              id,
              data: {
                directory,
                root,
                planning: "fixture-planning",
                change: id,
                collection: "active",
              },
            })),
          },
        ]),
      );
      const row = section.locator('article[data-change="first-change"]');
      await row.getByRole("progressbar", { name: "1 of 2 tasks complete" }).waitFor();
      assert.deepEqual(
        await section
          .locator("article")
          .evaluateAll((items) => items.map((item) => item.dataset.change)),
        ["first-change", "second-change"],
      );
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      const readCalls = await page.evaluate(
        () =>
          __requests.filter(({ path }) =>
            ["/changes", "/summaries", "/project/skills"].includes(path),
          ).length,
      );
      for (const [activity, outcome, label] of [
        ["running", null, "Running"],
        ["waiting-permission", null, "Waiting"],
        ["idle", "failed", "Failed"],
        ["idle", "completed", "Idle"],
      ]) {
        await page.evaluate(
          ([activity, outcome]) => {
            __sessions([{ ...sessions[0], activity, outcome }]);
          },
          [activity, outcome],
        );
        await section
          .locator("article")
          .last()
          .getByRole("img", { name: label, exact: true })
          .waitFor();
        assert.equal(await section.getByRole("img", { name: label, exact: true }).count(), 2);
      }
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter(({ path }) =>
              ["/changes", "/summaries", "/project/skills"].includes(path),
            ).length,
        ),
        readCalls,
      );
      await page.evaluate(() => {
        __edit("changed");
        __lifecycle("completed");
        __lifecycle("started", "other");
        __lifecycle("completed", "other");
        __lifecycle("started");
        __lifecycle("completed");
        __lifecycle("started");
        __lifecycle("completed");
      });
      await row.getByRole("progressbar", { name: "2 of 2 tasks complete" }).waitFor();
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        reads + 1,
      );
      assert.equal(
        await page.evaluate(() =>
          __requests.some((r) => ["/tasks", "/section/summary", "/document"].includes(r.path)),
        ),
        false,
      );
      await page.evaluate(() => {
        __holdListing();
        __lifecycle("started");
        __lifecycle("completed");
      });
      await page.waitForFunction(
        (n) => __requests.filter((r) => r.path === "/changes").length === n + 2,
        reads,
      );
      await page.evaluate(() => {
        __session("replacement");
        __releaseListing();
      });
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
    });
  },
);

test("status rows retain name focus, passive activity and native layout across activity and refresh", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 700 },
        hasTouch,
      });
      await page.goto(`${url}?status`);
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "running",
            outcome: null,
            items: ["first-change"],
          },
        ]),
      );
      const section = page.frameLocator("#status");
      const row = section.locator("article");
      const open = row.getByRole("button", { name: "first-change", exact: true });
      await open.focus();
      const original = await open.elementHandle();
      await row.getByRole("progressbar", { name: "1 of 2 tasks complete" }).waitFor();
      assert.equal(await row.locator(".indicator-outline,.change-indicator").count(), 0);
      const nameStyle = () =>
        open.evaluate(async (node) => {
          const style = getComputedStyle(node);
          const probe = document.createElement("span");
          probe.style.color = "var(--oc-muted)";
          node.after(probe);
          const muted = getComputedStyle(probe).color;
          probe.remove();
          await Promise.all(node.getAnimations().map((animation) => animation.finished));
          return {
            colour: style.color,
            muted,
            foreground: getComputedStyle(document.body).color,
            box: [
              style.backgroundColor,
              style.backgroundImage,
              style.boxShadow,
              style.borderTopWidth,
            ],
            padding: [style.paddingInlineStart, style.paddingInlineEnd],
            outline: style.outlineStyle,
          };
        });
      const textOnly = {
        box: ["rgba(0, 0, 0, 0)", "none", "none", "0px"],
        padding: ["0px", "0px"],
      };
      if (!hasTouch) await page.mouse.move(0, 0);
      await section.getByRole("button", { name: "Open board", exact: true }).focus();
      const rest = await nameStyle();
      assert.deepEqual(rest.box, textOnly.box);
      assert.deepEqual(rest.padding, textOnly.padding);
      assert.equal(rest.colour, rest.muted);
      if (!hasTouch) {
        await open.hover();
        const hover = await nameStyle();
        assert.equal(hover.colour, hover.foreground);
        assert.deepEqual(hover.box, textOnly.box);
        assert.deepEqual(hover.padding, textOnly.padding);
        await open.focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("Shift+Tab");
        await open.and(section.locator(":focus-visible")).waitFor();
        assert.equal((await nameStyle()).outline, "solid");
      }
      await open.focus();
      const dimensions = await section.getByRole("button").evaluateAll((buttons) =>
        buttons.map((n) => ({
          width: n.getBoundingClientRect().width,
          height: n.getBoundingClientRect().height,
        })),
      );
      assert.equal(dimensions.length, 6);
      assert.ok(dimensions.every(({ height }) => height === dimensions[0].height));
      if (hasTouch) assert.ok(dimensions.every(({ width, height }) => width >= 44 && height >= 44));
      assert.equal(
        await section.locator("#root").evaluate((root) => {
          const controls = root.querySelector(".status-utilities").getBoundingClientRect();
          const row = root.querySelector(".status-row").getBoundingClientRect();
          const indicator = root.querySelector(".status-activity").getBoundingClientRect();
          const progress = root.querySelector(".status-progress").getBoundingClientRect();
          return (
            controls.top >= progress.bottom &&
            indicator.left === row.left &&
            progress.left === row.left &&
            !root.querySelector("header")
          );
        }),
        true,
      );
      await page.waitForFunction(() => {
        const frame = document.querySelector("#status");
        return (
          frame.clientHeight >=
          frame.contentDocument.querySelector("#root").getBoundingClientRect().height
        );
      });
      await row.getByRole("img", { name: "Running", exact: true }).waitFor();
      await page.evaluate(() => {
        __edit("new");
        __lifecycle("started");
        __lifecycle("completed");
      });
      await row.getByRole("progressbar", { name: "2 of 2 tasks complete" }).waitFor();
      assert.equal(await original.evaluate((n) => n.isConnected), true);
      await open.focus();
      await page.evaluate(() => __theme("light"));
      assert.equal(
        await original.evaluate((n) => n.isConnected && document.activeElement === n),
        true,
      );
      const listings = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 2,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "waiting-question",
            outcome: null,
            items: ["first-change"],
          },
        ]),
      );
      await row.getByRole("img", { name: "Waiting", exact: true }).waitFor();
      assert.equal(
        await original.evaluate((n) => n.isConnected && document.activeElement === n),
        true,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        listings,
      );
      assert.equal(await row.getByRole("button").count(), 3);
      assert.equal(
        await section.locator("html").evaluate((n) => n.scrollWidth <= n.clientWidth),
        true,
      );
      await section.locator("#root").evaluate(async (node) => {
        await Promise.all(
          node.getAnimations({ subtree: true }).map((animation) => animation.finished),
        );
      });
      await page.screenshot({
        path: `/tmp/opencode/list-approved-status-${browserName}-${hasTouch ? "touch" : "desktop"}.png`,
        animations: "disabled",
      });
      await page.evaluate(() => __fontSize("20px"));
      await section.locator('html[style*="font-size: 20px"]').waitFor();
      const scaled = await section
        .getByRole("button")
        .evaluateAll((buttons) => buttons.map((n) => n.getBoundingClientRect().height));
      assert.ok(scaled.every((height, i) => height > dimensions[i].height));
      await page.close();
    }
  });
});

test("status list rows share computed activity colours and retain long accessible names without hints", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 320, height: 700 }, hasTouch });
      await page.goto(`${url}?status`);
      const longName = "a-long-status-change-name-" + "descriptive-".repeat(12) + "end";
      await page.evaluate((name) => {
        __storage("settings:tooltips", false);
        __rename("first-change", name);
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name, directory, branch: name },
            activity: "running",
            outcome: null,
            items: [name],
          },
        ]);
      }, longName);
      const status = page.frameLocator("#status");
      const row = status.locator("article");
      await page.waitForFunction(() => __completed.includes("/changes"));
      await status.locator('button[aria-label="Refresh"][aria-busy="false"]').waitFor();
      const before = await page.evaluate(
        () => __completed.filter((path) => path === "/changes").length,
      );
      await status.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(
        (n) => __completed.filter((path) => path === "/changes").length === n + 1,
        before,
      );
      await status.locator('button[aria-label="Refresh"][aria-busy="false"]').waitFor();
      await row.getByRole("progressbar", { name: "1 of 2 tasks complete" }).waitFor();
      const open = row.getByRole("button", { name: longName, exact: true });
      const retained = await open.elementHandle();
      await open.focus();
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path.startsWith("/")).length,
      );
      for (const mode of ["light", "dark"]) {
        await page.evaluate((mode) => __theme(mode), mode);
        await status.locator(`html[data-oc-theme="${mode}"]`).waitFor();
        for (const [activity, outcome, state, token] of [
          ["running", null, "running", "--oc-success-text"],
          ["waiting-question", null, "waiting", "--oc-warning-text"],
          ["idle", "failed", "failed", "--oc-error-text"],
          ["idle", "completed", "idle", "--oc-muted"],
        ]) {
          await page.evaluate(
            ([name, activity, outcome]) =>
              __sessions([
                {
                  id: "fixture-session",
                  title: "Fixture",
                  projectId: "origin-project",
                  directory,
                  parentId: null,
                  createdAt: 1,
                  updatedAt: 1,
                  archivedAt: null,
                  worktree: { name, directory, branch: name },
                  activity,
                  outcome,
                  items: [name],
                },
              ]),
            [longName, activity, outcome],
          );
          const indicator = row.locator(`.status-activity[data-state="${state}"]`);
          await indicator.waitFor();
          assert.equal(await row.locator(".indicator-outline,.change-indicator").count(), 0);
          assert.equal(await indicator.locator("svg").count(), 1);
          const colours = await indicator.evaluate((node, token) => {
            const probe = document.createElement("span");
            probe.style.color = `var(${token})`;
            node.append(probe);
            const result = [getComputedStyle(node).color, getComputedStyle(probe).color];
            probe.remove();
            return result;
          }, token);
          assert.equal(colours[0], colours[1]);
          if (state === "failed") {
            assert.equal(
              await indicator.locator("path").evaluate((path) => {
                const box = path.getBBox();
                return (
                  getComputedStyle(path).fill !== "none" &&
                  box.width === box.height &&
                  Math.abs(path.getTotalLength() - 4 * box.width) < 0.01
                );
              }),
              true,
            );
          }
          assert.equal(
            await retained.evaluate((node) => node.isConnected && document.activeElement === node),
            true,
          );
          assert.equal(
            await row
              .getByRole("progressbar", { name: "1 of 2 tasks complete" })
              .getAttribute("aria-valuenow"),
            "50",
          );
        }
      }
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
        reads,
      );
      assert.equal(await status.locator("[title]").count(), 0);
      for (const size of [14, 24]) {
        await page.evaluate((size) => __fontSize(`${size}px`), size);
        await status.locator(`html[style*="font-size: ${size}px"]`).waitFor();
        assert.equal(
          await status.locator("html").evaluate((node) => node.scrollWidth <= node.clientWidth),
          true,
        );
        assert.equal(
          await row
            .locator(".status-name")
            .evaluate(
              (node) =>
                node.scrollWidth > node.clientWidth &&
                getComputedStyle(node).textOverflow === "ellipsis",
            ),
          true,
        );
      }
      await page.close();
    }
  });
});

test("status rows use task or artefact progress and open the scoped change by name", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status`);
    await page.evaluate(() =>
      __sessions([
        {
          id: "fixture-session",
          title: "Fixture",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: { name: "first-change", directory, branch: "first-change" },
          activity: "idle",
          outcome: null,
          items: ["first-change"],
        },
      ]),
    );
    const section = page.frameLocator("#status");
    const row = section.locator("article");
    await row.waitFor();
    for (const [stage, count, primary] of [
      ["planning", "0 of 3 artefacts complete", "Propose"],
      ["ready", "0 of 2 tasks complete", "Apply"],
      ["progress", "1 of 2 tasks complete", "Apply"],
      ["complete", "2 of 2 tasks complete", "Archive"],
    ]) {
      await page.evaluate((stage) => __stage("first-change", stage), stage);
      const before = await page.evaluate(
        () => __completed.filter((path) => path === "/changes").length,
      );
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(
        (n) => __completed.filter((path) => path === "/changes").length === n + 1,
        before,
      );
      await section.locator('button[aria-label="Refresh"][aria-busy="false"]').waitFor();
      await row.getByRole("progressbar", { name: count, exact: true }).waitFor();
      await row.getByRole("button", { name: primary, exact: true }).waitFor();
      assert.equal(
        await row.getByRole("button", { name: `Run ${primary} in`, exact: true }).count(),
        0,
      );
      assert.equal(await row.getByRole("button", { name: "More", exact: true }).count(), 1);
      assert.doesNotMatch(await row.innerText(), /tasks complete|artefacts complete|\d+%/);
      assert.equal(await row.getByRole("button", { name: "Open", exact: true }).count(), 0);
    }
    await row.getByRole("button", { name: "first-change", exact: true }).click();
    const board = page.frameLocator("#board");
    await board.getByRole("button", { name: "Delete change", exact: true }).waitFor();
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) =>
          ["compose", "attach", "start-session", "/validate"].includes(r.path),
        ),
      ),
      false,
    );
  });
});

test("status rows retain last-known counts and disable navigation through pending and failed reads", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status`);
    await page.evaluate(() =>
      __sessions([
        {
          id: "fixture-session",
          title: "Fixture",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "idle",
          outcome: null,
          items: [
            {
              id: "first-change",
              data: {
                directory,
                root,
                planning: "fixture-planning",
                change: "first-change",
                collection: "active",
              },
            },
          ],
        },
      ]),
    );
    const section = page.frameLocator("#status");
    const row = section.locator("article");
    await row.getByRole("progressbar", { name: "1 of 2 tasks complete" }).waitFor();
    await page.evaluate(() => __holdListing());
    await section.getByRole("button", { name: "Refresh", exact: true }).click();
    await section.locator('button[aria-label="Refresh"][aria-busy="true"]').waitFor();
    await row.getByRole("progressbar", { name: "Last known: 1 of 2 tasks complete" }).waitFor();
    await row.getByText("Last known", { exact: true }).waitFor({ state: "hidden" });
    assert.equal(
      await row.getByRole("button", { name: "first-change", exact: true }).isDisabled(),
      true,
    );
    await page.evaluate(() => __releaseListing());
    await row
      .getByRole("button", { name: "first-change", exact: true })
      .waitFor({ state: "visible" });
    await section.locator('button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    await page.evaluate(() => {
      __edit("changed");
      __failNextListing();
    });
    await section.getByRole("button", { name: "Refresh", exact: true }).click();
    await row.getByText("Last known", { exact: true }).waitFor();
    await row.getByRole("progressbar", { name: "Last known: 1 of 2 tasks complete" }).waitFor();
    assert.equal(await row.getAttribute("data-stale"), "true");
    assert.equal(
      await row.getByRole("button", { name: "first-change", exact: true }).isDisabled(),
      true,
    );
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Cannot check listing")),
    );
    assert.equal(await section.getByRole("alert").count(), 0);
    await section.getByRole("button", { name: "Refresh", exact: true }).click();
    await row.getByRole("progressbar", { name: "2 of 2 tasks complete" }).waitFor();
    assert.equal(
      await row.getByRole("button", { name: "first-change", exact: true }).isEnabled(),
      true,
    );
    await page.evaluate(() => __planning("replacement-target"));
    await section.getByRole("button", { name: "Refresh", exact: true }).click();
    await section.getByText("Nothing tracked", { exact: true }).waitFor();
  });
});

test("status reads only selected workflow data and keeps failed summaries and profiles non-actionable", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status`);
    const status = page.frameLocator("#status");
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    await page.evaluate(() => {
      __skills(["openspec-apply-change"]);
      __profile({ name: "custom", workflows: ["apply"] });
      __sessions([
        {
          id: "fixture-session",
          title: "Fixture",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "idle",
          outcome: null,
          items: ["first-change"],
        },
      ]);
    });
    const refresh = status.getByRole("button", { name: "Refresh", exact: true });
    const row = status.locator('article[data-change="first-change"]');
    const name = row.getByRole("button", { name: "first-change", exact: true });
    const apply = row.getByRole("button", { name: "Apply", exact: true });
    await apply.locator(":scope:enabled").waitFor();
    await row.getByRole("button", { name: "More", exact: true }).click();
    const child = page.frameLocator("#action-popover");
    await child.getByRole("menuitem", { name: "Untrack in this chat", exact: true }).waitFor();
    assert.deepEqual(await child.getByRole("menuitem").allTextContents(), [
      "Apply in new chat",
      "Apply in new worktree",
      "Untrack in this chat",
    ]);
    await child.getByRole("menu").press("Escape");
    await page.locator("#action-popover").waitFor({ state: "detached" });
    await page.evaluate(() => {
      __holdSummaries();
      __failSummary();
    });
    await refresh.click();
    await apply.locator(":scope:disabled").waitFor();
    await row.getByRole("progressbar", { name: "Last known: 1 of 2 tasks complete" }).waitFor();
    await page.evaluate(() => __releaseSummaries());
    await refresh.locator(":scope:enabled").waitFor();
    assert.equal(await name.isDisabled(), true);
    assert.equal(await apply.isDisabled(), true);
    await page.evaluate(() => __skillsFailure(true));
    await refresh.click();
    await page.waitForFunction(() =>
      __requests.some(
        ({ path, body }) =>
          path === "toast" && body.message.includes("could not read workflow skills"),
      ),
    );
    assert.equal(await apply.isDisabled(), true);
    await page.evaluate(() => __skillsFailure(false));
    await refresh.click();
    await apply.locator(":scope:enabled").waitFor();
    const requests = await page.evaluate(() =>
      __requests.filter(({ path }) => path.startsWith("/")),
    );
    const batches = requests.filter(({ path }) => path === "/summaries");
    assert.ok(batches.length >= 4);
    assert.ok(
      batches.every(
        ({ body }) => body.changeIds.length === 1 && body.changeIds[0] === "first-change",
      ),
    );
    assert.equal(requests.filter(({ path }) => path === "/project/skills").length, batches.length);
    assert.ok(
      !requests.some(({ path }) => ["/tasks", "/document", "/section/summary"].includes(path)),
    );
  });
});

test(
  "status inference waits for coverage and rejects mismatched items even when a worktree name matches",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      await page.evaluate(() => {
        __coverage("loading");
        __sessions([
          {
            id: "fixture-session",
            title: "second-change",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "idle",
            outcome: null,
            items: [
              {
                id: "second-change",
                data: {
                  directory,
                  root,
                  planning: "fixture-planning",
                  change: "second-change",
                  collection: "active",
                },
              },
            ],
          },
        ]);
      });
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && r.body.message.includes("Waiting for session metadata"),
        ),
      );
      assert.equal(await section.locator("article").count(), 0);
      await page.evaluate(() => __coverage("ready"));
      await section.locator('article[data-change="second-change"]').waitFor();
      for (const invalid of [
        { directory: "/other" },
        { root: "/other" },
        { planning: "other" },
        { change: "wrong" },
        { collection: "all" },
      ]) {
        await page.evaluate((invalid) => {
          __sessions([
            {
              id: "fixture-session",
              title: "second-change",
              projectId: "origin-project",
              directory,
              parentId: null,
              createdAt: 1,
              updatedAt: 1,
              archivedAt: null,
              worktree: {
                name: "first-change",
                directory,
                branch: "first-change",
              },
              activity: "idle",
              outcome: null,
              items: [
                {
                  id: "second-change",
                  data: {
                    directory,
                    root,
                    planning: "fixture-planning",
                    change: "second-change",
                    collection: "active",
                    ...invalid,
                  },
                },
              ],
            },
          ]);
        }, invalid);
        await section.getByText("Nothing tracked", { exact: true }).waitFor();
        assert.equal(await section.locator("article").count(), 0);
      }
    });
  },
);

test(
  "status handoff selects on a mounted or closed rail and reuses its scaffold dialogue without board refresh",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory: ready.directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change"].map((id) => ({
              id,
              data: {
                directory: ready.directory,
                root: currentRoot,
                planning: currentPlanning,
                change: id,
                collection: "active",
              },
            })),
          },
        ]),
      );
      await page.reload();
      const section = page.frameLocator("#status");
      const row = section.locator("article");
      await row.getByRole("button", { name: "first-change", exact: true }).click();
      const board = page.frameLocator("#board");
      await board.getByRole("button", { name: "Delete change", exact: true }).waitFor();
      const batches = await page.evaluate(
        () => __requests.filter((r) => r.path === "/summaries").length,
      );
      await section.getByRole("button", { name: "New change", exact: true }).click();
      await board.getByLabel("Change name", { exact: true }).waitFor();
      await board.getByRole("button", { name: "Cancel", exact: true }).click();
      await section.getByRole("button", { name: "Open board", exact: true }).click();
      await board.getByRole("button", { name: "Delete change", exact: true }).waitFor();
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/summaries").length),
        batches,
      );
      assert.equal(
        await page.evaluate(() =>
          __requests.some((r) => ["/create", "start-session", "compose"].includes(r.path)),
        ),
        false,
      );
    });
  },
);

test(
  "status handoff cancels unsupported openers and ignores page frames and stale sessions",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByRole("button", { name: "New change", exact: true }).waitFor();
      await page.evaluate(() => __openerFailure(true));
      await section.getByRole("button", { name: "New change", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && r.body.message.includes("Cannot open board")),
      );
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/board-request/cancel").length,
        ),
        1,
      );
      await page.evaluate(() => {
        __openerFailure(false);
        __mountBoard();
      });
      const board = page.frameLocator("#board");
      await board.getByRole("button", { name: "first-change", exact: true }).waitFor();
      assert.equal(await board.getByLabel("Change name", { exact: true }).isVisible(), false);
      await page.evaluate(() => __surface("page"));
      await section.getByRole("button", { name: "New change", exact: true }).click();
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "/board-request").length === 2,
      );
      assert.equal(await board.getByLabel("Change name", { exact: true }).isVisible(), false);
      await page.evaluate(() => __session("replacement"));
      assert.equal(await board.getByLabel("Change name", { exact: true }).isVisible(), false);
    });
  },
);

test(
  "status tooltip preference follows saved board settings without status reads",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() => __mountBoard());
      const board = page.frameLocator("#board");
      const section = page.frameLocator("#status");
      await board.getByRole("button", { name: "Settings", exact: true }).click();
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await board.getByRole("switch", { name: "Tooltips", exact: true }).click();
      await section.locator('button[title="Refresh"]').waitFor({ state: "detached" });
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        reads,
      );
    });
  },
);

test(
  "status held listing cannot restore a previous session's automatic reference",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      await page.evaluate(() => {
        __holdListing();
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "idle",
            outcome: null,
            items: ["first-change"],
          },
        ]);
      });
      await page.waitForFunction(() => __requests.filter((r) => r.path === "/changes").length >= 2);
      await page.evaluate(() => {
        __session("replacement");
        __releaseListing();
      });
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      assert.equal(await section.locator("article").count(), 0);
      assert.equal(
        await page.evaluate(() =>
          __requests.some(
            (r) =>
              r.path === "storage" && r.body.key?.startsWith("tracking:") && r.body.op === "set",
          ),
        ),
        false,
      );
    });
  },
);

test(
  "status excludes project references and links outside the active listing",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "second-change",
            projectId: "origin-project",
            directory: "/tmp/fixture-project",
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            activity: "idle",
            outcome: null,
            items: [
              { id: "archive-all", data: { collection: "all" } },
              ...["first-change", "second-change"].map((id) => ({
                id,
                data: {
                  directory,
                  root,
                  planning: "fixture-planning",
                  change: id,
                  collection: "active",
                  ...(id === "second-change" ? { kind: "project" } : {}),
                },
              })),
            ],
            worktree: {
              name: "first-change",
              branch: "first-change",
              directory: "/tmp/fixture-project",
            },
          },
        ]),
      );
      await section.locator('article[data-change="first-change"]').waitFor();
      await page.evaluate(() => __remove("first-change"));
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      assert.equal(await section.locator("article").count(), 0);
    });
  },
);

test(
  "status queues one listing refresh without summary workers or visibility revalidation",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      const before = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await page.evaluate(() => __holdListing());
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(
        (n) => __requests.filter((r) => r.path === "/changes").length === n + 1,
        before,
      );
      await page.evaluate(() => {
        __lifecycle("started");
        __lifecycle("completed");
        __lifecycle("started");
        __lifecycle("completed");
      });
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        before + 1,
      );
      await page.evaluate(() => __releaseListing());
      await page.waitForFunction(
        (n) => __requests.filter((r) => r.path === "/changes").length === n + 2,
        before,
      );
      await section
        .getByRole("button", { name: "Refresh", exact: true })
        .locator(":scope:enabled")
        .waitFor();
      await section
        .locator("body")
        .evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        before + 2,
      );
      assert.equal(
        await page.evaluate(() =>
          __requests.some((r) =>
            ["/summaries", "/section/summary", "/tasks", "/document"].includes(r.path),
          ),
        ),
        false,
      );
    });
  },
);

test(
  "status cache keeps fifty contexts, restores device snapshots and gates device support",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      for (let i = 0; i < 52; i++) {
        await page.evaluate((i) => {
          __sessions([
            {
              id: "cache-" + i,
              title: "Fixture",
              projectId: "origin-project",
              directory: ready.directory,
              parentId: null,
              createdAt: 1,
              updatedAt: 1,
              archivedAt: null,
              worktree: null,
              activity: "idle",
              outcome: null,
              items: ["first-change"].map((id) => ({
                id,
                data: {
                  directory: ready.directory,
                  root: currentRoot,
                  planning: currentPlanning,
                  change: id,
                  collection: "active",
                },
              })),
            },
          ]);
          __session("cache-" + i);
        }, i);
        await section
          .getByRole("button", { name: "first-change", exact: true })
          .locator(":scope:enabled")
          .waitFor();
        await page.waitForFunction(
          (id) => __deviceStored()["work-status:rows"]?.some((s) => s.identity.sessionId === id),
          "cache-" + i,
        );
      }
      const snapshots = await page.evaluate(() => __deviceStored()["work-status:rows"]);
      assert.equal(snapshots.length, 50);
      assert.equal(
        snapshots.some((s) => s.identity.sessionId === "cache-0"),
        false,
      );
      await page.reload();
      await page.evaluate(() => {
        __edit("Latest listing");
        __session("cache-51");
      });
      await section.getByRole("progressbar", { name: "2 of 2 tasks complete" }).waitFor();
      assert.equal(
        await section.getByRole("button", { name: "first-change", exact: true }).isEnabled(),
        true,
      );
      await page.evaluate(() => {
        __features({});
      });
      const start = await page.evaluate(() => __requests.length);
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(
        (n) => __requests.slice(n).some((r) => r.path === "/changes"),
        start,
      );
      assert.equal(
        await page.evaluate(
          (n) => __requests.slice(n).some((r) => r.path === "storage" && r.body.scope === "device"),
          start,
        ),
        false,
      );
      await page.evaluate(() => {
        __features({ deviceStorage: true });
        __root("/" + "segment/".repeat(300));
      });
      for (let i = 0; i < 30; i++) {
        await page.evaluate((i) => {
          __sessions([
            {
              id: "large-" + i,
              title: "Fixture",
              projectId: "origin-project",
              directory: ready.directory,
              parentId: null,
              createdAt: 1,
              updatedAt: 1,
              archivedAt: null,
              worktree: null,
              activity: "idle",
              outcome: null,
              items: ["first-change"].map((id) => ({
                id,
                data: {
                  directory: ready.directory,
                  root: currentRoot,
                  planning: currentPlanning,
                  change: id,
                  collection: "active",
                },
              })),
            },
          ]);
          __session("large-" + i);
        }, i);
        await page.waitForFunction(
          (id) => __deviceStored()["work-status:rows"]?.some((s) => s.identity.sessionId === id),
          "large-" + i,
        );
      }
      const persisted = await page.evaluate(() => __deviceStored()["work-status:rows"]);
      assert.ok(persisted.length < 50);
      assert.ok(Buffer.byteLength(JSON.stringify(persisted)) <= 65536);
    });
  },
);

test(
  "status handoff lost replies cancel once, duplicate events do not replay and phone disposal preserves request",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByRole("button", { name: "New change", exact: true }).waitFor();
      await page.evaluate(() => __lostHandoff(true));
      await section.getByRole("button", { name: "New change", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /unknown/i.test(r.body.message)),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/board-request").length),
        1,
      );
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/board-request/cancel").length,
        ),
        1,
      );
      await page.evaluate(() => {
        __lostHandoff(false);
        __unmountOnOpen();
      });
      await section.getByRole("button", { name: "New change", exact: true }).click();
      await page.locator("#status").waitFor({ state: "detached" });
      await page.waitForFunction(
        () =>
          __disposedUnsubscribes > 0 &&
          Array.from(subscriptions.values()).every((source) => !disposedGuests.has(source)),
      );
      assert.equal(
        await page.evaluate(() =>
          Array.from(subscriptions.values()).every((source) => !disposedGuests.has(source)),
        ),
        true,
      );
      const board = page.frameLocator("#board");
      await board.getByLabel("Change name", { exact: true }).waitFor();
      await board.getByRole("button", { name: "Cancel", exact: true }).click();
      const claims = await page.evaluate(
        () => __requests.filter((r) => r.path === "/board-request/claim").length,
      );
      await page.evaluate(() => {
        const request = __requests.filter((r) => r.path === "/board-request").at(-1).body;
        __serviceEvent("board-request", {
          ...request,
          root: request.expectedRoot,
          planning: request.expectedPlanning,
        });
        __serviceEvent("board-request", {
          ...request,
          root: request.expectedRoot,
          planning: request.expectedPlanning,
        });
      });
      assert.equal(await board.getByLabel("Change name", { exact: true }).isVisible(), false);
      assert.ok(
        (await page.evaluate(
          () => __requests.filter((r) => r.path === "/board-request/claim").length,
        )) <=
          claims + 1,
      );
    });
  },
);

test(
  "status pending change navigation cancels after session replacement",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "idle",
            outcome: null,
            items: ["first-change"],
          },
        ]),
      );
      const section = page.frameLocator("#status");
      await section.locator("article").waitFor();
      await page.evaluate(() => __holdBoardSets());
      await section.getByRole("button", { name: "first-change", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "/board-request"));
      await page.evaluate(() => {
        __session("replacement");
        __releaseBoardSets();
      });
      await page.waitForFunction(() => __requests.some((r) => r.path === "/board-request/cancel"));
      assert.equal(
        await page.evaluate(() =>
          __requests.some((r) => ["compose", "attach", "open-surface"].includes(r.path)),
        ),
        false,
      );
    });
  },
);

test(
  "status handoff rejects stale loaded changes and late claims after context replacement",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory: ready.directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change"].map((id) => ({
              id,
              data: {
                directory: ready.directory,
                root: currentRoot,
                planning: currentPlanning,
                change: id,
                collection: "active",
              },
            })),
          },
        ]),
      );
      await page.reload();
      const section = page.frameLocator("#status");
      await section.locator("article").waitFor();
      await page.evaluate(() => __mountBoard());
      const board = page.frameLocator("#board");
      await board.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => __failSummary());
      await board.getByRole("button", { name: "Refresh", exact: true }).click();
      await board
        .getByText(/is stale; latest summary unavailable/)
        .first()
        .waitFor();
      const batches = await page.evaluate(
        () => __requests.filter((r) => r.path === "/summaries").length,
      );
      await section.getByRole("button", { name: "first-change", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /stale/.test(r.body.message)),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/summaries").length),
        batches,
      );
      await page.evaluate(() => __holdClaims());
      await section.getByRole("button", { name: "New change", exact: true }).click();
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "/board-request/claim").length >= 3,
      );
      await page.evaluate(() => {
        __session("other-session");
        __releaseClaims();
      });
      assert.equal(await board.getByLabel("Change name", { exact: true }).isVisible(), false);
    });
  },
);

test(
  "status tooltip notification failure retains saved preference until explicit reread",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() => {
        __mountBoard();
        __notificationFailure(true);
      });
      const board = page.frameLocator("#board");
      const section = page.frameLocator("#status");
      await board.getByRole("button", { name: "Settings", exact: true }).click();
      await board.getByRole("switch", { name: "Tooltips", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) =>
            r.path === "toast" && /Tooltips saved, but synchronisation failed/.test(r.body.message),
        ),
      );
      assert.equal(await page.evaluate(() => __stored()["settings:tooltips"]), false);
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await section.locator('button[title="Refresh"]').waitFor({ state: "detached" });
    });
  },
);

test(
  "status taskless long names truncate without a goal or invented task progress",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage({
        viewport: { width: 320, height: 700 },
      });
      await page.goto(`${url}?status`);
      await page.evaluate(() => {
        const name = "a-very-long-change-name-that-must-truncate-at-phone-width";
        __rename("first-change", name);
        __stage(name, "planning");
        artifacts.splice(0);
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: {
              name,
              directory,
              branch: "fixture",
            },
            activity: "idle",
            outcome: null,
            items: [name],
          },
        ]);
      });
      const section = page.frameLocator("#status");
      await section.getByRole("button", { name: "Refresh" }).click();
      const row = section.locator("article");
      await row.getByRole("button", { name: "Apply", exact: true }).waitFor();
      assert.equal(await row.getByRole("progressbar").count(), 0);
      assert.equal(
        await row.locator(".status-name").evaluate((n) => getComputedStyle(n).textOverflow),
        "ellipsis",
      );
      const name = row.getByRole("button", {
        name: "a-very-long-change-name-that-must-truncate-at-phone-width",
        exact: true,
      });
      assert.equal(await name.isEnabled(), true);
      assert.equal(await name.getAttribute("aria-description"), "No tasks");
      assert.equal(await row.locator(".status-goal, .status-strip").count(), 0);
      assert.equal(
        await section.locator("html").evaluate((n) => n.scrollWidth <= n.clientWidth),
        true,
      );
    });
  },
);

test("status native actions keep paint clearance and reveal their full targets on local scroll", async () => {
  await withPanel(async (browser, url) => {
    for (const touch of [false, true]) {
      const width = touch ? 320 : 286;
      const page = await browser.newPage({ viewport: { width, height: 700 }, hasTouch: touch });
      await page.goto(`${url}?status&hold-ready`);
      await page.waitForFunction(() => typeof window.__releaseReady === "function");
      await page.evaluate((touch) => {
        __device(touch ? "coarse" : "fine");
        __stage("first-change", "complete");
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change"],
          },
        ]);
        __releaseReady();
      }, touch);
      const section = page.frameLocator("#status");
      const primary = section.getByRole("button", { name: "Archive", exact: true });
      const more = section.getByRole("button", { name: "More", exact: true });
      await primary.locator(":scope:enabled").waitFor();
      const measure = (control) =>
        control.evaluate((node) => {
          const strip = node.closest(".status-actions");
          const viewport = strip.getBoundingClientRect();
          const box = node.getBoundingClientRect();
          return {
            start: box.left - viewport.left,
            end: viewport.right - box.right,
            bottom: viewport.bottom - box.bottom,
            width: box.width,
            height: box.height,
            size: node.dataset.size,
            focus: document.activeElement === node,
            scroll: strip.scrollLeft,
            overflow: strip.scrollWidth - strip.clientWidth,
            pageFits: scrollX === 0 && document.documentElement.scrollWidth === innerWidth,
          };
        });
      const fit = await measure(primary);
      assert.equal(fit.overflow, 0);
      assert.ok(
        fit.end >= 2 && fit.bottom >= 2,
        "allow the native button's paint inside the strip",
      );
      assert.equal(fit.pageFits, true);
      assert.equal(fit.size, "xs");
      assert.deepEqual(
        await section
          .locator(".status-actions button")
          .evaluateAll((buttons) =>
            buttons.map((button) => button.getAttribute("aria-label") || button.textContent),
          ),
        ["More", "Archive"],
      );

      if (touch) {
        for (const button of [fit, await measure(more)]) {
          assert.ok(button.width >= 44 && button.height >= 44);
        }
        await page.evaluate(() => {
          const frame = document.querySelector("#status").contentWindow;
          window.__statusActionResize = 0;
          frame.addEventListener("resize", () => {
            __statusActionResize = frame.innerWidth;
          });
        });
        await page.setViewportSize({ width: 182, height: 700 });
        await page.waitForFunction(() => __statusActionResize === 182);
        const narrow = await measure(primary);
        assert.ok(narrow.overflow > 0 && narrow.end < 0 && narrow.pageFits);
        await more.press("Tab");
        const focused = await measure(primary);
        assert.ok(focused.focus && focused.scroll > 0 && focused.end >= 2 && focused.pageFits);
        assert.equal(focused.width, fit.width);
        assert.equal(focused.height, fit.height);
        await primary.press("Shift+Tab");
        const reversed = await measure(more);
        assert.ok(reversed.focus && reversed.start >= -0.5 && reversed.pageFits);
        assert.equal(reversed.scroll, 0);
        await more.press("Tab");
        await page.setViewportSize({ width: 174, height: 700 });
        await page.waitForFunction(() => __statusActionResize === 174);
        const resized = await measure(primary);
        assert.ok(resized.focus && resized.end >= 2 && resized.pageFits);
      }
      assert.deepEqual(
        await page.evaluate(() =>
          __requests.filter(({ path }) =>
            [
              "compose",
              "start-session",
              "session-link",
              "session-unlink",
              "/board-request",
            ].includes(path),
          ),
        ),
        [],
      );
      await page.close();
    }
  });
});

test(
  "status device cache failure stays optional and listing failures disable stale actions",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() => {
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory: ready.directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change"].map((id) => ({
              id,
              data: {
                directory: ready.directory,
                root: currentRoot,
                planning: currentPlanning,
                change: id,
                collection: "active",
              },
            })),
          },
        ]);
        __deviceFailure(true);
      });
      await page.reload();
      await page.evaluate(() => __deviceFailure(true));
      const section = page.frameLocator("#status");
      const open = section.getByRole("button", { name: "first-change", exact: true });
      await open.locator(":scope:enabled").waitFor();
      assert.equal(
        await page.evaluate(() =>
          __requests.some(
            (r) =>
              r.path === "storage" &&
              r.body.key === "work-status:rows" &&
              r.body.scope !== "device",
          ),
        ),
        false,
      );
      await page.evaluate(() => __failNextListing());
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && r.body.message.includes("Cannot check listing"),
        ),
      );
      assert.equal(await open.isDisabled(), true);
    });
  },
);

test("status first reveal waits for summaries and skills even with cached rows", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status&hold-ready`);
    await page.waitForFunction(() => typeof window.__releaseReady === "function");
    await page.evaluate(() => {
      __stage("second-change", "planning");
      __addSameStage();
      __deviceStored()["work-status:rows"] = [
        {
          identity: {
            projectId: "origin-project",
            sessionId: "fixture-session",
            directory,
            root,
            planning: "fixture-planning",
          },
          rows: [
            { id: "first-change", completedTasks: 2, totalTasks: 2 },
            { id: "second-change", completedTasks: 0, totalTasks: 0 },
          ],
        },
      ];
      __sessions([
        {
          id: "fixture-session",
          title: "Fixture",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "running",
          outcome: null,
          items: ["second-change", "first-change"],
        },
      ]);
      __holdSummaries();
      __holdSkillsReads();
      __releaseReady();
    });
    const section = page.frameLocator("#status");
    const rows = section.locator("article");
    const refresh = section.getByRole("button", { name: "Refresh", exact: true });
    await page.waitForFunction(() => __requests.some(({ path }) => path === "/project/skills"));
    await refresh.locator(':scope[aria-busy="true"]').waitFor();
    assert.equal(await rows.count(), 0, "never show a counts-only initial frame");
    assert.equal(await section.getByText("Nothing tracked", { exact: true }).isVisible(), false);
    await page.evaluate(() => __releaseSummaries());
    await page.waitForFunction(() => __completed.includes("/summaries"));
    assert.equal(await rows.count(), 0, "completed summaries alone do not reveal rows");
    assert.equal(await refresh.getAttribute("aria-busy"), "true");
    await page.evaluate(() => __releaseSkillsReads());
    await refresh.locator(':scope[aria-busy="false"]').waitFor();
    assert.deepEqual(
      await rows.evaluateAll((nodes) => nodes.map(({ dataset }) => dataset.change)),
      ["first-change", "second-change"],
    );
    const first = rows.nth(0);
    await first
      .getByRole("button", { name: "Apply", exact: true })
      .locator(":scope:enabled")
      .waitFor();
    await first.getByRole("progressbar", { name: "1 of 2 tasks complete", exact: true }).waitFor();
    const second = rows.nth(1);
    await second
      .getByRole("button", { name: "Propose", exact: true })
      .locator(":scope:enabled")
      .waitFor();
    await second
      .getByRole("progressbar", { name: "0 of 3 artefacts complete", exact: true })
      .waitFor();
    assert.equal(await section.getByRole("img", { name: "Running", exact: true }).count(), 2);
    assert.deepEqual(
      await page.evaluate(() =>
        __requests
          .filter(({ path }) => path.startsWith("/"))
          .map(({ path, body }) => (path === "/summaries" ? [path, body.changeIds] : path)),
      ),
      ["/changes", ["/summaries", ["first-change", "second-change"]], "/project/skills"],
    );
  });
});

test("status restores only eligible last-known counts after a settled first-read failure", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status&hold-ready`);
    await page.waitForFunction(() => typeof window.__releaseReady === "function");
    await page.evaluate(() => {
      const sessions = ["fixture-session", "changed-root", "retired"];
      __deviceStored()["work-status:rows"] = sessions.map((sessionId) => ({
        identity: {
          projectId: "origin-project",
          sessionId,
          directory,
          root,
          planning: "fixture-planning",
        },
        rows: [
          { id: "first-change", completedTasks: 2, totalTasks: 2 },
          { id: "second-change", completedTasks: 1, totalTasks: 3 },
          { id: "zero-change", completedTasks: 0, totalTasks: 0 },
        ],
      }));
      __recreate("zero-change");
      __sessions(
        sessions.map((id) => ({
          id,
          title: "Fixture",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "idle",
          outcome: null,
          items: ["first-change", "zero-change"],
        })),
      );
      __batchReply("failure");
      __holdSkillsReads();
      __releaseReady();
    });
    const section = page.frameLocator("#status");
    const rows = section.locator("article");
    const refresh = section.getByRole("button", { name: "Refresh", exact: true });
    await page.waitForFunction(
      () =>
        __completed.includes("/summaries") &&
        __requests.some(({ path }) => path === "/project/skills"),
    );
    assert.equal(await rows.count(), 0, "a failed batch cannot reveal before skills settle");
    assert.equal(await refresh.getAttribute("aria-busy"), "true");
    await page.evaluate(() => __releaseSkillsReads());
    await rows.getByRole("progressbar", { name: "Last known: 2 of 2 tasks complete" }).waitFor();
    assert.equal(await rows.count(), 2, "the unlinked cached row is excluded");
    assert.equal(await rows.getByRole("button", { name: "first-change" }).isDisabled(), true);
    const zero = rows.getByRole("button", { name: "zero-change", exact: true });
    assert.equal(await zero.isDisabled(), true);
    assert.match(await zero.getAttribute("aria-description"), /^Progress unavailable\b/);
    assert.equal(await rows.getByRole("progressbar").count(), 1);
    assert.equal(await rows.locator(".status-actions button").count(), 0);

    await page.evaluate(() => {
      __batchReply("root");
      __session("changed-root");
    });
    await page.waitForFunction(() =>
      __requests.some(
        ({ path, body }) => path === "toast" && body.message.includes("Root changed"),
      ),
    );
    await refresh.locator(':scope[aria-busy="false"]').waitFor();
    assert.equal(await rows.count(), 0, "a changed root is not eligible for cache fallback");

    await page.evaluate(() => {
      __batchReply("failure");
      __holdSkillsReads();
      __session("retired");
    });
    await page.waitForFunction(
      () => __requests.filter(({ path }) => path === "/project/skills").length === 3,
    );
    await page.evaluate(() => {
      __session(null);
      __releaseSkillsReads();
    });
    await section.getByText("Nothing tracked", { exact: true }).waitFor();
    assert.equal(await rows.count(), 0, "a late failure cannot populate a replacement context");
  });
});

test("status failed planning summary distinguishes unavailable progress from known artefact progress", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status&hold-ready`);
    await page.waitForFunction(() => typeof window.__releaseReady === "function");
    await page.evaluate(() => {
      __clearTasks();
      artifacts[2].status = "ready";
      artifacts[2].requires = ["proposal", "specs"];
      __sessions([
        {
          id: "fixture-session",
          title: "Fixture",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "idle",
          outcome: null,
          items: ["first-change"],
        },
      ]);
      __failSummary();
      __releaseReady();
    });
    const section = page.frameLocator("#status");
    const row = section.locator('article[data-change="first-change"]');
    const name = row.getByRole("button", { name: "first-change", exact: true });
    const refresh = section.getByRole("button", { name: "Refresh", exact: true });
    await name.locator(":scope:disabled").waitFor();
    assert.equal(
      await name.getAttribute("aria-description"),
      "Progress unavailable. Workflow data unavailable.",
    );
    assert.equal(await row.getByRole("progressbar").count(), 0);
    assert.equal(await row.locator(".status-actions button").count(), 0);

    await refresh.click();
    const propose = row.getByRole("button", { name: "Propose", exact: true });
    await propose.locator(":scope:enabled").waitFor();
    await row
      .getByRole("progressbar", { name: "2 of 3 artefacts complete", exact: true })
      .waitFor();
    const geometry = () =>
      section.locator("#root").evaluate((root) =>
        [...root.querySelectorAll(".status-row, .status-progress, .status-utilities")].map(
          (node) => {
            const { top, height } = node.getBoundingClientRect();
            return [top, height];
          },
        ),
      );
    const ready = await geometry();
    await page.evaluate(() => {
      __holdSummaries();
      __failSummary();
    });
    await refresh.click();
    const retained = row.getByRole("progressbar", {
      name: "Last known: 2 of 3 artefacts complete",
    });
    await retained.waitFor();
    assert.deepEqual(await geometry(), ready);
    assert.equal(await name.isDisabled(), true);
    assert.equal(await propose.isDisabled(), true);
    await page.evaluate(() => __releaseSummaries());
    await refresh.locator(':scope[aria-busy="false"]').waitFor();
    await retained.waitFor();
    assert.equal(
      await name.getAttribute("aria-description"),
      "Last known: 2 of 3 artefacts complete. Workflow data unavailable.",
    );
    assert.equal(await name.isDisabled(), true);
    assert.equal(await propose.isDisabled(), true);
    assert.equal(await row.getByRole("button", { name: "More", exact: true }).isDisabled(), true);
  });
});

test(
  "status held refresh retains rows and guards navigation through listing, summaries and skills",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() => {
        __stage("second-change", "planning");
        artifacts.splice(0);
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "idle",
            outcome: null,
            items: ["first-change", "second-change"],
          },
        ]);
      });
      const section = page.frameLocator("#status");
      const open = section.getByRole("button", { name: "first-change", exact: true });
      await open.locator(":scope:enabled").waitFor();
      const taskless = section.locator('article[data-change="second-change"]');
      await taskless
        .getByRole("button", { name: "second-change", exact: true })
        .locator(":scope:enabled")
        .waitFor();
      assert.equal(await taskless.getByRole("progressbar").count(), 0);
      const geometry = () =>
        section.locator("#root").evaluate((root) => {
          const blocks = [
            ...root.querySelectorAll(
              ".status-row, .status-progress:not([hidden]), .status-utilities",
            ),
          ];
          const bounds = blocks.map((block) => {
            const { top, bottom } = block.getBoundingClientRect();
            return { top, bottom };
          });
          return {
            bounds,
            gaps: bounds.slice(1).map(({ top }, i) => top - bounds[i].bottom),
          };
        });
      const before = await geometry();
      assert.deepEqual(before.gaps, [6, 12, 6]);
      const original = await open.elementHandle();
      const countReads = () =>
        page.evaluate(() => __requests.filter(({ path }) => path.startsWith("/")).length);
      const reads = await countReads();
      const apply = section.getByRole("button", { name: "Apply", exact: true }).first();
      await page.evaluate(() => {
        __holdListing();
        __holdSummaries();
        __holdSkillsReads();
      });
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await open.locator(":scope:disabled").waitFor();
      assert.equal(await open.isDisabled(), true);
      assert.equal(await original.evaluate((n) => n.isConnected), true);
      assert.deepEqual(await geometry(), before);
      await page.evaluate(() => __releaseListing());
      await page.waitForFunction(
        (reads) => __requests.filter(({ path }) => path.startsWith("/")).length === reads + 3,
        reads,
      );
      assert.equal(await apply.isDisabled(), true);
      assert.deepEqual(await geometry(), before);
      await page.evaluate(() => __releaseSkillsReads());
      await page.waitForFunction(
        () => __completed.filter((path) => path === "/project/skills").length === 2,
      );
      assert.equal(await open.isDisabled(), true);
      assert.deepEqual(await geometry(), before);
      await page.evaluate(() => __releaseSummaries());
      await open.locator(":scope:enabled").waitFor();
      assert.equal(await original.evaluate((n) => n.isConnected), true);
      assert.deepEqual(await geometry(), before);
      assert.equal(await countReads(), reads + 3);
    });
  },
);

test(
  "status delayed ownership cannot replace the new project's request identity",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status&hold-projects`);
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "workspace-read" && r.body.kind === "projects"),
      );
      await page.evaluate(() => {
        __projects([
          { id: "origin-project", name: "Origin", directory: "/tmp/fixture-project" },
          { id: "other-project", name: "Other", directory: "/tmp/other-project" },
        ]);
        __directory("/tmp/other-project");
        __releaseProjectReads();
      });
      const section = page.frameLocator("#status");
      await section.getByRole("button", { name: "New change", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "/board-request"));
      assert.equal(
        await page.evaluate(
          () => __requests.find((r) => r.path === "/board-request").body.projectId,
        ),
        "other-project",
      );
    });
  },
);

test("project page closes on an established same-root planning replacement and re-reads read-only Config", async (t) => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "In progress 1", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "storage" && r.body.op === "set" && r.body.key.startsWith("collapse:"),
      ),
    );
    const search = panel.getByRole("searchbox");
    await search.fill("first");
    await search.evaluate((node) => {
      window.__retargetSearch = node;
    });
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await panel.getByRole("tab", { name: "Config", exact: true }).waitFor();
    await panel.locator(".project-page pre").filter({ hasText: "schema: spec-driven" }).waitFor();
    const before = await page.evaluate(() => ({
      listings: __requests.filter((r) => r.path === "/changes").length,
      summaries: __requests.filter((r) => r.path === "/summaries").length,
    }));
    await page.evaluate(() => __planning("replacement-planning"));
    await panel
      .locator(".project-page")
      .getByRole("button", { name: "Refresh", exact: true })
      .click();
    await page.waitForFunction(
      (n) => __completed.filter((path) => path === "/summaries").length === n + 1,
      before.summaries,
    );
    await panel
      .locator(".board-shell .refresh-control button:not(:disabled)")
      .waitFor({ state: "attached" });
    assert.equal(await panel.locator(".project-page").isVisible(), false);
    assert.equal(await panel.locator(".board-shell").isVisible(), true);
    assert.equal(await search.inputValue(), "first");
    assert.equal(await search.evaluate((node) => node === window.__retargetSearch), true);
    assert.equal(
      await panel
        .getByRole("button", { name: "Project and specs", exact: true })
        .evaluate((node) => document.activeElement === node),
      true,
    );
    const after = await page.evaluate(() => __requests);
    assert.equal(after.filter((r) => r.path === "/changes").length, before.listings + 1);
    assert.equal(after.filter((r) => r.path === "/summaries").length, before.summaries + 1);
    assert.equal(
      after.filter((r) => ["toast", "open-session", "attach"].includes(r.path)).length,
      0,
    );
    assert.equal(after.filter((r) => r.path === "compose").length, 0);
    assert.equal(after.filter((r) => r.path === "start-session").length, 0);
    assert.equal(
      after.filter(
        (r) =>
          ["/project/config/document", "/project/version", "/specs", "/spec"].includes(r.path) &&
          r.body.expectedPlanning === "replacement-planning",
      ).length,
      0,
    );
    assert.equal(after.filter((r) => r.path === "/summaries").at(-1).body.expectedRoot, root);
    assert.equal(
      after.filter((r) => r.path === "/summaries").at(-1).body.expectedPlanning,
      "replacement-planning",
    );
    await search.fill("");
    assert.equal(
      await panel
        .getByRole("button", { name: "In progress 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await panel.getByRole("tab", { name: "Config", exact: true }).waitFor();
    assert.equal(await panel.locator(".project-page").isVisible(), true);
    await page.waitForFunction(() =>
      __requests.some(
        (r) =>
          r.path === "/project/config/document" &&
          r.body.expectedPlanning === "replacement-planning",
      ),
    );
    await panel.locator(".project-page pre").filter({ hasText: "schema: spec-driven" }).waitFor();
    const configRead = await page.evaluate(() =>
      __requests.filter((r) => r.path === "/project/config/document").at(-1),
    );
    assert.equal(configRead.body.expectedRoot, root);
    assert.equal(configRead.body.expectedPlanning, "replacement-planning");
    await t.test(
      "disabled Project authoring does not inspect config presence",
      {
        skip: releaseFeatures.projectAuthoring && "Project authoring is enabled",
      },
      async () => {
        assert.equal(after.filter((r) => r.path === "/project/config").length, 0);
      },
    );
    await page.close();
  });
});

test(
  "project config presence is retained, retryable, refreshable and rejects late context",
  {
    skip: projectAuthoringDisabled,
  },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/project/config").length),
        0,
      );
      await page.evaluate(() => {
        __projectConfig(null);
        __holdConfig();
      });
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "/project/config"));
      assert.equal(
        await panel.getByRole("button", { name: "Update config", exact: true }).isDisabled(),
        true,
      );
      assert.equal(
        await panel.getByRole("button", { name: "Generate specs", exact: true }).isEnabled(),
        true,
      );
      await page.evaluate(() => __releaseConfig());
      await panel.getByRole("button", { name: "Create config", exact: true }).waitFor();
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/project/config").length),
        1,
      );
      await page.evaluate(() => {
        __projectConfig("config.yml");
        __configFailure();
      });
      await panel
        .locator(".project-page")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      await panel.getByText("Config inspection failed", { exact: true }).waitFor();
      assert.equal(
        await panel.getByRole("button", { name: "Update config", exact: true }).isDisabled(),
        true,
      );
      assert.equal(
        await panel.getByRole("button", { name: "Generate specs", exact: true }).isEnabled(),
        true,
      );
      const listings = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await panel.getByRole("button", { name: "Retry config", exact: true }).click();
      await panel.getByRole("tab", { name: "Config", exact: true }).waitFor();
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        listings,
      );
      await page.evaluate(() => {
        __projectConfig(null);
        __holdConfig();
      });
      await panel
        .locator(".project-page")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "/project/config").length === 4,
      );
      await page.evaluate(() => {
        __directory("/replacement");
        __releaseConfig();
      });
      await panel.locator(".project-page").waitFor({ state: "hidden" });
      assert.equal(
        await panel.getByRole("button", { name: "Create config", exact: true }).isVisible(),
        false,
      );
      await page.close();
    });
  },
);

test(
  "project config prompt selects grounded config skills and stays unsent in fresh chats",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => {
        __session(null);
        __projectConfig(null);
      });
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await panel.getByRole("button", { name: "Create config", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
      let prompt = await page.evaluate(() => __draft());
      assert.match(prompt, /load and invoke the openspec-create-config skill/);
      for (const expression of [
        /openspec list --json/,
        /config\.yml/,
        /fresh/i,
        /planning lesson/i,
        /rethink/i,
        /openspec-update-config/,
        /unrelated.*YAML/i,
        /user edits/i,
        /agreement/i,
        /diff/i,
        /checks/i,
        /unavailable/i,
      ])
        assert.match(prompt, expression);
      assert.equal(prompt.includes(directory), false);
      await page.evaluate(() => __projectConfig("config.yml"));
      await panel
        .locator(".project-page")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      await panel.getByRole("button", { name: "Update config", exact: true }).click();
      await page.waitForFunction(() => __requests.filter((r) => r.path === "compose").length === 2);
      prompt = await page.evaluate(() => __draft());
      assert.match(prompt, /load and invoke the openspec-update-config skill/);
      assert.match(prompt, /ask.*lesson/i);
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter((r) =>
              ["start-session", "prompt", "attach", "generate", "write-file"].includes(r.path),
            ).length,
        ),
        0,
      );
      const composed = await page.evaluate(() =>
        __requests.filter((r) => r.path === "compose").map((r) => r.body.mode),
      );
      assert.deepEqual(composed, ["replace", "replace"]);
      await page.close();
    });
  },
);

test(
  "project specs prompt explores evidence then hands off agreed baseline authoring and strict validation",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await panel.getByRole("button", { name: "Generate specs", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
      const prompt = await page.evaluate(() => __draft());
      for (const expression of [
        /custom baseline/i,
        /openspec-explore/,
        /read-only/,
        /code, tests and docs/,
        /implemented behaviour/,
        /in-flight.*not.*evidence/i,
        /preserve existing specs and user edits/i,
        /confirmation.*named/i,
        /leave explore mode/i,
        /author only.*agreed/i,
        /Purpose/,
        /WHEN\/THEN/,
        /openspec validate --specs --strict --no-interactive/,
        /unresolved gaps/,
        /no feature.*scaffold/i,
        /unavailable/,
      ])
        assert.match(prompt, expression);
      assert.equal(prompt.includes(directory), false);
      assert.equal(/openspec-(?:generate|baseline)-specs/.test(prompt), false);
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter((r) =>
              ["start-session", "prompt", "attach", "generate", "write-file"].includes(r.path),
            ).length,
        ),
        0,
      );
      await page.close();
    });
  },
);

test(
  "project authoring skills warn honestly for custom skills without changing core installation advice",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => __skills(["openspec-explore"]));
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await panel
        .locator(".project-page")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      const config = panel.getByRole("button", { name: "Update config", exact: true });
      await config.waitFor();
      await page.waitForFunction(
        () => __completed.filter((r) => r === "/project/skills").length >= 2,
      );
      const notice = panel.locator(".project-notices");
      await notice.getByText(/Missing custom skill: openspec-update-config/).waitFor();
      assert.match(await notice.innerText(), /not supplied by.*core/);
      assert.equal(await config.getAttribute("title"), "Update project planning config");
      assert.equal(await config.getAttribute("data-warning"), null);
      assert.equal(await config.isEnabled(), true);
      await config.click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
      assert.match(
        await page.evaluate(() => __draft()),
        /unavailable.*report.*rather than invent.*install/s,
      );
      await page.evaluate(() => __skills(["openspec-create-config", "openspec-update-config"]));
      await panel
        .locator(".project-page")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      await page.waitForFunction(
        () => __completed.filter((r) => r === "/project/skills").length >= 3,
      );
      assert.equal(await config.getAttribute("data-warning"), null);
      assert.match(await notice.innerText(), /Missing core skills:.*openspec-explore/);
      assert.equal(
        await panel
          .getByRole("button", { name: "Generate specs", exact: true })
          .getAttribute("title"),
        "Generate specs from implemented behaviour",
      );
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      assert.match(
        await panel.locator(".board-shell .view-header > div:first-child").innerText(),
        /openspec config profile.*openspec update/s,
      );
      await page.close();
    });
  },
);

test(
  "project workflow identity launches without changes, restores only its scope and never marks change activity",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => {
        __remove("first-change");
        __remove("second-change");
      });
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
      const item = await page.evaluate(
        () => __requests.find((r) => r.path === "start-session").body,
      );
      assert.match(item.id, /^project:specs:[a-f0-9]{16}$/);
      assert.deepEqual(item.data, {
        kind: "project",
        directory,
        root,
        planning: "fixture-planning",
        workflow: "specs",
      });
      assert.equal("change" in item.data, false);
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      await page.evaluate((item) => __item(item), item);
      await panel.locator(".project-page").waitFor({ state: "visible" });
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      await page.evaluate(
        (item) => __item({ ...item, data: { ...item.data, planning: "other" } }),
        item,
      );
      assert.equal(await panel.locator(".project-page").isVisible(), false);
      await page.evaluate((item) => {
        __recreate("project-specs");
        __sessions([
          {
            id: "project-session",
            projectId: "origin-project",
            title: "Project generation",
            activity: "running",
            outcome: null,
            updatedAt: 1,
            items: [
              {
                id: "project-specs",
                data: { ...item.data, change: "project-specs", collection: "active" },
              },
            ],
          },
        ]);
      }, item);
      await panel
        .locator(".board-shell")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      await panel.getByRole("button", { name: "project-specs", exact: true }).waitFor();
      assert.equal(
        await panel
          .getByRole("button", { name: "Running: Project generation", exact: true })
          .count(),
        0,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "attach").length),
        0,
      );
      await page.close();
    });
  },
);

test(
  "project workflow identity rejects over-bound snapshot data before dispatch",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => __root("/" + "long".repeat(4200)));
      await panel
        .locator(".board-shell")
        .getByRole("button", { name: "Refresh", exact: true })
        .click();
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "/summaries").length >= 2,
      );
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && /scope.*(?:large|bound)/i.test(r.body.message),
        ),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        0,
      );
      await page.close();
    });
  },
);

test(
  "project workflow destinations submit ordinary prompts with selected-worktree routing and host defaults",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => {
        __projects([{ id: "main-owner", name: "Main", directory: "/main" }]);
        __worktrees([{ name: "selected", branch: "selected", directory, status: "ready" }]);
      });
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      const baseline = await page.evaluate(() => __draft());
      for (const [action, destination, slug] of [
        ["update config", "New chat", null],
        ["update config", "New worktree", "project-config"],
        ["generate specs", "New worktree", "project-specs"],
      ]) {
        const before = await page.evaluate(
          () => __requests.filter((r) => r.path === "start-session").length,
        );
        await page.evaluate(
          (slug) =>
            __startResult({
              sessionId: "project-" + (slug ?? "chat"),
              directory: slug ? "/trees/" + slug : directory,
              sent: "sent",
              linked: true,
              ...(slug
                ? {
                    worktree: {
                      name: slug,
                      branch: slug,
                      directory: "/trees/" + slug,
                      status: "ready",
                    },
                  }
                : {}),
            }),
          slug,
        );
        await panel.getByRole("button", { name: `Run ${action} in`, exact: true }).click();
        await popover.getByRole("menuitem", { name: destination, exact: true }).click();
        await page.waitForFunction(
          (n) => __requests.filter((r) => r.path === "start-session").length === n + 1,
          before,
        );
        await page.waitForFunction(
          (n) => __requests.filter((r) => r.path === "open-session").length === n + 1,
          before,
        );
        const request = await page.evaluate(
          () => __requests.filter((r) => r.path === "start-session").at(-1).body,
        );
        assert.equal(request.projectId, "main-owner");
        assert.deepEqual(
          request.worktree,
          slug ? { kind: "new", name: slug } : { kind: "existing", directory },
        );
        assert.equal(request.navigation, "preserve");
        assert.match(
          request.text,
          action === "generate specs"
            ? /custom baseline-authoring/
            : /openspec-update-config skill/,
        );
        assert.equal(request.text.includes(directory), false);
        assert.equal(await page.evaluate(() => __draft()), baseline);
      }
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter((r) => ["compose", "prompt", "attach", "write-file"].includes(r.path))
              .length,
        ),
        0,
      );
      await page.close();
    });
  },
);

test(
  "project workflow outcomes preserve partial resources, reject collisions and suppress duplicate or late launches",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      const tree = {
        name: "project-specs",
        branch: "project-specs",
        directory: "/trees/project-specs",
        status: "ready",
      };
      for (const result of [
        { sessionId: null, sent: "skipped", failure: "bootstrap-failed", worktree: tree },
        { sessionId: null, sent: "skipped", failure: "session-create-failed", worktree: tree },
        {
          sessionId: "retained-session",
          directory: tree.directory,
          sent: "no-model",
          worktree: tree,
        },
        {
          sessionId: "retained-session",
          directory: tree.directory,
          sent: "failed",
          worktree: tree,
        },
        {
          sessionId: "sent-session",
          directory: tree.directory,
          sent: "sent",
          linked: false,
          worktree: tree,
        },
      ]) {
        const before = await page.evaluate(
          () => __requests.filter((r) => r.path === "start-session").length,
        );
        await page.evaluate((result) => __startResult(result), result);
        await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
        await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
        await page.waitForFunction(
          (n) => __requests.filter((r) => r.path === "start-session").length === n + 1,
          before,
        );
        await page.waitForFunction(
          (n) =>
            __requests.filter(
              (r) =>
                r.path === "toast" && /retained|reference could not be saved/.test(r.body.message),
            ).length ===
            n + 1,
          before,
        );
      }
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "open-session").length),
        1,
      );
      await page.evaluate((tree) => __worktrees([tree]), tree);
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /already exists/.test(r.body.message)),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        5,
      );
      await page.evaluate(() => {
        __worktrees([]);
        __projects([]);
      });
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /Cannot identify/.test(r.body.message)),
      );
      await page.evaluate(() => {
        __projects([{ id: "origin-project", name: "Origin", directory }]);
        __startError("TIMEOUT");
      });
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /outcome is uncertain/.test(r.body.message)),
      );
      await page.evaluate(() => {
        __startResult({ sessionId: "late-session", directory, sent: "sent" });
        __holdStart();
      });
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "start-session").length === 7,
      );
      assert.equal(
        await panel
          .getByRole("button", { name: "Run Generate specs in", exact: true })
          .isDisabled(),
        true,
      );
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await page.evaluate(() => {
        __session("replacement");
        __releaseStart();
      });
      await panel
        .getByRole("button", { name: "Run Generate specs in", exact: true })
        .waitFor({ state: "visible" });
      await page.waitForFunction(
        () => __requests.filter((r) => r.path === "workspace-read").length > 0,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "open-session").length),
        1,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        7,
      );
      await page.close();
    });
  },
);

test(
  "project workflow outcomes discard feedback after leaving and reopening the project view",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await page.evaluate(() => __holdCompose());
      await panel.getByRole("button", { name: "Generate specs", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await page.evaluate(() => __releaseCompose());
      await page.waitForFunction(() => __draft().includes("custom baseline-authoring"));
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter((r) => r.path === "toast" && /prompt prepared/.test(r.body.message))
              .length,
        ),
        0,
      );
      await page.close();
    });
  },
);

test(
  "project workflow outcomes distinguish explicit permission refusal from malformed or inconsistent creation results",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await page.evaluate(() => __startError("NOT_GRANTED"));
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "toast"));
      assert.match(
        await page.evaluate(() => __requests.filter((r) => r.path === "toast").at(-1).body.message),
        /launch refused/,
      );
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "toast").at(-1).body.persistent,
        ),
        false,
      );
      for (const result of [
        { unexpected: true },
        {
          sessionId: "unexpected-session",
          directory: "/unexpected",
          sent: "sent",
          worktree: {
            name: "other-tree",
            branch: "other-tree",
            directory: "/unexpected",
            status: "ready",
          },
        },
      ]) {
        const before = await page.evaluate(
          () => __requests.filter((r) => r.path === "toast").length,
        );
        await page.evaluate((result) => __startResult(result), result);
        await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
        await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
        await page.waitForFunction(
          (n) => __requests.filter((r) => r.path === "toast").length > n,
          before,
        );
        assert.match(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "toast").at(-1).body.message,
          ),
          /uncertain|unexpected worktree result/,
        );
      }
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "open-session").length),
        0,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        3,
      );
      await page.close();
    });
  },
);

test(
  "project workflow outcomes reject stale menus, session replacement during inspection and planning replacement before dispatch",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await page.evaluate(() => __session("new-session"));
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        0,
      );
      await page.evaluate(() => __holdWorkspaceReads());
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path === "workspace-read").length,
      );
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(
        (n) => __requests.filter((r) => r.path === "workspace-read").length > n,
        reads,
      );
      await page.evaluate(() => {
        __session("replaced-again");
        __releaseWorkspaceReads();
      });
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).waitFor();
      // Waiting for an enabled control establishes that the inspected launch has settled.
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await page.evaluate(() => __planning("retargeted"));
      await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && /Planning target changed/.test(r.body.message),
        ),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        0,
      );
      await page.close();
    });
  },
);

test("project workflow identity restores initial and repeated explicit references without navigating on retained-item theme replays", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url + "?hold-ready");
    const item = {
      providerId: "openspec-board",
      id: "project:specs:reference",
      title: "Generate project specs",
      url: "https://openspec.dev/docs/quickstart",
      data: { kind: "project", directory, root, planning: "fixture-planning", workflow: "specs" },
    };
    await page.waitForFunction(() => typeof __releaseReady === "function");
    await page.evaluate((item) => {
      __retainedItem(item);
      __releaseReady();
    }, item);
    const panel = page.frameLocator("iframe");
    await panel.locator(".project-page").waitFor({ state: "visible" });
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => __theme("light"));
    await panel.locator('html[data-oc-theme="light"]').waitFor();
    assert.equal(await panel.locator(".project-page").isVisible(), false);
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await page.evaluate(() => __theme("dark"));
    await panel.locator('html[data-oc-theme="dark"]').waitFor();
    assert.equal(await panel.locator(".detail").isVisible(), true);
    assert.equal(await panel.locator(".project-page").isVisible(), false);
    for (let click = 0; click < 2; click++) {
      await page.evaluate((item) => __item(item), item);
      await panel.locator(".project-page").waitFor({ state: "visible" });
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    }
    await page.close();
  });
});

test(
  "project workflow identity retains a pending launch across same-session ready and retained-item theme replays",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.evaluate(() => {
        __item({
          providerId: "openspec-board",
          id: "project:specs:reference",
          title: "Specs",
          url: "https://openspec.dev/docs/quickstart",
          data: {
            kind: "project",
            directory,
            root,
            planning: "fixture-planning",
            workflow: "specs",
          },
        });
        __startResult({ sessionId: "theme-session", directory, sent: "sent", linked: true });
        __holdStart();
      });
      await panel.locator(".project-page").waitFor({ state: "visible" });
      await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
      await page.evaluate(() => __theme("light"));
      await panel.locator('html[data-oc-theme="light"]').waitFor();
      assert.equal(
        await panel
          .getByRole("button", { name: "Run Generate specs in", exact: true })
          .isDisabled(),
        true,
      );
      await page.evaluate(() => __releaseStart());
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "open-session" && r.body.sessionId === "theme-session"),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        1,
      );
      await page.close();
    });
  },
);

for (const phase of ["inspection", "submission", "composition"])
  for (const target of ["project", "change"]) {
    test(
      `workflow outcomes reject A-B-A session replacement during held ${phase} for ${target} actions`,
      { skip: target === "project" && projectAuthoringDisabled },
      async () => {
        await withPanel(async (browser, url) => {
          const page = await browser.newPage();
          await page.goto(url);
          const panel = page.frameLocator("#panel");
          const popover = page.frameLocator("#action-popover");
          await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
          if (target === "project")
            await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
          const action = target === "project" ? "generate specs" : "apply";
          const arrow = `Run ${action[0].toUpperCase() + action.slice(1)} in`;
          const surface =
            target === "project"
              ? panel.locator(".project-page")
              : panel.locator(".change-card").filter({ hasText: "first-change" });
          const beforeWorkspace = await page.evaluate(
            () => __requests.filter((r) => r.path === "workspace-read").length,
          );
          await page.evaluate((phase) => {
            if (phase === "inspection") __holdWorkspaceReads();
            else if (phase === "submission") __holdStart();
            else __holdCompose();
          }, phase);
          if (phase === "composition")
            await surface
              .getByRole("button", { name: action[0].toUpperCase() + action.slice(1), exact: true })
              .click();
          else {
            await surface.getByRole("button", { name: arrow, exact: true }).click();
            await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
          }
          if (phase === "inspection")
            await page.waitForFunction(
              (n) => __requests.filter((r) => r.path === "workspace-read").length > n,
              beforeWorkspace,
            );
          else
            await page.waitForFunction(
              (path) => __requests.some((r) => r.path === path),
              phase === "submission" ? "start-session" : "compose",
            );
          await page.evaluate((phase) => {
            __session("other-session");
            __session("fixture-session");
            if (phase === "inspection") __releaseWorkspaceReads();
            else if (phase === "submission") __releaseStart();
            else __releaseCompose();
          }, phase);
          if (phase === "composition")
            await page.waitForFunction(() => __draft() !== "Earlier draft");
          else
            await page.waitForFunction((label) => {
              const doc = document.querySelector("iframe").contentDocument;
              return [...doc.querySelectorAll("button")].some(
                (button) => button.getAttribute("aria-label") === label && !button.disabled,
              );
            }, arrow);
          const requests = await page.evaluate(() => __requests);
          assert.equal(
            requests.filter((r) => r.path === "start-session").length,
            phase === "submission" ? 1 : 0,
            `${target} ${phase}: obsolete dispatch`,
          );
          assert.equal(
            requests.filter((r) => ["open-session", "attach", "toast"].includes(r.path)).length,
            0,
            `${target} ${phase}: obsolete feedback`,
          );
          await page.close();
        });
      },
    );
  }

test("settings latest tooltip choice defeats held initial reads and older failed writes", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.addInitScript(() =>
      localStorage.setItem("extension-storage", JSON.stringify({ "settings:tooltips": true })),
    );
    await page.goto(url + "?hold-tooltip-read");
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    const toggle = panel.getByRole("switch", { name: "Tooltips", exact: true });
    await toggle.click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "/settings/notify"));
    await page.evaluate(() => __releaseTooltipReads());
    await page.waitForFunction(() => __tooltipReadReleased);
    await panel
      .locator("body")
      .evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
    assert.equal(await toggle.isChecked(), false);
    assert.equal(await panel.locator('button[title="Refresh"]').count(), 0);
    await page.evaluate(() => __holdTooltipFailure());
    await toggle.click();
    await page.waitForFunction(
      () =>
        __requests.filter(
          (r) => r.path === "storage" && r.body.key === "settings:tooltips" && r.body.op === "set",
        ).length === 2,
    );
    await toggle.click();
    await page.waitForFunction(
      () => __requests.filter((r) => r.path === "/settings/notify").length === 2,
    );
    await page.evaluate(() => __releaseTooltipFailures());
    await page.waitForFunction(() => __tooltipFailureReleased);
    await panel
      .locator("body")
      .evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      );
    assert.equal(
      await panel.getByText("Old tooltip write failed", { exact: true }).isVisible(),
      false,
    );
    assert.equal(await toggle.isChecked(), false);
    assert.equal(await page.evaluate(() => __stored()["settings:tooltips"]), false);
    await page.close();
  });
});

test("settings unknown telemetry outcomes reconcile once without retry or board reload", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    const telemetry = panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true });
    await page.waitForFunction(() => __requests.some((r) => r.path === "/settings/version"));
    const before = await page.evaluate(() => __requests.length);
    await page.evaluate(() => __unknownSettings());
    await telemetry.click();
    await page.waitForFunction(
      () =>
        __requests.filter(
          (r) => r.path === "/settings/telemetry" && typeof r.body.enabled !== "boolean",
        ).length === 2,
    );
    await panel
      .locator('button[role="switch"][aria-label="OpenSpec telemetry"]:not(:disabled)')
      .waitFor();
    assert.equal(await telemetry.isChecked(), false);
    const requests = await page.evaluate((n) => __requests.slice(n), before);
    assert.equal(requests.filter((r) => r.path === "/settings/install").length, 0);
    assert.equal(requests.filter((r) => r.path === "/settings/version").length, 0);
    assert.equal(
      requests.filter(
        (r) => r.path === "/settings/telemetry" && typeof r.body.enabled === "boolean",
      ).length,
      1,
    );
    assert.equal(requests.filter((r) => r.path === "/changes").length, 0);
    await page.close();
  });
});

test("settings unresolved unknown telemetry writes stay unavailable until fresh reads and discard old context observations", async () => {
  await withPanel(async (browser, url) => {
    {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      await panel.locator(".about-alert code").waitFor();
      await page.evaluate(() => {
        __unknownSettings();
        __settingsReadFailure(true);
      });
      const control = panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true });
      await control.click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /Outcome.*unresolved/i.test(r.body.message)),
      );
      assert.equal(await control.isDisabled(), true);
      await page.evaluate(() => __settingsReadFailure(false));
      await panel.getByRole("button", { name: "Close settings", exact: true }).click();
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      await panel
        .locator('button[role="switch"][aria-label="OpenSpec telemetry"]:not(:disabled)')
        .waitFor();
      assert.equal(await control.isChecked(), false);
      await page.close();
    }
    {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      await panel.locator(".about-alert code").waitFor();
      await page.evaluate(() => {
        __unknownSettings();
        __holdSettingsReads();
      });
      const control = panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true });
      await control.click();
      await page.waitForFunction(
        () =>
          __requests.filter(
            (r) => r.path === "/settings/telemetry" && typeof r.body.enabled !== "boolean",
          ).length === 2,
      );
      await page.evaluate(() => {
        __settingsValues(true, "9.9.9");
        __directory("/replacement");
      });
      await page.waitForFunction(
        () =>
          __requests.filter((r) => r.path === "/settings/version").length >= 2 &&
          __requests.filter(
            (r) => r.path === "/settings/telemetry" && typeof r.body.enabled !== "boolean",
          ).length >= 2,
      );
      await page.evaluate(() => {
        __releaseOneSettingsRead(1);
        __releaseOneSettingsRead(1);
      });
      await page.waitForFunction(
        () =>
          document.querySelector("iframe").contentDocument.querySelector(".settings-about input")
            ?.value === "9.9.9",
      );
      assert.equal(
        await panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true }).isChecked(),
        true,
      );
      await page.evaluate(() => __releaseOneSettingsRead(0));
      await panel
        .locator("body")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      assert.equal(
        await panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true }).isChecked(),
        true,
      );
      assert.equal(
        await panel.getByRole("textbox", { name: "OpenSpec CLI", exact: true }).inputValue(),
        "9.9.9",
      );
      await page.close();
    }
  });
});

test(
  "status fresh listing removes only the unlisted reference",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change", "second-change"].map((id) => ({
              id,
              data: {
                directory,
                root,
                planning: "fixture-planning",
                change: id,
                collection: "active",
              },
            })),
          },
        ]),
      );
      const section = page.frameLocator("#status");
      const removed = section.locator('article[data-change="first-change"]');
      await removed.waitFor();
      const stale = await removed
        .getByRole("button", { name: "first-change", exact: true })
        .elementHandle();
      await page.evaluate(() => __remove("first-change"));
      await section.getByRole("button", { name: "Refresh" }).click();
      await removed.waitFor({ state: "detached" });
      await stale.evaluate((n) => n.click());
      assert.equal(
        await page.evaluate(() => __requests.some((r) => r.path === "/board-request")),
        false,
      );
      await section.getByRole("button", { name: "second-change", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "/board-request" && r.body.change === "second-change"),
      );
    });
  },
);

test(
  "status unlisted target cancels a pending handoff before opening the rail",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory: ready.directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change", "second-change"].map((id) => ({
              id,
              data: {
                directory: ready.directory,
                root: currentRoot,
                planning: currentPlanning,
                change: id,
                collection: "active",
              },
            })),
          },
        ]),
      );
      await page.reload();
      const section = page.frameLocator("#status");
      const removed = section.locator('article[data-change="first-change"]');
      await page.evaluate(() => __holdBoardSets());
      await removed.getByRole("button", { name: "first-change", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "/board-request"));
      await page.evaluate(() => {
        __remove("first-change");
      });
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await removed.waitFor({ state: "detached" });
      await page.evaluate(() => __releaseBoardSets());
      await section
        .locator("body")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      assert.equal(
        await page.evaluate(() => __requests.some((r) => r.path === "open-surface")),
        false,
      );
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/board-request/cancel").length,
        ),
        1,
      );
    });
  },
);

test(
  "status pending coverage ignores spaced unrelated snapshots and wakes once when shown coverage resolves",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const section = page.frameLocator("#status");
      await section.getByText("Nothing tracked", { exact: true }).waitFor();
      await page.evaluate(() => __coverage("loading"));
      await section.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && r.body.message.includes("Waiting for session metadata"),
        ),
      );
      await page.waitForFunction(() => __requests.filter((r) => r.path === "/changes").length >= 2);
      await section.locator('button[aria-label="Refresh"][aria-busy="false"]').waitFor();
      const listings = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      for (let i = 0; i < 3; i++) {
        await page.evaluate(
          (i) =>
            __sessions([
              {
                id: "unrelated",
                title: "Other",
                projectId: "origin-project",
                directory: "/tmp/fixture-project",
                parentId: null,
                createdAt: 1,
                updatedAt: i + 2,
                archivedAt: null,
                worktree: null,
                activity: "running",
                outcome: null,
                items: [],
              },
            ]),
          i,
        );
        await section
          .locator("body")
          .evaluate(
            () =>
              new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
          );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          listings,
        );
      }
      await page.evaluate(() => __coverage("error"));
      await section
        .locator("body")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        listings,
      );
      await page.waitForFunction(() =>
        __requests.some(
          (r) =>
            r.path === "toast" && r.body.message.includes("Session metadata could not be read"),
        ),
      );
      assert.equal(await section.locator("article").count(), 0);
      assert.equal(await section.getByRole("button", { name: "New change" }).isDisabled(), true);
      await page.evaluate(() => {
        __holdSummaries();
        __sessions([
          {
            id: "fixture-session",
            title: "Shown",
            projectId: "origin-project",
            directory: "/tmp/fixture-project",
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: {
              name: "first-change",
              branch: "first-change",
              directory: "/tmp/fixture-project",
              status: "ready",
            },
            activity: "idle",
            outcome: null,
            items: ["first-change"],
          },
        ]);
        __coverage("ready");
      });
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "/summaries" && r.body.changeIds?.includes("first-change"),
        ),
      );
      assert.equal(
        await section.getByRole("button", { name: "first-change", exact: true }).isVisible(),
        false,
      );
      await page.evaluate(() => __coverage("ready"));
      await section
        .locator("body")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      await page.evaluate(() => __releaseSummaries());
      await section
        .getByRole("button", { name: "first-change", exact: true })
        .locator(":scope:enabled")
        .waitFor();
      await section
        .locator("body")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        listings + 1,
      );
    });
  },
);

test("SDK host interface size scales native board controls and keeps busy icons width-stable on fine and coarse pointers", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ viewport: { width: 320, height: 700 }, hasTouch });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      const refresh = panel.getByRole("button", { name: "Refresh", exact: true });
      for (const fontSize of [14, 18]) {
        await page.evaluate((size) => __fontSize(size + "px"), fontSize);
        await panel
          .locator("html")
          .evaluate((node) => new Promise((resolve) => requestAnimationFrame(resolve)));
        assert.equal(
          await panel.locator("html").evaluate((node) => getComputedStyle(node).fontSize),
          fontSize + "px",
        );
        const before = await refresh.boundingBox();
        const native = ((hasTouch ? 36 : 28) * fontSize) / 14;
        assert.ok(Math.abs(before.height - (hasTouch ? Math.max(44, native) : native)) < 0.05);
        assert.equal(
          await refresh.locator("svg").evaluate((node) => node.getBoundingClientRect().width),
          fontSize,
        );
        await page.evaluate(() => __holdSummaries());
        await refresh.click();
        const spinner = refresh.locator(".oc-sdk-spinner-ring");
        await spinner.waitFor();
        assert.equal(
          await spinner.evaluate((node) => parseFloat(getComputedStyle(node).width)),
          fontSize,
        );
        assert.ok(Math.abs((await refresh.boundingBox()).width - before.width) < 1);
        await page.evaluate(() => __releaseSummaries());
        await spinner.waitFor({ state: "detached" });
      }
      await page.close();
    }
  });
});

test(
  "status rail handoff replaces the project page only for explicit change selection",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() =>
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory: ready.directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: null,
            activity: "idle",
            outcome: null,
            items: ["first-change"].map((id) => ({
              id,
              data: {
                directory: ready.directory,
                root: currentRoot,
                planning: currentPlanning,
                change: id,
                collection: "active",
              },
            })),
          },
        ]),
      );
      await page.reload();
      const section = page.frameLocator("#status");
      await section.getByRole("button", { name: "Open board", exact: true }).click();
      const board = page.frameLocator("#board");
      await board.getByRole("button", { name: "Project and specs", exact: true }).click();
      await board.getByRole("tab", { name: "Config", exact: true }).waitFor();
      const batches = await page.evaluate(
        () => __requests.filter((r) => r.path === "/summaries").length,
      );
      await section.getByRole("button", { name: "Open board", exact: true }).click();
      assert.equal(await board.locator(".project-page").isVisible(), true);
      await section.locator("article").waitFor();
      await section.getByRole("button", { name: "first-change", exact: true }).click();
      await board.getByRole("button", { name: "Delete change", exact: true }).waitFor();
      assert.equal(await board.locator(".project-page").isVisible(), false);
      assert.equal(await board.locator(".detail").isVisible(), true);
      assert.equal(await board.getByRole("main").count(), 1);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/summaries").length),
        batches,
      );
      await page.close();
    });
  },
);

test("presentation modal backdrops dim every dialog without changing keyboard cancellation", async () => {
  await withPanel(async (browser, url) => {
    for (const width of [320, 1076]) {
      for (const mode of ["dark", "light"]) {
        const page = await browser.newPage({ viewport: { width, height: 700 } });
        await page.goto(url);
        const panel = page.frameLocator("iframe");
        await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
        await page.evaluate((mode) => __theme(mode), mode);
        await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
        const nativeBackdrop = await page.evaluate(() => {
          const dialog = document.createElement("dialog");
          document.body.append(dialog);
          dialog.showModal();
          const style = getComputedStyle(dialog, "::backdrop");
          const result = { colour: style.backgroundColor, opacity: style.opacity };
          dialog.close();
          dialog.remove();
          return result;
        });
        const checkDialog = async (open, name) => {
          for (const cancel of ["Escape", "button"]) {
            await open();
            const dialog = panel.getByRole("dialog", { name });
            await dialog.waitFor();
            const backdrop = await dialog.evaluate((node) => {
              const style = getComputedStyle(node, "::backdrop");
              return {
                colour: style.backgroundColor,
                backdropOpacity: style.opacity,
                blur: style.backdropFilter,
                focusInside: node.contains(document.activeElement),
                opacity: getComputedStyle(node).opacity,
              };
            });
            assert.equal(backdrop.colour, nativeBackdrop.colour);
            assert.equal(backdrop.backdropOpacity, nativeBackdrop.opacity);
            assert.equal(backdrop.blur, "blur(4px)");
            assert.equal(backdrop.opacity, "1");
            assert.equal(backdrop.focusInside, true);
            await page.keyboard.press("Tab");
            assert.equal(
              await dialog.evaluate((node) => node.contains(document.activeElement)),
              true,
            );
            if (cancel === "Escape") await page.keyboard.press("Escape");
            else await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
            await dialog.waitFor({ state: "hidden" });
            assert.equal(await panel.locator("dialog[open]").count(), 0);
          }
        };
        await checkDialog(
          () => panel.getByRole("button", { name: "New change", exact: true }).click(),
          "New change",
        );
        await panel.getByRole("button", { name: "first-change", exact: true }).click();
        await checkDialog(
          () => panel.getByRole("button", { name: "Delete change", exact: true }).click(),
          /Delete first-change/,
        );
        await panel.getByRole("button", { name: "Back to changes" }).click();
        await page.evaluate(() => __edit("Completed"));
        await panel.getByRole("button", { name: "Refresh", exact: true }).click();
        await panel
          .getByRole("button", { name: "Archive all", exact: true })
          .and(panel.locator(":enabled"))
          .waitFor();
        await checkDialog(
          () => panel.getByRole("button", { name: "Archive all", exact: true }).click(),
          "Archive all completed changes?",
        );
        assert.equal(
          await page.evaluate(() =>
            __requests.some((r) => ["/create", "/delete", "start-session"].includes(r.path)),
          ),
          false,
        );
        await page.close();
      }
    }
  });
});

test("presentation footer keeps equal 12px control gaps and an external separator", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    const footer = panel.locator(".detail-footer");
    const checkSpacing = async (wrapped = false) => {
      const layout = await footer.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        const buttons = [...node.querySelectorAll("button")]
          .filter((button) => button.checkVisibility())
          .map((button) => button.getBoundingClientRect());
        const separator = getComputedStyle(node, "::before");
        return {
          height: rect.height,
          topGap: Math.min(...buttons.map((rect) => rect.top)) - rect.top,
          bottomGap: rect.bottom - Math.max(...buttons.map((rect) => rect.bottom)),
          heights: buttons.map((rect) => rect.height),
          rows: new Set(buttons.map((rect) => rect.top)).size,
          separatorHeight: separator.height,
          separatorBottom: separator.bottom,
          separatorPosition: separator.position,
          separatorColour: separator.backgroundColor,
          borderWidth: getComputedStyle(node).borderTopWidth,
          overflow: document.documentElement.scrollWidth > innerWidth,
        };
      });
      assert.equal(layout.topGap, 12);
      assert.equal(layout.bottomGap, 12);
      assert.ok(layout.heights.every((height) => height === 28));
      assert.equal(layout.separatorHeight, "1px");
      assert.equal(layout.separatorPosition, "absolute");
      assert.equal(layout.borderWidth, "0px");
      assert.equal(
        layout.separatorColour,
        await footer.evaluate((node) => {
          const probe = document.createElement("span");
          probe.style.color = getComputedStyle(node).getPropertyValue("--oc-border");
          node.append(probe);
          const colour = getComputedStyle(probe).color;
          probe.remove();
          return colour;
        }),
      );
      assert.equal(parseFloat(layout.separatorBottom), layout.height);
      assert.equal(layout.overflow, false);
      if (wrapped) assert.ok(layout.rows > 1);
    };
    for (const width of [320, 1076]) {
      await page.setViewportSize({ width, height: 700 });
      for (const mode of ["dark", "light"]) {
        await page.evaluate((mode) => __theme(mode), mode);
        await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
        await checkSpacing();
      }
    }
    await footer.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() =>
      __draft().startsWith(
        'Use your skill tool to load and invoke the openspec-apply-change skill for OpenSpec change "first-change".',
      ),
    );
    await page.evaluate(() => __edit("Completed"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await footer.getByRole("button", { name: "Archive", exact: true }).waitFor();
    await page.setViewportSize({ width: 320, height: 700 });
    await footer.evaluate((node) => {
      node.style.width = "90px";
    });
    await checkSpacing(true);
    await page.close();
  });
});

test("presentation page fills short boards and preserves long board and detail scrolling", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1076, height: 1000 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    for (const viewport of [
      { width: 320, height: 1000 },
      { width: 1076, height: 850 },
    ]) {
      await page.setViewportSize(viewport);
      for (const mode of ["dark", "light"]) {
        await page.evaluate((mode) => __theme(mode), mode);
        await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
        const coverage = await panel.locator("html").evaluate((node) => ({
          rootHeight: node.getBoundingClientRect().height,
          bodyHeight: document.body.getBoundingClientRect().height,
          boardHeight: document.querySelector(".board-shell").getBoundingClientRect().height,
          viewportHeight: innerHeight,
          overflow: node.scrollWidth > innerWidth,
          colour: getComputedStyle(node).backgroundColor,
        }));
        assert.equal(coverage.boardHeight, coverage.viewportHeight);
        assert.ok(coverage.rootHeight >= coverage.viewportHeight);
        assert.ok(coverage.bodyHeight >= coverage.viewportHeight);
        assert.equal(coverage.overflow, false);
        assert.equal(coverage.colour, mode === "dark" ? "rgb(21, 25, 28)" : "rgb(255, 255, 255)");
        for (const modal of [false, true]) {
          if (modal) await panel.getByRole("button", { name: "New change", exact: true }).click();
          const screenshot = (await page.screenshot()).toString("base64");
          const colours = await panel.locator("html").evaluate(async (node, png) => {
            const image = new Image();
            image.src = `data:image/png;base64,${png}`;
            await image.decode();
            const canvas = document.createElement("canvas");
            canvas.width = image.width;
            canvas.height = image.height;
            const context = canvas.getContext("2d");
            context.drawImage(image, 0, 0);
            const pixels = context.getImageData(2, 0, 1, image.height).data;
            const dialog = document.querySelector("dialog[open]")?.getBoundingClientRect();
            const footer = document
              .querySelector(".board-shell .view-footer")
              .getBoundingClientRect();
            const colours = new Set();
            // Exclude the modal and viewport edges affected by the backdrop blur.
            for (let y = dialog ? 16 : 2; y < image.height - (dialog ? 16 : 2); y++) {
              if (dialog && y >= dialog.top - 16 && y <= dialog.bottom + 16) continue;
              if (y >= footer.top - 16 && y < footer.top + 16) continue;
              colours.add([...pixels.slice(y * 4, y * 4 + 3)].join(","));
            }
            return [...colours];
          }, screenshot);
          assert.equal(colours.length, 1, `Painted background seam in ${mode}, modal=${modal}`);
          if (modal)
            await panel
              .getByRole("dialog", { name: "New change" })
              .getByRole("button", { name: "Cancel", exact: true })
              .click();
        }
      }
    }
    await page.evaluate(() => {
      for (let n = 0; n < 40; n++) __recreate(`long-board-${String(n).padStart(2, "0")}`);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const last = panel.getByRole("button", { name: "long-board-39", exact: true });
    await last.waitFor();
    await last.scrollIntoViewIfNeeded();
    const boardScroll = await panel.locator(".board-body").evaluate((node) => node.scrollTop);
    const bars = await panel
      .locator(".board-shell")
      .evaluate((node) => [
        node.querySelector(".view-header").getBoundingClientRect().top,
        node.querySelector(".view-footer").getBoundingClientRect().bottom,
      ]);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((path) => path === "/summaries").length >= 3,
    );
    assert.equal(
      await panel.locator(".board-body").evaluate((node) => node.scrollTop),
      boardScroll,
    );
    assert.deepEqual(
      await panel
        .locator(".board-shell")
        .evaluate((node) => [
          node.querySelector(".view-header").getBoundingClientRect().top,
          node.querySelector(".view-footer").getBoundingClientRect().bottom,
        ]),
      bars,
    );
    assert.equal(
      await last.evaluate((node) => {
        const rect = node.getBoundingClientRect();
        return (
          rect.top >= 0 &&
          rect.bottom <= innerHeight &&
          document.querySelector(".board-body").scrollTop > 0
        );
      }),
      true,
    );
    await page.evaluate(() => __document("proposal.md", "Long paragraph.\n\n".repeat(300)));
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.locator(".document-content").filter({ hasText: "Long paragraph." }).waitFor();
    const scrolling = await panel.locator(".detail-content").evaluate((node) => {
      node.scrollTop = node.scrollHeight;
      return {
        contentScrolled: node.scrollTop > 0,
        outerHeight: document.scrollingElement.scrollHeight,
        viewportHeight: innerHeight,
        detailHeight: document.querySelector(".detail").getBoundingClientRect().height,
      };
    });
    assert.equal(scrolling.contentScrolled, true);
    assert.equal(scrolling.outerHeight, scrolling.viewportHeight);
    assert.equal(scrolling.detailHeight, scrolling.viewportHeight);
    await page.close();
  });
});

test("one board load requests one listing and one summaries batch", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const paths = await page.evaluate(() => __requests.map((item) => item.path));
    assert.deepEqual(
      paths.filter((path) => path.startsWith("/") && path !== "/board-request/claim"),
      ["/changes", "/archived", "/project/skills", "/summaries"],
    );
  });
});

test("Apply native menu dismisses without dispatch and prepares current-chat drafts on cards and detail", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const trigger = card.getByRole("button", { name: "Run Apply in", exact: true });
    await trigger.click();
    await popover.getByRole("menuitem", { name: "New worktree", exact: true }).waitFor();
    await popover.getByRole("menu").press("Escape");
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => r.path === "compose" || r.path === "start-session"),
      ),
      false,
    );
    await trigger.and(panel.locator(":focus")).waitFor();
    await card.getByRole("button", { name: "Apply", exact: true }).press("Enter");
    await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
    assert.match(
      await page.evaluate(() => __draft()),
      /^Use your skill tool to load and invoke the openspec-apply-change skill for OpenSpec change "first-change"\./,
    );
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel
      .locator(".detail-footer")
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "compose").length === 2);
    await page.close();
  });
});

test("new-worktree Apply delegates a path-free first message and opens only after submission", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await page.evaluate(() =>
      __startResult({
        sessionId: "apply-session",
        directory: "/new-worktree",
        sent: "sent",
        linked: true,
        worktree: {
          directory: "/new-worktree",
          name: "first-change",
          branch: "first-change",
          status: "ready",
        },
      }),
    );
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Run Apply in", exact: true })
      .click();
    await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "open-session"), null, {
      timeout: 3000,
    });
    const requests = await page.evaluate(() => __requests);
    const start = requests.find((r) => r.path === "start-session").body;
    assert.equal(start.projectId, "origin-project");
    assert.deepEqual(start.worktree, { kind: "new", name: "first-change" });
    assert.equal(start.navigation, "preserve");
    assert.match(
      start.text,
      /^Use your skill tool to load and invoke the openspec-apply-change skill for OpenSpec change "first-change"\./,
    );
    assert.doesNotMatch(start.text, /\/tmp\/|copy|symlink/);
    assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
    assert.equal(
      requests.some((r) => r.path === "compose" || r.path === "prompt"),
      false,
    );
    assert.equal(requests.find((r) => r.path === "open-session").body.sessionId, "apply-session");
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
    assert.equal(await page.evaluate(() => __draft()), start.text);
    await page.close();
  });
});

test("planning replacement closes stale confirmations and refresh retains search without automatic reload", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByLabel("Search changes", { exact: true }).fill("first");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByRole("tab", { name: /Tasks · Written/ }).waitFor();
    await panel.getByRole("tab", { name: /Proposal · Written/ }).waitFor();
    await page.waitForFunction(() => __completed.filter((p) => p === "/document").length >= 4);
    await page.evaluate(() => __planning("replacement"));
    await panel.getByRole("button", { name: "Delete change", exact: true }).click();
    await panel.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) =>
          r.path === "toast" &&
          r.body.message.includes("Planning target changed. Refresh to establish the new scope."),
      ),
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    await panel.getByRole("dialog").getByRole("button", { name: "Close", exact: true }).click();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    assert.equal(await panel.getByLabel("Search changes", { exact: true }).inputValue(), "first");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "/tasks" && r.body.expectedPlanning === "replacement"),
    );
    await page.close();
  });
});

for (const surface of ["card", "detail"])
  test(`worktree Apply on ${surface} preserves partial outcomes, inspects collisions and suppresses late navigation`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      if (surface === "detail")
        await panel.getByRole("button", { name: "first-change", exact: true }).click();
      const controls = panel
        .locator(surface === "card" ? ".change-card" : ".detail")
        .filter({ hasText: "first-change" });
      const launch = async () => {
        await controls.getByRole("button", { name: "Run Apply in", exact: true }).click();
        await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
      };
      const tree = {
        directory: "/retained",
        name: "first-change",
        branch: "first-change",
        status: "ready",
      };
      for (const result of [
        { sessionId: null, sent: "skipped", failure: "bootstrap-failed", worktree: tree },
        { sessionId: null, sent: "skipped", failure: "session-create-failed", worktree: tree },
        { sessionId: "retained-session", directory: "/retained", sent: "no-model", worktree: tree },
        { sessionId: "retained-session", directory: "/retained", sent: "failed", worktree: tree },
        { unexpected: true },
      ]) {
        const prior = await page.evaluate(
          () => __requests.filter((r) => r.path === "toast").length,
        );
        await page.evaluate((value) => __startResult(value), result);
        await launch();
        await page.waitForFunction(
          (count) => __requests.filter((r) => r.path === "toast").length > count,
          prior,
        );
        assert.equal(
          await page.evaluate(() =>
            __requests.some((r) => r.path === "open-session" || r.path === "compose"),
          ),
          false,
        );
      }
      for (const code of ["HOST_REJECTED", "HOST_TIMEOUT"]) {
        const prior = await page.evaluate(
          () => __requests.filter((r) => r.path === "toast").length,
        );
        await page.evaluate((value) => __startError(value), code);
        await launch();
        await page.waitForFunction(
          (count) => __requests.filter((r) => r.path === "toast").length > count,
          prior,
        );
        assert.match(
          await page.evaluate(
            () => __requests.filter((r) => r.path === "toast").at(-1).body.message,
          ),
          /uncertain.*Inspect/s,
        );
        assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
      }
      const launches = await page.evaluate(
        () => __requests.filter((r) => r.path === "start-session").length,
      );
      await page.evaluate((value) => __worktrees([value]), tree);
      await launch();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /already exists/.test(r.body.message)),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        launches,
      );
      await page.evaluate(() => {
        __worktrees([]);
        __holdStart();
        __startResult({
          sessionId: "late",
          directory: "/late",
          sent: "sent",
          worktree: {
            directory: "/late",
            name: "first-change",
            branch: "first-change",
            status: "ready",
          },
        });
      });
      await launch();
      await page.waitForFunction(
        (count) => __requests.filter((r) => r.path === "start-session").length === count + 1,
        launches,
      );
      assert.equal(
        await controls.getByRole("button", { name: "Run Apply in", exact: true }).isDisabled(),
        true,
      );
      const feedback = await page.evaluate(
        () => __requests.filter((r) => r.path === "toast").length,
      );
      await page.evaluate(() => {
        __session({ id: "unrelated" });
        __releaseStart();
      });
      await controls.getByRole("button", { name: "Run Apply in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New worktree", exact: true }).waitFor();
      assert.equal(
        await page.evaluate(() => __requests.some((r) => r.path === "open-session")),
        false,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "toast").length),
        feedback,
      );
      assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
      await page.close();
    });
  });

test("worktree Apply resolves worktree ownership and fails missing projects without creation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const launch = async () => {
      await panel
        .locator(".change-card")
        .filter({ hasText: "first-change" })
        .getByRole("button", { name: "Run Apply in", exact: true })
        .click();
      await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
    };
    await page.evaluate(() => __projects([]));
    await launch();
    await page.waitForFunction(() => __requests.some((r) => r.path === "toast"));
    assert.equal(
      await page.evaluate(() => __requests.some((r) => r.path === "start-session")),
      false,
    );
    await page.evaluate(() => {
      __projects([{ id: "main-owner", directory: "/main", name: "Main" }]);
      __worktrees([
        {
          directory: "/tmp/fixture-project",
          name: "existing",
          branch: "existing",
          status: "ready",
        },
      ]);
      __startResult({
        sessionId: "owned",
        directory: "/created",
        sent: "sent",
        worktree: {
          directory: "/created",
          name: "first-change",
          branch: "first-change",
          status: "ready",
        },
      });
    });
    await launch();
    await page.waitForFunction(() => __requests.some((r) => r.path === "open-session"));
    assert.equal(
      await page.evaluate(() => __requests.find((r) => r.path === "start-session").body.projectId),
      "main-owner",
    );
    await page.close();
  });
});

test("Apply menu rejects a selection from a replaced chat but accepts a newly opened menu", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const trigger = panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Run Apply in", exact: true });
    await trigger.click();
    await popover.getByRole("menuitem", { name: "New chat", exact: true }).waitFor();
    const obsolete = await page.evaluate(
      () => __menuRequests.filter(({ path }) => path === "popover-open").at(-1).body,
    );
    await page.evaluate(() => __session("replacement-chat"));
    await page.locator("#action-popover").waitFor({ state: "detached" });
    await page.evaluate(
      ({ data, id }) =>
        __serviceEvent("action-menu-selection", {
          ownerId: data.ownerId,
          openingId: id,
          itemId: "0",
        }),
      obsolete,
    );
    await assert.rejects(
      page.waitForFunction(
        () => __requests.some((r) => r.path === "compose" || r.path === "start-session"),
        null,
        { timeout: 500 },
      ),
      /Timeout/,
    );
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => r.path === "compose" || r.path === "start-session"),
      ),
      false,
    );
    await trigger.click();
    await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
    await page.close();
  });
});

test("four cards arrive together after the listing count and tally", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url + "?hold-summary");
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(() => __requests.some((item) => item.path === "/summaries"));
    assert.equal(await panel.locator(".change-card").count(), 0);
    assert.equal(
      await panel.locator(".board-tally").textContent(),
      "2 changes · 1 of 2 tasks complete",
    );
    await page.evaluate(() => {
      __addSameStage();
      __recreate("fourth-change");
      __releaseSummaries();
    });
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    // The listing remains authoritative: newly appeared batch entries are ignored.
    assert.equal(await panel.locator(".change-card").count(), 2);
    await page.evaluate(() => __holdSummaries());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((item) => item.path === "/summaries").length === 2,
    );
    assert.equal(
      await panel.locator(".board-tally").textContent(),
      "4 changes · 2 of 4 tasks complete",
    );
    assert.equal(await panel.locator(".change-card").count(), 2);
    await page.evaluate(() => __releaseSummaries());
    await panel.getByRole("button", { name: "fourth-change", exact: true }).waitFor();
    assert.equal(await panel.locator(".change-card").count(), 4);
    assert.deepEqual(
      await page.evaluate(() =>
        __requests
          .map((item) => item.path)
          .filter((path) => path.startsWith("/") && path !== "/board-request/claim"),
      ),
      [
        "/changes",
        "/archived",
        "/project/skills",
        "/summaries",
        "/changes",
        "/archived",
        "/project/skills",
        "/summaries",
      ],
    );
  });
});

test("whole batch failures retain stale cards and retry; changed roots reload", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    for (const [reply, text] of [
      ["error", "Batch read failed"],
      ["malformed", "The local OpenSpec service returned invalid data."],
    ]) {
      await page.evaluate((reply) => __batchReply(reply), reply);
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(
        (text) => __requests.some((r) => r.path === "toast" && r.body.message.includes(text)),
        text,
      );
      assert.equal(await panel.locator(".change-card").count(), 2);
      const summariesBeforeRetry = await page.evaluate(
        () => __requests.filter((item) => item.path === "/summaries").length,
      );
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      assert.equal(await panel.getByText(text, { exact: true }).count(), 0);
      await page.waitForFunction(
        (before) => __requests.filter((item) => item.path === "/summaries").length > before,
        summariesBeforeRetry,
      );
    }
    const before = await page.evaluate(
      () => __requests.filter((item) => item.path === "/changes").length,
    );
    await page.evaluate(() => __batchReply("root"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      (before) => __requests.filter((item) => item.path === "/changes").length === before + 2,
      before,
    );
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    assert.equal(await panel.locator(".change-card").count(), 2);
  });
});

test("copy change name routes exact IDs through the host with pointer and keyboard feedback", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByText("First version of proposal", { exact: true }).waitFor();
    const copy = panel.getByRole("button", { name: "Copy change name", exact: true });
    await copy.waitFor({ timeout: 2000 });
    assert.equal(await copy.getAttribute("title"), "Copy change name");
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/document").length >= 4);
    const baseline = await page.evaluate(() => __requests.length);
    await page.evaluate(() => __holdClipboard());
    await copy.click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "clipboard-write"));
    assert.deepEqual(await page.evaluate((start) => __requests.slice(start), baseline), [
      { path: "clipboard-write", body: { text: "first-change" } },
    ]);
    await page.evaluate(() => __releaseClipboard());
    await page.waitForFunction(() => __requests.some((r) => r.path === "toast"));
    assert.deepEqual(await page.evaluate(() => __requests.find((r) => r.path === "toast").body), {
      kind: "success",
      message: "Change name copied",
      persistent: false,
    });
    await page.evaluate(() => __failClipboard());
    await copy.focus();
    await copy.press("Enter");
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.kind === "error"),
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "clipboard-write").length),
      2,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.find((r) => r.path === "toast" && r.body.kind === "error").body.message,
      ),
      "Clipboard unavailable",
    );
    await copy.press("Space");
    await page.waitForFunction(
      () => __requests.filter((r) => r.path === "toast" && r.body.kind === "success").length === 2,
    );
    assert.deepEqual(
      await page.evaluate((start) => __requests.slice(start).map((r) => r.path), baseline),
      ["clipboard-write", "toast", "clipboard-write", "toast", "clipboard-write", "toast"],
    );
    assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
  });
});

test("copy change name stays with the wrapping fixed title above stacked Goal and Labels", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const name = "long-change-" + "title-".repeat(20) + "end";
    await page.evaluate((name) => {
      __rename("first-change", name);
      __areas(name, ["area".repeat(40), "Several words in another affected area", "third"]);
    }, name);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name, exact: true }).click();
    for (const width of [1076, 320]) {
      await page.setViewportSize({ width, height: 700 });
      assert.equal(
        await panel.locator(".detail").evaluate((detail) => {
          const group = detail.querySelector(".detail-name-group");
          const copy = detail.querySelector('[aria-label="Copy change name"]');
          const fields = detail.querySelectorAll(".detail-metadata > .field-group > div");
          const rect = copy.getBoundingClientRect();
          return (
            group.contains(detail.querySelector("h1")) &&
            group.contains(copy) &&
            fields[0].getBoundingClientRect().top >= group.getBoundingClientRect().bottom &&
            (innerWidth < 528
              ? fields[1].getBoundingClientRect().top >= fields[0].getBoundingClientRect().bottom
              : Math.abs(
                  fields[1].getBoundingClientRect().top - fields[0].getBoundingClientRect().top,
                ) < 1) &&
            rect.width > 0 &&
            rect.left >= 0 &&
            rect.right <= innerWidth &&
            document.documentElement.scrollWidth <= innerWidth
          );
        }),
        true,
      );
      if (width === 320)
        assert.equal(
          await panel
            .locator(".detail h1")
            .evaluate(
              (n) => n.getBoundingClientRect().height > parseFloat(getComputedStyle(n).lineHeight),
            ),
          true,
        );
    }
    await panel.getByRole("button", { name: "Copy change name" }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "clipboard-write"));
    assert.equal(
      await page.evaluate(() => __requests.find((r) => r.path === "clipboard-write").body.text),
      name,
    );
  });
});

test("copy change name retains focus during reads and captures navigation, refresh and unavailable IDs", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __holdProposal();
      __holdTasks();
      __holdClipboard();
    });
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    const copy = panel.getByRole("button", { name: "Copy change name", exact: true });
    await copy.focus();
    await copy.evaluate((button) => {
      window.__copyButton = button;
    });
    await page.waitForFunction(() => __requests.some((r) => r.path === "/document"));
    await page.evaluate(() => {
      __releaseFile();
      __releaseFile();
    });
    await panel.getByText("First version of proposal", { exact: true }).waitFor();
    await page.waitForFunction(
      () =>
        __requests.some(
          (r) =>
            r.path === "/document" &&
            r.body.change === "first-change" &&
            r.body.selector === "specs/3.md",
        ) &&
        __completed.filter((path) => path === "/document").length ===
          __requests.filter((r) => r.path === "/document").length,
    );
    assert.ok(
      await copy.evaluate(
        (button) => button === window.__copyButton && button === document.activeElement,
      ),
    );
    await copy.press("Enter");
    await page.waitForFunction(() => __requests.some((r) => r.path === "clipboard-write"));
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "second-change", exact: true }).click();
    await page.evaluate(() => {
      __releaseReads();
      __releaseClipboard();
    });
    await page.waitForFunction(() => __requests.some((r) => r.path === "toast"));
    await page.waitForFunction(
      () =>
        __requests.some(
          (r) =>
            r.path === "/document" &&
            r.body.change === "second-change" &&
            r.body.selector === "specs/3.md",
        ) &&
        __completed.filter((path) => path === "/document").length ===
          __requests.filter((r) => r.path === "/document").length,
    );
    await page.evaluate(() => __failToast());
    let before = await page.evaluate(() => __requests.length);
    await copy.click();
    await page.waitForFunction(
      (before) => __requests.slice(before).some((r) => r.path === "toast"),
      before,
    );
    assert.deepEqual(
      await page.evaluate((before) => __requests.slice(before).map((r) => r.path), before),
      ["clipboard-write", "toast"],
    );
    await page.evaluate(() => __holdListing());
    await panel
      .getByRole("button", { name: "Refresh", exact: true })
      .evaluate((button) => button.click());
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/changes").length === 2);
    before = await page.evaluate(() => __requests.length);
    await copy.click();
    await page.waitForFunction(
      (before) => __requests.slice(before).some((r) => r.path === "toast"),
      before,
    );
    assert.deepEqual(
      await page.evaluate((before) => __requests.slice(before).map((r) => r.path), before),
      ["clipboard-write", "toast"],
    );
    await page.evaluate(() => {
      __unavailable();
      __releaseListing();
    });
    await panel.locator(".detail .workflow-main:disabled").first().waitFor();
    before = await page.evaluate(() => __requests.length);
    await copy.click();
    await page.waitForFunction(
      (before) => __requests.slice(before).some((r) => r.path === "toast"),
      before,
    );
    assert.deepEqual(
      await page.evaluate((before) => __requests.slice(before).map((r) => r.path), before),
      ["clipboard-write", "toast"],
    );
    assert.deepEqual(
      await page.evaluate(() =>
        __requests.filter((r) => r.path === "clipboard-write").map((r) => r.body.text),
      ),
      ["first-change", "second-change", "second-change", "second-change"],
    );
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter((r) => ["compose", "prompt", "start-session"].includes(r.path)).length,
      ),
      0,
    );
    assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
  });
});

test("archive all uses secondary controls and requires cancellable confirmation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const archive = panel.getByRole("button", { name: "Archive all", exact: true });
    assert.equal(await archive.count(), 1);
    assert.equal(await archive.isDisabled(), true);
    await page.evaluate(() => __edit("Completed"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await archive.waitFor();
    await page.waitForFunction(() => __completed.filter((p) => p === "/summaries").length >= 2);
    assert.equal(await archive.isEnabled(), true);
    assert.equal(await archive.getAttribute("data-variant"), "secondary");
    assert.equal(await archive.locator('svg[aria-hidden="true"]').count(), 1);
    assert.ok(
      await archive.evaluate((node) =>
        node.parentElement.nextElementSibling.textContent.includes("New change"),
      ),
    );
    await panel.locator('input[aria-label="Search changes"]').fill("no match");
    assert.equal(await archive.isEnabled(), true);
    await archive.click();
    const dialog = panel.getByRole("dialog", { name: "Archive all completed changes?" });
    await dialog.waitFor();
    assert.ok(
      await dialog.evaluate(
        (node) => node.getBoundingClientRect().right <= 320 && node.scrollWidth <= node.clientWidth,
      ),
    );
    assert.equal(
      await dialog
        .getByRole("button", { name: "Cancel", exact: true })
        .evaluate((node) => node === document.activeElement),
      true,
    );
    await page.keyboard.press("Tab");
    assert.equal(
      await dialog
        .getByRole("button", { name: "Start archiving", exact: true })
        .evaluate((node) => node === document.activeElement),
      true,
    );
    assert.match(await dialog.textContent(), /new session.*sends a prompt/s);
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => ["start-session", "prompt"].includes(r.path)).length,
      ),
      0,
    );
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    assert.equal(await archive.evaluate((node) => node === document.activeElement), true);
    await archive.click();
    await dialog.getByRole("button", { name: "Start archiving", exact: true }).waitFor();
    await page.keyboard.press("Escape");
    assert.equal(await dialog.count(), 0);
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => ["start-session", "prompt"].includes(r.path)).length,
      ),
      0,
    );
    assert.ok(await panel.locator("body").evaluate((node) => node.scrollWidth <= 320));
  });
});

async function readyArchive(page, url) {
  await page.goto(url);
  const panel = page.frameLocator("iframe");
  await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
  await page.evaluate(() => __edit("Completed"));
  await panel.getByRole("button", { name: "Refresh", exact: true }).click();
  await page.waitForFunction(() => __completed.filter((p) => p === "/summaries").length >= 2);
  return panel;
}

async function confirmArchive(panel) {
  await panel.getByRole("button", { name: "Archive all", exact: true }).click();
  await panel
    .getByRole("dialog", { name: "Archive all completed changes?" })
    .getByRole("button", { name: "Start archiving", exact: true })
    .click();
}

test("archive all submits one completed-only prompt and preserves rail/page fresh-chat drafts", async () => {
  await withPanel(async (browser, url) => {
    for (const surface of ["panel", "page"]) {
      const page = await browser.newPage();
      const panel = await readyArchive(page, url);
      await page.evaluate((surface) => {
        __surface(surface);
        __session(null);
      }, surface);
      const before = await page.evaluate(() => __requests.length);
      await confirmArchive(panel);
      await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        1,
      );
      const requests = await page.evaluate((before) => __requests.slice(before), before);
      assert.deepEqual(
        requests.filter((r) => r.path !== "toast").map((r) => r.path),
        ["start-session"],
      );
      const launch = requests.find((r) => r.path === "start-session");
      assert.equal(launch.directory, directory);
      assert.equal(launch.body.navigation, "preserve");
      assert.equal(launch.body.worktree, undefined);
      assert.equal(launch.body.projectId, undefined);
      assert.equal(launch.body.providerId, "openspec-board");
      assert.ok(launch.body.text.length < 16000);
      for (const pattern of [
        /openspec list --json/,
        /openspec status/,
        /CLI-reported task/,
        /positive task total/,
        /done.*skipped/s,
        /sequentially/,
        /openspec-archive-change/,
        /Use your skill tool to load and invoke the openspec-archive-change skill/,
        /unfinished/,
        /unavailable/,
        /unreadable/,
        /verification/,
        /sync.*choices/s,
        /archived.*skipped.*blocked/s,
        /none qualify.*no.*mutations/s,
      ])
        assert.match(launch.body.text, pattern);
      assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
      assert.equal(await panel.locator(".board-shell").isVisible(), true);
      await page.waitForFunction(() => __requests.some((r) => r.path === "toast"));
      assert.match(
        await page.evaluate(() => __requests.find((r) => r.path === "toast").body.message),
        /submitted/,
      );
      await page.close();
    }
  });
});

test("archive all disables loading and absent contexts and invalidates old confirmations", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    const panel = await readyArchive(page, url);
    const archive = panel.getByRole("button", { name: "Archive all", exact: true });
    await archive.focus();
    await page.evaluate(() => __holdListing());
    await panel.getByRole("button", { name: "Refresh", exact: true }).dispatchEvent("click");
    assert.equal(await archive.isDisabled(), true);
    assert.equal(
      await archive.evaluate((node) =>
        document.activeElement.matches(
          ".card-main, .presentation-choice button, .toolbar-overflow button",
        ),
      ),
      false,
    );
    await page.evaluate(() => __releaseListing());
    await page.waitForFunction(() => __completed.filter((p) => p === "/summaries").length >= 3);
    await archive.click();
    await page.evaluate(() => __root("replacement-root"));
    await panel.locator("dialog[open]").evaluate(() => {
      // Refresh remains possible through controller callbacks while a modal is open.
      document.querySelector(".refresh-control button").click();
    });
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/changes").length >= 4);
    await panel.locator("dialog[open]").waitFor({ state: "hidden" });
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
      0,
    );
    await page.evaluate(() => __directory(null));
    await page.waitForTimeout(30);
    assert.equal(await archive.isDisabled(), true);
  });
});

test("archive all holds one launch and discards late feedback without refresh or replay", async () => {
  await withPanel(async (browser, url) => {
    for (const replacement of ["session", "directory", "root", "dispose"]) {
      const page = await browser.newPage();
      const panel = await readyArchive(page, url);
      await page.evaluate(() => __holdStart());
      await confirmArchive(panel);
      const archive = panel.getByRole("button", { name: "Archive all", exact: true });
      assert.equal(await archive.isDisabled(), true);
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path.startsWith("/")).length,
      );
      await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
      await archive.evaluate((node) => node.click());
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        1,
      );
      if (replacement === "session") await page.evaluate(() => __session("other-session"));
      if (replacement === "directory") await page.evaluate(() => __directory("/tmp/other-project"));
      if (replacement === "root") {
        await page.evaluate(() => __root("other-root"));
        await panel.getByRole("button", { name: "Refresh", exact: true }).click();
        await page.waitForFunction(
          () => __requests.filter((r) => r.path === "/changes").length >= 4,
        );
      }
      if (replacement === "dispose")
        await panel.locator("body").evaluate(() => window.dispatchEvent(new Event("pagehide")));
      await page.evaluate(() => __releaseStart());
      await page.waitForTimeout(50);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
        1,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "toast").length),
        0,
      );
      assert.equal(await page.evaluate(() => __draft()), "Earlier draft");
      if (replacement === "session") {
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path.startsWith("/")).length),
          reads,
        );
        assert.equal(await archive.isEnabled(), true);
      }
      await page.close();
    }
  });
});

test("archive all reports partial and uncertain launches without automatic retry", async () => {
  await withPanel(async (browser, url) => {
    const cases = [
      {
        sent: "sent",
        linked: false,
        match: /submitted.*reference could not be saved/,
        kind: "info",
      },
      ...["no-model", "failed", "skipped"].map((sent) => ({
        sent,
        linked: false,
        match: /archive-session.*not submitted successfully/,
        kind: "error",
      })),
      { error: "NOT_GRANTED", match: /launch failed.*Launch refused/, kind: "error" },
      {
        error: "HOST_TIMEOUT",
        match: /uncertain.*may already exist.*Inspect sessions/,
        kind: "error",
        persistent: true,
      },
      {
        error: "DISCONNECTED",
        match: /uncertain.*may already exist/,
        kind: "error",
        persistent: true,
      },
      { nullSession: true, match: /could not be created.*Inspect sessions/, kind: "error" },
    ];
    for (const entry of cases) {
      const page = await browser.newPage();
      const panel = await readyArchive(page, url);
      await page.evaluate((entry) => {
        if (entry.error) __startError(entry.error);
        else
          __startResult(
            entry.nullSession
              ? {
                  sessionId: null,
                  sent: "skipped",
                  directory: "/tmp/fixture-project",
                  worktree: { directory: "/tmp/worktree", branch: "test" },
                  failure: "session-create-failed",
                }
              : { sessionId: "archive-session", sent: entry.sent, linked: entry.linked },
          );
      }, entry);
      await confirmArchive(panel);
      await page.waitForFunction(() => __requests.some((r) => r.path === "toast"));
      const toast = await page.evaluate(() => __requests.find((r) => r.path === "toast").body);
      assert.match(toast.message, entry.match);
      assert.equal(toast.kind, entry.kind);
      if (entry.persistent) assert.equal(toast.persistent, true);
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter((r) => ["start-session", "prompt", "compose"].includes(r.path))
              .length,
        ),
        1,
      );
      assert.equal(await panel.locator(".board-shell").isVisible(), true);
      await page.close();
    }
  });
});

test("Markdown panel links use SDK feedback and unchanged DOM survives sibling reads and themes", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __holdFiles();
      __holdTasks();
      __document(
        "proposal.md",
        "# Proposal\n\n[Web](https://example.com/)\n\n```mermaid\nflowchart LR\n A --> B --> C --> D" +
          " --> E".repeat(80) +
          "\n```",
      );
      __goal("first-change", "# Literal goal");
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.locator(".document-content pre code").waitFor();
    await panel.locator(".document-content").evaluate((node) => {
      window.retainedCode = node.querySelector("pre code");
      window.retainedHeading = node.querySelector("h1");
      node.querySelector("a").focus();
      node.querySelector("pre").scrollLeft = 30;
      window.retainedCodeScroll = node.querySelector("pre").scrollLeft;
    });
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/document").length >= 4);
    await page.evaluate(() => {
      __releaseFile();
      __releaseFile();
      __releaseFile();
      __releaseFile();
      __theme("light");
    });
    await page.waitForFunction(
      () => __completed.filter((path) => path === "/document").length === 4,
    );
    assert.ok(
      await panel
        .locator(".document-content")
        .evaluate(
          (node) =>
            node.querySelector("pre code") === retainedCode &&
            node.querySelector("h1") === retainedHeading &&
            node.querySelector("a") === document.activeElement &&
            node.querySelector("pre").scrollLeft === retainedCodeScroll,
        ),
    );
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).inputValue(),
      "# Literal goal",
    );
    assert.equal(await panel.locator(".goal h1").count(), 0);
    const reads = await page.evaluate(
      () => __requests.filter((r) => r.path === "/document").length,
    );
    await panel.getByRole("link", { name: "Web" }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "open-url"));
    await page.evaluate(() => __failOpenUrl());
    await panel.getByRole("link", { name: "Web" }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "toast"));
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/document").length),
      reads,
    );
    assert.equal(
      await panel.locator("body").evaluate((node) => node.scrollWidth <= innerWidth),
      true,
    );
  });
});

test("custom Markdown extensions are case insensitive and plain outputs remain literal", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    for (const selector of ["CHECKLIST.MD", "checklist.MarkDown", "checklist.txt"]) {
      await page.evaluate((selector) => {
        __customSelector(selector);
        __document(selector, "# Custom heading\n\n- [x] Read only");
      }, selector);
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      await panel.getByRole("tab", { name: /checklist/ }).click();
      await panel.getByText("Custom heading", { exact: false }).waitFor();
      assert.equal(
        await panel.locator(".document-content h1").count(),
        selector.endsWith("txt") ? 0 : 1,
      );
      await panel.getByRole("tab", { name: /Tasks/ }).click();
      await panel.getByText("1.1 CLI description").waitFor();
      assert.equal(await panel.locator(".task-row h1").count(), 0);
      await panel.getByRole("button", { name: "Back to changes" }).click();
    }
  });
});

test("affected areas are neutral literal read-only badges on cards and detail", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const labels = ["auth", "api", "auth", "<img src=x onerror=alert(1)>"];
    await page.evaluate((labels) => __areas("first-change", labels), labels);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel
      .locator(".change-card")
      .filter({ has: panel.getByRole("button", { name: "first-change", exact: true }) });
    await card.locator(".area-label .oc-sdk-badge").first().waitFor();
    assert.deepEqual(await card.locator(".area-label .oc-sdk-badge").allTextContents(), labels);
    assert.equal(await card.locator(".affected-areas img, .affected-areas a").count(), 0);
    assert.equal(
      await card
        .locator(".affected-areas")
        .evaluate((node) => node.closest(".card-lower").previousElementSibling.className),
      "card-goal",
    );
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    assert.deepEqual(
      await panel
        .locator(".detail .metadata-chips button")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
      labels,
    );
    assert.equal(await panel.locator(".stage-label .oc-sdk-badge").textContent(), "In progress");
    assert.equal(
      await panel.locator(".stage-label .oc-sdk-badge").getAttribute("data-tone"),
      "primary",
    );
    assert.ok(
      await panel.locator(".detail").evaluate((group) => {
        const title = group.querySelector("h1").getBoundingClientRect();
        const areas = group.querySelector(".metadata-chips").getBoundingClientRect();
        return areas.top >= title.bottom;
      }),
      "detail areas sit below the title on a wide layout",
    );
    assert.ok(
      await panel
        .locator(".area-label .oc-sdk-badge")
        .evaluateAll((nodes) => nodes.every((node) => !node.hasAttribute("data-tone"))),
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    assert.equal(
      await panel
        .locator(".change-card")
        .filter({ has: panel.getByRole("button", { name: "second-change", exact: true }) })
        .locator(".affected-areas")
        .isVisible(),
      false,
    );
  });
});

test("affected area refresh retains handles and focus, wraps labels and discards old contexts", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const longTitle = "long-change-" + "title-".repeat(20) + "end";
    const labels = ["area".repeat(40), "Several words in another affected area", "third"];
    await page.evaluate(
      ({ longTitle, labels }) => {
        __rename("first-change", longTitle);
        __areas(longTitle, labels);
      },
      { longTitle, labels },
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: longTitle, exact: true }).waitFor();
    for (const width of [320, 1076]) {
      await page.setViewportSize({ width, height: 700 });
      assert.ok(
        await panel.locator("body").evaluate((body) => body.scrollWidth <= innerWidth),
        "board has no page overflow",
      );
    }
    await panel.getByRole("button", { name: longTitle, exact: true }).click();
    await panel.getByRole("tab", { name: /Proposal/ }).waitFor();
    for (const width of [320, 1076]) {
      await page.setViewportSize({ width, height: 700 });
      assert.ok(
        await panel.locator("body").evaluate((body) => body.scrollWidth <= innerWidth),
        "detail has no page overflow",
      );
      assert.deepEqual(
        await panel
          .locator(".detail .metadata-chips button")
          .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
        labels,
      );
    }
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/document").length >= 4);
    const before = await page.evaluate(() => __requests.length);
    await panel.locator(".detail").evaluate((detail) => {
      window.__oldBadge = detail.querySelector(".metadata-chips .oc-sdk-badge");
      window.__oldShell = detail;
      detail.querySelector('textarea[aria-label="Goal"]').focus();
    });
    await panel
      .getByRole("button", { name: "Refresh", exact: true })
      .evaluate((button) => button.click());
    await page.waitForFunction((before) => __requests.length >= before + 7, before);
    await panel.getByRole("button", { name: "Refresh", exact: true }).waitFor();
    assert.ok(
      await panel
        .locator(".detail")
        .evaluate(
          (detail) =>
            detail === window.__oldShell &&
            detail.querySelector(".metadata-chips .oc-sdk-badge") === window.__oldBadge,
        ),
    );
    assert.equal(
      await panel
        .getByRole("textbox", { name: "Goal", exact: true })
        .evaluate((button) => button === document.activeElement),
      true,
    );
    const requests = await page.evaluate(
      (before) => __requests.slice(before).map((request) => request.path),
      before,
    );
    assert.equal(requests.filter((path) => path === "/changes").length, 1);
    assert.equal(requests.filter((path) => path === "/summaries").length, 1);
    assert.equal(requests.length, 9);
    await page.evaluate((id) => __areas(id, ["replacement"]), longTitle);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Remove replacement", exact: true }).waitFor();
    assert.ok(await panel.locator(".detail").evaluate(() => !window.__oldBadge.isConnected));
    await page.evaluate((id) => __areas(id, []), longTitle);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel
      .getByRole("button", { name: "Remove replacement", exact: true })
      .waitFor({ state: "detached" });
    assert.equal(await panel.locator(".detail .metadata-chips button").count(), 0);
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByLabel("Search changes").fill("replacement");
    assert.equal(await panel.locator(".change-card").count(), 0);
    await panel.getByLabel("Search changes").fill("");
    await page.evaluate(() => {
      __holdSummaries();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((request) => request.path === "/summaries").length >= 6,
    );
    await page.evaluate(() => __directory("/tmp/other-project"));
    await panel.getByText("other-project", { exact: true }).waitFor();
    await page.evaluate(() => __releaseSummaries());
    assert.equal(await panel.locator(".area-label .oc-sdk-badge").count(), 0);
  });
});

test("failed area summaries retain successful badges and removed cards dispose their badges", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __areas("first-change", ["retained"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator(".affected-areas").getByText("retained", { exact: true }).waitFor();
    await panel.locator(".board-shell").evaluate((board) => {
      window.__cardBadge = board.querySelector(".area-label .oc-sdk-badge");
    });
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await page.evaluate(() => {
      __areas("first-change", [""]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && /could not be read|invalid data/.test(r.body.message),
      ),
    );
    assert.deepEqual(
      await panel
        .locator(".detail .metadata-chips button")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
      ["retained"],
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    assert.deepEqual(
      await panel.locator(".change-card .area-label .oc-sdk-badge").allTextContents(),
      ["retained"],
    );
    assert.ok(
      await panel
        .locator(".board-shell")
        .evaluate(
          (board) => board.querySelector(".area-label .oc-sdk-badge") === window.__cardBadge,
        ),
    );
    await panel.getByLabel("Search changes").fill("retained");
    assert.equal(await panel.locator(".change-card").count(), 1);
    await panel.getByLabel("Search changes").fill("");
    await page.evaluate(() => __remove("first-change"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel
      .getByRole("button", { name: "first-change", exact: true })
      .waitFor({ state: "detached" });
    assert.ok(await panel.locator(".board-shell").evaluate(() => !window.__cardBadge.isConnected));
    await page.evaluate(() => __areas("second-change", ["context-owned"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator(".affected-areas").getByText("context-owned", { exact: true }).waitFor();
    await panel.locator(".board-shell").evaluate((board) => {
      window.__contextBadge = board.querySelector(".area-label .oc-sdk-badge");
    });
    await page.evaluate(() => __directory("/tmp/new-context"));
    await panel.getByText("new-context", { exact: true }).waitFor();
    assert.ok(
      await panel.locator(".board-shell").evaluate(() => !window.__contextBadge.isConnected),
    );
  });
});

test("panel harness rejects null-source SDK messages for unknown or live subscriptions", async () => {
  for (const subscription of ["unknown", "live"]) {
    await assert.rejects(
      withPanel(async (browser, url) => {
        const page = await browser.newPage();
        await page.goto(url);
        await page.waitForFunction(() => __subscriptionIds().length > 0);
        await page.evaluate((subscription) => {
          dispatchEvent(
            new MessageEvent("message", {
              source: null,
              data: {
                channel: "openchamber.sdk",
                v: 1,
                type: "workspace-unsubscribe",
                payload: {
                  subscriptionId:
                    subscription === "live" ? __subscriptionIds()[0] : "unknown-subscription",
                },
              },
            }),
          );
        }, subscription);
        await page.waitForTimeout(60);
        await page.close();
      }),
      /Browser page error: SDK fixture message has no source: workspace-unsubscribe/,
    );
  }
});

test("panel harness fails on an uncaught asynchronous browser error", async () => {
  await assert.rejects(
    withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const pageError = page.waitForEvent("pageerror", { timeout: 5_000 });
      await page.evaluate(() =>
        setTimeout(() => {
          throw new Error("deliberate panel probe");
        }, 0),
      );
      await pageError;
      await page.close();
    }),
    /deliberate panel probe/,
  );
});

test("explicit Refresh retains opened-change observations until a new opening", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    assert.deepEqual(
      await page.evaluate(() =>
        __requests
          .map((request) => request.path)
          .filter((path) => path.startsWith("/") && path !== "/board-request/claim"),
      ),
      ["/changes", "/archived", "/project/skills", "/summaries"],
    );
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByText("First version of proposal").waitFor();
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await page.evaluate(() => {
      __edit("Updated proposal");
      document.querySelector("iframe").contentDocument.dispatchEvent(new Event("visibilitychange"));
    });
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByText("First version of proposal").waitFor();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/document").length >= 4);
    assert.equal(
      await page.evaluate(
        () => __requests.filter((request) => request.path === "/document").length,
      ),
      4,
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByText("2 of 2 tasks complete", { exact: true }).waitFor();
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByText("Updated proposal").waitFor();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/document").length >= 8);
    assert.equal(
      await page.evaluate(
        () => __requests.filter((request) => request.path === "/document").length,
      ),
      8,
    );
    await page.close();
  });
});

test("in-place detail restores search and focus; Tasks is a flat CLI-only checklist", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const search = panel.getByLabel("Search changes");
    await search.fill("first");
    await panel.getByRole("button", { name: "first-change" }).click();
    assert.equal(await panel.locator("dialog.detail").count(), 0);
    assert.equal(await panel.locator(".board-shell:visible").count(), 0);
    await panel.getByRole("tab", { name: /Tasks · Written/ }).click();
    await panel.getByText("1.1 CLI description").waitFor();
    assert.equal(await panel.locator(".tasks-view h3").count(), 0);
    assert.equal(
      await panel.locator(".tasks-view .oc-sdk-progress-label").innerText(),
      "1 of 2 tasks complete\n50%",
    );
    assert.equal(await panel.locator(".tasks-view > .progress-label:visible").count(), 0);
    assert.equal(await panel.locator(".task-row details").count(), 0);
    assert.equal(await panel.locator(".task-row").count(), 2);
    assert.equal(await panel.getByRole("img", { name: "Complete" }).count(), 1);
    assert.equal(await panel.getByRole("img", { name: "Pending" }).count(), 1);
    assert.equal(
      await page.evaluate(() => __requests.filter((request) => request.path === "/tasks").length),
      1,
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    assert.equal(await search.inputValue(), "first");
    assert.equal(await panel.locator(":focus").getAttribute("class"), "card-main");
    await page.close();
  });
});

test("board actions and detail back/stage controls use the compact viewer layout", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    assert.equal(await panel.locator(".toolbar .heading-actions > span > button").count(), 2);
    await panel.getByRole("button", { name: "New change" }).waitFor();
    assert.equal(
      await panel.locator(".board-tally").innerText(),
      "2 changes · 1 of 2 tasks complete",
    );
    await panel.getByRole("button", { name: "first-change" }).click();
    const back = panel.getByRole("button", { name: "Back to changes" });
    assert.equal(await back.getAttribute("title"), "Back to changes");
    assert.equal(await panel.locator(".stage-label").innerText(), "In progress");
    assert.equal(await panel.getByRole("heading", { name: "first-change", level: 1 }).count(), 1);
    await back.click();
    await page.close();
  });
});

test("opening detail loads Tasks beside Proposal, then every Specs file, then Design", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => {
      __design();
      __holdProposal();
      __holdFiles();
      __holdTasks();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("tab", { name: /Specs/ }).count();
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(
      () =>
        __requests.some((r) => r.path === "/tasks") &&
        __requests.some((r) => r.body?.selector === "proposal.md"),
    );
    assert.equal(
      await page.evaluate(() => __requests.some((r) => r.body?.artifactId === "specs")),
      false,
    );
    await page.evaluate(() => __releaseFile()); // Tasks may finish without advancing documents.
    await panel.getByRole("tab", { name: /Tasks · Written/ }).click();
    await panel.getByText("1.1 CLI description").waitFor();
    assert.equal(
      await page.evaluate(() => __requests.some((r) => r.body?.artifactId === "specs")),
      false,
    );
    await page.evaluate(() => __releaseFile());
    await page.waitForFunction(
      () => __requests.filter((r) => r.body?.artifactId === "specs").length === 3,
    );
    assert.equal(
      await page.evaluate(() => __requests.some((r) => r.body?.artifactId === "design")),
      false,
    );
    await panel.getByRole("tab", { name: /Specs · Written/ }).click();
    await panel.locator("details").first().waitFor();
    const focusedSpecs = panel.getByRole("tab", { name: /Specs · Written/ });
    await focusedSpecs.focus();
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter(
            (request) => request.path === "/document" && request.body.artifactId === "specs",
          ).length,
      ),
      3,
    );
    await panel.locator("details summary").first().click();
    await focusedSpecs.focus();
    await page.evaluate(() => __releaseFile());
    await panel.getByText("Content of specs/1.md").waitFor();
    assert.equal(await focusedSpecs.evaluate((node) => document.activeElement === node), true);
    await page.evaluate(() => {
      __releaseFile();
      __releaseFile();
    });
    await page.waitForFunction(() => __requests.some((r) => r.body?.artifactId === "design"));
    await panel.locator("details summary").nth(1).click();
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter(
            (request) => request.path === "/document" && request.body.artifactId === "specs",
          ).length,
      ),
      3,
    );
    await page.close();
  });
});

test("a failed Proposal advances the groups; custom artefacts retain declared order", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => {
      __design();
      __failDocument();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Retry this document")),
    );
    await page.waitForFunction(() => __requests.some((r) => r.body?.selector === "design.md"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByText("First version of proposal").waitFor();
    await page.waitForFunction(
      () => __requests.filter((r) => r.body?.selector === "design.md").length === 2,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.body?.selector === "design.md").length),
      2,
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await page.evaluate(() => __custom());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() => __requests.some((r) => r.body?.selector === "checklist.md"));
    await panel.getByRole("tab", { name: /checklist/ }).click();
    await panel.getByText("Content of checklist.md").waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.body?.selector === "tasks.md").length),
      0,
    );
    await page.close();
  });
});

test("early Design and hidden Tasks stay queued without restarting reads or moving focus", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => {
      __design();
      __holdProposal();
      __holdTasks();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    const design = panel.getByRole("tab", { name: /Design · Written/ });
    await design.click();
    await panel.getByText("Loading document…").waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.body?.selector === "design.md").length),
      0,
    );
    await page.evaluate(() => __releaseFile()); // Tasks resolves while Design is selected.
    await panel.getByRole("tab", { name: /Tasks · Written/ }).click();
    await panel.getByText("1.1 CLI description").waitFor();
    await design.click();
    await design.focus();
    await page.evaluate(() => __releaseFile());
    await panel.getByText("Content of design.md").waitFor();
    assert.equal(await design.evaluate((node) => node === document.activeElement), true);
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.body?.selector === "proposal.md").length,
      ),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.body?.selector === "design.md").length),
      1,
    );
    await page.close();
  });
});

test("Back and reopening a pending change share its read without the old opening advancing groups", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __holdProposal());
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() => __requests.some((r) => r.body?.selector === "proposal.md"));
    await panel.getByRole("button", { name: "Back to changes" }).click();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.body?.artifactId === "specs").length),
      0,
    );
    await panel.getByRole("button", { name: "first-change" }).click();
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.body?.selector === "proposal.md").length,
      ),
      1,
    );
    await page.evaluate(() => __releaseFile());
    await panel.getByText("First version of proposal").waitFor();
    await page.waitForFunction(
      () => __requests.filter((r) => r.body?.artifactId === "specs").length === 3,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.body?.selector === "proposal.md").length,
      ),
      1,
    );
    await page.close();
  });
});

test("confirmed unavailability prevents later document groups from starting", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __unavailable());
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.locator(".detail .workflow-main:disabled").first().waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.body?.artifactId === "specs").length),
      0,
    );
    await page.close();
  });
});

test("fresh listing removal stops queued groups in an already open detail", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => {
      __holdListing();
      __holdProposal();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() => __requests.some((r) => r.body?.selector === "proposal.md"));
    await page.evaluate(() => {
      __remove("first-change");
      __releaseListing();
    });
    await panel.locator(".detail .workflow-main:disabled").first().waitFor();
    await page.evaluate(() => __releaseFile());
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.body?.artifactId === "specs").length),
      0,
    );
    await page.close();
  });
});

test("Refresh in detail restarts after fresh metadata and preserves its selected tab", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /Specs · Written/ }).click();
    await page.waitForFunction(
      () => __requests.filter((r) => r.body?.artifactId === "specs").length === 3,
    );
    await page.evaluate(() => {
      __holdSummaries();
      __edit("Edited after refresh");
    });
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /Specs · Written/ }).click();
    await page.evaluate(() => __releaseSummaries());
    await panel.getByRole("tab", { name: /Specs · Written/ }).waitFor();
    assert.equal(
      await panel.getByRole("tab", { name: /Specs · Written/ }).getAttribute("aria-selected"),
      "true",
    );
    await panel.getByRole("tab", { name: /Proposal · Written/ }).click();
    await panel.getByText("Edited after refresh").waitFor();
    await page.close();
  });
});

test("counted tabs use listing metadata and support keyboard selection without duplicate reads", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    const specs = panel.getByRole("tab", { name: /Specs.*3/ });
    const tasks = panel.getByRole("tab", { name: /Tasks.*2/ });
    await specs.waitFor();
    assert.equal(await tasks.count(), 1);
    await page.waitForFunction(
      () => __requests.filter((r) => r.body?.artifactId === "specs").length === 3,
    );
    const reads = await page.evaluate(
      () => __requests.filter((r) => r.path === "/tasks" || r.body?.artifactId === "specs").length,
    );
    assert.equal(reads, 4);
    await specs.focus();
    await specs.press("End");
    assert.equal(await tasks.getAttribute("aria-selected"), "true");
    assert.equal(await tasks.evaluate((node) => document.activeElement === node), true);
    assert.equal(
      await tasks.getAttribute("aria-controls"),
      await panel.getByRole("tabpanel").getAttribute("id"),
    );
    await panel.getByText("1.1 CLI description").waitFor();
    await tasks.press("Home");
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter((r) => r.path === "/tasks" || r.body?.artifactId === "specs").length,
      ),
      reads,
    );
    assert.equal(await panel.getByRole("tab").first().getAttribute("aria-selected"), "true");
    await page.evaluate(() => __theme("light"));
    assert.equal(
      await panel
        .getByRole("tab")
        .first()
        .evaluate((node) => document.activeElement === node),
      true,
    );
    await page.close();
  });
});

test("ready, blocked and skipped tabs stay selectable and explain observed readiness", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __readiness("pending"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("heading", { name: "Planning 2" }).waitFor();
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /Proposal · Ready to write/ }).waitFor();
    assert.equal(
      await panel.getByRole("tab", { name: /Proposal · Ready to write/ }).innerText(),
      "Proposal",
    );
    assert.equal(await panel.getByRole("tab", { name: /Specs · Blocked/ }).innerText(), "Specs\n0");
    assert.equal(await panel.getByRole("tab", { name: /Design · Skipped/ }).innerText(), "Design");
    await panel.getByText(/Ready to write this artefact/).waitFor();
    await panel.getByRole("tab", { name: /Specs · Blocked/ }).click();
    await panel.getByText(/Blocked.*proposal/i).waitFor();
    await panel.getByRole("tab", { name: /Design · Skipped/ }).click();
    await panel.getByText(/was skipped/i).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/document").length),
      0,
    );
    await page.close();
  });
});

test("counted artefact tabs sit in a grouped track with aligned label and count", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    const track = panel.locator(".detail .artifact-tabs .oc-sdk-tabs");
    const grouping = await track.evaluate((node) => ({
      background: getComputedStyle(node).backgroundColor,
      radius: parseFloat(getComputedStyle(node).borderRadius),
      padding: getComputedStyle(node).padding,
    }));
    assert.notEqual(grouping.background, "rgba(0, 0, 0, 0)");
    assert.ok(grouping.radius > 0);
    assert.equal(grouping.padding, "2px");
    const alignment = await panel.getByRole("tab", { name: /Specs · Written/ }).evaluate((tab) => {
      const [label, count] = tab.children;
      const first = label.getBoundingClientRect();
      const second = count.getBoundingClientRect();
      return Math.abs((first.top + first.bottom) / 2 - (second.top + second.bottom) / 2);
    });
    assert.ok(alignment <= 1);
    assert.equal(
      await panel.locator("html").evaluate((node) => node.scrollWidth > innerWidth),
      false,
    );
    for (const selector of [".detail", ".project-page"]) {
      if (selector === ".project-page") {
        await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
        await page.evaluate(() => __holdConfig());
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await panel.getByText("Loading config…", { exact: true }).waitFor();
        await panel.locator(".project-page .view-scroll").evaluate((n) => {
          n.scrollTop = n.scrollHeight;
        });
        assert.equal(
          await panel.locator(".project-page").evaluate((n) => {
            const toolbar = n.querySelector(".document-toolbar").getBoundingClientRect();
            const scroll = n.querySelector(".view-scroll").getBoundingClientRect();
            const content = n.querySelector('[role="tabpanel"]').getBoundingClientRect();
            return (
              Math.abs(toolbar.top - scroll.top) < 1 && Math.abs(content.top - toolbar.bottom) < 1
            );
          }),
          true,
        );
        await page.evaluate(() => __releaseConfig());
        await panel.locator(".project-page pre").waitFor();
      }
      for (const mode of ["dark", "light"]) {
        await page.evaluate((mode) => __theme(mode), mode);
        for (const fontSize of [14, 20]) {
          await page.evaluate((size) => __fontSize(size + "px"), fontSize);
          const tabs = panel.locator(`${selector} .artifact-tabs`);
          const first = tabs.getByRole("tab").first();
          await first.focus();
          await first.press("Tab");
          const unfocused = await first.evaluate((n) => getComputedStyle(n).backgroundImage);
          const retained = await first.elementHandle();
          await panel.locator(":focus").press("Shift+Tab");
          assert.equal(await first.evaluate((n) => n.matches(":focus-visible")), true);
          assert.equal(
            await retained.evaluate((n) => n.isConnected && n === document.activeElement),
            true,
          );
          const focused = await first.evaluate((n) => getComputedStyle(n).backgroundImage);
          assert.notEqual(focused, unfocused, `${selector} ${mode}: visible keyboard focus fill`);
          assert.match(focused, /^linear-gradient\(/);
          assert.equal(await first.evaluate((n) => getComputedStyle(n).outlineStyle), "none");
          assert.ok(
            Math.abs(
              (await tabs
                .locator(".oc-sdk-tabs")
                .evaluate((n) => parseFloat(getComputedStyle(n).padding))) -
                (2 * fontSize) / 14,
            ) < 0.01,
          );
          await page.screenshot({
            path: `/tmp/opencode/review-fixes-${browserName}-${selector.slice(1)}-${mode}-${fontSize}.png`,
          });
        }
      }
    }
    await page.close();
  });
});

test("detail back and standalone workflow actions use native SDK sizes", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    const back = panel.getByRole("button", { name: "Back to changes" });
    const title = panel.getByRole("heading", { name: "first-change", level: 1 });
    const titleBox = await title.boundingBox();
    const backBox = await back.boundingBox();
    assert.ok(backBox.x + backBox.width <= titleBox.x);
    assert.equal(await back.getAttribute("title"), "Back to changes");
    const dimensions = await back.evaluate((node) => ({
      width: node.getBoundingClientRect().width,
      height: node.getBoundingClientRect().height,
    }));
    assert.equal(dimensions.height, 28);
    assert.ok(dimensions.width >= 32);
    assert.ok(
      await panel
        .locator(".detail-footer button:visible")
        .evaluateAll((nodes) => nodes.every((node) => node.getBoundingClientRect().height === 28)),
    );
    assert.equal(
      await panel.locator("html").evaluate((node) => node.scrollWidth > innerWidth),
      false,
    );
    await page.close();
  });
});

test("unknown blockers stay generic and available pending documents remain readable", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __readiness("unknown"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("heading", { name: "Planning 2" }).waitFor();
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /Specs · Blocked 0/ }).click();
    assert.match(await panel.locator(".readiness-note").innerText(), /details are not available/);
    assert.doesNotMatch(await panel.locator(".readiness-note").innerText(), /proposal|missing/);
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await page.evaluate(() => __readiness("available"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByText("First version of proposal").waitFor();
    assert.equal(
      await panel
        .getByRole("tab", { name: /Proposal · Ready to write/ })
        .getAttribute("aria-selected"),
      "true",
    );
    await page.close();
  });
});

test("one selected placeholder replaces readiness, loading and empty duplicates", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __readiness("pending"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    assert.equal(await panel.locator(".detail-content p:visible").count(), 1);
    await panel.getByRole("tab", { name: /Specs · Blocked/ }).click();
    assert.equal(await panel.locator(".detail-content p:visible").count(), 1);
    await panel.getByRole("tab", { name: /Design · Skipped/ }).click();
    assert.equal(await panel.locator(".detail-content p:visible").count(), 1);
    await panel.getByRole("tab", { name: /Tasks · Written/ }).click();
    await panel.getByText("1.1 CLI description").waitFor();
    assert.equal(await panel.locator(".detail-content p:visible").count(), 0);
    await page.close();
  });
});

test("document loading is status text and failed reads recover through native Refresh", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __holdProposal());
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByText("Loading document…", { exact: true }).waitFor();
    await page.evaluate(() => __releaseReads());
    await panel.getByText("First version of proposal", { exact: true }).waitFor();
    assert.equal(await panel.getByText("Loading document…", { exact: true }).count(), 0);
    await page.evaluate(() => __failDocument());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Retry this document")),
    );
    assert.equal(await panel.getByRole("button", { name: "Retry document" }).count(), 0);
    assert.equal(await panel.locator(".document-issue").count(), 0);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByText("First version of proposal", { exact: true }).waitFor();
  });
});
test("fallback Tasks remains selected after explicit Refresh for a custom schema", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __custom());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    const tasks = panel.getByRole("tab", { name: /^Tasks/ });
    await tasks.click();
    const before = await page.evaluate(
      () => __completed.filter((path) => path === "/summaries").length,
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      (n) => __completed.filter((path) => path === "/summaries").length === n + 1,
      before,
    );
    await panel.locator('.detail button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    assert.equal(await tasks.getAttribute("aria-selected"), "true");
    await panel.locator(".task-row").first().waitFor();
  });
});

test("empty blocked and fallback Tasks select one message and task failures recover with Refresh", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __clearTasks();
      __readiness("blocked-tasks");
    });
    await panel.getByRole("button", { name: "Refresh" }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByRole("tab", { name: /^Tasks/ }).click();
    await panel.getByText(/Blocked until specs/).waitFor();
    assert.equal(await panel.locator(".detail .content-status:visible").count(), 1);
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await page.evaluate(() => {
      __readiness("");
      __custom();
      __failTasks();
    });
    await panel.getByRole("button", { name: "Refresh" }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByRole("tab", { name: /^Tasks/ }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Retry these tasks")),
    );
    assert.equal(await panel.getByRole("button", { name: "Retry tasks" }).count(), 0);
    const reads = await page.evaluate(() => __completed.filter((path) => path === "/tasks").length);
    await panel.getByRole("button", { name: "Refresh" }).click();
    await page.waitForFunction(
      (n) => __completed.filter((path) => path === "/tasks").length === n + 1,
      reads,
    );
    await page.waitForFunction(() => {
      const messages = [
        ...document
          .querySelector("iframe")
          .contentDocument.querySelectorAll(".detail .tasks-view .content-status"),
      ].filter((node) => node.textContent === "No tasks tracked yet.");
      return messages.length === 1 && messages[0].checkVisibility();
    });
  });
});
test("create dialogue keeps concise actions and a width-stable busy button", async () => {
  await withPanel(async (browser, url) => {
    for (const width of [320, 1076]) {
      const page = await browser.newPage({ viewport: { width, height: 700 } });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "New change" }).click();
      const dialog = panel.locator("dialog:visible");
      const create = dialog.getByRole("button", { name: "Create", exact: true });
      assert.equal(await dialog.getByRole("button", { name: "Cancel", exact: true }).count(), 1);
      assert.equal(await create.locator("svg:visible").count(), 1);
      const before = await create.boundingBox();
      assert.equal(before.height, 28);
      assert.equal(
        await dialog
          .getByRole("button", { name: "Cancel", exact: true })
          .evaluate((button) => button.getBoundingClientRect().height),
        28,
      );
      await panel.getByLabel("Change name", { exact: true }).fill("created-change");
      await panel.getByRole("dialog").getByLabel("Goal").fill("Test creation");
      await page.evaluate(() => __holdCreate());
      await create.click();
      await create.locator(".oc-sdk-spinner-ring").waitFor();
      assert.equal(await dialog.getByText("Creating change…").count(), 0);
      assert.equal(await dialog.getByRole("status").isVisible(), false);
      assert.equal(await create.locator("svg:visible").count(), 0);
      assert.equal(await create.getAttribute("aria-busy"), "true");
      assert.equal(await create.isDisabled(), true);
      assert.ok(Math.abs((await create.boundingBox()).width - before.width) < 1);
      await page.waitForFunction(() => __requests.some((item) => item.path === "/create"));
      await create.evaluate((button) => button.click());
      assert.equal(
        await page.evaluate(
          () => __requests.filter((request) => request.path === "/create").length,
        ),
        1,
      );
      await page.evaluate(() => __releaseCreate());
      await panel.getByRole("button", { name: "created-change" }).waitFor();
      await page.close();
    }
  });
});

test("creation and detail use named dialogue, one main landmark and unique document elements", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    assert.equal(await panel.getByRole("main").count(), 1);
    await panel.getByRole("button", { name: "New change" }).click();
    const dialog = panel.getByRole("dialog", { name: "New change" });
    await dialog.getByRole("heading", { name: "New change" }).waitFor({ timeout: 5000 });
    assert.equal(await dialog.locator("form").evaluate((n) => getComputedStyle(n).rowGap), "16px");
    const spacing = await dialog.evaluate((n) => {
      const fields = [...n.querySelectorAll(".oc-sdk-field")].map((field) =>
        field.getBoundingClientRect(),
      );
      return {
        fields: fields[1].top - fields[0].bottom,
        heading: fields[0].top - n.querySelector("h2").getBoundingClientRect().bottom,
        footer: n.querySelector(".create-actions").getBoundingClientRect().top - fields[1].bottom,
      };
    });
    assert.ok(Math.abs(spacing.fields - 8) < 0.01);
    assert.ok(Math.abs(spacing.heading - 16) < 0.01);
    assert.ok(Math.abs(spacing.footer - 16) < 0.01);
    const nameInput = dialog.getByRole("textbox", { name: "Change name", exact: true });
    const retainedName = await nameInput.elementHandle();
    await nameInput.fill("spacing-draft");
    await page.evaluate(() => __theme("light"));
    assert.equal(
      await retainedName.evaluate((n) => n.isConnected && n === document.activeElement),
      true,
    );
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      for (const fontSize of [14, 20]) {
        await page.evaluate((size) => __fontSize(size + "px"), fontSize);
        assert.equal(
          await dialog.evaluate((n) => {
            const fields = n.querySelectorAll(".oc-sdk-field");
            return (
              Math.abs(
                fields[1].getBoundingClientRect().top -
                  fields[0].getBoundingClientRect().bottom -
                  8,
              ) < 0.01 && n.scrollWidth <= n.clientWidth
            );
          }),
          true,
        );
      }
    }
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await panel.getByRole("button", { name: "New change" }).click();
    assert.equal(await retainedName.evaluate((n) => n.isConnected), true);
    assert.equal(
      await dialog.locator(".field-group").evaluate((n) => getComputedStyle(n).rowGap),
      "8px",
    );
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await page.evaluate(() => __fontSize("14px"));
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /Specs/ }).click();
    assert.equal(await panel.getByRole("main").count(), 1);
    assert.equal(await panel.locator(".detail-content details .document-content").count(), 3);
    assert.equal(await panel.locator("[id=document-content]").count(), 0);
    assert.equal(await panel.locator("[role=tabpanel][aria-labelledby]:visible").count(), 1);
    await page.close();
  });
});

test("numeric-prefixed names are created and shown on the board", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("100-add-feature");
    await panel.getByRole("dialog").getByLabel("Goal").fill("Numeric change");
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await panel.getByRole("button", { name: "100-add-feature" }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((request) => request.path === "/create").length),
      1,
    );
    await page.close();
  });
});

for (const [label, goal, expectedGoal] of [
  ["name-only", "", ""],
  ["whitespace-only", " \n\t ", ""],
  ["supplied multiline", ' \n Ship "A"  & 日本語\n  with B \n ', 'Ship "A"  & 日本語\n  with B'],
])
  test(`creation with ${label} goal sends one scoped string payload and refreshes its board`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      const listingsBefore = await page.evaluate(
        () => __requests.filter(({ path }) => path === "/changes").length,
      );
      await panel.getByRole("button", { name: "New change" }).click();
      const dialog = panel.getByRole("dialog");
      await dialog.getByLabel("Change name", { exact: true }).fill(" optional-goal ");
      await dialog.getByLabel("Goal", { exact: true }).fill(goal);
      await dialog.getByRole("button", { name: "Create", exact: true }).click();
      assert.equal(await dialog.getByText("Goal is required.", { exact: true }).count(), 0);
      await dialog.waitFor({ state: "hidden", timeout: 5000 });
      await panel.getByRole("button", { name: "optional-goal", exact: true }).waitFor();
      assert.deepEqual(
        await page.evaluate(() => __requests.filter(({ path }) => path === "/create")),
        [
          {
            path: "/create",
            body: {
              directory,
              root,
              planning: "fixture-planning",
              expectedRoot: root,
              expectedPlanning: "fixture-planning",
              name: "optional-goal",
              goal: expectedGoal,
            },
          },
        ],
      );
      const listings = await page.evaluate(() =>
        __requests.filter(({ path }) => path === "/changes"),
      );
      assert.equal(listings.length, listingsBefore + 1);
      assert.deepEqual(listings.at(-1).body, { directory });
      await page.close();
    });
  });

test("creation rejects invalid names with a blank goal without making a request", async () => {
  await withPanel(async (browser, url) => {
    for (const name of ["", "../escape", "a/b", "a--b", "Upper", "a b"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "New change" }).click();
      const dialog = panel.getByRole("dialog");
      await dialog.getByLabel("Change name", { exact: true }).fill(name);
      await dialog.getByRole("button", { name: "Create", exact: true }).click();
      await dialog
        .getByText("Use lowercase letters or digits separated by single hyphens.")
        .waitFor();
      assert.equal(await dialog.isVisible(), true);
      assert.deepEqual(
        await page.evaluate(() => __requests.filter(({ path }) => path === "/create")),
        [],
      );
      await page.close();
    }
  });
});

test("safe creation refreshes the board and prompts stay unsent", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("created-change");
    await panel.getByRole("dialog").getByLabel("Goal").fill("Test creation");
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await panel.getByRole("button", { name: "created-change" }).waitFor();
    await panel
      .locator(".change-card")
      .filter({ hasText: "created-change" })
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(() => __requests.some((request) => request.path === "compose"));
    const prompt = await page.evaluate(
      () => __requests.find((request) => request.path === "compose")?.body,
    );
    assert.match(
      prompt.text,
      /^Use your skill tool to load and invoke the openspec-apply-change skill for OpenSpec change "created-change"\.\n\nComplete all remaining tasks/,
    );
    assert.match(prompt.text, /all tasks are complete and verification passes/);
    assert.doesNotMatch(prompt.text, /\/tmp\/fixture-project/);
    assert.equal(prompt.mode, "replace");
    await page.close();
  });
});

test("a fresh-chat draft receives replacement composition without sending or starting a session", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __session(null));
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(
      () => __requests.some((request) => request.path === "compose"),
      null,
      { timeout: 3000 },
    );
    const result = await page.evaluate(() => ({
      draft: __draft(),
      requests: __requests.filter((r) => ["compose", "prompt", "start-session"].includes(r.path)),
    }));
    assert.match(
      result.draft,
      /^Use your skill tool to load and invoke the openspec-apply-change skill for OpenSpec change "first-change"\.\n1 of 2 tasks complete\./,
    );
    assert.match(result.draft, /Pick up where implementation left off/);
    assert.match(result.draft, /verify the implementation against its change artefacts/);
    assert.match(result.draft, /Resolve any issues found and verify again/);
    assert.match(
      result.draft,
      /If blocked, report the blocker rather than marking unfinished work complete/,
    );
    assert.doesNotMatch(result.draft, /\/tmp\/fixture-project/);
    assert.deepEqual(
      result.requests.map((request) => request.path),
      ["compose"],
    );
    assert.equal(result.requests[0].body.mode, "replace");
    await page.close();
  });
});

test("composer rejection reports failure; stale session and directory replies do not replay", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const action = panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Apply", exact: true });
    await action.waitFor();
    await page.evaluate(() => __failCompose());
    await action.click();
    await page.waitForFunction(() =>
      __requests.some(
        (request) =>
          request.path === "toast" &&
          request.body.kind === "error" &&
          request.body.message === "Composer unavailable",
      ),
    );
    assert.equal(await panel.locator(".board-notices button").count(), 0);
    await page.evaluate(() => {
      __holdCompose();
      __failCompose();
    });
    await action.click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "compose").length === 2);
    await page.evaluate(() => {
      __session(null);
      __releaseCompose();
    });
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "compose").length),
      2,
    );
    assert.equal(await page.evaluate(() => __requests.filter((r) => r.path === "toast").length), 1);
    await page.evaluate(() => {
      __holdCompose();
      __failCompose();
    });
    await action.click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "compose").length === 3);
    await page.evaluate(() => {
      __directory("/tmp/other-project");
      __releaseCompose();
    });
    await panel.getByRole("heading", { name: "other-project" }).waitFor();
    assert.equal(await page.evaluate(() => __requests.filter((r) => r.path === "toast").length), 1);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "compose").length),
      3,
    );
    await page.close();
  });
});

test("detail composer rejection reports host feedback without board navigation or a Retry notice", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => __failCompose());
    await panel
      .locator(".detail-footer")
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(() =>
      __requests.some(
        (request) =>
          request.path === "toast" &&
          request.body.kind === "error" &&
          request.body.message === "Composer unavailable",
      ),
    );
    assert.equal(await panel.locator(".detail:visible").count(), 1);
    assert.equal(await panel.locator(".board-notices button").count(), 0);
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter((request) => ["prompt", "start-session"].includes(request.path)).length,
      ),
      0,
    );
    await page.close();
  });
});

test("canonical-root replacement discards late composer success and failure without replay", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const action = panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Apply", exact: true });
    await action.waitFor();

    await page.evaluate(() => __holdCompose());
    await action.click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "compose").length === 1);
    await page.evaluate(() => __root("/tmp/fixture-project/other-root"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/changes").length >= 3);
    await action.waitFor();
    await page.evaluate(() => __releaseCompose());
    assert.equal(await page.evaluate(() => __requests.filter((r) => r.path === "toast").length), 0);

    await page.evaluate(() => {
      __holdCompose();
      __failCompose();
    });
    await action.click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "compose").length === 2);
    await page.evaluate(() => __root("/tmp/fixture-project/third-root"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/changes").length >= 5);
    await action.waitFor();
    await page.evaluate(() => __releaseCompose());
    assert.equal(await panel.getByText("Composer unavailable").count(), 0);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "compose").length),
      2,
    );
    await page.close();
  });
});

test("planning, ready and complete actions prepare the appropriate unsent composer text", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "second-change" }).waitFor();
    await panel
      .locator(".change-card")
      .filter({ hasText: "second-change" })
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(() =>
      __draft().startsWith(
        'Use your skill tool to load and invoke the openspec-apply-change skill for OpenSpec change "second-change".',
      ),
    );
    assert.match(await page.evaluate(() => __draft()), /Complete all remaining tasks/);
    assert.doesNotMatch(await page.evaluate(() => __draft()), /tasks complete\./);
    assert.doesNotMatch(await page.evaluate(() => __draft()), /\/tmp\/fixture-project/);
    await page.evaluate(() => __edit("new text"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("heading", { name: "Complete 1" }).waitFor();
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "More", exact: true })
      .click();
    await popover.getByRole("menuitem", { name: "Verify in current chat", exact: true }).click();
    await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
    assert.match(
      await page.evaluate(() => __draft()),
      /^Use your skill tool to load and invoke the openspec-verify-change skill for OpenSpec change "first-change"\./,
    );
    assert.doesNotMatch(await page.evaluate(() => __draft()), /\/tmp\/fixture-project/);
    await page.evaluate(() => __readiness("pending"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("heading", { name: "Planning 2" }).waitFor();
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Propose", exact: true })
      .click();
    await page.waitForFunction(() => __draft().includes("openspec-propose"));
    assert.match(
      await page.evaluate(() => __draft()),
      /^Use your skill tool to load and invoke the openspec-propose skill for OpenSpec change "first-change" \(existing change\)\.\nGoal: Read the proposal\n\nInspect/,
    );
    assert.doesNotMatch(await page.evaluate(() => __draft()), /\/tmp\/fixture-project/);
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "prompt" || r.path === "start-session").length,
      ),
      0,
    );
    await page.close();
  });
});

test("propose preserves goals and conditionally records a missing goal without sending or writing", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __readiness("pending"));
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    for (const goal of ['Ship "A"\nwith B', "Existing goal", null, "   "]) {
      await page.evaluate((goal) => __goal("first-change", goal), goal);
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.locator(".board-shell .refresh-control button:not(:disabled)").waitFor();
      const before = await page.evaluate(() => __requests.length);
      await card.getByRole("button", { name: "Propose", exact: true }).click();
      await page.waitForFunction(
        (before) => __requests.slice(before).some((r) => r.path === "compose"),
        before,
      );
      const draft = await page.evaluate(() => __draft());
      assert.ok(
        draft.startsWith(
          `Use your skill tool to load and invoke the openspec-propose skill for OpenSpec change "first-change" (existing change).${goal?.trim() ? `\nGoal: ${goal}` : ""}\n\n`,
        ),
      );
      assert.match(draft, /Inspect .*status and current metadata/);
      assert.match(draft, /Preserve existing decisions and any recorded goal/);
      assert.match(draft, /only if current metadata has no goal/);
      assert.match(draft, /establish and record a concise goal from existing change context/);
      assert.match(draft, /Ask the user for clarification if the goal is unclear/);
      assert.match(
        draft,
        /complete missing planning artefacts using OpenSpec's artefact instructions/,
      );
      assert.match(draft, /Do not create another change or implement code/);
      assert.match(draft, /If the skill requires new-change creation, explain the conflict/);
      assert.doesNotMatch(draft, /Goal: null|\/tmp\/fixture-project/);
      if (!goal?.trim()) assert.doesNotMatch(draft, /Goal:/);
      assert.deepEqual(
        await page.evaluate(
          (before) =>
            __requests
              .slice(before)
              .filter((r) => r.path !== "toast")
              .map((r) => r.path),
          before,
        ),
        ["compose"],
      );
    }
    await page.close();
  });
});

test("explore is a secondary, unsent goal-aware action in Planning and Ready", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 900, height: 700 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __session(null));
    await panel
      .locator(".change-card")
      .filter({ hasText: "second-change" })
      .getByRole("button", { name: "More", exact: true })
      .click();
    await popover.getByRole("menuitem", { name: "Explore in current chat", exact: true }).waitFor();
    await popover.getByRole("menu").press("Escape");
    for (const [stage, setup] of [
      ["In progress", () => {}],
      ["Complete", () => __edit("done")],
      ["Planning", () => __readiness("pending")],
    ]) {
      await page.evaluate(setup);
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel
        .getByRole("heading", { name: stage === "Planning" ? "Planning 2" : `${stage} 1` })
        .waitFor();
      await card.getByRole("button", { name: "More", exact: true }).click();
      await popover.getByRole("menu").waitFor();
      assert.equal(
        await popover
          .getByRole("menuitem", { name: "Explore in current chat", exact: true })
          .isVisible(),
        stage === "Planning",
      );
      if (stage === "Planning") {
        await popover
          .getByRole("menuitem", { name: "Explore in current chat", exact: true })
          .click();
        await page.waitForFunction(() => __draft().includes("openspec-explore"));
        assert.match(await page.evaluate(() => __draft()), /first-change.*Read the proposal/s);
        assert.match(
          await page.evaluate(() => __draft()),
          /^Use your skill tool to load and invoke the openspec-explore skill for OpenSpec change "first-change"\.\nGoal: Read the proposal\n\nInvestigate/,
        );
        assert.match(
          await page.evaluate(() => __draft()),
          /Discuss .*without file changes or implementation/,
        );
      } else await popover.getByRole("menu").press("Escape");
      assert.equal(
        await panel
          .getByRole("heading", { name: stage === "Planning" ? "Planning 2" : `${stage} 1` })
          .count(),
        1,
      );
    }
    await page.evaluate(() => {
      __goal("first-change", null);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.locator(".card-goal").waitFor({ state: "hidden" });
    await card.getByRole("button", { name: "More", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Explore in current chat", exact: true }).click();
    await page.waitForFunction(() => __draft().includes('"first-change".\n\n'));
    const draft = await page.evaluate(() => __draft());
    assert.match(draft, /inspect existing context and ask the user to clarify it if necessary/);
    assert.doesNotMatch(draft, /Goal:|record a|write a/);
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => ["prompt", "start-session"].includes(r.path)).length,
      ),
      0,
    );
    await page.close();
  });
});

test("board bottom bar keeps Settings, Help, Refresh, Archive all and New change in order at both widths", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    for (const width of [320, 1076]) {
      await page.setViewportSize({ width, height: 700 });
      const actions = panel.locator(".board-shell .view-footer button");
      assert.deepEqual(
        await actions.evaluateAll((buttons) =>
          buttons.map((button) => button.getAttribute("aria-label") || button.textContent.trim()),
        ),
        ["Settings", "OpenSpec quickstart", "Refresh", "Archive all", "New change"],
      );
      assert.deepEqual(
        await actions.evaluateAll((buttons) => buttons.map((button) => button.dataset.variant)),
        ["ghost", "ghost", "ghost", "secondary", "default"],
      );
      assert.equal(
        await panel.locator("html").evaluate((node) => node.scrollWidth > innerWidth),
        false,
      );
    }
    await page.close();
  });
});

test("board title and toolbar reflow as intact rows without moving the gutter", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1077, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const search = panel.getByRole("searchbox", { name: "Search changes" });
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await search.fill("first");
    const tally = panel.locator(".board-tally");
    assert.match(await tally.innerText(), /2 changes.*1 of 2 tasks complete/);
    await page.evaluate(() => {
      const frame = document.querySelector("iframe").contentWindow;
      window.__panelResizes = [`${frame.innerWidth}x${frame.innerHeight}`];
      frame.addEventListener("resize", () =>
        __panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
      );
    });
    for (const width of [1076, 561, 560, 559, 320]) {
      await page.setViewportSize({ width, height: 700 });
      await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x700`);
      const layout = await panel.locator(".board-shell").evaluate((shell) => {
        const rect = (selector) => shell.querySelector(selector).getBoundingClientRect();
        const project = rect("h1"),
          tally = rect(".board-tally");
        const search = rect('input[aria-label="Search changes"]');
        const compact = !shell.querySelector(".heading-actions").getClientRects().length;
        const actions = rect(compact ? ".toolbar-overflow" : ".heading-actions"),
          toolbar = rect(".toolbar");
        const heading = rect(".heading");
        const button = rect(compact ? ".toolbar-overflow button" : ".heading-actions button");
        return {
          gutter: project.left,
          titleHeight: project.height,
          headingHeight: heading.height,
          titleTop: project.top,
          tallyTop: tally.top,
          searchTop: search.top,
          actionsTop: actions.top,
          toolbarTop: toolbar.top,
          headerBottom: rect(".board-header").bottom,
          bodyTop: rect(".board-body").top,
          boardTop: rect(".board").top,
          searchWidth: search.width,
          searchLeft: search.left,
          searchHeight: search.height,
          searchBottom: search.bottom,
          buttonHeight: button.height,
          searchCenter: search.top + search.height / 2,
          actionsCenter: actions.top + actions.height / 2,
          actionsRight: actions.right,
          toolbarWidth: toolbar.width,
          actionsWidth: actions.width,
          presentationWidth: rect(".presentation-choice").width,
          viewport: innerWidth,
          overflow: document.documentElement.scrollWidth > innerWidth,
        };
      });
      assert.equal(layout.gutter, 16);
      assert.equal(layout.titleHeight, 28);
      assert.equal(layout.overflow, false);
      assert.equal(layout.searchHeight, 32);
      assert.equal(layout.buttonHeight, 32);
      assert.equal(
        await panel
          .locator(".card-actions button:visible")
          .first()
          .evaluate((button) => button.getBoundingClientRect().height),
        28,
      );
      assert.ok(layout.actionsRight <= width - 15);
      assert.ok(layout.toolbarTop > layout.titleTop);
      assert.equal(layout.bodyTop - layout.headerBottom, 0);
      assert.equal(layout.boardTop - layout.headerBottom, 0);
      if (width === 320) {
        assert.ok(layout.tallyTop > layout.titleTop);
        assert.ok(layout.actionsTop >= layout.searchTop);
        assert.equal(layout.headingHeight, 56);
      } else if (width === 1076) {
        assert.ok(Math.abs(layout.tallyTop - layout.titleTop) < 10);
        assert.ok(Math.abs(layout.actionsCenter - layout.searchCenter) < 1);
        assert.ok(layout.searchWidth > 480);
        const filterWidth = await panel
          .locator(".board-label-filter")
          .evaluate((n) => n.getBoundingClientRect().width);
        assert.ok(
          Math.abs(
            layout.searchWidth +
              layout.actionsWidth +
              layout.presentationWidth +
              filterWidth +
              (releaseFeatures.boardFiltering ? 24 : 16) -
              layout.toolbarWidth,
          ) < 2,
        );
      }
      assert.equal(await search.inputValue(), "first");
      assert.equal(await search.evaluate((node) => node === document.activeElement), true);
    }
    assert.equal(await panel.getByRole("button", { name: "New change" }).locator("svg").count(), 1);
    await page.close();
  });
});

test("Change header keeps title Copy and stage above scrolling native metadata", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    assert.equal(await panel.locator(".detail .view-header .field-group > div").count(), 0);
    assert.equal(await panel.locator(".detail .detail-metadata > .field-group > div").count(), 2);
    assert.equal(await panel.getByRole("textbox", { name: "Add label", exact: true }).count(), 1);
    const layout = await panel.locator(".detail").evaluate((detail) => {
      const title = detail.querySelector("h1");
      const group = detail.querySelector(".detail-name-group");
      const copy = detail.querySelector('[aria-label="Copy change name"]');
      const badge = detail.querySelector(".stage-label");
      const first = detail.querySelector(".metadata-editor");
      const toolbar = detail.querySelector(".detail-toolbar");
      return {
        grouped: group.contains(title) && group.contains(copy),
        stageRight: badge.getBoundingClientRect().left >= group.getBoundingClientRect().right - 1,
        metadataBelow: first.getBoundingClientRect().top >= title.getBoundingClientRect().bottom,
        metadataBeforeTabs: !!(
          first.compareDocumentPosition(toolbar) & Node.DOCUMENT_POSITION_FOLLOWING
        ),
        footerVisible:
          detail.querySelector(".detail-footer").getBoundingClientRect().bottom <= innerHeight,
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    assert.deepEqual(layout, {
      grouped: true,
      stageRight: true,
      metadataBelow: true,
      metadataBeforeTabs: true,
      footerVisible: true,
      overflow: false,
    });
    assert.equal(await panel.locator(".detail .stage-label").innerText(), "In progress");
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).inputValue(),
      "Read the proposal",
    );
    await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).press("Escape");
    assert.equal(await page.evaluate(() => __requests.some((r) => r.path === "/metadata")), false);
  });
});
test("circled quickstart help is available only on the board", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const help = panel.getByRole("button", { name: "OpenSpec quickstart" });
    await help.waitFor();
    assert.equal(await help.getAttribute("title"), "OpenSpec quickstart");
    await help.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => __requests.some((r) => r.path === "open-url"));
    await panel.getByRole("button", { name: "first-change" }).click();
    assert.equal(
      await panel
        .locator(".detail-toolbar")
        .getByRole("button", { name: "OpenSpec quickstart" })
        .count(),
      0,
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await help.click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "open-url").length === 2);
    assert.deepEqual(
      await page.evaluate(() => __requests.filter((r) => r.path === "open-url").map((r) => r.body)),
      [
        { url: "https://openspec.dev/docs/quickstart" },
        { url: "https://openspec.dev/docs/quickstart" },
      ],
    );
    assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 1);
    await page.evaluate(() => __failOpenUrl());
    await help.click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message === "Cannot open quickstart"),
    );
    await page.evaluate(() => __directory(null));
    await panel.getByText("Select an OpenChamber project or worktree", { exact: false }).waitFor();
    await help.click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "open-url").length === 4);
    await page.evaluate(() => {
      __failNextListing();
      __directory("/tmp/fixture-project");
    });
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Cannot check listing")),
    );
    await help.focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(() => __requests.filter((r) => r.path === "open-url").length === 5);
    assert.equal(
      await panel.locator("html").evaluate((node) => node.scrollWidth <= node.clientWidth),
      true,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "compose").length),
      0,
    );
    await page.close();
  });
});

test("long change titles and completed-card actions remain reachable at sidebar width", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const name = "a-deliberately-long-disposable-change-name-that-wraps-in-the-detail-header";
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate((next) => {
      __rename("first-change", next);
      __edit("done");
    }, name);
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: name });
    await card.getByRole("button", { name: "Archive", exact: true }).waitFor();
    assert.equal(await card.getByRole("button", { name: "More", exact: true }).isVisible(), true);
    for (const label of ["Archive", "Run Archive in"]) {
      const box = await card.getByRole("button", { name: label, exact: true }).boundingBox();
      assert.ok(box && box.x >= 0 && box.x + box.width <= 320, `${label} fits the sidebar`);
    }
    await card.getByRole("button", { name, exact: true }).click();
    await panel.getByRole("heading", { name, level: 1 }).waitFor();
    for (const label of ["Delete change"]) {
      const box = await panel
        .locator(".detail .view-utilities")
        .getByRole("button", { name: label })
        .boundingBox();
      assert.ok(box && box.x >= 0 && box.x + box.width <= 320, `${label} fits the detail`);
    }
    assert.equal(
      await panel.locator("html").evaluate((node) => node.scrollWidth <= node.clientWidth),
      true,
    );
    await page.close();
  });
});

test("delete confirmation stays visible and width-stable while the request is pending", async () => {
  await withPanel(async (browser, url) => {
    for (const width of [320, 1076]) {
      const page = await browser.newPage({ viewport: { width, height: 700 } });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change" }).click();
      const toolbarDelete = panel.getByRole("button", { name: "Delete change" });
      assert.equal(await toolbarDelete.innerText(), "");
      assert.equal(await toolbarDelete.locator("svg").count(), 1);
      await panel
        .locator(".detail .view-utilities")
        .getByRole("button", { name: "Delete change" })
        .click();
      const dialog = panel.getByRole("dialog", { name: /Delete first-change/ });
      const confirm = dialog.getByRole("button", { name: "Delete", exact: true });
      assert.equal(await dialog.getByRole("button", { name: "Cancel", exact: true }).count(), 1);
      assert.equal(await confirm.locator("svg:visible").count(), 1);
      const before = await confirm.boundingBox();
      assert.equal(before.height, 28);
      await page.evaluate(() => __holdDelete());
      await confirm.click();
      await confirm.locator(".oc-sdk-spinner-ring").waitFor();
      assert.equal(await dialog.getByText("Deleting change…").count(), 0);
      assert.equal(await confirm.isVisible(), true);
      assert.equal(await confirm.isDisabled(), true);
      assert.equal(await confirm.getAttribute("aria-busy"), "true");
      assert.equal(await confirm.locator("svg:visible").count(), 0);
      assert.ok(Math.abs((await confirm.boundingBox()).width - before.width) < 1);
      await page.waitForFunction(() => __requests.some((item) => item.path === "/delete"));
      await confirm.evaluate((button) => button.click());
      await page.keyboard.press("Escape");
      assert.equal(await dialog.isVisible(), true);
      assert.equal(
        await page.evaluate(
          () => __requests.filter((request) => request.path === "/delete").length,
        ),
        1,
      );
      await page.evaluate(() => __releaseDelete());
      await panel.getByRole("heading", { name: "Planning 0" }).waitFor();
      await page.close();
    }
  });
});

test("delete requires confirmation and invalidates it when context changes", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    const dialog = panel.getByRole("dialog", { name: /Delete first-change/ });
    await dialog.waitFor();
    assert.match(await dialog.innerText(), /permanent.*planning folder/i);
    assert.match(await dialog.innerText(), /implementation.*main spec/i);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      0,
    );
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.equal(
      await panel
        .locator(".detail .view-utilities")
        .getByRole("button", { name: "Delete change" })
        .evaluate((node) => node === document.activeElement),
      true,
    );
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    await page.evaluate(() => __directory("/tmp/other-project"));
    await dialog.waitFor({ state: "hidden" });
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      0,
    );
    await page.close();
  });
});

test("confirmed deletion removes one change and returns to a refreshed, searched board", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const search = panel.getByRole("searchbox", { name: "Search changes" });
    await search.fill("first");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => __holdDelete());
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    const dialog = panel.getByRole("dialog", { name: /Delete first-change/ });
    await dialog.getByRole("button", { name: "Delete" }).click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/delete").length === 1);
    assert.equal(await dialog.getByRole("button", { name: "Delete" }).isDisabled(), true);
    assert.equal(
      await dialog.getByRole("button", { name: "Delete" }).locator(".oc-sdk-spinner-ring").count(),
      1,
    );
    await page.keyboard.press("Escape");
    assert.equal(await dialog.isVisible(), true);
    await page.evaluate(() => __releaseDelete());
    await panel.getByRole("heading", { name: "Planning 0" }).waitFor();
    assert.equal(await search.inputValue(), "first");
    assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 0);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    await page.close();
  });
});

for (const [device, pointer, formFactor, touch] of [
  ["absent", undefined, undefined, false],
  ["fine desktop", "fine", "desktop", false],
  ["coarse desktop", "coarse", "desktop", true],
  ["fine phone", "fine", "phone", true],
]) {
  for (const navigation of ["missing-card Back", "Delete"]) {
    test(`board focus after ${navigation} with ${device} device report`, async () => {
      await withPanel(async (browser, url) => {
        const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
        await page.goto(url);
        const panel = page.frameLocator("iframe");
        await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
        if (pointer)
          await page.evaluate(
            ([pointer, formFactor]) => __device(pointer, formFactor),
            [pointer, formFactor],
          );
        const search = panel.getByRole("searchbox", { name: "Search changes" });
        await search.click();
        await search.pressSequentially("change");
        assert.equal(await search.evaluate((node) => node === document.activeElement), true);
        assert.equal(await search.inputValue(), "change");
        await panel.getByRole("button", { name: "first-change", exact: true }).click();
        const deleteChange = panel
          .locator(".detail .view-utilities")
          .getByRole("button", { name: "Delete change" });
        const listings = await page.evaluate(
          () => __requests.filter((r) => r.path === "/changes").length,
        );

        if (navigation === "missing-card Back") {
          await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
          assert.equal(await panel.locator(":focus").getAttribute("class"), "card-main");
          assert.equal(await panel.locator(":focus").innerText(), "first-change");
          await panel.getByRole("button", { name: "first-change", exact: true }).click();
          await page.evaluate(() => __remove("first-change"));
          await panel
            .locator(".detail")
            .getByRole("button", { name: "Refresh", exact: true })
            .click();
          await deleteChange.and(panel.locator(":disabled")).waitFor();
          await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
        } else {
          await deleteChange.click();
          const dialog = panel.getByRole("dialog", { name: /Delete first-change/ });
          await dialog.getByRole("button", { name: "Delete", exact: true }).click();
          await dialog.waitFor({ state: "hidden" });
          assert.deepEqual(
            await page.evaluate(() =>
              __requests.filter((r) => r.path === "/delete").map((r) => r.body),
            ),
            [
              {
                directory,
                root,
                planning: "fixture-planning",
                expectedRoot: root,
                expectedPlanning: "fixture-planning",
                change: "first-change",
              },
            ],
          );
        }
        assert.equal(
          await panel.locator(":focus").getAttribute("aria-label"),
          touch ? "Project and specs" : "Search changes",
          `${navigation} focus target`,
        );
        assert.equal(await search.inputValue(), "change");
        assert.equal(
          await panel.getByRole("button", { name: "first-change", exact: true }).count(),
          0,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
          listings + 1,
        );
        await page.close();
      });
    });
  }
}

test("confirmed deletion invalidates old actions while its next listing is held or fails", async () => {
  await withPanel(async (browser, url) => {
    for (const mode of ["held", "failed"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change" }).click();
      await panel
        .locator(".detail .view-utilities")
        .getByRole("button", { name: "Delete change" })
        .click();
      await page.evaluate(
        (next) => (next === "held" ? __holdListing() : __failNextListing()),
        mode,
      );
      await panel.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
      await page.waitForFunction(() => __requests.some((item) => item.path === "/delete"));
      await panel.locator(".detail:visible").waitFor({ state: "detached" });
      assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 0);
      assert.equal(
        await page.evaluate(() => __requests.filter((item) => item.path === "compose").length),
        0,
      );
      if (mode === "held") {
        await page.evaluate(() => __releaseListing());
        await panel.getByRole("button", { name: "Refresh", exact: true }).waitFor();
      } else
        await page.waitForFunction(() =>
          __requests.some(
            (r) => r.path === "toast" && r.body.message.includes("Cannot check listing"),
          ),
        );
      assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 0);
      await page.close();
    }
  });
});

test("pre-removal summary cannot restore a deleted card, but a new listing can show recreation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => __holdSummaries());
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((item) => item.path === "/summaries").length >= 2,
    );
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    await page.evaluate(() => __holdListing());
    await panel.getByRole("dialog").getByRole("button", { name: "Delete", exact: true }).click();
    await panel.locator(".detail:visible").waitFor({ state: "detached" });
    await page.evaluate(() => __releaseSummaries());
    assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 0);
    await page.evaluate(() => {
      __recreate("first-change");
      __releaseListing();
    });
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await panel.getByLabel("Search changes").fill("Recreated goal");
    assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 1);
    await page.close();
  });
});

test("late document data cannot reopen a deleted change", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __holdProposal());
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "/document"));
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    await panel
      .getByRole("dialog", { name: /Delete first-change/ })
      .getByRole("button", { name: "Delete" })
      .click();
    await panel.getByRole("heading", { name: "Planning 0" }).waitFor();
    await page.evaluate(() => __releaseFile());
    assert.equal(await panel.locator(".detail:visible").count(), 0);
    assert.equal(await panel.getByText("First version of proposal").count(), 0);
    await page.close();
  });
});

test("unknown deletion checks original listing, without retrying the mutation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => __unknownDelete());
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    await panel
      .getByRole("dialog", { name: /Delete first-change/ })
      .getByRole("button", { name: "Delete" })
      .click();
    await panel.getByRole("heading", { name: "Planning 0" }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    assert.ok(
      await page.evaluate(
        () =>
          __requests.filter((r) => r.path === "/changes" && r.body.expectedRoot === root).length >=
          1,
      ),
    );
    await page.close();
  });
});

test("an unconfirmed deletion remains non-repeatable until a fresh confirmation", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => {
      __keepOnUnknownDelete();
      __failNextListing();
    });
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    const dialog = panel.getByRole("dialog", { name: /Delete first-change/ });
    await dialog.getByRole("button", { name: "Delete" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /outcome is unresolved/.test(r.body.message)),
    );
    assert.equal(await dialog.getByRole("button", { name: "Delete" }).count(), 0);
    assert.equal(await dialog.getByRole("button", { name: "Cancel" }).isDisabled(), true);
    await page.keyboard.press("Escape");
    assert.equal(await dialog.isVisible(), true);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    await dialog.getByRole("button", { name: "Retry read" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /change is still listed/.test(r.body.message)),
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    await dialog.getByRole("button", { name: "Close" }).click();
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    assert.equal(await dialog.getByRole("button", { name: "Delete" }).count(), 1);
    await page.close();
  });
});

test("unresolved deletion after a context switch requires original-root read on return", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => {
      __keepOnUnknownDelete();
      __failNextListing();
    });
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    const dialog = panel.getByRole("dialog", { name: /Delete first-change/ });
    await dialog.getByRole("button", { name: "Delete" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /outcome is unresolved/.test(r.body.message)),
    );
    await page.evaluate(() => __directory("/tmp/other-project"));
    await panel.getByRole("heading", { name: "other-project" }).waitFor();
    await page.evaluate(() => __directory(directory));
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    assert.equal(await dialog.getByRole("button", { name: "Delete" }).count(), 0);
    await dialog.getByRole("button", { name: "Retry read" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /change is still listed/.test(r.body.message)),
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    await dialog.getByRole("button", { name: "Close" }).click();
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    assert.equal(await dialog.getByRole("button", { name: "Delete" }).count(), 1);
    await page.close();
  });
});

test("a malformed delete success reconciles by listing rather than claiming success", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => __malformedDelete());
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    await panel
      .getByRole("dialog", { name: /Delete first-change/ })
      .getByRole("button", { name: "Delete" })
      .click();
    await panel.getByRole("heading", { name: "Planning 0" }).waitFor();
    assert.ok(
      await page.evaluate(() =>
        __requests.some((r) => r.path === "/changes" && r.body.expectedRoot === root),
      ),
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    await page.close();
  });
});

test("a context switch during uncertain deletion reconciles the original root only", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => {
      __device("coarse");
      __holdDelete();
      __unknownDelete();
    });
    await panel
      .locator(".detail .view-utilities")
      .getByRole("button", { name: "Delete change" })
      .click();
    await panel
      .getByRole("dialog", { name: /Delete first-change/ })
      .getByRole("button", { name: "Delete" })
      .click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "/delete"));
    await page.evaluate(() => __directory("/tmp/other-project"));
    await panel.getByRole("heading", { name: "other-project" }).waitFor();
    const search = panel.getByRole("searchbox", { name: "Search changes" });
    await search.fill("retained");
    const listings = await page.evaluate(
      () =>
        __requests.filter((r) => r.path === "/changes" && r.body.directory === directory).length,
    );
    await page.evaluate(() => __releaseDelete());
    await page.waitForFunction(() =>
      __requests.some(
        (r) =>
          r.path === "/changes" &&
          r.body.directory === "/tmp/fixture-project" &&
          r.body.expectedRoot === root,
      ),
    );
    await page.waitForFunction(
      (count) =>
        __requests.filter((r) => r.path === "/changes" && r.body.directory === directory).length >
        count,
      listings,
    );
    await panel.locator("html").evaluate(() => new Promise(requestAnimationFrame));
    assert.equal(await search.evaluate((node) => document.activeElement === node), true);
    assert.equal(await search.inputValue(), "retained");
    assert.equal(await panel.getByRole("heading", { name: "No project selected" }).count(), 0);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/delete").length),
      1,
    );
    await page.close();
  });
});

test("completed board and detail independently prepare Verify and Archive without changing stage", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 900, height: 700 }, hasTouch: true });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __edit("new text"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "Archive", exact: true }).waitFor();
    assert.deepEqual(await card.locator(".card-actions .workflow-main:visible").allTextContents(), [
      "Archive",
    ]);
    assert.equal(
      await card.getByRole("button", { name: "Archive", exact: true }).getAttribute("data-variant"),
      "default",
    );
    assert.equal(
      await card.getByRole("button", { name: "More", exact: true }).getAttribute("data-variant"),
      "secondary",
    );
    const colours = await card.locator(".card-actions").evaluate((row) => {
      const primary = row.querySelector('[data-variant="default"]');
      const secondary = row.querySelector('[data-variant="secondary"]');
      return {
        primary: getComputedStyle(primary).backgroundColor,
        secondary: getComputedStyle(secondary).backgroundColor,
      };
    });
    assert.equal(colours.secondary, "rgb(32, 38, 42)");
    assert.notEqual(colours.primary, colours.secondary);
    await card.getByRole("button", { name: "Archive", exact: true }).click();
    await page.waitForFunction(() => __draft().includes("openspec-archive-change"));
    assert.match(
      await page.evaluate(() => __draft()),
      /^Use your skill tool to load and invoke the openspec-archive-change skill for OpenSpec change "first-change"\./,
    );
    assert.doesNotMatch(await page.evaluate(() => __draft()), /\/tmp\/fixture-project/);
    assert.equal(await card.getByRole("button", { name: "More", exact: true }).isEnabled(), true);
    assert.equal(await panel.getByRole("heading", { name: "Complete 1" }).count(), 1);
    await card.getByRole("button", { name: "first-change" }).click();
    await page.setViewportSize({ width: 320, height: 700 });
    assert.equal(
      await panel
        .locator(".detail-footer")
        .getByRole("button", { name: "Archive", exact: true })
        .getAttribute("data-variant"),
      "default",
    );
    assert.equal(
      await panel
        .locator(".detail-footer")
        .getByRole("button", { name: "More", exact: true })
        .getAttribute("data-variant"),
      "secondary",
    );
    assert.equal(
      await panel
        .locator(".detail-footer")
        .getByRole("button", { name: "More", exact: true })
        .evaluate((button) => getComputedStyle(button).backgroundColor),
      colours.secondary,
    );
    assert.equal(
      await panel
        .locator(".detail-heading-actions")
        .getByRole("button", { name: "Refresh" })
        .getAttribute("data-variant"),
      "ghost",
    );
    await panel
      .locator(".detail-footer")
      .getByRole("button", { name: "More", exact: true })
      .click();
    await popover.getByRole("menuitem", { name: "Verify in current chat", exact: true }).click();
    await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
    assert.match(
      await page.evaluate(() => __draft()),
      /^Use your skill tool to load and invoke the openspec-verify-change skill for OpenSpec change "first-change"\./,
    );
    assert.equal(
      await panel.getByRole("button", { name: "Archive", exact: true }).isEnabled(),
      true,
    );
    await panel.getByRole("button", { name: "Archive", exact: true }).click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "compose").length === 3);
    assert.deepEqual(
      await page.evaluate(() =>
        __requests.filter((r) => ["prompt", "start-session", "/archive"].includes(r.path)),
      ),
      [],
    );
    assert.equal(await panel.locator(".stage-label").innerText(), "Complete");
    await page.close();
  });
});

test("a refreshed incomplete summary removes Archive from an already open detail", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __edit("complete proposal"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("heading", { name: "Complete 1" }).waitFor();
    await page.evaluate(() => {
      __unedit();
      __holdSummaries();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() => __requests.filter((r) => r.path === "/summaries").length >= 3);
    await panel.getByRole("button", { name: "first-change" }).click();
    assert.equal(await panel.locator(".stage-label").innerText(), "Complete");
    await page.evaluate(() => __releaseSummaries());
    await panel.locator(".stage h2", { hasText: "In progress 1" }).waitFor({ state: "attached" });
    await panel.locator(".stage-label").getByText("In progress").waitFor();
    assert.equal(
      await panel
        .locator(".detail-footer button:visible")
        .allInnerTexts()
        .then((labels) => labels.includes("archive")),
      false,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "compose").length),
      0,
    );
    await page.close();
  });
});

test("readiness-only summary changes update focused tab names without losing focus", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => {
      __proposalStatus("ready");
      __holdSummaries();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((item) => item.path === "/summaries").length >= 2,
    );
    await panel.getByRole("button", { name: "first-change" }).click();
    const proposal = panel.getByRole("tab", { name: /Proposal · Written/ });
    await proposal.focus();
    // Proposal completion queues Specs reads, so every fixture read must start before sampling.
    await page.waitForFunction(() => {
      const reads = __requests.filter((item) => ["/tasks", "/document"].includes(item.path));
      return (
        reads.length === 5 &&
        reads.some((item) => item.path === "/tasks" && item.body.change === "first-change") &&
        [
          ["proposal", "proposal.md"],
          ["specs", "specs/1.md"],
          ["specs", "specs/2.md"],
          ["specs", "specs/3.md"],
        ].every(([artifactId, selector]) =>
          reads.some(
            (item) =>
              item.path === "/document" &&
              item.body.change === "first-change" &&
              item.body.artifactId === artifactId &&
              item.body.selector === selector,
          ),
        )
      );
    });
    const before = await page.evaluate(
      () => __requests.filter((item) => ["/tasks", "/document"].includes(item.path)).length,
    );
    await page.evaluate(() => __releaseSummaries());
    const updated = panel.getByRole("tab", { name: /Proposal · Ready to write/ });
    await updated.waitFor({ timeout: 5000 });
    assert.equal(await updated.evaluate((node) => document.activeElement === node), true);
    assert.equal(await updated.getAttribute("aria-selected"), "true");
    assert.equal(
      await page.evaluate(
        () => __requests.filter((item) => ["/tasks", "/document"].includes(item.path)).length,
      ),
      before,
    );
    await page.close();
  });
});

test("refresh does not overlap and reports partial failure without clearing retained cards", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __holdListing());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((item) => item.path === "/changes").length === 2,
    );
    assert.equal(
      await panel.getByRole("button", { name: "Refresh", exact: true }).isDisabled(),
      true,
    );
    assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 1);
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/changes").length),
      2,
    );
    await page.evaluate(() => {
      __releaseListing();
      __failSummary();
    });
    await panel.getByText(/first-change is stale/).waitFor();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByText(/first-change is stale/).waitFor({ state: "hidden" });
    await page.evaluate(() => __remove("first-change"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).waitFor({ state: "detached" });
    await page.close();
  });
});

test("refresh swaps its icon for an in-button spinner without moving itself or the tally", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.waitFor();
    assert.equal(await card.locator(".card-phase-progress").getAttribute("data-phase"), "tasks");
    assert.equal(
      await card.locator(".card-phase-progress .oc-sdk-progress-label").isVisible(),
      true,
    );
    assert.equal(
      await card.getByRole("progressbar", { name: "1 of 2 tasks complete", exact: true }).count(),
      1,
    );
    for (const width of [320, 1076]) {
      await page.setViewportSize({ width, height: 700 });
      const refresh = panel.getByRole("button", { name: "Refresh", exact: true });
      const tally = panel.locator(".board-tally");
      const before = { button: await refresh.boundingBox(), tally: await tally.boundingBox() };
      assert.equal(await refresh.locator("svg:visible").count(), 1);
      await page.evaluate(() => __holdListing());
      const listed = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await refresh.click();
      await refresh.locator(".oc-sdk-spinner-ring").waitFor();
      await page.waitForFunction(
        (n) => __requests.filter((r) => r.path === "/changes").length > n,
        listed,
      );
      assert.equal(await refresh.getAttribute("aria-busy"), "true");
      assert.equal(await refresh.locator("svg:visible").count(), 0);
      assert.equal(await refresh.isDisabled(), true);
      assert.equal(await panel.locator(".refresh-indicator").count(), 0);
      const during = { button: await refresh.boundingBox(), tally: await tally.boundingBox() };
      assert.ok(Math.abs(during.button.width - before.button.width) < 1);
      assert.ok(Math.abs(during.button.x - before.button.x) < 1);
      assert.ok(Math.abs(during.tally.x - before.tally.x) < 1);
      assert.equal(
        await panel.locator("html").evaluate((node) => node.scrollWidth > innerWidth),
        false,
      );
      const requests = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await refresh.evaluate((button) => button.click());
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        requests,
      );
      await page.evaluate(() => __releaseListing());
      await refresh.locator(".oc-sdk-spinner-ring").waitFor({ state: "detached" });
      assert.equal(await refresh.locator("svg:visible").count(), 1);
      assert.ok(Math.abs((await refresh.boundingBox()).width - before.button.width) < 1);
    }
    await page.close();
  });
});

test("refresh button reports context loading and returns to idle after failure", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const refresh = panel.getByRole("button", { name: "Refresh", exact: true });
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => {
      __holdListing();
      __directory("/tmp/other-project");
    });
    await refresh.locator(".oc-sdk-spinner-ring").waitFor();
    await page.evaluate(() => __releaseListing());
    await refresh.locator(".oc-sdk-spinner-ring").waitFor({ state: "detached" });
    await page.evaluate(() => __failNextListing());
    await refresh.click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Cannot check listing")),
    );
    assert.equal(await refresh.isEnabled(), true);
    assert.equal(await refresh.locator("svg:visible").count(), 1);
    await page.close();
  });
});

test("a first-load summary failure names the unreadable change and recovers through Refresh", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url + "?fail-summary");
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && /first-change could not be read/.test(r.body.message),
      ),
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.close();
  });
});

test("retained Refresh handles held per-change failures with native busy disabling and keyboard recovery", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?fail-summary`);
    const panel = page.frameLocator("iframe");
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && r.body.message.includes("first-change could not be read"),
      ),
    );
    const refresh = panel.getByRole("button", { name: "Refresh", exact: true });
    await refresh.focus();
    const original = await refresh.elementHandle();
    await page.evaluate(() => {
      __failSummary();
      __holdSummaries();
    });
    await refresh.press("Enter");
    await page.waitForFunction(
      () => __requests.filter((r) => r.path === "/summaries").length === 2,
    );
    assert.equal(await original.evaluate((n) => n.isConnected), true);
    assert.equal(await refresh.isDisabled(), true);
    await page.evaluate(() => __releaseSummaries());
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    assert.equal(await original.evaluate((n) => n.isConnected), true);
    await refresh.focus();
    assert.equal(await refresh.evaluate((n) => n === document.activeElement), true);
    assert.equal(await panel.getByRole("button", { name: "Retry", exact: true }).count(), 0);
  });
});

test("board native standalone utilities stay compact when errors are reported as toasts", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({
      viewport: { width: 320, height: 700 },
    });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    const before = await panel.locator(".board-shell .view-footer").boundingBox();
    await page.evaluate(() => __failNextListing());
    await panel.getByRole("button", { name: "Refresh" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.kind === "error"),
    );
    assert.deepEqual(await panel.locator(".board-shell .view-footer").boundingBox(), before);
    assert.equal(await panel.getByRole("alert").count(), 0);
    for (const name of ["Settings", "OpenSpec quickstart", "Refresh"]) {
      assert.equal(
        await panel.getByRole("button", { name, exact: true }).getAttribute("data-variant"),
        "ghost",
      );
    }
  });
});

test("confirmed unavailable detail keeps the selection and disables its workflow action", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __unavailable());
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.locator(".detail .workflow-main:disabled").first().waitFor();
    assert.equal(await panel.locator(".detail-content .document-issue:visible").count(), 0);
    assert.equal(
      await panel
        .locator(".detail .view-actions .workflow-main:visible")
        .evaluateAll((nodes) => nodes.every((node) => node.disabled)),
      true,
    );
    assert.equal(
      await panel
        .locator(".detail .view-utilities")
        .getByRole("button", { name: "Delete change" })
        .isDisabled(),
      true,
    );
    assert.equal(await panel.locator(".detail h1").innerText(), "first-change");
    await panel.getByRole("button", { name: "Back to changes" }).click();
    assert.equal(
      await panel
        .locator(".change-card")
        .filter({ hasText: "first-change" })
        .getByRole("button", { name: "More", exact: true })
        .isDisabled(),
      true,
    );
    assert.equal(
      await panel
        .locator(".change-card")
        .filter({ hasText: "first-change" })
        .getByRole("button", { name: "Apply", exact: true })
        .isDisabled(),
      true,
    );
    assert.equal(
      await panel
        .locator(".change-card")
        .filter({ hasText: "first-change" })
        .getByRole("button", { name: "Explore", exact: true })
        .count(),
      0,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((request) => request.path === "compose").length),
      0,
    );
    await page.close();
  });
});

test("failed document recovers through Refresh; a custom task owner remains a document", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => {
      __custom();
      __failDocument();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Retry this document")),
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByText("First version of proposal").waitFor();
    await panel.getByRole("tab", { name: /checklist · Written/ }).click();
    await panel.getByText("Content of checklist.md").waitFor();
    await panel.getByRole("tab", { name: "Tasks 2", exact: true }).click();
    assert.equal(await panel.locator(".readiness-note:visible").count(), 0);
    await panel.getByText("1.1 CLI description").waitFor();
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter(
            (item) => item.path === "/document" && item.body.selector === "tasks.md",
          ).length,
      ),
      0,
    );
    await page.close();
  });
});

test("zero-count Tasks tab does not claim implementation completion", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "second-change" }).click();
    await panel.getByRole("tab", { name: /Tasks · Written 0/ }).click();
    await panel.getByText("No tasks tracked yet.").waitFor();
    assert.equal(await panel.locator(".stage-label").innerText(), "Ready");
    await page.close();
  });
});

test("long custom tabs scroll within a 320 px panel without hiding fallback Tasks", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __longArtifact());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("heading", { name: "Planning 2" }).waitFor();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    assert.deepEqual(await card.locator(".card-actions .workflow-main:visible").allTextContents(), [
      "Propose",
    ]);
    assert.equal(await card.getByRole("button", { name: "More", exact: true }).isVisible(), true);
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel
      .locator(".detail-footer")
      .getByRole("button", { name: "More", exact: true })
      .click();
    await popover.getByRole("menuitem", { name: "Explore in current chat", exact: true }).waitFor();
    await popover.getByRole("menu").press("Escape");
    const custom = panel.getByRole("tab", {
      name: /long-artifact-name-that-must-wrap-at-sidebar-width/,
    });
    await custom.waitFor();
    assert.equal(await panel.getByRole("tab", { name: "Tasks 2" }).count(), 1);
    assert.equal(
      await panel.locator("html").evaluate((node) => node.scrollWidth > innerWidth),
      false,
    );
    assert.equal(
      await panel
        .locator(".detail .oc-sdk-tabs")
        .evaluate((node) => node.scrollWidth > node.clientWidth),
      true,
    );
    await custom.focus();
    await custom.press("End");
    assert.equal(
      await panel.getByRole("tab", { name: "Tasks 2" }).getAttribute("aria-selected"),
      "true",
    );
    assert.equal(
      await panel.getByRole("tab", { name: "Tasks 2" }).evaluate((n) => {
        const tab = n.getBoundingClientRect();
        const track = n.closest(".oc-sdk-tabs").getBoundingClientRect();
        return tab.left >= track.left && tab.right <= track.right + 1;
      }),
      true,
    );
    await page.evaluate(() => __fontSize("20px"));
    await custom.focus();
    await custom.press("End");
    assert.equal(await panel.locator("html").evaluate((n) => n.scrollWidth <= n.clientWidth), true);
    await page.close();
  });
});

test("custom artefacts with delimiter characters keep their document identities distinct", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __collidingLabels());
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() => __completed.filter((p) => p === "/summaries").length >= 2);
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /specs:a · Written/ }).waitFor({ timeout: 5000 });
    await panel.getByRole("tab", { name: /specs:a · Written/ }).click();
    await panel.getByText("Content of b", { exact: true }).waitFor();
    await panel.getByRole("tab", { name: /Specs · Written/ }).click();
    await panel.locator(".detail-content details summary").first().click();
    await panel.getByText("Content of a:b", { exact: true }).waitFor();
    assert.deepEqual(
      await page.evaluate(() =>
        __requests
          .filter((request) => request.path === "/document")
          .map((request) => [request.body.artifactId, request.body.selector]),
      ),
      [
        ["specs", "a:b"],
        ["specs:a", "b"],
      ],
    );
    await page.close();
  });
});

test("failed Specs reads identify their file and retain sibling content until explicit Refresh", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __failSpec2());
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByRole("tab", { name: /^Specs/ }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && r.body.message.includes("Second file unavailable"),
      ),
    );
    assert.equal(await panel.locator("summary").filter({ hasText: "specs/2.md" }).count(), 1);
    await panel.locator("summary").filter({ hasText: "specs/1.md" }).click();
    await panel.getByText("Content of specs/1.md", { exact: true }).waitFor();
    const before = await page.evaluate(
      () => __requests.filter((r) => r.path === "/document").length,
    );
    await page.evaluate(() => __theme("light"));
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/document").length),
      before,
    );
    assert.equal(await panel.getByRole("button", { name: "Retry document" }).count(), 0);
    await panel.getByRole("button", { name: "Refresh" }).click();
    await page.waitForFunction(
      (n) => __requests.filter((r) => r.path === "/document").length >= n + 4,
      before,
    );
    await panel.locator("summary").filter({ hasText: "specs/2.md" }).click();
    await panel.getByText("Content of specs/2.md", { exact: true }).waitFor();
  });
});
test("collapsed Specs completion never moves an expanded sibling's reading position", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 500 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.evaluate(() => {
      __longSpec();
      __holdFiles();
    });
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /Specs/ }).click();
    await page.waitForFunction(
      () =>
        __requests.filter((item) => item.path === "/document" && item.body.artifactId === "specs")
          .length === 3,
    );
    await page.evaluate(() => __releaseFile());
    const first = panel.locator("details").filter({ hasText: "specs/1.md" });
    await first.locator("summary").click();
    await first
      .locator(".document-content")
      .getByText(/Long document line/)
      .first()
      .waitFor();
    const content = panel.locator(".detail-content");
    await content.evaluate((node) => (node.scrollTop = 200));
    const before = await content.evaluate((node) => node.scrollTop);
    assert.ok(before >= 190);
    await page.evaluate(() => __releaseFile());
    await panel
      .locator("details")
      .filter({ hasText: "specs/2.md" })
      .getByText("Content of specs/2.md")
      .waitFor({ state: "attached" });
    assert.equal(await content.evaluate((node) => node.scrollTop), before);
    assert.equal(await first.getAttribute("open"), "");
    await page.close();
  });
});

test("approved Change order and uncapped long Goal keep fixed bars and unloaded tab switches reachable", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({
        viewport: { width: 360, height: 640 },
        hasTouch,
      });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      const goal = "Several hundred characters of an uncapped goal. ".repeat(24);
      await page.evaluate((goal) => {
        __goal("first-change", goal);
        __areas("first-change", ["literal label"]);
        __document(
          "proposal.md",
          "# Start\n\n" + "Document paragraph.\n\n".repeat(80) + "\n\nEnd of proposal",
        );
        __holdFiles();
      }, goal);
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      await panel.getByText("End of proposal", { exact: true }).waitFor();
      const input = panel.getByRole("textbox", { name: "Goal", exact: true });
      assert.equal(await input.inputValue(), goal);
      const geometry = await panel.locator(".detail").evaluate((detail) => {
        const title = detail.querySelector(".detail-title-row");
        const metadata = detail.querySelector(".detail-metadata");
        const fields = metadata.querySelectorAll(":scope > .field-group > div");
        const scroll = detail.querySelector(".detail-content");
        const tabs = detail.querySelector(".detail-toolbar");
        const panel = detail.querySelector('[role="tabpanel"]');
        const footer = detail.querySelector(".detail-footer");
        return {
          order:
            title.getBoundingClientRect().bottom <= fields[0].getBoundingClientRect().top &&
            fields[0].getBoundingClientRect().bottom <= fields[1].getBoundingClientRect().top &&
            fields[1].getBoundingClientRect().bottom <= tabs.getBoundingClientRect().top &&
            tabs.getBoundingClientRect().bottom <= panel.getBoundingClientRect().top,
          initial: scroll.scrollTop,
          goalHeight: fields[0].querySelector("textarea").clientHeight,
          goalScrollHeight: fields[0].querySelector("textarea").scrollHeight,
          fieldGap:
            fields[1].getBoundingClientRect().top - fields[0].getBoundingClientRect().bottom,
          tabsGap: tabs.getBoundingClientRect().top - fields[1].getBoundingClientRect().bottom,
          footerVisible:
            footer.getBoundingClientRect().bottom <= innerHeight &&
            footer.getBoundingClientRect().top > 0,
          tablistOutside: !panel.contains(detail.querySelector('[role="tablist"]')),
          positions: [title, fields[0], fields[1], tabs, panel].map((n) => ({
            top: n.getBoundingClientRect().top,
            bottom: n.getBoundingClientRect().bottom,
          })),
        };
      });
      assert.equal(geometry.order, true, JSON.stringify(geometry));
      assert.equal(geometry.initial, 0);
      assert.ok(geometry.goalHeight > 80);
      assert.ok(geometry.goalScrollHeight <= geometry.goalHeight + 2, "no nested Goal scroll cap");
      assert.equal(geometry.footerVisible, true);
      assert.equal(geometry.tablistOutside, true);
      assert.ok(Math.abs(geometry.fieldGap - 8) < 0.01);
      assert.ok(Math.abs(geometry.tabsGap - 16) < 0.01);
      await input.focus();
      assert.equal(await input.inputValue(), goal);
      await input.press("Escape");
      await panel.locator(".detail-content").evaluate((node) => {
        node.scrollTop = node.scrollHeight / 2;
      });
      await panel.getByRole("tab", { name: /^Specs/ }).click();
      await panel
        .getByText("Loading document…", { exact: true })
        .first()
        .waitFor({ state: "attached" });
      const sticky = async () =>
        panel.locator(".detail-content").evaluate((scroll) => {
          const tabs = scroll.querySelector(".detail-toolbar");
          const file = scroll.querySelector('[role="tabpanel"]');
          const active = scroll.querySelector('[role="tab"][aria-selected="true"]');
          return {
            flush:
              Math.abs(tabs.getBoundingClientRect().top - scroll.getBoundingClientRect().top) < 1,
            fileStart:
              Math.abs(file.getBoundingClientRect().top - tabs.getBoundingClientRect().bottom) < 1,
            links:
              active.getAttribute("aria-controls") === file.id &&
              file.getAttribute("aria-labelledby") === active.id,
          };
        });
      assert.deepEqual(await sticky(), {
        flush: true,
        fileStart: true,
        links: true,
      });
      await panel.locator("summary").filter({ hasText: "specs/1.md" }).click();
      await panel.getByText("Loading document…", { exact: true }).first().waitFor();
      await page.evaluate(() => __releaseFile());
      await panel.getByText("Content of specs/1.md", { exact: true }).waitFor();
      assert.deepEqual(await sticky(), {
        flush: true,
        fileStart: true,
        links: true,
      });
      const scroll = await panel.locator(".detail-content").evaluate((n) => n.scrollTop);
      await page.evaluate(() => __theme("light"));
      assert.equal(await panel.locator(".detail-content").evaluate((n) => n.scrollTop), scroll);
      await panel.getByRole("tab", { name: /^Proposal/ }).click();
      assert.deepEqual(await sticky(), { flush: true, fileStart: true, links: true });
      await panel.locator(".detail-content").evaluate((n) => {
        n.scrollTop = n.scrollHeight;
      });
      assert.equal(
        await panel.getByText("End of proposal", { exact: true }).evaluate((n) => {
          const r = n.getBoundingClientRect();
          return (
            r.top >= document.querySelector(".detail-toolbar").getBoundingClientRect().bottom &&
            r.bottom <= document.querySelector(".detail-footer").getBoundingClientRect().top
          );
        }),
        true,
      );
      assert.equal(
        await panel.locator("html").evaluate((n) => n.scrollWidth <= n.clientWidth),
        true,
      );
      await panel.getByRole("tab", { name: /^Tasks/ }).click();
      await panel.getByRole("button", { name: "Back to changes" }).click();
      await panel.getByRole("button", { name: "second-change", exact: true }).click();
      assert.equal(
        await panel.locator(".detail-content").evaluate((n) => n.scrollTop),
        0,
        "change switch resets",
      );
      await page.close();
    }
  });
});

test("Planning detail explores the same goal through More before Propose", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await page.evaluate(() => __readiness("pending"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("heading", { name: "Planning 2" }).waitFor();
    await panel.getByRole("button", { name: "first-change" }).click();
    const footer = panel.locator(".detail-footer");
    assert.deepEqual(await footer.locator(".workflow-main:visible").allTextContents(), ["Propose"]);
    await footer.getByRole("button", { name: "More", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Explore in current chat", exact: true }).click();
    await page.waitForFunction(() => __draft().includes("openspec-explore"));
    assert.match(await page.evaluate(() => __draft()), /Read the proposal/);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "compose").length),
      1,
    );
    await page.close();
  });
});

test("detail refresh keeps its selection and replaces content without leaving the reader", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 1076, height: 700 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("searchbox", { name: "Search changes" }).fill("first");
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByText("First version of proposal").waitFor();
    await page.evaluate(() => {
      __edit("Edited after detail refresh");
      __holdListing();
    });
    const refresh = panel.locator(".detail").getByRole("button", { name: "Refresh", exact: true });
    const before = await refresh.boundingBox();
    await refresh.click();
    await refresh.locator(".oc-sdk-spinner-ring").waitFor();
    assert.ok(Math.abs((await refresh.boundingBox()).width - before.width) < 1);
    assert.equal(await refresh.isDisabled(), true);
    await page.evaluate(() => __releaseListing());
    await panel.getByText("Edited after detail refresh").waitFor();
    assert.equal(
      await panel.getByRole("tab", { name: /Proposal/ }).getAttribute("aria-selected"),
      "true",
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    assert.equal(
      await panel.getByRole("searchbox", { name: "Search changes" }).inputValue(),
      "first",
    );
    await page.close();
  });
});

test("detail refresh reports listing failures and retries in place", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => __failNextListing());
    await panel.locator(".detail").getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Cannot check listing")),
    );
    await panel.locator(".detail").getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Cannot check listing")),
    );
    await panel.getByRole("heading", { name: "first-change" }).waitFor();
    await page.close();
  });
});

test("detail refresh recovers a selected summary failure and a removed tab", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("tab", { name: /Specs/ }).click();
    await page.evaluate(() => __failSummary());
    const detail = panel.locator(".detail");
    await detail.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && /Read failed|could not be read/.test(r.body.message),
      ),
    );
    await page.evaluate(() => __custom());
    await detail.getByRole("button", { name: "Refresh", exact: true }).click();
    await detail.getByRole("tab", { name: /checklist/ }).waitFor();
    assert.equal(
      await detail.getByRole("tab", { name: /Proposal/ }).getAttribute("aria-selected"),
      "true",
    );
    assert.equal(await detail.getByRole("tab", { name: /Specs/ }).count(), 0);
    await page.close();
  });
});

test("detail refresh marks a removed change unavailable and ignores old context completions", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.evaluate(() => {
      __device("coarse");
      __remove("first-change");
    });
    await panel.locator(".detail").getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.locator(".detail .workflow-main:disabled").first().waitFor();
    await panel
      .locator(".detail")
      .getByRole("button", { name: "Refresh", exact: true })
      .locator(".oc-sdk-spinner-ring")
      .waitFor({ state: "detached" });
    assert.equal(await panel.locator(".detail .view-actions button:enabled").count(), 0);
    assert.equal(await panel.getByRole("button", { name: "Delete change" }).isDisabled(), true);
    assert.equal(
      await panel
        .locator(".detail")
        .getByRole("button", { name: "Refresh", exact: true })
        .isEnabled(),
      true,
    );
    await page.evaluate(() => {
      __holdListing();
      __directory("/tmp/other-project");
    });
    await panel.getByRole("button", { name: "Back to changes" }).waitFor({ state: "hidden" });
    const search = panel.getByRole("searchbox", { name: "Search changes" });
    await search.fill("retained");
    await page.evaluate(() => __releaseListing());
    await panel.getByRole("heading", { name: "other-project" }).waitFor();
    assert.equal(await search.evaluate((node) => document.activeElement === node), true);
    assert.equal(await search.inputValue(), "retained");
    assert.equal(await panel.locator(".detail").isVisible(), false);
    assert.equal(await panel.locator(".board-shell").getByText("first-change").count(), 0);
    await page.close();
  });
});

test("theme precedes first paint and detail fills narrow and expanded widths", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
    await page.goto(url + "?hold-ready");
    await page.waitForFunction(() => !!window.__releaseReady);
    const frame = page.frameLocator("iframe");
    assert.equal(
      await frame.locator("#root").evaluate((node) => getComputedStyle(node).visibility),
      "hidden",
    );
    assert.equal(
      await frame.locator("html").evaluate((node) => getComputedStyle(node).backgroundColor),
      "rgba(0, 0, 0, 0)",
    );
    await page.evaluate(() => __releaseReady());
    const card = frame.locator(".change-card").first();
    await card.waitFor({ state: "visible" });
    assert.equal(
      await card.evaluate((node) => getComputedStyle(node).backgroundColor),
      "rgb(29, 34, 38)",
    );
    await card.evaluate((node) => {
      window.__themeCard = node;
    });
    await frame.getByRole("button", { name: "first-change" }).click();
    const narrow = await frame.locator(".detail").evaluate((node) => ({
      width: node.getBoundingClientRect().width,
      available: document.querySelector("#root").getBoundingClientRect().width,
      border: getComputedStyle(node).borderLeftWidth,
      overflow: document.documentElement.scrollWidth > innerWidth,
    }));
    assert.equal(narrow.width, narrow.available);
    assert.equal(narrow.border, "0px");
    assert.equal(narrow.overflow, false);
    assert.equal(
      await frame
        .locator(".artifact-tabs button")
        .first()
        .evaluate((node) => parseFloat(getComputedStyle(node).fontSize)),
      11.375,
    );
    await page.evaluate(() => __theme("light"));
    await page.waitForFunction(() => {
      const root = document.querySelector("iframe").contentDocument.documentElement;
      const style = getComputedStyle(root);
      return (
        root.dataset.ocTheme === "light" &&
        style.getPropertyValue("--oc-elevated").trim() === "#f5f7f8" &&
        style.backgroundColor === "rgb(255, 255, 255)"
      );
    });
    assert.equal(
      await frame.locator("html").evaluate((node) => getComputedStyle(node).backgroundColor),
      "rgb(255, 255, 255)",
    );
    assert.equal(
      await frame.locator(".detail").evaluate((node) => getComputedStyle(node).color),
      "rgb(22, 22, 22)",
    );
    // WebKit can retain inherited styles in display:none subtrees until they become visible.
    await frame.getByRole("button", { name: "Back to changes", exact: true }).click();
    await card.waitFor({ state: "visible" });
    assert.equal(await card.evaluate((node) => node === window.__themeCard), true);
    assert.equal(
      await frame
        .locator(".change-card")
        .first()
        .evaluate((node) => getComputedStyle(node).backgroundColor),
      "rgb(245, 247, 248)",
    );
    await frame.getByRole("button", { name: "first-change", exact: true }).click();
    await page.setViewportSize({ width: 1076, height: 720 });
    assert.equal(
      await frame.locator(".detail").evaluate((node) => node.getBoundingClientRect().width),
      await frame.locator("#root").evaluate((node) => node.getBoundingClientRect().width),
    );
    await page.close();
  });
});

test("known creation rejection retains an editable draft with only Cancel and Create", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    const name = "  known-rejected  ";
    const goal = "  Retain the exact draft\nincluding whitespace  ";
    await panel.getByLabel("Change name", { exact: true }).fill(name);
    await panel.getByRole("dialog").getByLabel("Goal").fill(goal);
    const reads = await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length);
    await page.evaluate(() => __createReply("known-error", false));
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message === "Known rejection"),
    );
    assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
      "Cancel",
      "Create",
    ]);
    assert.equal(await panel.getByLabel("Change name", { exact: true }).inputValue(), name);
    assert.equal(await panel.getByRole("dialog").getByLabel("Goal").inputValue(), goal);
    assert.equal(await panel.getByLabel("Change name", { exact: true }).isEnabled(), true);
    assert.equal(await panel.getByRole("dialog").getByLabel("Goal").isEnabled(), true);
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
      true,
    );
    assert.deepEqual(
      await page.evaluate(() => __requests.filter((r) => r.path === "toast").at(-1).body),
      { kind: "error", message: "Known rejection", persistent: true },
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      reads,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
      1,
    );
    await page.close();
  });
});

test("uncertain name-only creation checks its original context and stays editable without inspection", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).waitFor();
    await page.evaluate(() => __unknownCreate());
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("observed-change");
    await panel.getByRole("dialog").getByLabel("Goal").fill(" \n\t ");
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /matching change.*exists/.test(r.body.message)),
    );
    assert.equal(await panel.getByLabel("Change name", { exact: true }).isEnabled(), true);
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
      true,
    );
    assert.equal(await panel.getByRole("dialog").getByLabel("Goal").inputValue(), " \n\t ");
    assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
      "Cancel",
      "Create",
    ]);
    assert.equal(await panel.locator(".detail").isVisible(), false);
    const toast = await page.evaluate(
      () => __requests.filter((r) => r.path === "toast").at(-1).body,
    );
    assert.match(toast.message, /Write outcome unknown/);
    assert.match(toast.message, /not confirmed/);
    assert.equal(toast.persistent, true);
    assert.equal(toast.kind, "error");
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/create").length),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/changes").length),
      2,
    );
    assert.deepEqual(
      await page.evaluate(
        () => __requests.find((item) => item.path === "/changes" && item.body.expectedRoot).body,
      ),
      { directory, expectedRoot: root, expectedPlanning: "fixture-planning" },
    );
    await page.close();
  });
});

test("malformed creation replies check once and return to editing without another write", async () => {
  await withPanel(async (browser, url) => {
    for (const reply of ["invalid-json", "null", "bad-success", "bad-error"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await page.evaluate((value) => __createReply(value), reply);
      await panel.getByRole("button", { name: "New change" }).click();
      await panel.getByLabel("Change name", { exact: true }).fill(`created-${reply}`);
      await panel.getByRole("dialog").getByLabel("Goal").fill("Retain uncertain write");
      await panel.getByRole("button", { name: "Create", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && /matching change.*exists/.test(r.body.message),
        ),
      );
      assert.equal(
        await panel.getByRole("button", { name: "Create", exact: true }).isDisabled(),
        false,
      );
      assert.equal(await panel.getByRole("dialog").getByLabel("Goal").isEnabled(), true);
      assert.equal(
        await panel.getByRole("dialog").getByLabel("Goal").inputValue(),
        "Retain uncertain write",
      );
      assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
        "Cancel",
        "Create",
      ]);
      assert.equal(
        await page.evaluate(
          () => __requests.filter((request) => request.path === "/create").length,
        ),
        1,
      );
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter((request) => request.path === "/changes" && request.body.expectedRoot)
              .length,
        ),
        1,
      );
      await page.close();
    }
  });
});

test("failed creation reconciliation returns to editing and permits an explicit corrected retry", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("uncertain-change");
    await panel.getByRole("dialog").getByLabel("Goal").fill("Retain the draft");
    await page.evaluate(() => {
      __createReply("null");
      __failNextListing();
    });
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /could not be checked/.test(r.body.message)),
    );
    assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
      "Cancel",
      "Create",
    ]);
    const toast = await page.evaluate(
      () => __requests.filter((r) => r.path === "toast").at(-1).body,
    );
    assert.match(toast.message, /outcome is unknown/i);
    assert.match(toast.message, /Inspect.*before.*attempt/i);
    assert.equal(toast.persistent, true);
    await panel.getByRole("button", { name: "Cancel", exact: true }).click();
    await panel.getByRole("button", { name: "New change" }).click();
    assert.equal(
      await panel.getByLabel("Change name", { exact: true }).inputValue(),
      "uncertain-change",
    );
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isDisabled(),
      false,
    );
    assert.equal(
      await panel.getByRole("dialog").getByLabel("Goal").inputValue(),
      "Retain the draft",
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((request) => request.path === "/create").length),
      1,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes" && r.body.expectedRoot).length,
      ),
      1,
    );
    await panel.getByLabel("Change name", { exact: true }).fill("corrected-change");
    await page.evaluate(() => __createReply("success"));
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await panel.getByRole("button", { name: "corrected-change" }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
      2,
    );
    await page.close();
  });
});

test("duplicate creation preserves the original error and existing change without recovery controls", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("first-change");
    await panel.getByRole("dialog").getByLabel("Goal").fill("Do not overwrite the existing goal");
    await page.evaluate(() => __createReply("duplicate", false));
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /already exists/.test(r.body.message)),
    );
    const toast = await page.evaluate(
      () => __requests.filter((r) => r.path === "toast").at(-1).body,
    );
    assert.match(toast.message, /Change 'first-change' already exists/);
    assert.match(toast.message, /not confirmed/);
    assert.match(toast.message, /matching change.*exists/);
    assert.equal(toast.kind, "error");
    assert.equal(toast.persistent, true);
    assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
      "Cancel",
      "Create",
    ]);
    assert.equal(await panel.getByLabel("Change name", { exact: true }).isEnabled(), true);
    assert.equal(await panel.getByRole("dialog").getByLabel("Goal").isEnabled(), true);
    assert.equal(
      await panel.getByLabel("Change name", { exact: true }).inputValue(),
      "first-change",
    );
    assert.equal(
      await panel.getByRole("dialog").getByLabel("Goal").inputValue(),
      "Do not overwrite the existing goal",
    );
    assert.equal(await panel.locator(".detail").isVisible(), false);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
      1,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes" && r.body.expectedRoot).length,
      ),
      1,
    );
    await panel.getByRole("button", { name: "Cancel", exact: true }).click();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByText("Read the proposal", { exact: true }).waitFor();
    assert.equal(await panel.getByText("Do not overwrite the existing goal").count(), 0);
    await page.close();
  });
});

test("creation no-match reconciliation permits only explicit resubmission and known rejection stays editable", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("not-created");
    await panel.getByRole("dialog").getByLabel("Goal").fill("A retained draft");
    await page.evaluate(() => __createReply("invalid-json", false));
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && /no matching change was found/.test(r.body.message),
      ),
    );
    assert.equal(
      await panel.getByRole("dialog").getByLabel("Goal").inputValue(),
      "A retained draft",
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((request) => request.path === "/create").length),
      1,
    );
    await page.evaluate(() => __createReply("success"));
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await panel.getByRole("button", { name: "not-created" }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((request) => request.path === "/create").length),
      2,
    );
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("known-rejected");
    await panel.getByRole("dialog").getByLabel("Goal").fill("Retain on rejection");
    await page.evaluate(() => __createReply("known-error", false));
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Known rejection")),
    );
    assert.equal(
      await panel.getByRole("dialog").getByLabel("Goal").inputValue(),
      "Retain on rejection",
    );
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
      true,
    );
    await page.close();
  });
});

test("unsupported launcher uses the persistent error toast and retains its editable draft without reconciliation or retry", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("launcher-rejected");
    const goal = "private-goal\nprivate-token & > file";
    await panel.getByRole("dialog").getByLabel("Goal").fill(goal);
    const reads = await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length);
    await page.evaluate(() => __createReply("unsupported-launcher", false));
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /CLI_UNSUPPORTED_LAUNCHER/.test(r.body.message)),
    );
    const toast = await page.evaluate(
      () => __requests.filter((r) => r.path === "toast").at(-1).body,
    );
    assert.equal(toast.kind, "error");
    assert.equal(toast.persistent, true);
    assert.match(toast.message, /not started/);
    assert.match(toast.message, /standard npm launcher or standalone OpenSpec/);
    assert.match(toast.message, /single-line Goal/);
    assert.match(toast.message, /Settings > About.*GitHub > Issues/);
    assert.doesNotMatch(toast.message, /private-|launcher-rejected/);
    assert.equal(await panel.getByRole("dialog").getByLabel("Goal").inputValue(), goal);
    assert.equal(
      await panel.getByLabel("Change name", { exact: true }).inputValue(),
      "launcher-rejected",
    );
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
      true,
    );
    assert.equal(await panel.getByRole("button", { name: /Retry read|Inspect change/ }).count(), 0);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
      reads,
    );
    await page.close();
  });
});

test("uncertain creation settles without inspection while board summaries are pending", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url + "?hold-summary");
    const panel = page.frameLocator("iframe");
    const create = panel.getByRole("button", { name: "New change" });
    await create.waitFor();
    await create.click();
    await panel.getByLabel("Change name", { exact: true }).fill("observed-while-loading");
    await panel.getByRole("dialog").getByLabel("Goal").fill("Confirm a pending write");
    await page.evaluate(() => __unknownCreate());
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.kind === "error"),
    );
    assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
      "Cancel",
      "Create",
    ]);
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
      true,
    );
    await page.evaluate(() => __releaseSummaries());
    await panel.getByRole("button", { name: "Cancel", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    assert.equal(await panel.locator(".detail").isVisible(), false);
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/create").length),
      1,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/changes").length),
      2,
    );
    await page.close();
  });
});

test("uncertain name-only creation checks its original project after the selected project changes", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("observed-after-switch");
    await page.evaluate(() => {
      __unknownCreate();
      __holdCreate();
    });
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() => __requests.some((item) => item.path === "/create"));
    await page.evaluate(() => __directory("/tmp/other-project"));
    await panel.getByRole("heading", { name: "other-project" }).waitFor();
    await page.evaluate(() => __releaseCreate());
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && /Return to \/tmp\/fixture-project/.test(r.body.message),
      ),
    );
    await page.waitForFunction(() =>
      __requests.some((item) => item.path === "/changes" && item.body.expectedRoot),
    );
    assert.deepEqual(
      await page.evaluate(() =>
        __requests.filter((item) => item.path === "/changes" && item.body.expectedRoot),
      ),
      [
        {
          path: "/changes",
          body: { directory, expectedRoot: root, expectedPlanning: "fixture-planning" },
        },
      ],
    );
    assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
      "Cancel",
      "Create",
    ]);
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isDisabled(),
      true,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/create").length),
      1,
    );
    await panel.getByRole("button", { name: "Cancel", exact: true }).click();
    await panel.getByRole("button", { name: "New change" }).click();
    assert.equal(await panel.getByLabel("Change name", { exact: true }).inputValue(), "");
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
      true,
    );
    await page.close();
  });
});

for (const dismissal of ["Cancel", "Escape"]) {
  test(`failed creation retains the exact draft after ${dismissal} and reports each explicit retry`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "New change" }).click();
      const name = "  first-change  ";
      const goal = "  A retained draft\nwith whitespace  ";
      await panel.getByLabel("Change name", { exact: true }).fill(name);
      await panel.getByRole("dialog").getByLabel("Goal").fill(goal);
      await page.evaluate(() => __createReply("duplicate", false));
      await panel.getByRole("button", { name: "Create", exact: true }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && r.body.kind === "error"),
      );
      assert.equal(
        await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
        true,
      );
      if (dismissal === "Cancel") {
        await panel.getByRole("button", { name: "Cancel", exact: true }).click();
      } else await panel.getByRole("dialog").press("Escape");
      await panel.getByRole("dialog").waitFor({ state: "hidden" });
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await panel.getByRole("button", { name: "New change" }).click();
      assert.equal(await panel.getByLabel("Change name", { exact: true }).inputValue(), name);
      assert.equal(await panel.getByRole("dialog").getByLabel("Goal").inputValue(), goal);
      assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
        "Cancel",
        "Create",
      ]);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        reads,
      );
      await panel.getByRole("button", { name: "Create", exact: true }).click();
      await page.waitForFunction(() => __requests.filter((r) => r.path === "toast").length === 2);
      const errors = await page.evaluate(() => __requests.filter((r) => r.path === "toast"));
      assert.deepEqual(errors[0].body, errors[1].body);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
        2,
      );
      await panel.getByLabel("Change name", { exact: true }).fill("edited-retry");
      await panel.getByRole("dialog").getByLabel("Goal").fill("Edited goal");
      await page.evaluate(() => __createReply("success"));
      await panel.getByRole("button", { name: "Create", exact: true }).click();
      await panel.getByRole("button", { name: "edited-retry" }).waitFor();
      assert.equal(await panel.getByRole("dialog").isVisible(), false);
      assert.deepEqual(
        await page.evaluate(() => __requests.filter((r) => r.path === "/create").at(-1).body),
        {
          directory,
          root,
          planning: "fixture-planning",
          expectedRoot: root,
          expectedPlanning: "fixture-planning",
          name: "edited-retry",
          goal: "Edited goal",
        },
      );
      await page.close();
    });
  });
}

test("creation and internal checking stay single-flight across pending dismissal", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await panel.getByRole("button", { name: "New change" }).click();
    await panel.getByLabel("Change name", { exact: true }).fill("pending-change");
    await page.evaluate(() => {
      __unknownCreate();
      __holdCreate();
      __holdListing();
    });
    await panel.getByRole("button", { name: "Create", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "/create"));
    for (const phase of ["creation", "checking"]) {
      assert.equal(
        await panel.getByRole("button", { name: "Create", exact: true }).isDisabled(),
        true,
      );
      assert.equal(await panel.getByLabel("Change name", { exact: true }).isDisabled(), true);
      assert.equal(await panel.getByRole("dialog").getByLabel("Goal").isDisabled(), true);
      await panel
        .getByRole("dialog")
        .locator("form")
        .evaluate((form) =>
          form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
        );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
        1,
      );
      await panel.getByRole("dialog").press("Escape");
      await panel.getByRole("dialog").waitFor({ state: "hidden" });
      await panel.getByRole("button", { name: "New change" }).click();
      assert.equal(
        await panel.getByLabel("Change name", { exact: true }).inputValue(),
        "pending-change",
      );
      if (phase === "creation") {
        await page.evaluate(() => __releaseCreate());
        await page.waitForFunction(() =>
          __requests.some((r) => r.path === "/changes" && r.body.expectedRoot),
        );
      }
    }
    await panel.getByRole("button", { name: "Cancel", exact: true }).click();
    await page.evaluate(() => __releaseListing());
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.kind === "error"),
    );
    assert.equal(await panel.getByRole("dialog").isVisible(), false);
    await panel.getByRole("button", { name: "New change" }).click();
    assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
      "Cancel",
      "Create",
    ]);
    assert.equal(
      await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
      true,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes" && r.body.expectedRoot).length,
      ),
      1,
    );
    await page.close();
  });
});

for (const replacement of ["root", "planning"]) {
  test(`uncertain creation stays bound to its original ${replacement} after refresh`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change" }).waitFor();
      await panel.getByRole("button", { name: "New change" }).click();
      await panel.getByLabel("Change name", { exact: true }).fill("original-context");
      await page.evaluate(() => {
        __unknownCreate();
        __holdCreate();
      });
      await panel.getByRole("button", { name: "Create", exact: true }).click();
      await page.waitForFunction(() => __requests.some((r) => r.path === "/create"));
      await panel.getByRole("button", { name: "Cancel", exact: true }).click();
      await page.evaluate((value) => {
        if (value === "root") __root("/tmp/replacement-root");
        else __planning("replacement-planning");
      }, replacement);
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.getByRole("button", { name: "first-change" }).waitFor();
      await panel.getByRole("button", { name: "New change" }).click();
      await page.evaluate(() => __releaseCreate());
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /Return to/.test(r.body.message)),
      );
      assert.deepEqual(
        await page.evaluate(() =>
          __requests.filter((r) => r.path === "/changes" && r.body.expectedRoot),
        ),
        [
          {
            path: "/changes",
            body: { directory, expectedRoot: root, expectedPlanning: "fixture-planning" },
          },
        ],
      );
      assert.deepEqual(await panel.getByRole("dialog").getByRole("button").allTextContents(), [
        "Cancel",
        "Create",
      ]);
      assert.equal(
        await panel.getByRole("button", { name: "Create", exact: true }).isDisabled(),
        true,
      );
      assert.equal(await panel.locator(".detail").isVisible(), false);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/create").length),
        1,
      );
      await panel.getByRole("button", { name: "Cancel", exact: true }).click();
      await panel.getByRole("button", { name: "New change" }).click();
      assert.equal(await panel.getByLabel("Change name", { exact: true }).inputValue(), "");
      assert.equal(
        await panel.getByRole("button", { name: "Create", exact: true }).isEnabled(),
        true,
      );
      await page.close();
    });
  });
}

test("old reads cannot reopen detail after Back or project replacement", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await page.evaluate(() => __holdProposal());
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await page.evaluate(() => __directory("/tmp/other-project"));
    await panel.getByRole("heading", { name: "other-project" }).waitFor();
    await page.evaluate(() => __releaseFile());
    assert.equal(await panel.locator(".detail:visible").count(), 0);
    assert.equal(await panel.getByRole("button", { name: "first-change" }).count(), 0);
    await page.close();
  });
});

test("Tasks and documents independently invalidate a replaced root before later reads", async () => {
  await withPanel(async (browser, url) => {
    for (const route of ["/tasks", "/document"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change" }).waitFor();
      await page.evaluate((path) => {
        __holdListing();
        __root("/tmp/new-canonical-root");
        __rootErrorOn(path);
      }, route);
      await panel.getByRole("button", { name: "first-change" }).click();
      await page.waitForFunction((path) => __completed.includes(path), route);
      await page.waitForFunction(
        () => __requests.filter((item) => item.path === "/changes").length >= 2,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((item) => item.path === "/changes").length),
        2,
      );
      assert.equal(await panel.locator(".detail:visible").count(), 0);
      await page.evaluate(() => __releaseListing());
      await panel.getByRole("button", { name: "first-change" }).waitFor();
      await page.close();
    }
  });
});

test("reopening a cached unavailable Tasks read disables an empty scaffold", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.evaluate(() => {
      __clearTasks();
      __holdTasks();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() => __requests.some((item) => item.path === "/tasks"));
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await page.evaluate(() => {
      __unavailableOnRelease();
      __releaseFile();
    });
    await page.waitForFunction(() => __completed.includes("/tasks"));
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.locator(".detail .workflow-main:disabled").first().waitFor();
    assert.equal(
      await panel
        .locator(".detail .view-utilities")
        .getByRole("button", { name: "Delete change" })
        .isDisabled(),
      true,
    );
    assert.equal(
      await panel.locator(".detail .view-actions button:visible").first().isDisabled(),
      true,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/tasks").length),
      1,
    );
    await page.close();
  });
});

test("cached unavailable Proposal stops later document groups on reopening", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await page.evaluate(() => {
      __design();
      __holdProposal();
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change" }).click();
    await page.waitForFunction(() =>
      __requests.some((item) => item.path === "/document" && item.body.artifactId === "proposal"),
    );
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await page.evaluate(() => {
      __unavailableOnRelease();
      __releaseFile();
    });
    await page.waitForFunction(() => __completed.includes("/document"));
    await panel.getByRole("button", { name: "first-change" }).click();
    await panel.locator(".detail .workflow-main:disabled").first().waitFor();
    assert.equal(
      await page.evaluate(
        () =>
          __requests.filter((item) => item.path === "/document" && item.body.artifactId === "specs")
            .length,
      ),
      0,
    );
    await page.close();
  });
});

test("search keeps its caret across refresh and same-stage cards stay ordered", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    const search = panel.getByLabel("Search changes");
    await search.fill("change");
    await search.evaluate((input) => input.setSelectionRange(2, 2));
    await page.evaluate(() => __addSameStage());
    await panel
      .getByRole("button", { name: "Refresh", exact: true })
      .evaluate((button) => button.click());
    await panel.getByRole("button", { name: "alpha-change" }).waitFor();
    assert.equal(await search.inputValue(), "change");
    assert.equal(await search.evaluate((input) => input.selectionStart), 2);
    assert.equal(await search.evaluate((input) => document.activeElement === input), true);
    assert.deepEqual(
      await panel
        .locator(".stage")
        .filter({ hasText: "In progress" })
        .locator(".card-title-text")
        .allTextContents(),
      ["alpha-change", "first-change"],
    );
    await page.close();
  });
});

test("Back restores the board scroll and theme updates preserve detail navigation focus", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 320, height: 300 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await panel.getByRole("button", { name: "first-change" }).scrollIntoViewIfNeeded();
    const scroll = await panel.locator(".board-body").evaluate((node) => node.scrollTop);
    assert.ok(scroll > 0);
    await panel.getByRole("button", { name: "first-change" }).click();
    const tasks = panel.getByRole("tab", { name: /Tasks · Written/ });
    await tasks.focus();
    await page.evaluate(() => __theme("light"));
    assert.equal(await tasks.evaluate((button) => document.activeElement === button), true);
    await panel.getByRole("button", { name: "Back to changes" }).click();
    await panel.getByRole("button", { name: "first-change" }).waitFor();
    await panel
      .locator("html")
      .evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve())));
    assert.equal(await panel.locator(".board-body").evaluate((node) => node.scrollTop), scroll);
    await page.close();
  });
});

test("shared bars keep utilities and actions outside the scrolling board and detail", async (t) => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({ viewport: { width: 390, height: 600 } });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    assert.equal(await panel.locator(".board-shell .view-footer").count(), 1);
    assert.deepEqual(
      await panel
        .locator(".board-shell .view-utilities button")
        .evaluateAll((buttons) =>
          buttons.map((button) => button.getAttribute("aria-label") || button.textContent),
        ),
      ["Settings", "OpenSpec quickstart", "Refresh"],
    );
    assert.deepEqual(await panel.locator(".board-shell .view-actions button").allTextContents(), [
      "Archive all",
      "New change",
    ]);
    await t.test(
      "disabled Board filtering has no control in the shared bars",
      {
        skip: releaseFeatures.boardFiltering && "Board filtering is enabled",
      },
      async () => {
        assert.equal(await panel.getByRole("button", { name: "Filter", exact: true }).count(), 0);
      },
    );
    assert.equal(await panel.locator('[role="menu"]').count(), 0);
    assert.equal(
      await panel
        .getByRole("button", { name: "Archive all", exact: true })
        .getAttribute("aria-label"),
      "Archive all",
    );
    assert.equal(
      await panel
        .getByRole("button", { name: "Archive all", exact: true })
        .evaluate((node) => getComputedStyle(node.querySelector("span")).display),
      "none",
    );
    for (const selector of [".board-shell", ".project-page"]) {
      if (selector === ".project-page") {
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await panel.getByRole("textbox", { name: "Planning root", exact: true }).waitFor();
      }
      assert.deepEqual(
        await panel.locator(`${selector} .view-footer`).evaluate((footer) => {
          const row = footer.firstElementChild.getBoundingClientRect();
          const box = footer.getBoundingClientRect();
          return [row.top - box.top, box.bottom - row.bottom];
        }),
        [12, 12],
      );
    }
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    assert.equal(await panel.locator(".detail .view-utilities .detail-delete").count(), 1);
    await panel.getByRole("button", { name: "Delete change", exact: true }).click();
    await panel.getByRole("dialog").waitFor();
    await panel.getByRole("button", { name: "Cancel", exact: true }).click();
    for (const selector of [".detail .view-footer"]) {
      assert.deepEqual(
        await panel.locator(selector).evaluate((footer) => {
          const row = footer.firstElementChild.getBoundingClientRect();
          const box = footer.getBoundingClientRect();
          return [row.top - box.top, box.bottom - row.bottom];
        }),
        [12, 12],
      );
    }
    await page.close();
  });
});

test("collapse storage restores sections and label search never writes saved state", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    assert.equal(
      await panel.getByRole("button", { name: "In progress 1", exact: true }).count(),
      1,
    );
    await panel.getByRole("button", { name: "In progress 1", exact: true }).click();
    assert.equal(
      await panel.getByRole("button", { name: "first-change", exact: true }).isVisible(),
      false,
    );
    const storageReads = await page.evaluate(
      () => __requests.filter((item) => item.path === "storage" && item.body.op === "get").length,
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(
      () => __completed.filter((path) => path === "/summaries").length >= 2,
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((item) => item.path === "storage" && item.body.op === "get").length,
      ),
      storageReads,
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).waitFor();
    assert.equal(
      await panel
        .getByRole("button", { name: "In progress 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await page.evaluate(() => __areas("first-change", ["billing"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel
      .locator(".change-card .affected-areas")
      .filter({ hasText: "billing" })
      .waitFor({ state: "attached" });
    const writes = await page.evaluate(
      () => __requests.filter((item) => item.path === "storage" && item.body.op === "set").length,
    );
    await panel.getByRole("searchbox").fill("billing");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("searchbox").fill("");
    assert.equal(
      await panel
        .getByRole("button", { name: "In progress 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    assert.equal(
      await page.evaluate(
        () => __requests.filter((item) => item.path === "storage" && item.body.op === "set").length,
      ),
      writes,
    );
    await page.reload();
    await panel.getByRole("button", { name: "In progress 1", exact: true }).waitFor();
    assert.equal(
      await panel
        .getByRole("button", { name: "In progress 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await panel.getByRole("button", { name: "Expand all", exact: true }).click();
    assert.equal(
      await panel
        .getByRole("button", { name: "Archived 0", exact: true })
        .getAttribute("aria-expanded"),
      "true",
    );
    await panel.getByRole("button", { name: "Collapse all", exact: true }).click();
    assert.equal(
      await panel
        .getByRole("button", { name: "Ready 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    assert.equal(
      await page.evaluate(() =>
        __requests
          .filter((item) => item.path === "storage")
          .every((item) => item.body.key.length <= 128),
      ),
      true,
    );
    await page.evaluate(() => __directory("/other"));
    await panel.getByRole("button", { name: "Ready 0", exact: true }).waitFor();
    assert.equal(
      await panel
        .getByRole("button", { name: "Ready 0", exact: true })
        .getAttribute("aria-expanded"),
      "true",
    );
    await page.evaluate(() => __directory("/tmp/fixture-project"));
    await panel.getByRole("button", { name: "Ready 1", exact: true }).waitFor();
    assert.equal(
      await panel
        .getByRole("button", { name: "Ready 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await page.close();
  });
});

test("workflows retain current and new-chat launches with worktrees only for Apply", async () => {
  await withPanel(async (browser, url) => {
    for (const hasTouch of [false, true]) {
      const page = await browser.newPage({ hasTouch });
      await page.goto(`${url}?workflow-links`);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      const card = panel
        .locator(".change-card")
        .filter({ has: panel.getByRole("button", { name: "first-change", exact: true }) });
      await card.waitFor();
      assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Apply"]);
      await card.getByRole("button", { name: "More", exact: true }).click();
      await popover.getByRole("menuitem", { name: "Verify in current chat", exact: true }).click();
      await page.waitForFunction(() => __requests.some((item) => item.path === "session-link"));
      assert.match(await page.evaluate(() => __draft()), /openspec-verify-change/);
      assert.equal(
        await page.evaluate(
          () => __requests.filter((item) => item.path === "start-session").length,
        ),
        0,
      );
      const link = await page.evaluate(
        () => __requests.filter((item) => item.path === "session-link").at(-1).body,
      );
      assert.equal(link.providerId, "openspec-board");
      assert.match(link.id, /^change:v1:[a-f0-9]{16}$/);
      assert.equal(link.data.change, "first-change");
      await card.getByRole("button", { name: "More", exact: true }).click();
      await popover.getByRole("menuitem", { name: "Verify in new chat", exact: true }).click();
      await page.waitForFunction(() => __requests.some((item) => item.path === "start-session"));
      const chat = await page.evaluate(
        () => __requests.filter((item) => item.path === "start-session").at(-1).body,
      );
      assert.equal(chat.providerId, "openspec-board");
      assert.equal(chat.worktree, undefined);
      assert.match(chat.text, /openspec-verify-change/);
      assert.deepEqual(chat.data, link.data);
      await page.evaluate(() =>
        __startResult({
          sessionId: "apply-session",
          directory: "/apply-tree",
          worktree: { name: "first-change", directory: "/apply-tree" },
          sent: "sent",
          linked: true,
        }),
      );
      await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
      await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
      await page.waitForFunction(
        () => __requests.filter((item) => item.path === "start-session").length === 2,
      );
      await card.getByRole("button", { name: "More", exact: true }).waitFor();
      assert.equal(
        await page.evaluate(
          () =>
            __requests.filter((item) => item.path === "start-session").at(-1).body.worktree.name,
        ),
        "first-change",
      );
      await page.waitForFunction(
        () =>
          __requests.some(
            ({ path, body }) => path === "session-unlink" && body.sessionId === "apply-session",
          ),
        null,
        { timeout: 5000 },
      );
      const treeLink = await page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem("fixture-sessions"));
        return {
          origin: saved.find(({ id }) => id === "archive-session").items,
          destination: saved.find(({ id }) => id === "apply-session").items,
          mutations: __requests
            .filter(
              ({ path, body }) =>
                ["session-link", "session-unlink"].includes(path) &&
                body.sessionId === "apply-session",
            )
            .map(({ path, body }) => [path, body.url]),
        };
      });
      assert.equal(treeLink.origin[0].url, link.url);
      assert.equal(treeLink.destination.length, 1);
      const [persisted] = treeLink.destination;
      assert.deepEqual(persisted.data, {
        directory: "/apply-tree",
        root: "/apply-tree/openspec",
        planning: "fixture-worktree-planning",
        change: "first-change",
        collection: "active",
      });
      assert.notEqual(persisted.url, link.url);
      assert.deepEqual(treeLink.mutations, [
        ["session-link", persisted.url],
        ["session-unlink", link.url],
      ]);
      await page.evaluate(() => __proposalStatus("ready"));
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await card.getByRole("button", { name: "Propose", exact: true }).waitFor();
      assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Propose"]);
      await card.getByRole("button", { name: "first-change", exact: true }).click();
      assert.deepEqual(await panel.locator(".detail .workflow-main").allTextContents(), [
        "Propose",
      ]);
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      await page.evaluate(() => {
        __proposalStatus("done");
        __edit("Complete");
      });
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await card.getByRole("button", { name: "Archive", exact: true }).waitFor();
      assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Archive"]);
      await page.evaluate(() => __clearTasks());
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await card.getByRole("button", { name: "Apply", exact: true }).waitFor();
      assert.deepEqual(await card.locator(".workflow-main").allTextContents(), ["Apply"]);
      await card.getByRole("button", { name: "More", exact: true }).click();
      await popover.getByRole("menuitem", { name: "Update in current chat", exact: true }).click();
      await page.waitForFunction(() => __draft().includes("openspec-update-change"));
      assert.match(await page.evaluate(() => __draft()), /Do not implement tasks or edit code/);
      assert.equal(
        await card.getByRole("button", { name: "Apply", exact: true }).getAttribute("data-variant"),
        "default",
      );
      assert.equal(
        await card.getByRole("button", { name: "More", exact: true }).getAttribute("data-variant"),
        "secondary",
      );
      assert.equal(
        await card
          .locator(".workflow-button")
          .first()
          .evaluate((n) => getComputedStyle(n.parentElement.parentElement).gap),
        "6px",
      );
      await card.getByRole("button", { name: "first-change", exact: true }).click();
      const footer = panel.locator(".detail-footer");
      assert.deepEqual(await footer.locator(".workflow-main").allTextContents(), ["Apply"]);
      // The SDK closes an open menu on window resize, and native macOS can dispatch the panel's
      // resize after the following steps have started. Record every panel resize before the
      // first change, so each viewport step waits for its own event and none can be missed.
      await page.evaluate(() => {
        const frame = document.querySelector("iframe").contentWindow;
        window.__panelResizes = [];
        frame.addEventListener("resize", () =>
          window.__panelResizes.push(`${frame.innerWidth}x${frame.innerHeight}`),
        );
      });
      for (const width of [1076, 640, 360]) {
        await page.setViewportSize({ width, height: 700 });
        await page.waitForFunction((size) => __panelResizes.at(-1) === size, `${width}x700`);
        const geometry = await footer.evaluate(async (n) => {
          // A touch page whose emulation was dropped restores it before measuring (see keepTouchEmulation).
          if (
            navigator.maxTouchPoints === 0 &&
            typeof window.__restoreTouchEmulation === "function"
          )
            await window.__restoreTouchEmulation();

          const groups = [...n.querySelectorAll(".workflow-button")];
          return {
            gap: getComputedStyle(groups[0].parentElement.parentElement).gap,
            joined: groups.every((group) => {
              const [main, menu] = group.querySelectorAll("button");
              return (
                Math.abs(main.getBoundingClientRect().right - menu.getBoundingClientRect().left) < 1
              );
            }),
            rows: new Set(
              [...n.querySelectorAll("button")].map((b) => b.getBoundingClientRect().top),
            ).size,
          };
        });
        assert.equal(geometry.gap, "6px");
        assert.equal(geometry.joined, true);
        if (!hasTouch || width > 640) assert.equal(geometry.rows, 1);
        assert.equal(
          await footer
            .locator("button")
            .first()
            .evaluate(async (n) => {
              // A touch page whose emulation was dropped restores it before measuring (see keepTouchEmulation).
              if (
                navigator.maxTouchPoints === 0 &&
                typeof window.__restoreTouchEmulation === "function"
              )
                await window.__restoreTouchEmulation();
              return n.getBoundingClientRect().height;
            }),
          hasTouch ? 44 : 28,
        );
      }
      await page.evaluate(() => __fontSize("20px"));
      await panel.locator('html[style*="font-size: 20px"]').waitFor();
      assert.equal(
        await panel.locator("html").evaluate((n) => n.scrollWidth <= n.clientWidth),
        true,
      );
      const menu = footer.getByRole("button", { name: "Run Apply in", exact: true });
      await menu.focus();
      await menu.press("Enter");
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).waitFor();
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).press("Escape");
      await page.close();
    }
  });
});

test("archived cards isolate failures and open documents without editable or workflow controls", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    await page.evaluate(() =>
      __archived([
        {
          id: "2026-01-01-old",
          completedTasks: 2,
          totalTasks: 2,
          goal: "Old goal",
          affectedAreas: ["legacy"],
        },
      ]),
    );
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).waitFor();
    assert.equal(
      await panel.locator(".board-tally").textContent(),
      "2 changes · 1 of 2 tasks complete",
    );
    assert.equal(
      await panel.getByRole("button", { name: "Archive all", exact: true }).isDisabled(),
      true,
    );
    assert.equal(
      await panel
        .getByRole("button", { name: "Archived 1", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    await panel.getByRole("searchbox").fill("legacy");
    await panel.getByRole("button", { name: "2026-01-01-old", exact: true }).click();
    await panel.getByText("Archived", { exact: true }).waitFor();
    assert.equal(
      await panel.locator(".detail .workflow-main:visible, .detail .metadata-wand:visible").count(),
      0,
    );
    assert.equal(
      await panel.getByRole("button", { name: "Delete change", exact: true }).count(),
      0,
    );
    assert.equal(
      await panel.locator(".detail").getByRole("button", { name: "More", exact: true }).count(),
      0,
    );
    await panel.getByRole("tab", { name: /Tasks/ }).click();
    await panel.getByRole("heading", { name: "Archived tasks.md", exact: true }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/tasks").length),
      0,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await panel.getByRole("searchbox").fill("");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    const detailMore = panel.locator(".detail").getByRole("button", { name: "More", exact: true });
    assert.equal(await detailMore.count(), 1);
    await detailMore.click();
    await popover.getByRole("menuitem", { name: "Update in current chat", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "compose"));
    assert.match(
      await page.evaluate(() => __requests.find((r) => r.path === "compose").body.text),
      /openspec-update-change.*first-change/s,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => __archiveFailure(true));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: /Archived \d/ }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Archived read failed")),
    );
    const reads = await page.evaluate(
      () => __requests.filter((item) => item.path === "/changes").length,
    );
    await page.evaluate(() => __archiveFailure(false));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "2026-01-01-old", exact: true }).waitFor();
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/changes").length),
      reads + 1,
    );
    await page.close();
  });
});

test(
  "project actions supersede the inert footer while retaining lazy specs and isolated errors",
  {
    skip: projectAuthoringDisabled,
  },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("#panel");
      const popover = page.frameLocator("#action-popover");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      assert.equal(
        await panel.getByRole("button", { name: "Project and specs", exact: true }).count(),
        1,
      );
      await panel.getByRole("searchbox").fill("first");
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      await panel.locator(".project-properties").waitFor();
      assert.equal(
        await panel
          .locator(".project-properties")
          .innerText()
          .then((text) => text.includes(root)),
        true,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((item) => item.path === "/spec").length),
        0,
      );
      await panel.locator(".project-specs summary").filter({ hasText: "search" }).click();
      await panel.getByRole("heading", { name: "search", exact: true }).waitFor();
      assert.deepEqual(await panel.locator(".project-page .workflow-main").allTextContents(), [
        "Update config",
        "Generate specs",
      ]);
      const before = await page.evaluate(() => __requests.length);
      await panel.getByRole("button", { name: "Run Update config in", exact: true }).focus();
      await panel.getByRole("button", { name: "Run Update config in", exact: true }).press("Enter");
      await popover.getByRole("menuitem", { name: "New chat", exact: true }).waitFor();
      await popover.getByRole("menuitem", { name: "New worktree", exact: true }).press("Escape");
      assert.equal(await page.evaluate(() => __requests.length), before);
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      assert.equal(await panel.getByRole("searchbox").inputValue(), "first");
      await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
      assert.equal(
        await page.evaluate(
          () => __requests.filter((item) => item.path === "/project/version").length,
        ),
        0,
      );
      await page.evaluate(() => __specFailure());
      await panel.locator(".project-specs summary").filter({ hasText: "users" }).click();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && r.body.message.includes("Spec failed")),
      );
      await panel.getByRole("button", { name: "Retry document", exact: true }).click();
      await panel.getByRole("heading", { name: "users", exact: true }).waitFor();
      const reads = await page.evaluate(
        () => __requests.filter((item) => item.path === "/spec").length,
      );
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(
        (count) => __requests.filter((item) => item.path === "/spec").length > count,
        reads,
      );
      await panel
        .locator(".board-shell .refresh-control button:not(:disabled)")
        .waitFor({ state: "attached" });
      await page.evaluate(() => __specs([]));
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await panel.getByText("No specs yet", { exact: true }).waitFor();
      await page.evaluate(() => __directory("/another"));
      await panel.locator(".project-page").waitFor({ state: "hidden" });
      await page.close();
    });
  },
);

test("metadata edits, chips and generation save canonically without board reloads", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    assert.equal(await panel.getByRole("textbox", { name: "Goal", exact: true }).count(), 1);
    const reads = await page.evaluate(
      () => __requests.filter((item) => item.path === "/changes").length,
    );
    await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).fill("  A new goal  ");
    await panel.getByRole("textbox", { name: "Goal", exact: true }).press("Enter");
    await page.waitForFunction(
      (value) =>
        document
          .querySelector("iframe")
          .contentDocument.querySelector('textarea[aria-label="Goal"]').value === value,
      "A new goal",
    );
    await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).fill("Cancelled");
    await panel.getByRole("textbox", { name: "Goal", exact: true }).press("Escape");
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).inputValue(),
      "A new goal",
    );
    const add = panel.getByRole("textbox", { name: "Add label", exact: true });
    await add.fill("Billing");
    await add.press("Enter");
    await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
    await page.waitForFunction(() =>
      __requests.some((item) => item.path === "/metadata" && item.body.field === "labels"),
    );
    assert.equal(await panel.locator(".detail .metadata-chips").innerText(), "billing ×");
    await page.evaluate(() => {
      __metadataUnknown();
      __generation("Generated canonical goal");
    });
    await panel
      .getByRole("button", { name: "Generate goal with your small model", exact: true })
      .click();
    await page.waitForFunction(
      (value) =>
        document
          .querySelector("iframe")
          .contentDocument.querySelector('textarea[aria-label="Goal"]').value === value,
      "Generated canonical goal",
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/metadata/get").length),
      1,
    );
    await page.evaluate(() => __generation('["frontend","billing"]'));
    await panel
      .getByRole("button", { name: "Generate labels with your small model", exact: true })
      .click();
    await panel.locator(".detail .metadata-chips").filter({ hasText: "frontend" }).waitFor();
    await page.evaluate(() => __generation("bad", "NO_MODEL"));
    await panel
      .getByRole("button", { name: "Generate goal with your small model", exact: true })
      .click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && /Small Model must be set in OpenChamber/.test(r.body.message),
      ),
    );
    await page.evaluate(() => __generation("not json"));
    await panel
      .getByRole("button", { name: "Generate labels with your small model", exact: true })
      .click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && /Invalid generated labels/.test(r.body.message)),
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/changes").length),
      reads,
    );
    await page.close();
  });
});

test("main-panel activity ignores legacy and different-installation identifiers", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      const data = {
        directory,
        root,
        planning: "fixture-planning",
        change: "first-change",
        collection: "active",
      };
      const base = {
        projectId: "origin-project",
        directory,
        parentId: null,
        createdAt: 1,
        updatedAt: 2,
        archivedAt: null,
        worktree: null,
        outcome: null,
      };
      __sessions([
        {
          ...base,
          id: "legacy-chat",
          title: "Legacy",
          activity: "idle",
          outcome: "failed",
          items: [{ id: data.change, data }],
        },
        {
          ...base,
          id: "other-format-chat",
          title: "Other format",
          activity: "waiting-question",
          items: [{ id: trackingId(data, "side-by-side-copy"), data }],
        },
        {
          ...base,
          id: "exact-chat",
          title: "Exact",
          activity: "running",
          items: [{ id: trackingId(data), data }],
        },
      ]);
    });
    const activity = card.getByRole("button", {
      name: /^(Running: Exact|Failed: Legacy|Waiting: Other format)$/,
    });
    await activity.waitFor();
    assert.equal(await activity.getAttribute("aria-label"), "Running: Exact");
    await activity.click();
    await page.waitForFunction(() => __requests.some(({ path }) => path === "open-session"));

    await page.evaluate(() => {
      const sessions = JSON.parse(localStorage.getItem("fixture-sessions"));
      __sessions(sessions.filter(({ id }) => id !== "exact-chat"));
    });
    const track = card.getByRole("button", { name: "Track in this chat", exact: true });
    await track.waitFor();
    assert.equal(await track.isDisabled(), true);
    assert.equal(await activity.count(), 0);
    assert.deepEqual(
      await page.evaluate(() =>
        __requests.filter(({ path }) => path === "open-session").map(({ body }) => body.sessionId),
      ),
      ["exact-chat"],
    );
  });
});

test("session icons use scoped item identity, urgency and latest-session ties without reads", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?workflow-links`);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel
      .locator(".change-card")
      .filter({ hasText: "first-change" })
      .getByRole("button", { name: "Apply", exact: true })
      .click();
    await page.waitForFunction(() => __requests.some((item) => item.path === "session-link"));
    const reads = await page.evaluate(
      () => __requests.filter((item) => item.path === "/changes").length,
    );
    await page.evaluate(() => {
      const item = __requests.find((item) => item.path === "session-link").body;
      __sessions([
        {
          id: "working",
          title: "Working",
          projectId: "origin-project",
          directory: "/tmp/fixture-project",
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "running",
          outcome: null,
          items: [item],
        },
      ]);
    });
    await panel.getByRole("button", { name: "Running: Working", exact: true }).waitFor();
    await page.evaluate(() => {
      const item = __requests.find((item) => item.path === "session-link").body;
      const base = {
        projectId: "origin-project",
        directory: "/tmp/fixture-project",
        parentId: null,
        createdAt: 1,
        archivedAt: null,
        worktree: null,
        outcome: null,
        items: [item],
      };
      __sessions([
        { ...base, id: "working", title: "Working", updatedAt: 5, activity: "running" },
        { ...base, id: "waiting", title: "Waiting", updatedAt: 2, activity: "waiting-question" },
        {
          ...base,
          id: "failed",
          title: "Failed",
          updatedAt: 1,
          activity: "idle",
          outcome: "failed",
        },
      ]);
    });
    await panel.getByRole("button", { name: "Failed: Failed", exact: true }).click();
    await page.waitForFunction(() => __requests.some((item) => item.path === "open-session"));
    assert.equal(
      await page.evaluate(
        () => __requests.filter((item) => item.path === "open-session").at(-1).body.sessionId,
      ),
      "failed",
    );
    await page.evaluate(() => {
      const item = __requests.find((item) => item.path === "session-link").body;
      const base = {
        projectId: "origin-project",
        directory: "/tmp/fixture-project",
        parentId: null,
        createdAt: 1,
        archivedAt: null,
        worktree: null,
        outcome: null,
        items: [item],
      };
      __sessions([
        { ...base, id: "running", title: "Running", updatedAt: 9, activity: "retrying" },
        { ...base, id: "older", title: "Older", updatedAt: 2, activity: "waiting-permission" },
        { ...base, id: "a-waiting", title: "Latest", updatedAt: 3, activity: "waiting-question" },
        { ...base, id: "b-waiting", title: "Other", updatedAt: 3, activity: "waiting-question" },
      ]);
    });
    await panel.getByRole("button", { name: "Waiting: Latest", exact: true }).click();
    await page.waitForFunction(
      () =>
        __requests.filter((item) => item.path === "open-session").at(-1).body.sessionId ===
        "a-waiting",
    );
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    assert.equal(
      await panel
        .locator(".detail-name-group")
        .getByRole("button", { name: "Waiting: Latest", exact: true })
        .getAttribute("title"),
      "Waiting: Latest",
    );
    assert.equal(
      await panel
        .locator(".detail .detail-title-row")
        .evaluate(
          (node) =>
            node.querySelector(".stage-label") !== null &&
            node.querySelector(".detail-name-group .session-activity") !== null,
        ),
      true,
    );
    await page.evaluate(() => {
      const item = __requests.find((item) => item.path === "session-link").body;
      __sessions([
        {
          id: "idle",
          title: "Idle",
          projectId: "origin-project",
          directory: "/tmp/fixture-project",
          createdAt: 1,
          updatedAt: 9,
          archivedAt: null,
          parentId: null,
          worktree: null,
          activity: "idle",
          outcome: "completed",
          items: [item],
        },
      ]);
    });
    await panel
      .getByRole("button", { name: "Waiting: Latest", exact: true })
      .waitFor({ state: "hidden" });
    await page.evaluate(() => __sessions([]));
    await panel
      .getByRole("button", { name: "Failed: Failed", exact: true })
      .waitFor({ state: "hidden" });
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/changes").length),
      reads,
    );
    await page.close();
  });
});

test("settings retain tooltip preference, revert failed telemetry and display commands without mutations", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    assert.equal(await panel.getByRole("dialog", { name: "Settings", exact: true }).count(), 1);
    await panel.getByRole("switch", { name: "Tooltips", exact: true }).uncheck();
    await panel.getByRole("button", { name: "Close settings", exact: true }).press("Escape");
    assert.equal(await panel.locator("[title]").count(), 0);
    await page.waitForFunction(() => __stored()["settings:tooltips"] === false);
    await page.reload();
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel
      .locator('.board-shell button[aria-label="Refresh"][title]')
      .waitFor({ state: "detached" });
    assert.equal(
      await panel.getByRole("button", { name: "Refresh", exact: true }).getAttribute("title"),
      null,
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.locator(".about-alert code").waitFor();
    await page.evaluate(() => __telemetryFailure());
    await panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && r.body.message.includes("Telemetry write failed"),
      ),
    );
    assert.equal(
      await panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true }).isChecked(),
      true,
    );
    for (const command of [
      "openspec install",
      "openspec install 2.1.0",
      "npm install -g @fission-ai/openspec@latest",
      null,
    ]) {
      await panel.getByRole("button", { name: "Close settings", exact: true }).click();
      await page.evaluate((command) => __updateCommand(command), command);
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      await panel
        .locator(".about-alert")
        .filter({ hasText: "OpenSpec CLI update available" })
        .waitFor();
      assert.match(await panel.locator(".about-alert").textContent(), /Latest: 2\.1\.0\./);
      if (command) assert.equal(await panel.locator("dialog code").textContent(), command);
      else {
        assert.equal(await panel.locator(".about-alert code").count(), 0);
        assert.doesNotMatch(await panel.locator(".about-alert").textContent(), /Run/);
      }
      assert.equal(await panel.getByRole("button", { name: "Copy update command" }).count(), 0);
      assert.equal(
        await panel.getByRole("button", { name: "update OpenSpec", exact: true }).count(),
        0,
      );
      assert.equal(
        await panel.getByRole("textbox", { name: "OpenSpec CLI", exact: true }).inputValue(),
        "2.0.0",
      );
    }
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/settings/install").length),
      0,
    );
    await page.close();
  });
});

test("settings command display requires fresh version reads and ignores stale context results", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "Settings" }).click();
    const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
    await dialog.locator(".about-alert code").filter({ hasText: "openspec install" }).waitFor();
    await dialog.getByRole("button", { name: "Close settings" }).click();
    await page.evaluate(() => {
      __holdSettingsReads();
      __updateCommand("new command");
    });
    await panel.getByRole("button", { name: "Settings" }).click();
    await dialog.locator(".about-alert").waitFor({ state: "hidden" });
    assert.equal(await dialog.locator(".about-alert code:visible").count(), 0);
    await page.evaluate(() => {
      __directory("/other-project");
      __settingsValues(true, "9.9.9");
      __updateCommand(null, "current");
    });
    await page.waitForFunction(
      () => __requests.filter((r) => r.path === "/settings/version").length === 3,
    );
    await page.evaluate(() => __releaseSettingsReads());
    assert.equal(await dialog.getByRole("button", { name: "Copy update command" }).count(), 0);
    await dialog.locator(".about-alert").waitFor({ state: "hidden" });
    assert.equal(
      await page.evaluate(() =>
        __requests.some((r) => ["clipboard-write", "/settings/install"].includes(r.path)),
      ),
      false,
    );
  });
});

test("a missing OpenSpec root returns retained Project and Change views to the setup board", async () => {
  await withPanel(async (browser, url) => {
    for (const view of ["project", "change"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await panel
        .getByRole("button", {
          name: view === "project" ? "Project and specs" : "first-change",
          exact: true,
        })
        .click();
      const before = await page.evaluate(
        () => __completed.filter((path) => path === "/changes").length,
      );
      await page.evaluate(() => __noRoot());
      await panel.getByRole("button", { name: "Refresh", exact: true }).click();
      await page.waitForFunction(
        (n) => __completed.filter((path) => path === "/changes").length === n + 1,
        before,
      );
      await panel
        .locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]')
        .waitFor({ state: "attached" });
      assert.equal(await panel.locator(".board-shell").isVisible(), true, view);
      await panel.getByRole("alert").filter({ hasText: "OpenSpec is not set up" }).waitFor();
      assert.equal(
        await panel.getByRole("button", { name: "New change", exact: true }).isDisabled(),
        true,
      );
      await panel.getByRole("button", { name: "Settings", exact: true }).click();
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).waitFor();
      assert.equal(await page.evaluate(() => __requests.some((r) => r.path === "/setup")), false);
      await page.close();
    }
  });
});

test("setup refuses a root that appears before confirmation without retrying init", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __noRoot();
      __directory("/empty");
    });
    const setupWarning = panel.getByRole("alert").filter({ hasText: "OpenSpec is not set up" });
    await setupWarning.waitFor();
    const setupGlyph = await setupWarning
      .locator(".oc-sdk-banner-title svg path")
      .evaluate((path) => {
        const box = path.getBBox();
        return {
          fill: getComputedStyle(path).fill,
          outlined: getComputedStyle(path).stroke !== "none",
          width: box.width,
          height: box.height,
        };
      });
    assert.deepEqual(setupGlyph, { fill: "none", outlined: true, width: 20, height: 18 });
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).click();
    await page.evaluate(() => __rootAppeared());
    const dialog = panel.getByRole("dialog", { name: "Set up OpenSpec?", exact: true });
    await dialog.getByRole("button", { name: "Set up", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && r.body.message === "An openspec path already exists.",
      ),
    );
    assert.equal(await dialog.isVisible(), true);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/setup").length),
      1,
    );
    await dialog.getByRole("button", { name: "Cancel", exact: true }).click();
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await page.waitForFunction(() => __completed.filter((p) => p === "/changes").length === 3);
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    assert.equal(
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).count(),
      0,
    );
    await panel.getByRole("button", { name: "Close settings", exact: true }).click();
    await page.evaluate(() => __directory(null));
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    assert.equal(
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).count(),
      0,
    );
  });
});

test("setup confirms, reconciles an unknown outcome once and accepts synced core skills", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __holdListing();
      __noRoot();
      __setupUnknown();
      __directory("/empty");
    });
    await page.waitForFunction(() =>
      __requests.some((item) => item.path === "/changes" && item.body.directory === "/empty"),
    );
    assert.equal(
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).count(),
      0,
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/setup").length),
      0,
    );
    await page.evaluate(() => __releaseListing());
    await panel.getByRole("alert").filter({ hasText: "OpenSpec is not set up" }).waitFor();
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).waitFor();
    assert.equal(
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).count(),
      1,
    );
    await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).click();
    assert.match(
      await panel.getByRole("dialog", { name: "Set up OpenSpec?", exact: true }).textContent(),
      /install OpenCode skills/,
    );
    assert.match(
      await panel.getByRole("dialog", { name: "Set up OpenSpec?", exact: true }).textContent(),
      /for your account/,
    );
    await panel.getByRole("button", { name: "Cancel", exact: true }).click();
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/setup").length),
      0,
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).click();
    await panel.getByRole("button", { name: "Set up", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "/project/skills" && r.body.directory === "/empty"),
    );
    await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
    await page.waitForFunction(() =>
      ["/specs", "/project/config/document", "/project/skills-check"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    assert.equal(await panel.locator(".project-notices").getByRole("alert").count(), 0);
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/setup").length),
      1,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => {
      __noRoot(true);
      __directory("/broken");
    });
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && r.body.message.includes("No usable OpenSpec root"),
      ),
    );
    assert.equal(
      await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).isVisible(),
      false,
    );
    await page.close();
  });
});

test("missing skills warn without disabling workflows and property generation is context-bound", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __skills(["openspec-apply-change"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    const verify = popover.getByRole("menuitem", { name: "Verify in current chat", exact: true });
    await page.waitForFunction(
      () => __completed.filter((path) => path === "/project/skills").length >= 2,
    );
    assert.equal(await panel.getByRole("alert").count(), 0);
    await card.getByRole("button", { name: "More", exact: true }).click();
    await verify.click();
    await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
    await card.getByRole("button", { name: "first-change", exact: true }).click();
    await page.evaluate(() => {
      __generation("Should not be written");
      __holdGeneration();
    });
    await panel
      .getByRole("button", { name: "Generate goal with your small model", exact: true })
      .click();
    await panel
      .locator('button[aria-label="Generate goal with your small model"][aria-busy="true"]')
      .waitFor();
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).isDisabled(),
      true,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    const writes = await page.evaluate(
      () => __requests.filter((item) => item.path === "/metadata").length,
    );
    await page.evaluate(() => __releaseGeneration());
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/metadata").length),
      writes,
    );
    await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
    await page.evaluate(() => __readiness("unknown"));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await card.getByRole("button", { name: "first-change", exact: true }).click();
    const wand = panel.getByRole("button", {
      name: "Generate goal with your small model",
      exact: true,
    });
    assert.equal(await wand.isDisabled(), true);
    assert.match(await wand.getAttribute("title"), /Write a proposal/);
    await page.close();
  });
});

test("long collapse keys ignore foreign stored values and storage failures keep navigation usable", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await panel.getByRole("button", { name: "Ready 1", exact: true }).click();
    await page.waitForFunction(() =>
      __requests.some((item) => item.path === "storage" && item.body.op === "set"),
    );
    const key = await page.evaluate(
      () => __requests.find((item) => item.path === "storage" && item.body.op === "set").body.key,
    );
    await page.evaluate(
      (key) =>
        __storage(key, { projectId: "wrong-project", root: "/wrong", sections: { ready: true } }),
      key,
    );
    await page.reload();
    await panel.getByRole("button", { name: "Ready 1", exact: true }).waitFor();
    assert.equal(
      await panel
        .getByRole("button", { name: "Ready 1", exact: true })
        .getAttribute("aria-expanded"),
      "true",
    );
    await page.evaluate(() => {
      __storageFailure(true);
      __directory("/" + "long-path/".repeat(30));
    });
    await panel.getByRole("button", { name: "Ready 0", exact: true }).waitFor();
    await panel.getByRole("button", { name: "Collapse all", exact: true }).click();
    assert.equal(
      await panel
        .getByRole("button", { name: "Ready 0", exact: true })
        .getAttribute("aria-expanded"),
      "false",
    );
    assert.equal(
      await page.evaluate(() =>
        __requests
          .filter((item) => item.path === "storage")
          .every((item) => item.body.key.length <= 128),
      ),
      true,
    );
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("dialog", { name: "Settings", exact: true }).waitFor();
    await page.close();
  });
});

for (const hasTouch of [false, true]) {
  test(`Labels first activation keeps its themed surface with ${hasTouch ? "touch" : "pointer"} hover`, async () => {
    await withPanel(async (browser, url) => {
      for (const mode of ["light", "dark"]) {
        for (const initial of [[], ["api"]]) {
          const page = await browser.newPage({ hasTouch });
          await page.goto(url);
          const panel = page.frameLocator("iframe");
          await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
          await page.evaluate(
            ({ mode, initial }) => {
              __theme(mode);
              __areas("first-change", initial);
              __areas("second-change", ["backend", "frontend"]);
            },
            { mode, initial },
          );
          await panel.getByRole("button", { name: "Refresh", exact: true }).click();
          await panel.getByRole("button", { name: "first-change", exact: true }).click();
          const box = panel.locator(".detail .metadata-label-box");
          const input = panel.getByRole("textbox", { name: "Add label", exact: true });
          const background = await box.evaluate((node) => getComputedStyle(node).backgroundColor);
          if (hasTouch) {
            const position = { x: await box.evaluate((node) => node.clientWidth - 12), y: 12 };
            await box.hover({ position });
            await box.tap({ position });
          } else {
            await box.hover({ position: { x: 3, y: 3 } });
            await box.click({ position: { x: 3, y: 3 } });
          }
          await box.locator("input:focus").waitFor();
          assert.equal(await input.evaluate((node) => node === document.activeElement), true);
          const first = await box.evaluate((node) => ({
            background: getComputedStyle(node).backgroundColor,
            image: getComputedStyle(node).backgroundImage,
            outline: getComputedStyle(node).outlineStyle,
            hover: node.matches(":hover"),
          }));
          if (!hasTouch) assert.equal(first.hover, true, "retain pointer hover on the composite");
          assert.equal(first.image, "none", "focused Labels must not retain the SDK hover image");
          assert.equal(first.background, background);
          assert.equal(first.outline, "solid");
          const suggestion = panel.getByRole("button", { name: "backend", exact: true });
          await suggestion.hover();
          assert.equal(await suggestion.getAttribute("data-active"), "true");
          assert.notEqual(
            await suggestion.evaluate((node) => getComputedStyle(node).backgroundColor),
            "rgba(0, 0, 0, 0)",
          );
          await suggestion.click();
          await panel.getByRole("button", { name: "Remove backend", exact: true }).waitFor();
          await input.fill("new-label");
          await panel.getByRole("button", { name: "Add “new-label”", exact: true }).click();
          await panel.getByRole("button", { name: "Remove new-label", exact: true }).waitFor();
          assert.equal(await input.evaluate((node) => node === document.activeElement), true);
          assert.deepEqual(
            await box.evaluate((node) => ({
              background: getComputedStyle(node).backgroundColor,
              image: getComputedStyle(node).backgroundImage,
            })),
            { background, image: "none" },
          );
          await input.press("Escape");
          assert.equal(
            await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
            0,
          );
          await box.click({ position: { x: 3, y: 3 } });
          await input.fill("saved-label");
          await input.press("Enter");
          await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
          await page.waitForFunction(() => __requests.some((r) => r.path === "/metadata"));
          assert.deepEqual(
            await page.evaluate(() => __requests.find((r) => r.path === "/metadata").body.value),
            [...initial, "saved-label"],
          );
          await page.close();
        }
      }
    });
  });

  test(`Labels draft and caret survive theme changes after ${hasTouch ? "touch" : "pointer"} activation`, async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage({ hasTouch });
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      const box = panel.locator(".detail .metadata-label-box");
      const input = panel.getByRole("textbox", { name: "Add label", exact: true });
      if (hasTouch) {
        const position = { x: await box.evaluate((node) => node.clientWidth - 12), y: 12 };
        await box.hover({ position });
        await box.tap({ position });
      } else await box.click({ position: { x: 3, y: 3 } });
      await input.fill("unfinished label");
      const original = await input.elementHandle();
      await input.evaluate((node) => node.setSelectionRange(3, 7));
      const backgrounds = [];
      for (const mode of ["light", "dark"]) {
        await page.evaluate((mode) => __theme(mode), mode);
        await panel.locator(`html[data-oc-theme="${mode}"]`).waitFor();
        await box.evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
        assert.deepEqual(
          await original.evaluate((node) => ({
            connected: node.isConnected,
            focused: node === document.activeElement,
            value: node.value,
            start: node.selectionStart,
            end: node.selectionEnd,
          })),
          { connected: true, focused: true, value: "unfinished label", start: 3, end: 7 },
        );
        assert.equal(
          await box.evaluate((node) => getComputedStyle(node).backgroundImage),
          "none",
          "theme changes must not restore the SDK hover image",
        );
        assert.equal(await box.evaluate((node) => getComputedStyle(node).outlineStyle), "solid");
        backgrounds.push(await box.evaluate((node) => getComputedStyle(node).backgroundColor));
      }
      assert.notEqual(backgrounds[0], backgrounds[1]);
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
        0,
      );
    });
  });
}

test("metadata shared label selector preserves creation, removal, cancellation and failed blur saves", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __areas("second-change", ["UI"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    const box = panel.locator(".detail .metadata-label-box");
    await box.click();
    const input = panel.getByRole("textbox", { name: "Add label", exact: true });
    await input.fill("ui");
    assert.equal(await box.getByRole("button", { name: "UI", exact: true }).count(), 0);
    assert.equal(await box.getByRole("button", { name: "Add “ui”", exact: true }).count(), 1);
    await input.press("Escape");
    await box.click();
    await input.fill("  New Label  ");
    await input.press("Enter");
    await panel.getByRole("button", { name: "Remove new label", exact: true }).waitFor();
    await page.evaluate(() => __metadataFailure());
    await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Metadata rejected")),
    );
    assert.equal(
      await panel.getByRole("button", { name: "Remove new label", exact: true }).count(),
      0,
    );
    await box.click();
    await input.fill("cancelled");
    await input.press("Enter");
    await input.press("Escape");
    await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
      1,
    );
    await box.click();
    await input.fill("saved");
    await input.press("Enter");
    await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
    await panel.getByRole("button", { name: "Remove saved", exact: true }).waitFor();
    await panel.getByRole("button", { name: "Remove saved", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
    await panel
      .getByRole("button", { name: "Remove saved", exact: true })
      .waitFor({ state: "hidden" });
    assert.deepEqual(
      await page.evaluate(() =>
        __requests.filter((r) => r.path === "/metadata").map((r) => r.body.value),
      ),
      [["new label"], ["saved"], []],
    );
  });
});

test("metadata blur saves, label suggestions and cancellation preserve canonical values", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __areas("second-change", ["frontend"]);
      __archived([
        {
          id: "2026-01-01-old",
          completedTasks: 1,
          totalTasks: 1,
          goal: null,
          affectedAreas: ["backend"],
        },
      ]);
    });
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).waitFor();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).fill("Saved on blur");
    await panel.getByRole("button", { name: "Back to changes", exact: true }).focus();
    await page.waitForFunction(
      (value) =>
        document
          .querySelector("iframe")
          .contentDocument.querySelector('textarea[aria-label="Goal"]').value === value,
      "Saved on blur",
    );
    const prior = await page.evaluate(
      () => __requests.filter((item) => item.path === "/metadata").length,
    );
    await panel.locator(".detail .metadata-label-box").click({
      position: {
        x: await panel
          .locator(".detail .metadata-label-box")
          .evaluate((node) => node.clientWidth - 4),
        y: 4,
      },
    });
    await panel.getByRole("button", { name: "backend", exact: true }).click();
    assert.equal(
      await panel.getByRole("textbox", { name: "Add label", exact: true }).isVisible(),
      true,
    );
    await panel.getByRole("button", { name: "Remove backend", exact: true }).click();
    await panel.getByRole("textbox", { name: "Add label", exact: true }).press("Escape");
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/metadata").length),
      prior,
    );
    await panel.locator(".detail .metadata-label-box").click({
      position: {
        x: await panel
          .locator(".detail .metadata-label-box")
          .evaluate((node) => node.clientWidth - 4),
        y: 4,
      },
    });
    assert.equal(
      await panel.locator(".detail .metadata-label-box").getAttribute("data-editing"),
      "true",
      "clicking the still-focused empty Labels input after Escape reopens suggestions",
    );
    await panel.getByRole("button", { name: "frontend", exact: true }).click();
    await panel.getByRole("button", { name: "backend", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).focus();
    await panel.getByRole("button", { name: "Remove backend", exact: true }).waitFor();
    assert.deepEqual(
      await panel
        .locator(".detail .metadata-chips button")
        .evaluateAll((nodes) => nodes.map((node) => node.getAttribute("aria-label").slice(7))),
      ["frontend", "backend"],
    );
    await page.evaluate(() => __metadataFailure());
    await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).fill("Rejected");
    await panel.getByRole("textbox", { name: "Goal", exact: true }).press("Enter");
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Metadata rejected")),
    );
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).inputValue(),
      "Saved on blur",
    );
    await page.close();
  });
});

test("new-chat targeting pins an existing worktree and ordinary linked chats do not block worktree launches", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __projects([{ id: "owner", directory: "/main", name: "Main" }]);
      __worktrees([
        {
          directory: "/tmp/fixture-project",
          name: "selected",
          branch: "selected",
          status: "ready",
        },
      ]);
    });
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
    await popover.getByRole("menuitem", { name: "New chat", exact: true }).click();
    await page.waitForFunction(() => __requests.some((item) => item.path === "start-session"));
    const request = await page.evaluate(
      () => __requests.find((item) => item.path === "start-session").body,
    );
    assert.equal(request.projectId, "owner");
    assert.deepEqual(request.worktree, { kind: "existing", directory });
    await page.evaluate(() => {
      __projects([{ id: "origin-project", directory: "/tmp/fixture-project", name: "Origin" }]);
      __worktrees([]);
      __sessions([
        {
          id: "ordinary-chat",
          title: "Ordinary",
          projectId: "origin-project",
          directory: "/tmp/fixture-project",
          createdAt: 1,
          updatedAt: 1,
          parentId: null,
          archivedAt: null,
          activity: "idle",
          outcome: null,
          worktree: null,
          items: [{ id: "first-change" }],
        },
      ]);
      __startError("HOST_TIMEOUT");
    });
    await card.getByRole("button", { name: "Run Apply in", exact: true }).click();
    await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
    await page.waitForFunction(
      () => __requests.filter((item) => item.path === "start-session").length === 2,
    );
    await page.waitForFunction(() =>
      __requests.some((item) => item.path === "toast" && item.body.message.includes("uncertain")),
    );
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "start-session").length),
      2,
    );
    await page.close();
  });
});

test("settings work without OpenSpec and disable only CLI controls without a selected directory", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => {
      __noRoot();
      __directory("/empty");
      __updateCommand(null, "offline");
    });
    await panel.getByRole("alert").filter({ hasText: "OpenSpec is not set up" }).waitFor();
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await panel.getByRole("button", { name: "Set up OpenSpec", exact: true }).waitFor();
    await panel.getByText("The update check failed.", { exact: true }).waitFor();
    const updateGlyph = await panel
      .locator(".about-alert .oc-sdk-banner-title svg path")
      .evaluate((path) => {
        const box = path.getBBox();
        return {
          fill: getComputedStyle(path).fill,
          outlined: getComputedStyle(path).stroke !== "none",
          width: box.width,
          height: box.height,
        };
      });
    assert.deepEqual(updateGlyph, { fill: "none", outlined: true, width: 20, height: 18 });
    assert.equal(
      await panel.getByRole("textbox", { name: "OpenSpec CLI", exact: true }).inputValue(),
      "2.0.0",
    );
    assert.equal(
      await panel.getByRole("button", { name: "Copy update command", exact: true }).count(),
      0,
    );
    await page.evaluate(() => __directory(null));
    assert.equal(
      await panel.getByRole("switch", { name: "OpenSpec telemetry", exact: true }).isDisabled(),
      true,
    );
    assert.equal(
      await panel.getByRole("switch", { name: "Tooltips", exact: true }).isEnabled(),
      true,
    );
    const before = await page.evaluate(
      () => __requests.filter((item) => item.path.startsWith("/settings/")).length,
    );
    await panel.getByRole("switch", { name: "Tooltips", exact: true }).click();
    assert.equal(
      await page.evaluate(
        () => __requests.filter((item) => item.path.startsWith("/settings/")).length,
      ),
      before,
    );
    await page.close();
  });
});

test("old metadata operations cannot unlock or replace a later operation after returning to the same change", async () => {
  await withPanel(async (browser, url) => {
    for (const outcome of ["success", "failure"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      await page.evaluate(() => __holdGeneration());
      const wand = panel.getByRole("button", {
        name: "Generate goal with your small model",
        exact: true,
      });
      await wand.click();
      await page.waitForFunction(
        () => __requests.filter((item) => item.path === "generate").length === 1,
      );
      await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      await wand.click();
      await page.waitForFunction(
        () => __requests.filter((item) => item.path === "generate").length === 2,
      );
      await page.evaluate((outcome) => {
        __generation("Old result must not save", outcome === "failure" ? "MODEL_FAILED" : "");
        __releaseOneGeneration(0);
      }, outcome);
      await page.waitForFunction(() => __finishedGenerations === 1);
      await panel
        .locator(".detail")
        .evaluate(
          () =>
            new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
        );
      assert.equal(
        await panel.getByRole("textbox", { name: "Goal", exact: true }).isDisabled(),
        true,
      );
      assert.equal(await wand.isDisabled(), true);
      assert.equal(await wand.getAttribute("aria-busy"), "true");
      assert.equal(await panel.getByText("Generation failed.", { exact: true }).isVisible(), false);
      assert.equal(
        await page.evaluate(() => __requests.filter((item) => item.path === "/metadata").length),
        0,
      );
      await page.evaluate(() => {
        __generation("Current result");
        __releaseOneGeneration(0);
      });
      await page.waitForFunction(
        (value) =>
          document
            .querySelector("iframe")
            .contentDocument.querySelector('textarea[aria-label="Goal"]').value === value,
        "Current result",
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((item) => item.path === "/metadata").length),
        1,
      );
      assert.equal(
        await panel.getByRole("textbox", { name: "Goal", exact: true }).isEnabled(),
        true,
      );
      await page.close();
    }
  });
});

test("metadata draft and caret survive theme changes and an ordinary refresh of the same change", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
    const input = panel.getByRole("textbox", { name: "Goal", exact: true });
    await input.fill("An unfinished draft");
    await input.evaluate((node) => node.setSelectionRange(3, 3));
    await page.evaluate(() => __theme("light"));
    await panel
      .getByRole("button", { name: "Refresh", exact: true })
      .evaluate((node) => node.click());
    await page.waitForFunction(
      () => __completed.filter((path) => path === "/summaries").length === 2,
    );
    await panel
      .locator(".detail .refresh-control button:not(:disabled)")
      .waitFor({ state: "attached" });
    assert.equal(await input.isVisible(), true);
    assert.equal(await input.inputValue(), "An unfinished draft");
    assert.equal(
      await input.evaluate((node) => document.activeElement === node && node.selectionStart === 3),
      true,
    );
    await input.press("Escape");
    assert.equal(
      await page.evaluate(() => __requests.filter((item) => item.path === "/metadata").length),
      0,
    );
    await page.close();
  });
});

test(
  "review project launch outcomes survive page navigation after dispatch",
  { skip: projectAuthoringDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      for (const outcome of ["no-model", "sent", "unknown"]) {
        const page = await browser.newPage();
        await page.goto(url);
        const panel = page.frameLocator("#panel");
        const popover = page.frameLocator("#action-popover");
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await page.evaluate((outcome) => {
          if (outcome === "unknown") __startError("TIMEOUT");
          else
            __startResult({
              sessionId: "review-session",
              directory: "/trees/project-specs",
              sent: outcome,
              worktree: {
                name: "project-specs",
                branch: "project-specs",
                directory: "/trees/project-specs",
                status: "ready",
              },
            });
          __holdStart();
        }, outcome);
        await panel.getByRole("button", { name: "Run Generate specs in", exact: true }).click();
        await popover.getByRole("menuitem", { name: "New worktree", exact: true }).click();
        await page.waitForFunction(() => __requests.some((r) => r.path === "start-session"));
        await panel.getByRole("button", { name: "Back to changes", exact: true }).click();
        await panel.getByRole("button", { name: "Project and specs", exact: true }).click();
        await page.evaluate(() => __releaseStart());
        await panel
          .locator(".workflow-main:enabled")
          .filter({ hasText: "generate specs" })
          .waitFor();
        const toasts = await page.evaluate(() =>
          __requests.filter((r) => r.path === "toast").map((r) => r.body),
        );
        assert.equal(toasts.length, 1);
        assert.match(
          toasts[0].message,
          outcome === "no-model"
            ? /submission was not confirmed.*Worktree project-specs.*retained/
            : outcome === "unknown"
              ? /outcome is uncertain/
              : /submitted in session review-session/,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "start-session").length),
          1,
        );
        assert.equal(
          await page.evaluate(() => __requests.filter((r) => r.path === "open-session").length),
          0,
        );
        await page.close();
      }
    });
  },
);

test("review unknown metadata saves reconcile without claiming a missing write succeeded", async () => {
  await withPanel(async (browser, url) => {
    for (const field of ["goal", "labels"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      await page.evaluate(() => __metadataFailure("MUTATION_UNKNOWN", "unknown"));
      if (field === "goal") await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
      else
        await panel.locator(".detail .metadata-label-box").click({
          position: {
            x: await panel
              .locator(".detail .metadata-label-box")
              .evaluate((node) => node.clientWidth - 4),
            y: 4,
          },
        });
      const input = panel.getByRole("textbox", {
        name: field === "goal" ? "Goal" : "Add label",
        exact: true,
      });
      await input.fill(field === "goal" ? "Not written" : "not-written");
      await input.press("Enter");
      if (field === "labels")
        await panel.getByRole("button", { name: "Back to changes", exact: true }).focus();
      await page.waitForFunction(() => __completed.includes("/metadata/get"));
      await input.locator(":scope:enabled").waitFor();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "toast" && /save.*not.*confirmed/i.test(r.body.message)),
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
        1,
      );
      assert.equal(
        await panel
          .getByText(field === "goal" ? "Not written" : "not-written", { exact: true })
          .count(),
        0,
      );
      await page.close();
    }
  });
});

test("review metadata save context errors disable obsolete change actions", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await page.evaluate(() => __metadataFailure("CHANGE_UNAVAILABLE"));
    await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
    await panel.getByRole("textbox", { name: "Goal", exact: true }).fill("Archived elsewhere");
    await panel.getByRole("textbox", { name: "Goal", exact: true }).press("Enter");
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Metadata rejected")),
    );
    assert.equal(
      await panel.getByRole("button", { name: "Delete change", exact: true }).isDisabled(),
      true,
    );
    assert.equal(
      await panel.getByRole("textbox", { name: "Goal", exact: true }).isDisabled(),
      true,
    );
    assert.equal(
      await panel
        .getByRole("button", { name: "Generate goal with your small model", exact: true })
        .isDisabled(),
      true,
    );
    assert.equal(await panel.locator(".detail .workflow-main:enabled").count(), 0);
    await page.close();
    for (const code of ["PLANNING_CHANGED", "ROOT_CHANGED"]) {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).click();
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await page.evaluate((code) => __metadataFailure(code), code);
      await panel.getByRole("textbox", { name: "Goal", exact: true }).click();
      await panel.getByRole("textbox", { name: "Goal", exact: true }).fill("Obsolete context");
      await panel.getByRole("textbox", { name: "Goal", exact: true }).press("Enter");
      if (code === "PLANNING_CHANGED")
        await page.waitForFunction(() =>
          __requests.some(
            (r) =>
              r.path === "toast" &&
              r.body.message.includes(
                "Planning target changed. Refresh to establish the new scope.",
              ),
          ),
        );
      else await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      assert.equal(
        await panel.getByRole("button", { name: "Delete change", exact: true }).isVisible(),
        false,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        reads + (code === "ROOT_CHANGED" ? 1 : 0),
      );
      await page.close();
    }
  });
});

test(
  "review board handoff reports a differing planning context without navigating or refreshing",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path === "/changes").length,
      );
      await page.evaluate(() =>
        __serviceEvent("board-request", {
          directory: "/tmp/fixture-project",
          root: "/tmp/fixture-project/openspec",
          planning: "replacement-planning",
          projectId: "origin-project",
          sessionId: "fixture-session",
          requestId: "review-different-context",
          action: "change",
          change: "first-change",
        }),
      );
      await page.waitForFunction(
        () => __requests.some((r) => r.path === "toast" && /context differs/i.test(r.body.message)),
        null,
        { timeout: 3000 },
      );
      assert.equal(
        await panel.getByRole("button", { name: "Delete change", exact: true }).isVisible(),
        false,
      );
      assert.equal(
        await page.evaluate(() => __requests.filter((r) => r.path === "/changes").length),
        reads,
      );
      await page.close();
    });
  },
);

test("review archived detail moves keyboard focus to Back", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() =>
      __archived([
        { id: "2026-01-01-old", completedTasks: 1, totalTasks: 1, goal: null, affectedAreas: [] },
      ]),
    );
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "Archived 1", exact: true }).click();
    await panel.getByRole("button", { name: "2026-01-01-old", exact: true }).click();
    await panel.getByRole("button", { name: "Back to changes", exact: true }).waitFor();
    assert.equal(
      await panel
        .getByRole("button", { name: "Back to changes", exact: true })
        .evaluate((node) => document.activeElement === node),
      true,
    );
    await page.close();
  });
});

test(
  "review board claim accepts the newer mailbox request before its notification arrives",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(url);
      const panel = page.frameLocator("iframe");
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      await page.waitForFunction(() => __completed.includes("/board-request/claim"));
      const reads = await page.evaluate(
        () => __requests.filter((r) => r.path === "workspace-read").length,
      );
      await page.evaluate(() => {
        __holdWorkspaceReads();
        __serviceEvent("board-request", {
          directory: "/tmp/fixture-project",
          root: "/tmp/fixture-project/openspec",
          planning: "fixture-planning",
          projectId: "origin-project",
          sessionId: "fixture-session",
          requestId: "review-first-request",
          action: "change",
          change: "first-change",
        });
      });
      await page.waitForFunction(
        (before) => __requests.filter((r) => r.path === "workspace-read").length > before,
        reads,
      );
      await page.evaluate(() => {
        __replaceBoardRequest({
          directory: "/tmp/fixture-project",
          root: "/tmp/fixture-project/openspec",
          planning: "fixture-planning",
          projectId: "origin-project",
          sessionId: "fixture-session",
          requestId: "review-newer-request",
          action: "create",
        });
        __releaseWorkspaceReads();
      });
      await panel.getByLabel("Change name", { exact: true }).waitFor();
      await panel.getByRole("button", { name: "Cancel", exact: true }).click();
      const claims = await page.evaluate(
        () => __requests.filter((r) => r.path === "/board-request/claim").length,
      );
      await page.evaluate(() =>
        __serviceEvent("board-request", {
          directory: "/tmp/fixture-project",
          root: "/tmp/fixture-project/openspec",
          planning: "fixture-planning",
          projectId: "origin-project",
          sessionId: "fixture-session",
          requestId: "review-newer-request",
          action: "create",
        }),
      );
      await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
      assert.equal(
        await page.evaluate(
          () => __requests.filter((r) => r.path === "/board-request/claim").length,
        ),
        claims,
      );
      assert.equal(await panel.getByLabel("Change name", { exact: true }).isVisible(), false);
      await page.close();
    });
  },
);

test("review-ui metadata no-op blur avoids writes and keyboard dismissal restores focus", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    const edit = panel.getByRole("textbox", { name: "Goal", exact: true });
    const back = panel.getByRole("button", { name: "Back to changes", exact: true });
    await edit.click();
    await back.focus();
    await edit.waitFor({ state: "visible" });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
      0,
    );
    assert.equal(await back.evaluate((node) => node === document.activeElement), true);
    await edit.click();
    const input = panel.getByRole("textbox", { name: "Goal", exact: true });
    await input.fill("Cancelled goal");
    await input.press("Escape");
    assert.equal(await edit.evaluate((node) => node === document.activeElement), true);
    await edit.click();
    await input.fill("Saved with keyboard");
    await input.press("Enter");
    await page.waitForFunction(
      (value) =>
        document
          .querySelector("iframe")
          .contentDocument.querySelector('textarea[aria-label="Goal"]').value === value,
      "Saved with keyboard",
    );
    await edit.locator(":scope:not(:disabled)").waitFor({ state: "visible" });
    assert.equal(await edit.evaluate((node) => node === document.activeElement), true);
    await panel.locator(".detail .metadata-label-box").click({
      position: {
        x: await panel
          .locator(".detail .metadata-label-box")
          .evaluate((node) => node.clientWidth - 4),
        y: 4,
      },
    });
    await back.focus();
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
      1,
    );
    await page.close();
  });
});

test("review-ui metadata label pointer actions survive non-focusing buttons and null relatedTarget", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __areas("second-change", ["frontend"]));
    await panel.getByRole("button", { name: "Refresh", exact: true }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await panel.locator(".detail .metadata-label-box").click({
      position: {
        x: await panel
          .locator(".detail .metadata-label-box")
          .evaluate((node) => node.clientWidth - 4),
        y: 4,
      },
    });
    const input = panel.getByRole("textbox", { name: "Add label", exact: true });
    await input.evaluate((node) => {
      node.closest(".metadata-editor").addEventListener("mousedown", (event) => {
        if (event.target.closest("button")) {
          event.preventDefault();
          node.blur();
        }
      });
    });
    const clickWithoutFocus = async (button) => {
      const box = await button.boundingBox();
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
      assert.equal(await input.isVisible(), true);
      await page.mouse.up();
    };
    await clickWithoutFocus(panel.getByRole("button", { name: "frontend", exact: true }));
    await panel.getByRole("button", { name: "Remove frontend", exact: true }).waitFor();
    await clickWithoutFocus(panel.getByRole("button", { name: "Remove frontend", exact: true }));
    assert.equal(await input.isVisible(), true);
    assert.equal(await input.evaluate((node) => node === document.activeElement), true);
    await input.press("Escape");
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
      0,
    );
    await page.close();
  });
});

test("Project alone shows native skills guidance without per-button warnings", async (t) => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("#panel");
    const popover = page.frameLocator("#action-popover");
    await page.waitForFunction(() =>
      ["/summaries", "/project/skills"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    await page.evaluate(() => __skillsCheck({ projectFiles: 0, global: true }));
    await panel.getByRole("button", { name: "Refresh" }).click();
    await panel.locator('.board-shell button[aria-label="Refresh"][aria-busy="false"]').waitFor();
    await page.waitForFunction(() =>
      ["/summaries", "/project/skills"].every(
        (path) => __completed.filter((p) => p === path).length === 2,
      ),
    );
    assert.equal(await panel.getByRole("alert").count(), 0);
    await panel.getByRole("button", { name: "Project and specs" }).click();
    const alert = panel.locator(".project-notices").getByRole("alert");
    await alert.filter({ hasText: "Skills out of sync" }).waitFor();
    await page.waitForFunction(() =>
      ["/specs", "/project/config/document", "/project/skills-check"].every(
        (path) => __completed.filter((p) => p === path).length === 1,
      ),
    );
    const planningRoot = panel.getByRole("textbox", { name: "Planning root", exact: true });
    const originalField = await planningRoot.elementHandle();
    assert.equal(
      await planningRoot.evaluate(
        (n) =>
          n.closest(".oc-sdk-field").getBoundingClientRect().top -
          document.querySelector(".project-notices").getBoundingClientRect().bottom,
      ),
      16,
    );
    const refresh = panel.getByRole("button", { name: "Refresh", exact: true });
    await refresh.focus();
    const reads = await page.evaluate(() => __requests.length);
    await page.evaluate(() => __theme("light"));
    await panel.locator('html[data-oc-theme="light"]').waitFor();
    assert.equal(await refresh.evaluate((n) => document.activeElement === n), true);
    assert.equal(await originalField.evaluate((n) => n.isConnected), true);
    assert.equal(await page.evaluate(() => __requests.length), reads);
    assert.match(await alert.innerText(), /Sync updates OpenSpec skills kept for this machine/);
    assert.equal(await alert.getByRole("button", { name: "Sync", exact: true }).count(), 1);
    await t.test(
      "disabled Project authoring has no per-button warnings",
      {
        skip: releaseFeatures.projectAuthoring && "Project authoring is enabled",
      },
      async () => {
        assert.equal(await panel.locator(".project-page .workflow-button").count(), 0);
      },
    );
    await page.evaluate(() => {
      __skillsCheck({ projectFiles: 0, global: false });
      __skills([
        "openspec-propose",
        "openspec-explore",
        "openspec-apply-change",
        "openspec-update-change",
        "openspec-sync-specs",
        "openspec-verify-change",
        "openspec-archive-change",
      ]);
    });
    await refresh.click();
    await panel.locator(".project-notices").waitFor({ state: "hidden" });
    assert.equal(
      await planningRoot.evaluate(
        (n) =>
          n.closest(".oc-sdk-field").getBoundingClientRect().top -
          document.querySelector(".project-page .view-scroll").getBoundingClientRect().top,
      ),
      0,
    );
    assert.equal(await originalField.evaluate((n) => n.isConnected), true);
    await panel.getByRole("button", { name: "Back to changes" }).click();
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "More", exact: true }).click();
    await popover.getByRole("menuitem", { name: "Verify in current chat", exact: true }).click();
    await page.waitForFunction(() => __draft().includes("openspec-verify-change"));
    assert.equal(await card.locator(".workflow-warning").count(), 0);
  });
});
test("approved stacked metadata keeps chip Remove focus and tap-to-add Labels without accidental saves", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    await page.evaluate(() => __areas("first-change", ["api", "literal label"]));
    await panel.getByRole("button", { name: "Refresh" }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    for (const field of ["goal", "labels"]) {
      assert.equal(
        await panel
          .getByRole("button", {
            name: `Generate ${field} with your small model`,
            exact: true,
          })
          .evaluate((n) => !!n.closest(".field-label-row")),
        true,
      );
    }
    const remove = panel.getByRole("button", {
      name: "Remove api",
      exact: true,
    });
    await panel
      .getByRole("button", {
        name: "Generate labels with your small model",
        exact: true,
      })
      .focus();
    await page.keyboard.press("Tab");
    assert.equal(await remove.evaluate((n) => n === document.activeElement), true);
    const original = await remove.elementHandle();
    await page.evaluate(() => __theme("light"));
    await panel.locator('html[data-oc-theme="light"]').waitFor();
    assert.equal(
      await original.evaluate((n) => n.isConnected && n === document.activeElement),
      true,
    );
    const before = await page.evaluate(() => __completed.filter((p) => p === "/summaries").length);
    await panel.getByRole("button", { name: "Refresh" }).dispatchEvent("click");
    await page.waitForFunction(
      (n) => __completed.filter((p) => p === "/summaries").length === n + 1,
      before,
    );
    assert.equal(
      await original.evaluate((n) => n.isConnected && n === document.activeElement),
      true,
    );
    const box = panel.locator(".detail .metadata-label-box");
    const input = panel.getByRole("textbox", {
      name: "Add label",
      exact: true,
    });
    assert.equal(await input.getAttribute("placeholder"), "Add label...");
    assert.equal(await box.getAttribute("data-editing"), "false");
    await box.click({ position: { x: 3, y: 3 } });
    assert.equal(await box.getAttribute("data-editing"), "true");
    await input.fill("unsaved");
    await input.press("Escape");
    assert.equal(await box.getAttribute("data-editing"), "false");
    await box.click({ position: { x: await box.evaluate((node) => node.clientWidth - 4), y: 4 } });
    assert.equal(
      await box.getAttribute("data-editing"),
      "true",
      "a tap reopens Labels after Escape even when the input retains focus",
    );
    await input.press("Escape");
    await panel.getByRole("button", { name: "Remove literal label", exact: true }).focus();
    await page.keyboard.press("Tab");
    assert.equal(await input.evaluate((n) => n === document.activeElement), true);
    assert.equal(await box.getAttribute("data-editing"), "true");
    await input.press("Escape");
    await panel.getByRole("button", { name: "Back to changes" }).focus();
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "/metadata").length),
      0,
    );
    await remove.click();
    await input.press("Enter");
    await panel.getByRole("button", { name: "Back to changes" }).focus();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "/metadata" && r.body.field === "labels"),
    );
    assert.deepEqual(
      await page.evaluate(() => __requests.find((r) => r.path === "/metadata").body.value),
      ["literal label"],
    );
  });
});

test("Settings About uses disabled fields and label-row GitHub buttons with native modal rhythm", async () => {
  const { version: extensionVersion } = JSON.parse(
    await readFile(new URL("../package.json", import.meta.url), "utf8"),
  );
  await withPanel(async (browser, url) => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    });
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    const dialog = panel.getByRole("dialog", { name: "Settings", exact: true });
    await dialog.locator(".about-alert code").filter({ hasText: "openspec install" }).waitFor();
    for (const width of [311, 390, 720, 1000]) {
      await page.setViewportSize({ width, height: 844 });
      for (const fontSize of [14, 20]) {
        await page.evaluate((size) => __fontSize(size + "px"), fontSize);
        await panel.locator(`html[style*="font-size: ${fontSize}px"]`).waitFor();
        const bounds = await dialog.evaluate((node) => ({
          width: node.getBoundingClientRect().width,
          left: node.getBoundingClientRect().left,
          right: node.getBoundingClientRect().right,
          columns: getComputedStyle(
            node.querySelector(".workflow-picker"),
          ).gridTemplateColumns.split(" ").length,
        }));
        assert.ok(bounds.width <= Math.min(520, width - 32) + 0.5, JSON.stringify(bounds));
        assert.ok(bounds.left >= 15.5 && bounds.right <= width - 15.5, JSON.stringify(bounds));
        if (width >= 720 && fontSize === 20) {
          assert.equal(bounds.columns, 2, JSON.stringify(bounds));
          assert.ok(bounds.width > 440, JSON.stringify(bounds));
        }
        const spacing = await dialog.evaluate((n) => {
          const fields = [...n.querySelectorAll(".field-label-row")].map(
            (row) => row.parentElement,
          );
          const extension = n.querySelector(".settings-extension");
          const openSpec = n.querySelector(".settings-openspec");
          const workflows = n.querySelector(".settings-workflows");
          const warning = n.querySelector(".about-alert").getBoundingClientRect();
          return {
            fields:
              fields[1].getBoundingClientRect().top - fields[0].getBoundingClientRect().bottom,
            sections:
              openSpec.getBoundingClientRect().top - extension.getBoundingClientRect().bottom,
            extensionHeading:
              extension.lastElementChild.getBoundingClientRect().top -
              extension.firstElementChild.getBoundingClientRect().bottom,
            openSpecHeading:
              openSpec.children[1].getBoundingClientRect().top -
              openSpec.firstElementChild.getBoundingClientRect().bottom,
            workflows:
              workflows.getBoundingClientRect().top -
              openSpec.children[1].getBoundingClientRect().bottom,
            pickerGap: parseFloat(
              getComputedStyle(workflows.querySelector(".workflow-picker")).gap,
            ),
            warning: fields[0].getBoundingClientRect().top - warning.bottom,
            heading:
              warning.top - n.querySelector(".settings-about h3").getBoundingClientRect().bottom,
            internal: parseFloat(getComputedStyle(fields[0]).rowGap),
            overflow: n.scrollWidth > n.clientWidth,
          };
        });
        assert.ok(Math.abs(spacing.fields - 8) < 0.01);
        for (const gap of [
          spacing.sections,
          spacing.extensionHeading,
          spacing.openSpecHeading,
          spacing.workflows,
        ]) {
          assert.ok(Math.abs(gap - 16) < 0.01);
        }
        assert.ok(Math.abs(spacing.pickerGap - 8) < 0.01);
        assert.ok(Math.abs(spacing.warning - 16) < 0.01);
        assert.ok(Math.abs(spacing.heading - 16) < 0.01);
        assert.ok(Math.abs(spacing.internal - (4 * fontSize) / 14) < 0.01);
        assert.equal(spacing.overflow, false);
      }
    }
    const intrinsic = await dialog.evaluate((node) => {
      const sections = [
        node.querySelector(".settings-openspec"),
        node.querySelector(".settings-about"),
      ];
      sections.forEach((section) => {
        section.hidden = true;
      });
      const width = node.getBoundingClientRect().width;
      sections.forEach((section) => {
        section.hidden = false;
      });
      return width;
    });
    assert.ok(intrinsic < 440, `content sizing must not force the cap: ${intrinsic}`);
    await page.evaluate(() => __fontSize("14px"));
    for (const [name, value] of [
      ["OpenSpec CLI", "2.0.0"],
      ["OpenChamber OpenSpec extension", extensionVersion],
    ]) {
      const input = dialog.getByRole("textbox", { name, exact: true });
      assert.equal(await input.isDisabled(), true);
      assert.equal(await input.inputValue(), value);
    }
    assert.equal(await dialog.locator("dl, dt, dd").count(), 0);
    assert.equal(await dialog.getByRole("button", { name: "Copy update command" }).count(), 0);
    for (const [name, url] of [
      ["OpenSpec CLI on GitHub", "https://github.com/Fission-AI/OpenSpec"],
      [
        "OpenChamber OpenSpec extension on GitHub",
        "https://github.com/jaythomasonprojects/openchamber-openspec",
      ],
    ]) {
      const link = dialog.getByRole("button", { name, exact: true });
      assert.equal(await link.evaluate((n) => !!n.closest(".field-label-row")), true);
      await link.click();
      await page.waitForFunction(
        (url) => __requests.some((r) => r.path === "open-url" && r.body.url === url),
        url,
      );
    }
    assert.match(await dialog.innerText(), /OPENSPEC_TELEMETRY or DO_NOT_TRACK/);
    assert.equal(await dialog.evaluate((n) => n.scrollWidth <= n.clientWidth), true);
    const rhythm = await dialog.evaluate((n) => ({
      padding: getComputedStyle(n).padding,
      gap: getComputedStyle(n).rowGap,
    }));
    const focusedLink = dialog.getByRole("button", { name: "OpenSpec CLI on GitHub", exact: true });
    await focusedLink.focus();
    const retainedLink = await focusedLink.elementHandle();
    await page.evaluate(() => __theme("light"));
    assert.equal(
      await retainedLink.evaluate((n) => n.isConnected && n === document.activeElement),
      true,
    );
    await page.evaluate(() => __keyboard(200));
    await panel.locator('html[style*="--oc-keyboard: 200px"]').waitFor();
    const closeSettings = dialog.getByRole("button", { name: "Close settings" });
    await closeSettings.focus();
    const keyboard = await closeSettings.evaluate((node) => ({
      bottom: node.getBoundingClientRect().bottom,
      limit: innerHeight - 200 - 16,
      scrolling: node.closest("dialog").scrollHeight > node.closest("dialog").clientHeight,
    }));
    assert.ok(keyboard.bottom <= keyboard.limit + 1, JSON.stringify(keyboard));
    assert.equal(keyboard.scrolling, true);
    await closeSettings.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    await page.evaluate(() => __keyboard(0));
    await panel.getByRole("button", { name: "Settings", exact: true }).click();
    await dialog.getByRole("button", { name: "Close settings" }).click();
    await page.evaluate(() => __updateCommand(null, "current"));
    await panel.getByRole("button", { name: "Settings" }).click();
    await dialog.locator(".about-alert").waitFor({ state: "hidden" });
    assert.deepEqual(
      await dialog.locator(".settings-about").evaluate((n) => {
        const heading = n.querySelector("h3");
        const versions = n.querySelector(".field-group");
        return {
          display: getComputedStyle(n).display,
          rowGap: getComputedStyle(n).rowGap,
          alertDisplay: getComputedStyle(n.querySelector(".about-alert")).display,
          visibleRows: [...n.children]
            .filter((child) => getComputedStyle(child).display !== "none")
            .map((child) =>
              child === heading ? "heading" : child === versions ? "versions" : child.tagName,
            ),
          headingMargin: getComputedStyle(heading).margin,
          versionsMargin: getComputedStyle(versions).margin,
        };
      }),
      {
        display: "grid",
        rowGap: "16px",
        alertDisplay: "none",
        visibleRows: ["heading", "versions"],
        headingMargin: "0px",
        versionsMargin: "0px",
      },
    );
    assert.equal(await retainedLink.evaluate((n) => n.isConnected), true);
    assert.equal(
      await dialog.locator(".about-alert").evaluate((n) => n.getBoundingClientRect().height),
      0,
    );
    await dialog.getByRole("button", { name: "Close settings" }).click();
    await panel.getByRole("button", { name: "New change", exact: true }).click();
    const create = panel.getByRole("dialog", {
      name: "New change",
      exact: true,
    });
    assert.deepEqual(
      await create.evaluate((n) => ({
        padding: getComputedStyle(n).padding,
        gap: getComputedStyle(n.querySelector("form")).rowGap,
      })),
      rhythm,
    );
    assert.equal(await create.evaluate((n) => n.getBoundingClientRect().width), 440);
    await create.getByRole("button", { name: "Cancel" }).click();
    assert.equal(
      await page.evaluate(() =>
        __requests.some(
          (r) =>
            ["/settings/install", "clipboard-write", "/settings/workflows"].includes(r.path) ||
            (r.path === "storage" && r.body.op === "set") ||
            (r.path === "/settings/telemetry" && typeof r.body.enabled === "boolean"),
        ),
      ),
      false,
    );
  });
});

test("native operational toasts leave no local error shell and recover through Refresh", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(url);
    const panel = page.frameLocator("iframe");
    await panel.getByRole("button", { name: "first-change", exact: true }).waitFor();
    assert.equal(await panel.getByRole("alert").count(), 0);
    for (const name of ["Collapse all", "Expand all"]) {
      const button = panel.getByRole("button", { name, exact: true });
      assert.equal(await button.getAttribute("title"), name);
      await button.press("Enter");
      await panel
        .locator(`.stage h2 button[aria-expanded="${name === "Collapse all" ? "true" : "false"}"]`)
        .first()
        .waitFor({ state: "detached" });
    }
    await page.evaluate(() => __failNextListing());
    await panel.getByRole("button", { name: "Refresh" }).click();
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "toast" && r.body.message.includes("Cannot check listing")),
    );
    assert.equal(await panel.getByRole("alert").count(), 0);
    await panel.getByRole("button", { name: "Refresh" }).click();
    await panel.getByRole("button", { name: "first-change", exact: true }).click();
    await page.evaluate(() => __failSummary());
    await panel.getByRole("button", { name: "Refresh" }).click();
    await page.waitForFunction(() =>
      __requests.some(
        (r) => r.path === "toast" && r.body.message.includes("first-change could not be read"),
      ),
    );
    assert.equal(await panel.locator(".detail-refresh-issue").count(), 0);
    await panel.getByRole("button", { name: "Refresh" }).click();
    await panel.getByText("First version of proposal", { exact: true }).waitFor();
  });
});

test(
  "compact status fills guest bounds with automatic tracking and sessionless navigation",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      for (const hasTouch of [false, true]) {
        const page = await browser.newPage({
          viewport: { width: 390, height: 844 },
          hasTouch,
        });
        await page.goto(`${url}?status`);
        const status = page.frameLocator("#status");
        await status.getByText("Nothing tracked", { exact: true }).waitFor();
        assert.equal(
          await status.locator("html").evaluate((n) => getComputedStyle(n).scrollbarGutter),
          "auto",
        );
        assert.equal(
          await status
            .locator("#root")
            .evaluate(
              (n) =>
                n.getBoundingClientRect().width === document.documentElement.clientWidth &&
                n.scrollWidth <= n.clientWidth,
            ),
          true,
        );
        assert.equal(
          await status.locator("#root").evaluate((n) => getComputedStyle(n).paddingLeft),
          hasTouch ? "6px" : "0px",
        );
        await page.evaluate(() => __session(null));
        await status
          .getByRole("button", { name: "New change", exact: true })
          .locator(":scope:enabled")
          .waitFor();
        assert.equal(
          await status.getByRole("button", { name: /Track|Untrack|workflow/i }).count(),
          0,
        );
        assert.equal(
          await status.getByText("Start a session to track a change.", { exact: true }).count(),
          0,
        );
        assert.equal(
          await page.evaluate(() =>
            __requests.some((r) => ["/create", "start-session", "compose"].includes(r.path)),
          ),
          false,
        );
        await page.close();
      }
    });
  },
);

test("review-ui activity transitions retain the focused button and update its icon and destination", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?workflow-links`);
    const panel = page.frameLocator("iframe");
    const card = panel.locator(".change-card").filter({ hasText: "first-change" });
    await card.getByRole("button", { name: "Apply", exact: true }).click();
    await page.waitForFunction(() => __requests.some((r) => r.path === "session-link"));
    const setSession = async (activity, outcome, id) =>
      page.evaluate(
        ({ activity, outcome, id }) => {
          __sessions([
            {
              id,
              title: "Review activity",
              projectId: "origin-project",
              directory: "/tmp/fixture-project",
              parentId: null,
              createdAt: 1,
              updatedAt: 2,
              archivedAt: null,
              worktree: null,
              activity,
              outcome,
              items: [__requests.find((r) => r.path === "session-link").body],
            },
          ]);
        },
        { activity, outcome, id },
      );
    await setSession("running", null, "running-review");
    const activity = card.getByRole("button", { name: "Running: Review activity", exact: true });
    await activity.focus();
    const original = await activity.elementHandle();
    const runningPath = await activity.locator("svg path").getAttribute("d");
    await setSession("waiting-question", null, "waiting-review");
    const waiting = card.getByRole("button", { name: "Waiting: Review activity", exact: true });
    await waiting.waitFor();
    assert.equal(
      await original.evaluate((node) => node.isConnected && node === document.activeElement),
      true,
    );
    assert.notEqual(await waiting.locator("svg path").getAttribute("d"), runningPath);
    await setSession("idle", "failed", "failed-review");
    const failed = card.getByRole("button", { name: "Failed: Review activity", exact: true });
    await failed.waitFor();
    assert.equal(
      await original.evaluate((node) => node.isConnected && node === document.activeElement),
      true,
    );
    assert.equal(await failed.locator("svg").count(), 1);
    assert.equal(
      await failed.locator("svg path").evaluate((path) => {
        const box = path.getBBox();
        return (
          box.width > 0 &&
          box.width === box.height &&
          Math.abs(path.getTotalLength() - 4 * box.width) < 0.01 &&
          getComputedStyle(path).fill === getComputedStyle(path.closest("button")).color &&
          getComputedStyle(path).stroke === "none"
        );
      }),
      true,
    );
    await failed.press("Enter");
    await page.waitForFunction(() =>
      __requests.some((r) => r.path === "open-session" && r.body.sessionId === "failed-review"),
    );
    await setSession("running", null, "running-review");
    await activity.focus();
    await setSession("idle", "completed", "running-review");
    await card.locator(".session-activity button:disabled").waitFor();
    assert.equal(
      await original.evaluate(
        (node) =>
          node.isConnected &&
          node === node.closest(".change-card").querySelector(".session-activity button") &&
          document.activeElement === node.closest(".change-card").querySelector(".card-main"),
      ),
      true,
      "idle activity restores focus to its own name",
    );
    const name = card.getByRole("button", { name: "first-change", exact: true });
    await name.press("Shift+Tab");
    await page.keyboard.press("Tab");
    assert.equal(await name.evaluate((node) => node === document.activeElement), true);
    assert.equal(await panel.locator(".detail").isVisible(), false);
    assert.equal(
      await page.evaluate(() => __requests.filter((r) => r.path === "open-session").length),
      1,
    );
    await page.close();
  });
});

test(
  "status review refresh recovers subscription and initial snapshot failures without replacing context",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      for (const failure of ["subscription", "snapshot", "coverage"]) {
        const page = await browser.newPage();
        await page.addInitScript((failure) => {
          let failed = false;
          window.__reviewSubscriptions = 0;
          window.__reviewSnapshots = 0;
          addEventListener("message", (event) => {
            const request = event.data;
            if (request?.channel !== "openchamber.sdk") return;
            if (request.type === "workspace-subscribe") window.__reviewSubscriptions++;
            const snapshot =
              request.type === "workspace-read" && request.payload.kind === "sessions";
            if (snapshot) window.__reviewSnapshots++;
            if (
              failed ||
              !(failure === "subscription" ? request.type === "workspace-subscribe" : snapshot)
            )
              return;
            failed = true;
            event.stopImmediatePropagation();
            event.source.postMessage(
              {
                channel: "openchamber.sdk",
                v: 1,
                type: "result",
                id: request.id,
                ...(failure === "coverage"
                  ? {
                      ok: true,
                      payload: {
                        kind: "sessions",
                        projectId: "origin-project",
                        state: "ready",
                        coverage: [{ directory: "/tmp/fixture-project", state: "error" }],
                        sessions: [],
                      },
                    }
                  : { ok: false, code: "HOST_REJECTED", error: "Review metadata failure" }),
              },
              "*",
            );
          });
        }, failure);
        await page.goto(`${url}?status`);
        const section = page.frameLocator("#status");
        await page.waitForFunction(
          (message) =>
            __requests.some((r) => r.path === "toast" && r.body.message.includes(message)),
          failure === "coverage" ? "Session metadata could not be read" : "Review metadata failure",
        );
        await section.getByRole("button", { name: "Refresh", exact: true }).click();
        await section.getByText("Nothing tracked", { exact: true }).waitFor();
        assert.equal(await section.getByRole("button", { name: "New change" }).isEnabled(), true);
        assert.equal(
          await page.evaluate(() => __reviewSubscriptions),
          failure === "subscription" ? 2 : 1,
        );
        assert.equal(
          await page.evaluate(() => __reviewSnapshots),
          failure === "subscription" ? 1 : 2,
        );
        await page.close();
      }
    });
  },
);

test(
  "status treats an absent OpenSpec root as empty without hiding real read failures",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      for (const tracked of [false, true]) {
        const page = await browser.newPage();
        if (!tracked)
          await page.addInitScript(() => {
            let first = true;
            addEventListener("message", (event) => {
              if (first && event.data?.payload?.path === "/changes") {
                first = false;
                __noRoot();
              }
            });
          });
        await page.goto(`${url}?status`);
        const status = page.frameLocator("#status");
        if (tracked) {
          await page.evaluate(() =>
            __sessions([
              {
                id: "fixture-session",
                title: "Fixture",
                projectId: "origin-project",
                directory,
                parentId: null,
                createdAt: 1,
                updatedAt: 1,
                archivedAt: null,
                worktree: { name: "first-change", directory, branch: "first-change" },
                activity: "idle",
                outcome: null,
                items: ["first-change"],
              },
            ]),
          );
          await status.locator("article").waitFor();
          await page.evaluate(() => __noRoot());
          await status.getByRole("button", { name: "Refresh", exact: true }).click();
        }
        await page.waitForFunction(() => __completed.includes("/changes"));
        await status.locator('button[aria-label="Refresh"][aria-busy="false"]').waitFor();
        assert.deepEqual(
          await page.evaluate(() => __requests.filter((r) => r.path === "toast")),
          [],
        );
        await status.getByText("Nothing tracked", { exact: true }).waitFor();
        assert.equal(await status.locator("article").count(), 0);
        assert.equal(await status.getByRole("button", { name: "New change" }).isDisabled(), true);
        assert.equal(await status.getByRole("button", { name: "Open board" }).isEnabled(), true);
        await page.evaluate(() => __noRoot(true));
        await status.getByRole("button", { name: "Refresh", exact: true }).click();
        await page.waitForFunction(() =>
          __requests.some(
            (r) => r.path === "toast" && r.body.message.includes("No usable OpenSpec root"),
          ),
        );
        assert.equal(await status.getByText("Nothing tracked", { exact: true }).isVisible(), false);
        await page.close();
      }
    });
  },
);

test(
  "status empty state requires resolved automatic references and a successful listing",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status&hold-projects`);
      const status = page.frameLocator("#status");
      const empty = status.getByText("Nothing tracked", {
        exact: true,
      });
      const unavailable = status.getByText("Tracking unavailable", { exact: true });
      const refresh = status.getByRole("button", { name: "Refresh", exact: true });
      const busy = refresh.and(status.locator('[aria-busy="true"]'));
      const geometry = () =>
        status.locator("#root").evaluate((root) => ({
          height: root.getBoundingClientRect().height,
          footerTop: root.querySelector(".status-utilities").getBoundingClientRect().top,
        }));
      await busy.waitFor();
      await page.waitForFunction(() =>
        __requests.some((r) => r.path === "workspace-read" && r.body.kind === "projects"),
      );
      assert.equal(await empty.isVisible(), false);
      assert.equal(await unavailable.isVisible(), false);
      assert.equal(await status.getByText("Loading tracked changes…", { exact: true }).count(), 0);
      await page.evaluate(() => __releaseProjectReads());
      await empty.waitFor();
      const emptyGeometry = await geometry();
      await page.evaluate(() => {
        __holdListing();
        __lifecycle("started");
        __lifecycle("completed");
      });
      await busy.waitFor();
      await page.waitForFunction(() => pending.length === 1);
      const duringTurnRefresh = { visible: await empty.isVisible(), ...(await geometry()) };
      assert.equal(await status.getByRole("button", { name: "New change" }).isDisabled(), true);
      await page.evaluate(() => __releaseListing());
      await busy.waitFor({ state: "hidden" });
      assert.equal(await empty.isVisible(), true);
      assert.deepEqual(await geometry(), emptyGeometry);
      await page.evaluate(() => __coverage("loading"));
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && r.body.message.includes("Waiting for session metadata"),
        ),
      );
      assert.equal(await empty.isVisible(), false);
      await unavailable.waitFor();
      await page.evaluate(() => __coverage("ready"));
      await empty.waitFor();
      await page.evaluate(() => __failNextListing());
      await refresh.click();
      await page.waitForFunction(() =>
        __requests.some(
          (r) => r.path === "toast" && r.body.message.includes("Cannot check listing"),
        ),
      );
      assert.equal(await empty.isVisible(), false);
      await unavailable.waitFor();
      const errorGeometry = await geometry();
      await page.evaluate(() => __holdListing());
      await refresh.click();
      await busy.waitFor();
      await page.waitForFunction(() => pending.length === 1);
      assert.equal(await empty.isVisible(), false);
      const duringManualRefresh = { visible: await unavailable.isVisible(), ...(await geometry()) };
      await page.evaluate(() => __releaseListing());
      await empty.waitFor();
      assert.equal(await unavailable.isVisible(), false);
      assert.deepEqual(
        { duringTurnRefresh, duringManualRefresh },
        {
          duringTurnRefresh: { visible: true, ...emptyGeometry },
          duringManualRefresh: { visible: true, ...errorGeometry },
        },
        "retain the displayed message and footer geometry throughout either refresh",
      );
    });
  },
);

test("status clears settled messages when a held read moves to a different context", async () => {
  await withPanel(async (browser, url) => {
    const page = await browser.newPage();
    await page.goto(`${url}?status`);
    const status = page.frameLocator("#status");
    const message = status.locator(".status-message");
    const refresh = status.getByRole("button", { name: "Refresh", exact: true });
    await status.getByText("Nothing tracked", { exact: true }).waitFor();
    await page.evaluate(() => __failNextListing());
    await refresh.click();
    await status.getByText("Tracking unavailable", { exact: true }).waitFor();
    await page.evaluate(() => __holdListing());
    await refresh.click();
    await page.waitForFunction(() => pending.length === 1);
    await page.evaluate(() => __session("other-chat"));
    await message.waitFor({ state: "hidden" });
    await page.evaluate(() => __releaseListing());
    await status.getByText("Nothing tracked", { exact: true }).waitFor();

    // Hold the summaries so the new listing scope is observable before its rows arrive.
    await page.evaluate(() => {
      __planning("replacement-target");
      __root(`${root}-replacement`);
      __holdSummaries();
      __sessions([
        {
          id: "other-chat",
          title: "Fixture",
          projectId: "origin-project",
          directory,
          parentId: null,
          createdAt: 1,
          updatedAt: 1,
          archivedAt: null,
          worktree: null,
          activity: "idle",
          outcome: null,
          items: ["first-change"],
        },
      ]);
    });
    await refresh.click();
    await page.waitForFunction(() => pendingSummaries.length === 1);
    assert.equal(
      await message.isVisible(),
      false,
      "discard the message once a different listing scope is known",
    );
    assert.equal(await status.locator("article").count(), 0);
    await page.evaluate(() => __releaseSummaries());
    await status
      .getByRole("button", { name: "first-change", exact: true })
      .locator(":scope:enabled")
      .waitFor();
    assert.equal(await message.isVisible(), false);
  });
});

test(
  "status name identifies its change without tooltips and stale counts use text rather than alerts",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      await page.evaluate(() => {
        __storage("settings:tooltips", false);
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "idle",
            outcome: null,
            items: ["first-change"],
          },
        ]);
      });
      await page.reload();
      const status = page.frameLocator("#status");
      const open = status.getByRole("button", { name: "first-change", exact: true });
      await open.waitFor();
      assert.equal(await open.getAttribute("aria-description"), "1 of 2 tasks complete");
      assert.equal(await open.getAttribute("title"), null);
      await page.evaluate(() => __failNextListing());
      await status.getByRole("button", { name: "Refresh", exact: true }).click();
      await status.getByText("Last known", { exact: true }).waitFor();
      await status
        .getByRole("progressbar", { name: "Last known: 1 of 2 tasks complete" })
        .waitFor();
      assert.equal(await status.getByRole("alert").count(), 0);
      assert.equal(await open.isDisabled(), true);
      await status.getByRole("button", { name: "Refresh", exact: true }).click();
      await status
        .getByRole("progressbar", { name: "1 of 2 tasks complete", exact: true })
        .waitFor();
      assert.equal(await open.isEnabled(), true);
    });
  },
);

test(
  "status ignores legacy tracking storage quota while retaining automatic references and tooltip updates",
  { skip: workStatusDisabled },
  async () => {
    await withPanel(async (browser, url) => {
      const page = await browser.newPage();
      await page.goto(`${url}?status`);
      const status = page.frameLocator("#status");
      await status.getByText("Nothing tracked", { exact: true }).waitFor();
      await page.evaluate(() => {
        for (let i = 0; i < 1999; i++) __stored()[`tracking:retained-${i}`] = [];
        __storage("settings:tooltips", false);
        __sessions([
          {
            id: "fixture-session",
            title: "Fixture",
            projectId: "origin-project",
            directory,
            parentId: null,
            createdAt: 1,
            updatedAt: 1,
            archivedAt: null,
            worktree: { name: "first-change", directory, branch: "first-change" },
            activity: "idle",
            outcome: null,
            items: ["first-change"],
          },
        ]);
        __mountBoard();
      });
      await status.locator("article").waitFor();
      const board = page.frameLocator("#board");
      await board.getByRole("button", { name: "Settings", exact: true }).click();
      await board.getByRole("switch", { name: "Tooltips", exact: true }).click();
      await page.waitForFunction(() => __stored()["settings:tooltips"] === true);
      assert.equal(
        await page.evaluate(() =>
          __requests.some(
            (r) =>
              r.path === "storage" && r.body.op === "set" && r.body.key.startsWith("tracking:"),
          ),
        ),
        false,
      );
      assert.equal(await status.locator("article").count(), 1);
    });
  },
);
