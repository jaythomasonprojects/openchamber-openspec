"use strict";
(() => {
  // node_modules/@openchamber/sdk/dist/api-version.js
  var OPENCHAMBER_SDK_CHANNEL = "openchamber.sdk";
  var OPENCHAMBER_SDK_API_VERSION = 1;

  // node_modules/@openchamber/sdk/dist/scrollbar-style.js
  var GUEST_SCROLLING_ATTRIBUTE = "data-oc-scrolling";
  var GUEST_SCROLLBAR_CSS = `
:root {
  /* Quiet at rest like the app's own thumbs; hover gives a clear grab target. */
  --oc-scrollbar-thumb: color-mix(in srgb, var(--oc-muted, currentColor) 18%, transparent);
  --oc-scrollbar-thumb-hover: color-mix(in srgb, var(--oc-muted, currentColor) 36%, transparent);
  scrollbar-gutter: stable;
}
* {
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}
:hover, [${GUEST_SCROLLING_ATTRIBUTE}] {
  scrollbar-color: var(--oc-scrollbar-thumb) transparent;
}
/* Chromium's standard scrollbar properties otherwise override its pseudo-elements. */
@supports selector(::-webkit-scrollbar) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-width: auto; scrollbar-color: auto; }
  ::-webkit-scrollbar { width: 6px; height: 6px; background: transparent; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb {
    background: transparent;
    border-radius: 999px;
    min-width: 24px;
    min-height: 24px;
  }
  :hover::-webkit-scrollbar-thumb, [${GUEST_SCROLLING_ATTRIBUTE}]::-webkit-scrollbar-thumb { background: var(--oc-scrollbar-thumb); }
  ::-webkit-scrollbar-thumb:hover { background: var(--oc-scrollbar-thumb-hover); }
  ::-webkit-scrollbar-corner { background: transparent; }
  ::-webkit-scrollbar-button { display: none; width: 0; height: 0; }
}
@media (forced-colors: active) {
  *, :hover, [${GUEST_SCROLLING_ATTRIBUTE}] { scrollbar-color: auto; }
  ::-webkit-scrollbar-thumb, ::-webkit-scrollbar-thumb:hover { background: CanvasText; }
}
`;
  function installGuestScrollbarActivity(doc) {
    const root2 = doc.documentElement;
    if (root2.hasAttribute("data-oc-scrollbar-activity"))
      return;
    root2.setAttribute("data-oc-scrollbar-activity", "");
    const timers = /* @__PURE__ */ new WeakMap();
    doc.addEventListener("scroll", (event) => {
      const target = event.target === doc ? root2 : event.target;
      if (!(target instanceof Element))
        return;
      if (!target.hasAttribute("data-oc-scrolling"))
        target.setAttribute("data-oc-scrolling", "");
      const pending = timers.get(target);
      if (pending !== void 0)
        clearTimeout(pending);
      timers.set(target, setTimeout(() => {
        timers.delete(target);
        target.removeAttribute("data-oc-scrolling");
      }, 1e3));
    }, { capture: true, passive: true });
  }
  var GUEST_SCROLLBAR_SCRIPT = `(${installGuestScrollbarActivity.toString()})(document);`;

  // node_modules/@openchamber/sdk/dist/workspace.js
  var GUEST_STORAGE_KEY_MAX = 128;
  var GUEST_STORAGE_VALUE_BYTES = 65536;

  // node_modules/@openchamber/sdk/dist/shells.js
  var GUEST_SHELL_ID_MAX = 128;
  var GUEST_SHELL_OUTPUT_TAIL_MAX = 65536;

  // node_modules/@openchamber/sdk/dist/microphone.js
  var GUEST_MICROPHONE_SAMPLE_RATE_MIN = 8e3;
  var GUEST_MICROPHONE_SAMPLE_RATE_MAX = 192e3;
  var GUEST_MICROPHONE_OPEN_TIMEOUT_MS = 12e4;
  var createSampleQueue = (capacity) => {
    const chunks = [];
    let offset = 0;
    let queued = 0;
    return {
      push: (samples) => {
        chunks.push(samples);
        queued += samples.length;
        while (queued - offset > capacity && chunks.length > 1) {
          const dropped = chunks.shift();
          queued -= dropped?.length ?? 0;
          offset = 0;
        }
      },
      pull: (out) => {
        let written = 0;
        while (written < out.length && chunks.length > 0) {
          const head = chunks[0];
          const count2 = Math.min(out.length - written, head.length - offset);
          out.set(head.subarray(offset, offset + count2), written);
          written += count2;
          offset += count2;
          if (offset >= head.length) {
            chunks.shift();
            queued -= head.length;
            offset = 0;
          }
        }
        out.fill(0, written);
      },
      clear: () => {
        chunks.length = 0;
        offset = 0;
        queued = 0;
      },
      get size() {
        return queued - offset;
      }
    };
  };

  // node_modules/@openchamber/sdk/dist/status-controls.js
  var GUEST_STATUS_CONTROLS_MAX = 4;
  var GUEST_STATUS_CONTROL_ID = /^[a-z][a-z0-9-]{0,39}$/;
  var GUEST_STATUS_CONTROL_LABEL_MAX = 60;
  var GUEST_STATUS_CONTROL_OPTIONS_MAX = 16;
  var GUEST_STATUS_CONTROL_VALUE_MAX = 80;
  var isControlObject = (value) => Object(value) === value && !Array.isArray(value);
  var hasOnlyKeys = (value, keys) => Object.keys(value).every((key) => keys.includes(key));
  var isLabel = (value) => String(value) === value && value.length >= 1 && value.length <= GUEST_STATUS_CONTROL_LABEL_MAX;
  var isValue = (value) => String(value) === value && value.length >= 1 && value.length <= GUEST_STATUS_CONTROL_VALUE_MAX;
  var isGuestStatusControls = (controls) => {
    if (!Array.isArray(controls) || controls.length > GUEST_STATUS_CONTROLS_MAX)
      return false;
    const ids = /* @__PURE__ */ new Set();
    for (const control of controls) {
      if (!isControlObject(control) || !GUEST_STATUS_CONTROL_ID.test(control.id) || !isLabel(control.label))
        return false;
      if (control.disabled !== void 0 && control.disabled !== true && control.disabled !== false)
        return false;
      if (ids.has(control.id))
        return false;
      ids.add(control.id);
      if (control.kind === "button") {
        if (!hasOnlyKeys(control, ["kind", "id", "label", "disabled"]))
          return false;
        continue;
      }
      if (control.kind !== "select" || !hasOnlyKeys(control, ["kind", "id", "label", "value", "options", "disabled"]))
        return false;
      if (!isValue(control.value) || !Array.isArray(control.options) || control.options.length < 1 || control.options.length > GUEST_STATUS_CONTROL_OPTIONS_MAX)
        return false;
      const values = /* @__PURE__ */ new Set();
      for (const option of control.options) {
        if (!isControlObject(option) || !hasOnlyKeys(option, ["value", "label"]) || !isValue(option.value) || !isLabel(option.label) || values.has(option.value))
          return false;
        values.add(option.value);
      }
      if (!values.has(control.value))
        return false;
    }
    return true;
  };

  // node_modules/@openchamber/sdk/dist/manifest.js
  var GUEST_PROVIDER_LOGO_BYTES_MAX = 1024 * 1024;
  var TRACKER_URL_TOKENS = ["{id}", "{segment}", "{segments+}"];
  var TRACKER_URL_TOKEN_SET = new Set(TRACKER_URL_TOKENS);

  // node_modules/@openchamber/sdk/dist/session-events.js
  var GUEST_SESSION_EVENT_TYPES = [
    "turn-finished",
    "turn-failed",
    "permission-asked",
    "question-asked",
    "turn-started",
    "session-created",
    "session-archived",
    "session-deleted"
  ];
  var SESSION_EVENTS_IDLE_MS = 10 * 6e4;
  var EVENT_TYPES = new Set(GUEST_SESSION_EVENT_TYPES);

  // node_modules/@openchamber/sdk/dist/service-host.js
  var SERVICE_SCHEDULE_IDLE_MS = 10 * 6e4;
  var MENTIONS_IDLE_MS = 10 * 6e4;

  // node_modules/@openchamber/sdk/dist/file-editor.js
  var GUEST_FILE_EDITOR_CONTENT_MAX = 2e7;
  var GUEST_FILE_EDITOR_VERSION_MAX = 256;
  var fileEditorPayloadSize = (value) => "bytes" in value ? value.bytes.byteLength : value.content.length;
  var sameFileEditorDocument = (left, right) => {
    if (left.path !== right.path || left.readOnly !== right.readOnly)
      return false;
    if (left.encoding === "text" || right.encoding === "text") {
      return left.encoding === "text" && right.encoding === "text" && left.content === right.content;
    }
    if (left.bytes.byteLength !== right.bytes.byteLength)
      return false;
    for (let index = 0; index < left.bytes.byteLength; index += 1) {
      if (left.bytes[index] !== right.bytes[index])
        return false;
    }
    return true;
  };

  // node_modules/@openchamber/sdk/dist/popover.js
  var GUEST_POPOVER_ID = /^[A-Za-z0-9_-]{1,80}$/;
  var GUEST_POPOVER_COORDINATE_MAX = 1e5;
  var GUEST_POPOVER_WIDTH_MIN = 160;
  var GUEST_POPOVER_WIDTH_MAX = 640;
  var GUEST_POPOVER_HEIGHT_MIN = 48;
  var GUEST_POPOVER_HEIGHT_MAX = 480;
  var GUEST_POPOVER_DATA_MAX = 16e3;
  var GUEST_POPOVER_DATA_DEPTH_MAX = 32;
  var GUEST_POPOVER_SIDES = ["left", "right", "top", "bottom"];
  var hasBoundedJsonTree = (value, depth = 0, budget = { remaining: GUEST_POPOVER_DATA_MAX }) => {
    if (--budget.remaining < 0 || depth >= GUEST_POPOVER_DATA_DEPTH_MAX)
      return false;
    if (value === null)
      return true;
    const children = Array.isArray(value) ? value : Object(value) === value ? Object.values(value) : [];
    for (const item of children) {
      if (!hasBoundedJsonTree(item, depth + 1, budget))
        return false;
    }
    return true;
  };
  var isFiniteJson = (value) => {
    if (value === null || value === true || value === false)
      return true;
    if (Array.isArray(value))
      return Object.keys(value).every((key) => /^(0|[1-9]\d*)$/.test(key) && Number(key) < value.length) && value.every(isFiniteJson);
    if (Object(value) === value) {
      const prototype = Object.getPrototypeOf(value);
      return (prototype === null || prototype === Object.prototype) && Object.values(value).every(isFiniteJson);
    }
    return String(value) === value || Number.isFinite(value);
  };
  var isGuestPopoverRequest = (request) => {
    try {
      if (String(request.id) !== request.id || !GUEST_POPOVER_ID.test(request.id) || !Number.isFinite(request.anchor.x) || Math.abs(request.anchor.x) > GUEST_POPOVER_COORDINATE_MAX || !Number.isFinite(request.anchor.y) || Math.abs(request.anchor.y) > GUEST_POPOVER_COORDINATE_MAX || !Number.isFinite(request.anchor.width) || !Number.isFinite(request.anchor.height) || request.anchor.width <= 0 || request.anchor.height <= 0 || request.anchor.width > GUEST_POPOVER_COORDINATE_MAX || request.anchor.height > GUEST_POPOVER_COORDINATE_MAX || !Number.isInteger(request.width) || request.width < GUEST_POPOVER_WIDTH_MIN || request.width > GUEST_POPOVER_WIDTH_MAX || !Number.isInteger(request.height) || request.height < GUEST_POPOVER_HEIGHT_MIN || request.height > GUEST_POPOVER_HEIGHT_MAX || request.side !== void 0 && !GUEST_POPOVER_SIDES.includes(request.side) || request.focus !== void 0 && request.focus !== true && request.focus !== false || !hasBoundedJsonTree(request.data) || !isFiniteJson(request.data))
        return false;
      return JSON.stringify(request.data).length <= GUEST_POPOVER_DATA_MAX;
    } catch {
      return false;
    }
  };

  // node_modules/@openchamber/sdk/dist/navigation.js
  var GUEST_COMMIT_SHA = /^[0-9a-f]{7,64}$/i;
  var isGuestCommitSha = (value) => GUEST_COMMIT_SHA.test(value);
  var GUEST_WALKTHROUGH_BASE_MAX = 255;
  var guestNavigationCalls = (request, nextId2, refuse) => ({
    openSurface: (surfaceId, options) => request({
      channel: OPENCHAMBER_SDK_CHANNEL,
      v: OPENCHAMBER_SDK_API_VERSION,
      type: "open-surface",
      id: nextId2(),
      payload: options === void 0 ? { surfaceId } : { surfaceId, options }
    }),
    openCommit: (sha) => isGuestCommitSha(sha) ? request({ channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION, type: "open-commit", id: nextId2(), payload: { sha } }) : refuse("Commit id must be 7 to 64 hex characters."),
    openWalkthrough: ({ base }) => {
      const trimmed = base.trim();
      if (!trimmed || trimmed.length > GUEST_WALKTHROUGH_BASE_MAX)
        return refuse(`Base must contain 1 to ${GUEST_WALKTHROUGH_BASE_MAX} characters.`);
      return request({ channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION, type: "open-walkthrough", id: nextId2(), payload: { base: trimmed } });
    }
  });

  // node_modules/@openchamber/sdk/dist/contract.js
  var GUEST_BLOCK_ANSWER_MAX = 2e3;
  var GUEST_FILE_STAT_KINDS = ["file", "directory", "other", "missing"];
  var isStartSessionResult = (value) => Boolean(value && "sessionId" in value);
  var isPromptResult = (value) => Boolean(value && "sent" in value && !("sessionId" in value));
  var GUEST_TOAST_MAX = 500;
  var GUEST_CLIPBOARD_TEXT_MAX = 32e3;
  var GUEST_COMPOSE_TEXT_MAX = 16e3;
  var GUEST_ATTACH_ID_MAX = 128;
  var GUEST_ATTACH_TITLE_MAX = 200;
  var GUEST_ATTACH_URL_MAX = 2e3;
  var GUEST_ATTACH_TEXT_MAX = 16e3;
  var GUEST_ATTACH_AUTHOR_MAX = 80;
  var GUEST_ATTACH_BRANCH_MAX = 200;
  var GUEST_ATTACH_DATA_MAX = 16e3;
  var GUEST_REQUEST_PATH_MAX = 2e3;
  var GUEST_REQUEST_TIMEOUT_MS = 2e4;
  var GUEST_FILE_PATH_MAX = 1024;
  var GUEST_FILE_CONTENT_MAX = 2e6;
  var GUEST_GENERATE_PROMPT_MAX = 64e3;
  var GUEST_GENERATE_SYSTEM_MAX = 8e3;
  var GUEST_GENERATE_OUTPUT_TOKENS_MAX = 4e3;
  var GUEST_GENERATE_TIMEOUT_MS = 96e4;
  var GUEST_GENERATE_LATE_KEEP_MS = 60 * 6e4;
  var GUEST_BADGE_MAX = 999;
  var GUEST_FRAME_HEIGHT_MAX = 1e4;
  var GUEST_RESOLVE_ERROR_MAX = 500;
  var HOST_REQUEST_ERROR_CODES = [
    "HOST_UNAVAILABLE",
    "HOST_TIMEOUT",
    "HOST_REJECTED",
    "DISCONNECTED",
    "DISABLED",
    "BAD_PATH",
    "NO_INTEGRATION",
    "NO_SERVICE",
    "SERVICE_FAILED",
    "REQUEST_FAILED",
    "RESPONSE_TOO_LARGE",
    "NO_SESSION",
    "SESSION_BUSY",
    "NOT_GRANTED",
    "NO_DIRECTORY",
    "NOT_FOUND",
    "FILE_TOO_LARGE",
    "DENIED",
    "NO_MODEL",
    "MODEL_FAILED",
    "UNSUPPORTED"
  ];
  var SERVICE_STATUS_VALUES = ["stopped", "starting", "ready", "failed"];
  var hostRequestErrorCodeSet = new Set(HOST_REQUEST_ERROR_CODES);
  var isHostRequestErrorCode = (value) => hostRequestErrorCodeSet.has(value);
  var resolveHostRequestErrorCode = (value) => value && isHostRequestErrorCode(value) ? value : "HOST_REJECTED";
  var isJsonValue = (value) => {
    if (value === void 0)
      return false;
    if (value === null || value === true || value === false)
      return true;
    if (String(value) === value)
      return true;
    if (Number(value) === value)
      return Number.isFinite(value);
    if (Array.isArray(value))
      return value.every(isJsonValue);
    if (Object(value) === value)
      return Object.values(value).every(isJsonValue);
    return false;
  };
  var isAttachData = (value) => isJsonValue(value) && JSON.stringify(value).length <= GUEST_ATTACH_DATA_MAX;
  var clampBranch = (value) => value?.trim().slice(0, GUEST_ATTACH_BRANCH_MAX) ?? "";
  var clampAttachRequest = (request) => {
    const id = request.id.trim().slice(0, GUEST_ATTACH_ID_MAX);
    const title = request.title.trim().slice(0, GUEST_ATTACH_TITLE_MAX);
    const url = request.url.trim().slice(0, GUEST_ATTACH_URL_MAX);
    const text = request.text?.trim().slice(0, GUEST_ATTACH_TEXT_MAX);
    const author = request.author?.trim().slice(0, GUEST_ATTACH_AUTHOR_MAX);
    const kind = request.kind === "pull" ? "pull" : "issue";
    const next = {
      providerId: request.providerId.trim(),
      id,
      title: title || id,
      url,
      kind
    };
    if (text) {
      next.text = text;
    }
    if (author) {
      next.author = author;
    }
    if (kind === "pull") {
      const head = clampBranch(request.branches?.head);
      const base = clampBranch(request.branches?.base);
      if (head && base) {
        next.branches = { head, base };
      }
    }
    if (isAttachData(request.data)) {
      next.data = request.data;
    }
    return next;
  };
  var clampStartSessionRequest = (request) => {
    const next = clampAttachRequest(request);
    if (request.projectId)
      next.projectId = request.projectId;
    if (request.navigation)
      next.navigation = request.navigation;
    if (request.worktree) {
      next.worktree = request.worktree;
    }
    return next;
  };
  var clampPromptRequest = (request) => {
    const next = {
      text: request.text.trim().slice(0, GUEST_COMPOSE_TEXT_MAX)
    };
    if (request.send) {
      next.send = true;
    }
    return next;
  };
  var clampBadgeCount = (count2) => {
    if (count2 === null || !Number.isFinite(count2))
      return null;
    return Math.min(GUEST_BADGE_MAX, Math.max(0, Math.round(count2)));
  };
  var clampFrameHeight = (height) => {
    if (!Number.isFinite(height))
      return 0;
    return Math.min(GUEST_FRAME_HEIGHT_MAX, Math.max(0, Math.ceil(height)));
  };
  var isGuestFilePath = (value) => value.length > 0 && value.length <= GUEST_FILE_PATH_MAX && !value.includes("\0") && !value.includes("\\");
  var isGuestRequestPath = (value) => {
    if (!value.startsWith("/") || value.includes("\0") || value.includes("\\") || value.includes("://")) {
      return false;
    }
    if (value.length > GUEST_REQUEST_PATH_MAX) {
      return false;
    }
    const segments = value.split("/");
    return !segments.some((segment) => segment === "." || segment === "..");
  };
  var serviceStatusSet = new Set(SERVICE_STATUS_VALUES);
  var isServiceStatusResult = (value) => Boolean(value && "status" in value && serviceStatusSet.has(String(value.status)) && !("body" in value));
  var isGuestRequestResult = (value) => Boolean(value && "status" in value && "body" in value && Number.isInteger(value.status));
  var isFileReadResult = (value) => Boolean(value && "content" in value && String(value.content) === value.content);
  var isFileWriteResult = (value) => Boolean(value && "written" in value && value.written === true);
  var isFileListResult = (value) => Boolean(value && "entries" in value && Array.isArray(value.entries));
  var fileStatKindSet = new Set(GUEST_FILE_STAT_KINDS);
  var isFileStatResult = (value) => Boolean(value && "kind" in value && "size" in value && fileStatKindSet.has(String(value.kind)) && Number.isFinite(value.size));
  var isGenerateResult = (value) => Boolean(value && "text" in value && String(value.text) === value.text && !("status" in value));
  var HOST_PUSH_TYPES = /* @__PURE__ */ new Set([
    "workspace",
    "shells",
    "ready",
    "directory",
    "session",
    "connection",
    "settings",
    "session-lifecycle",
    "item",
    "resolve",
    "action",
    "service-event",
    "status-control-event",
    "popover-closed",
    "file-open",
    "file-snapshot",
    "file-saved",
    "generate-late",
    "microphone-audio",
    "microphone-ended"
  ]);
  var asWireRecord = (data) => Object(data) === data ? data : null;
  var isNonEmptyString = (value) => String(value) === value && value.length > 0;
  var readResultMessage = (wire) => {
    if (!isNonEmptyString(wire.id))
      return null;
    if (wire.ok === true) {
      const message = {
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "result",
        id: wire.id,
        ok: true
      };
      if (Object(wire.payload) === wire.payload) {
        message.payload = wire.payload;
      }
      return message;
    }
    if (wire.ok === false && isNonEmptyString(wire.error)) {
      return {
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "result",
        id: wire.id,
        ok: false,
        error: wire.error,
        code: resolveHostRequestErrorCode(isNonEmptyString(wire.code) ? wire.code : void 0)
      };
    }
    return null;
  };
  var readHostMessage = (data) => {
    const wire = asWireRecord(data);
    if (!wire || wire.channel !== OPENCHAMBER_SDK_CHANNEL || wire.v !== OPENCHAMBER_SDK_API_VERSION)
      return null;
    if (wire.type === "result")
      return readResultMessage(wire);
    if (!HOST_PUSH_TYPES.has(String(wire.type)) || Object(wire.payload) !== wire.payload)
      return null;
    return wire;
  };

  // node_modules/@openchamber/sdk/dist/session-links.js
  var guestSessionLinkCalls = (request, nextId2, refuse, hostSupportsTargets) => {
    const envelope = { channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION };
    const badTarget = (sessionId) => sessionId !== void 0 && (!sessionId.trim() || sessionId.length > 1024);
    const unsupported = () => refuse("UNSUPPORTED", "This OpenChamber cannot target a session or remove a link.");
    return {
      sessionLink: (payload) => {
        if (badTarget(payload.sessionId))
          return refuse("HOST_REJECTED", "Identity must contain 1 to 1024 characters.");
        if (payload.sessionId !== void 0 && !hostSupportsTargets())
          return unsupported();
        return request({ ...envelope, type: "session-link", id: nextId2(), payload: { ...clampAttachRequest(payload), sessionId: payload.sessionId } });
      },
      sessionUnlink: ({ url, sessionId }) => {
        if (badTarget(sessionId))
          return refuse("HOST_REJECTED", "Identity must contain 1 to 1024 characters.");
        if (!hostSupportsTargets())
          return unsupported();
        const address = url.trim().slice(0, GUEST_ATTACH_URL_MAX);
        if (!address)
          return refuse("BAD_PATH", "A link URL is required.");
        return request({ ...envelope, type: "session-unlink", id: nextId2(), payload: { url: address, sessionId } });
      }
    };
  };

  // node_modules/@openchamber/sdk/dist/project-icon.js
  var isGuestProjectIcon = (value) => {
    if (!value || Object(value) !== value)
      return false;
    const icon2 = value;
    if (icon2.kind === "image") {
      const mime = String(icon2.mime);
      const dataUrl = String(icon2.dataUrl);
      const background = icon2.background === null ? null : String(icon2.background);
      return mime === icon2.mime && mime.length > 0 && dataUrl === icon2.dataUrl && dataUrl.startsWith("data:") && (background === null || background === icon2.background);
    }
    if (icon2.kind === "symbol") {
      const symbol = String(icon2.symbol);
      const color = icon2.color === null ? null : String(icon2.color);
      return symbol === icon2.symbol && symbol.length > 0 && (color === null || color === icon2.color);
    }
    return false;
  };

  // node_modules/@openchamber/sdk/dist/workspace-client.js
  var guestWorkspaceCalls = (send, nextId2, requireIdentity, refuse) => {
    const envelope = { channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION };
    const readWorkspace = async (query) => {
      if (query.kind !== "projects")
        requireIdentity(query.projectId);
      const result = await send({ ...envelope, type: "workspace-read", id: nextId2(), payload: query });
      if (!result || !("kind" in result) || !("state" in result) || result.kind !== query.kind)
        return refuse("Host did not return workspace data.");
      return result;
    };
    return {
      listProjects: async () => {
        const result = await readWorkspace({ kind: "projects" });
        if (result.kind !== "projects")
          return refuse("Expected projects.");
        return result;
      },
      getProjectIcon: async (projectId) => {
        requireIdentity(projectId);
        const result = await send({ ...envelope, type: "project-icon", id: nextId2(), payload: { projectId } });
        if (!isGuestProjectIcon(result))
          return refuse("Host did not return a project icon.");
        return result;
      },
      listWorktrees: async (projectId) => {
        const result = await readWorkspace({ kind: "worktrees", projectId });
        if (result.kind !== "worktrees")
          return refuse("Expected worktrees.");
        return result;
      },
      listSessions: async (projectId) => {
        const result = await readWorkspace({ kind: "sessions", projectId });
        if (result.kind !== "sessions")
          return refuse("Expected sessions.");
        return result;
      }
    };
  };

  // node_modules/@openchamber/sdk/dist/host.js
  var isKeyEvent = (event) => "key" in event && "metaKey" in event && "ctrlKey" in event;
  var isSaveShortcut = (event) => (event.metaKey || event.ctrlKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === "s";
  var HostRequestError = class extends Error {
    code;
    constructor(code, message) {
      super(message);
      this.name = "HostRequestError";
      this.code = code;
    }
  };
  var rejectBadPath = () => Promise.reject(new HostRequestError("BAD_PATH", 'Request path must start with "/" and stay on the declared origin.'));
  var rejectBadFilePath = () => Promise.reject(new HostRequestError("BAD_PATH", `File path must be 1 to ${GUEST_FILE_PATH_MAX} characters without NUL or backslash.`));
  var deviceStorageScope = (options) => {
    if (options === void 0)
      return void 0;
    if (Object(options) !== options || Array.isArray(options) || options.scope !== void 0 && options.scope !== "instance" && options.scope !== "device") {
      throw new HostRequestError("HOST_REJECTED", 'Storage scope must be "instance" or "device".');
    }
    return options.scope === "device" ? "device" : void 0;
  };
  var nextId = (n) => {
    n.value += 1;
    return `oc-${n.value}`;
  };
  var connectHost = (options = {}) => {
    const target = options.target ?? ("window" in globalThis ? window : null);
    if (!target) {
      throw new HostRequestError("HOST_UNAVAILABLE", "No window. connectHost runs in a browser frame.");
    }
    const acceptSource = options.acceptSource ?? ((source) => source === target.parent);
    const requestTimeoutMs = options.requestTimeoutMs ?? GUEST_REQUEST_TIMEOUT_MS;
    const readyListeners = /* @__PURE__ */ new Set();
    const directoryListeners = /* @__PURE__ */ new Set();
    const sessionListeners = /* @__PURE__ */ new Set();
    const lifecycleListeners = /* @__PURE__ */ new Set();
    const connectionListeners = /* @__PURE__ */ new Set();
    const settingsListeners = /* @__PURE__ */ new Set();
    const itemListeners = /* @__PURE__ */ new Set();
    const blockListeners = /* @__PURE__ */ new Set();
    const serviceEventListeners = /* @__PURE__ */ new Set();
    const statusControlListeners = /* @__PURE__ */ new Set();
    const popoverClosedListeners = /* @__PURE__ */ new Set();
    const lateGenerateListeners = /* @__PURE__ */ new Set();
    const unclaimedLateGenerate = [];
    let resolveHandler = null;
    let actionHandler = null;
    const fileOpenListeners = /* @__PURE__ */ new Set();
    const fileSavedListeners = /* @__PURE__ */ new Set();
    let fileSnapshotHandler = null;
    let lastFile = null;
    let saveShortcutInstalled = false;
    const pending = /* @__PURE__ */ new Map();
    const workspaceListeners = /* @__PURE__ */ new Map();
    const shellsListeners = /* @__PURE__ */ new Map();
    let disposed2 = false;
    const ids = { value: 0 };
    let lastReady = null;
    let lastLifecycle = null;
    let popoverPointerActive = false;
    let popoverFocusActive = false;
    let popoverActivityReported = null;
    let microphone = null;
    const lifecycleFromSession = (session) => {
      if (!session)
        return null;
      return {
        sessionId: session.id,
        phase: session.busy ? "started" : "completed"
      };
    };
    const post = (message) => {
      target.parent.postMessage(message, "*");
    };
    const listenForLateGenerate = () => {
      if (disposed2 || target.parent === target || lateGenerateListeners.size === 0 || lastReady?.features?.lateGenerateResults !== true)
        return;
      post({ channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION, type: "generate-late-listen" });
    };
    const emit = (listeners, value) => {
      for (const listener of listeners) {
        try {
          listener(value);
        } catch (error) {
          console.error(error);
        }
      }
    };
    const onMessage = (event) => {
      if (!(event instanceof MessageEvent))
        return;
      if (!acceptSource(event.source))
        return;
      const message = readHostMessage(event.data);
      if (!message)
        return;
      if (message.type === "workspace") {
        const listener = workspaceListeners.get(message.payload.subscriptionId);
        if (listener)
          emit([listener], message.payload.snapshot);
        return;
      }
      if (message.type === "shells") {
        const listener = shellsListeners.get(message.payload.subscriptionId);
        if (listener)
          emit([listener], message.payload.snapshot);
        return;
      }
      if (message.type === "microphone-audio") {
        microphone?.queue.push(message.payload.samples);
        return;
      }
      if (message.type === "microphone-ended") {
        const open = microphone;
        if (!open)
          return;
        microphone = null;
        open.release();
        emit(open.endedListeners, message.payload.reason);
        return;
      }
      if (message.type === "ready") {
        lastReady = message.payload;
        lastLifecycle = lifecycleFromSession(message.payload.session);
        emit(readyListeners, message.payload);
        emit(directoryListeners, message.payload.directory);
        emit(sessionListeners, message.payload.session);
        if (lastLifecycle) {
          emit(lifecycleListeners, lastLifecycle);
        }
        emit(connectionListeners, message.payload.connection);
        emit(settingsListeners, message.payload.settings);
        emit(itemListeners, message.payload.item);
        if (message.payload.block)
          emit(blockListeners, message.payload.block);
        listenForLateGenerate();
        return;
      }
      if (message.type === "service-event") {
        emit(serviceEventListeners, message.payload);
        return;
      }
      if (message.type === "generate-late") {
        if (lateGenerateListeners.size === 0)
          unclaimedLateGenerate.push(message.payload);
        else
          emit(lateGenerateListeners, message.payload);
        return;
      }
      if (message.type === "directory") {
        if (lastReady) {
          lastReady = { ...lastReady, directory: message.payload.directory };
        }
        emit(directoryListeners, message.payload.directory);
        return;
      }
      if (message.type === "session") {
        if (lastReady) {
          lastReady = { ...lastReady, session: message.payload.session };
        }
        if (!message.payload.session) {
          lastLifecycle = null;
        } else if (lastLifecycle?.sessionId !== message.payload.session.id) {
          lastLifecycle = lifecycleFromSession(message.payload.session);
        }
        emit(sessionListeners, message.payload.session);
        return;
      }
      if (message.type === "session-lifecycle") {
        lastLifecycle = message.payload;
        emit(lifecycleListeners, message.payload);
        return;
      }
      if (message.type === "connection") {
        if (lastReady) {
          lastReady = { ...lastReady, connection: message.payload.connection };
        }
        emit(connectionListeners, message.payload.connection);
        return;
      }
      if (message.type === "settings") {
        if (lastReady) {
          lastReady = { ...lastReady, settings: message.payload.settings };
        }
        emit(settingsListeners, message.payload.settings);
        return;
      }
      if (message.type === "item") {
        if (lastReady) {
          lastReady = { ...lastReady, item: message.payload.item };
        }
        emit(itemListeners, message.payload.item);
        const receipt = event.ports[0];
        receipt?.postMessage(null);
        receipt?.close();
        return;
      }
      if (message.type === "status-control-event") {
        emit(statusControlListeners, message.payload);
        return;
      }
      if (message.type === "popover-closed") {
        emit(popoverClosedListeners, message.payload);
        return;
      }
      if (message.type === "action") {
        const answer = (payload) => {
          if (!disposed2)
            post({
              channel: OPENCHAMBER_SDK_CHANNEL,
              v: OPENCHAMBER_SDK_API_VERSION,
              type: "action-result",
              id: message.id,
              payload
            });
        };
        const handler = actionHandler;
        if (!handler) {
          answer({ ok: false, error: "This extension does not handle background actions." });
          return;
        }
        Promise.resolve().then(() => handler(message.payload)).then(() => answer({ ok: true }), (error) => {
          const text = (error instanceof Error ? error.message : String(error)).trim();
          answer({ ok: false, error: (text || "Action failed.").slice(0, GUEST_RESOLVE_ERROR_MAX) });
        });
        return;
      }
      if (message.type === "file-open") {
        const next = message.payload;
        if (lastFile && sameFileEditorDocument(lastFile, next))
          return;
        lastFile = next;
        emit(fileOpenListeners, message.payload);
        return;
      }
      if (message.type === "file-saved") {
        emit(fileSavedListeners, message.payload.version);
        return;
      }
      if (message.type === "file-snapshot") {
        const answer = (payload) => {
          if (!disposed2)
            post({
              channel: OPENCHAMBER_SDK_CHANNEL,
              v: OPENCHAMBER_SDK_API_VERSION,
              type: "file-snapshot-result",
              id: message.id,
              payload
            });
        };
        const fail = (text) => answer({ error: (text.trim() || "Could not read the edited file.").slice(0, GUEST_RESOLVE_ERROR_MAX) });
        const handler = fileSnapshotHandler;
        if (!handler) {
          fail("This extension does not edit files.");
          return;
        }
        Promise.resolve().then(() => handler(message.payload.purpose)).then((snapshot) => {
          if (fileEditorPayloadSize(snapshot) > GUEST_FILE_EDITOR_CONTENT_MAX) {
            fail(`The file is over ${GUEST_FILE_EDITOR_CONTENT_MAX} ${"bytes" in snapshot ? "bytes" : "characters"}.`);
            return;
          }
          if (snapshot.version.length > GUEST_FILE_EDITOR_VERSION_MAX) {
            fail(`The snapshot version is over ${GUEST_FILE_EDITOR_VERSION_MAX} characters.`);
            return;
          }
          answer({ snapshot: "bytes" in snapshot ? { bytes: snapshot.bytes, version: snapshot.version } : { content: snapshot.content, version: snapshot.version } });
        }, (error) => fail(error instanceof Error ? error.message : String(error)));
        return;
      }
      if (message.type === "resolve") {
        const answer = (payload) => {
          post({
            channel: OPENCHAMBER_SDK_CHANNEL,
            v: OPENCHAMBER_SDK_API_VERSION,
            type: "resolve-result",
            id: message.id,
            payload
          });
        };
        const handler = resolveHandler;
        if (!handler) {
          answer({ error: "This extension does not resolve commands." });
          return;
        }
        Promise.resolve().then(() => handler(message.payload)).then((item) => answer({ item: item ? clampAttachRequest(item) : null }), (error) => {
          const text = (error instanceof Error ? error.message : String(error)).trim();
          answer({ error: (text || "Command failed.").slice(0, GUEST_RESOLVE_ERROR_MAX) });
        });
        return;
      }
      const waiter = pending.get(message.id);
      if (!waiter)
        return;
      clearTimeout(waiter.timer);
      pending.delete(message.id);
      if (message.ok) {
        waiter.resolve(message.payload);
        return;
      }
      waiter.reject(new HostRequestError(message.code, message.error));
    };
    target.addEventListener("message", onMessage);
    post({
      channel: OPENCHAMBER_SDK_CHANNEL,
      v: OPENCHAMBER_SDK_API_VERSION,
      type: "hello"
    });
    const send = (message, timeoutMs = requestTimeoutMs) => {
      if (disposed2 || target.parent === target) {
        return Promise.reject(new HostRequestError("HOST_UNAVAILABLE", "No host frame. This page is not in an iframe."));
      }
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          pending.delete(message.id);
          reject(new HostRequestError("HOST_TIMEOUT", "Host did not answer in time."));
        }, timeoutMs);
        pending.set(message.id, { resolve, reject, timer });
        post(message);
      });
    };
    const request = (message) => send(message).then(() => void 0);
    const envelope = { channel: OPENCHAMBER_SDK_CHANNEL, v: OPENCHAMBER_SDK_API_VERSION };
    const notify = (message) => {
      if (!disposed2 && target.parent !== target)
        post(message);
    };
    const requestFileSave = () => notify({ ...envelope, type: "file-save" });
    const postMicrophoneClose = () => {
      if (!disposed2 && target.parent !== target)
        post({ ...envelope, type: "microphone-close", id: nextId(ids) });
    };
    const openMicrophone = async () => {
      if (microphone)
        throw new HostRequestError("HOST_REJECTED", "The microphone is already open in this frame.");
      if (lastReady?.features?.microphone !== true) {
        throw new HostRequestError("UNSUPPORTED", "This OpenChamber cannot share the microphone with extensions.");
      }
      const AudioContextCtor = globalThis.AudioContext;
      if (typeof AudioContextCtor !== "function")
        throw new HostRequestError("UNSUPPORTED", "This frame has no Web Audio.");
      const context = new AudioContextCtor();
      if (context.sampleRate < GUEST_MICROPHONE_SAMPLE_RATE_MIN || context.sampleRate > GUEST_MICROPHONE_SAMPLE_RATE_MAX) {
        void context.close().catch(() => void 0);
        throw new HostRequestError("UNSUPPORTED", `Audio at ${context.sampleRate} Hz is not supported.`);
      }
      const resumed = context.state === "suspended" ? context.resume().catch(() => void 0) : void 0;
      const queue = createSampleQueue(Math.round(context.sampleRate / 4));
      const processor = context.createScriptProcessor(1024, 1, 1);
      processor.onaudioprocess = (event) => queue.pull(event.outputBuffer.getChannelData(0));
      const destination = context.createMediaStreamDestination();
      processor.connect(destination);
      const endedListeners = /* @__PURE__ */ new Set();
      const open = {
        queue,
        endedListeners,
        release: () => {
          processor.onaudioprocess = null;
          processor.disconnect();
          queue.clear();
          for (const track of destination.stream.getTracks())
            track.stop();
          void context.close().catch(() => void 0);
        }
      };
      microphone = open;
      try {
        const result = await send({ ...envelope, type: "microphone-open", id: nextId(ids), payload: { sampleRate: context.sampleRate } }, GUEST_MICROPHONE_OPEN_TIMEOUT_MS);
        if (!result || !("opened" in result) || result.opened !== true) {
          throw new HostRequestError("HOST_REJECTED", "Host did not open the microphone.");
        }
        await resumed;
        if (microphone !== open)
          throw new HostRequestError("DISCONNECTED", "The microphone closed while it was opening.");
      } catch (error) {
        if (microphone === open)
          microphone = null;
        open.release();
        postMicrophoneClose();
        throw error;
      }
      return {
        stream: destination.stream,
        close: () => {
          if (microphone !== open)
            return;
          microphone = null;
          open.release();
          postMicrophoneClose();
        },
        onEnded: (listener) => {
          endedListeners.add(listener);
          return () => {
            endedListeners.delete(listener);
          };
        }
      };
    };
    const onSaveShortcut = (event) => {
      if (!isKeyEvent(event) || !isSaveShortcut(event))
        return;
      event.preventDefault();
      requestFileSave();
    };
    const onPopoverEscape = (event) => {
      if (!isKeyEvent(event) || event.key !== "Escape" || lastReady?.surface !== "popover" || !lastReady.popover)
        return;
      event.preventDefault();
      void closePopover(lastReady.popover.id, "escape").catch(() => void 0);
    };
    const reportPopoverActivity = () => {
      const popover = lastReady?.surface === "popover" ? lastReady.popover : void 0;
      if (!popover)
        return;
      const active2 = popoverPointerActive || popoverFocusActive;
      if (popoverActivityReported === active2)
        return;
      popoverActivityReported = active2;
      void setPopoverAnchorActive(popover.id, active2).catch(() => void 0);
    };
    const onPopoverPointerOver = () => {
      if (lastReady?.surface !== "popover" || popoverPointerActive)
        return;
      popoverPointerActive = true;
      reportPopoverActivity();
    };
    const onPopoverPointerOut = (event) => {
      if (lastReady?.surface !== "popover" || event.relatedTarget !== null || !popoverPointerActive)
        return;
      popoverPointerActive = false;
      reportPopoverActivity();
    };
    const onPopoverFocus = () => {
      if (lastReady?.surface !== "popover" || popoverFocusActive)
        return;
      popoverFocusActive = true;
      reportPopoverActivity();
    };
    const onPopoverBlur = () => {
      if (lastReady?.surface !== "popover" || !popoverFocusActive)
        return;
      popoverFocusActive = false;
      reportPopoverActivity();
    };
    const requireIdentity = (value, maximum = 1024) => {
      if (!value.trim() || value.length > maximum)
        throw new HostRequestError("HOST_REJECTED", `Identity must contain 1 to ${maximum} characters.`);
    };
    const subscribeWorkspace = async (query, listener) => {
      if (query.kind !== "projects")
        requireIdentity(query.projectId);
      const subscriptionId = nextId(ids);
      workspaceListeners.set(subscriptionId, listener);
      try {
        await request({ ...envelope, type: "workspace-subscribe", id: nextId(ids), payload: { subscriptionId, query } });
      } catch (error) {
        workspaceListeners.delete(subscriptionId);
        if (!disposed2)
          post({ ...envelope, type: "workspace-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        throw error;
      }
      return () => {
        if (!workspaceListeners.delete(subscriptionId) || disposed2)
          return;
        post({ ...envelope, type: "workspace-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
      };
    };
    const subscribeShells = async (scope, listener) => {
      if (scope.kind === "session")
        requireIdentity(scope.sessionId);
      if (scope.kind === "project")
        requireIdentity(scope.projectId);
      const subscriptionId = nextId(ids);
      shellsListeners.set(subscriptionId, listener);
      try {
        await request({ ...envelope, type: "shells-subscribe", id: nextId(ids), payload: { subscriptionId, scope } });
      } catch (error) {
        shellsListeners.delete(subscriptionId);
        if (!disposed2)
          post({ ...envelope, type: "shells-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        throw error;
      }
      return () => {
        if (!shellsListeners.delete(subscriptionId) || disposed2)
          return;
        post({ ...envelope, type: "shells-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
      };
    };
    const storage = async (payload) => {
      if ("key" in payload && (payload.key.length === 0 || payload.key.length > GUEST_STORAGE_KEY_MAX)) {
        throw new HostRequestError("HOST_REJECTED", "Storage key must contain 1 to 128 characters.");
      }
      if (payload.op === "set" && !isJsonValue(payload.value)) {
        throw new HostRequestError("HOST_REJECTED", "Storage values must be JSON.");
      }
      if (payload.op === "set" && new TextEncoder().encode(JSON.stringify(payload.value)).length > GUEST_STORAGE_VALUE_BYTES) {
        throw new HostRequestError("HOST_REJECTED", "Storage value exceeds 64 KiB.");
      }
      if (payload.scope === "device" && lastReady?.features?.deviceStorage !== true) {
        throw new HostRequestError("UNSUPPORTED", "This host does not support device storage.");
      }
      const result = await send({ ...envelope, type: "storage", id: nextId(ids), payload });
      if (!result || !("storage" in result) || result.op !== payload.op)
        throw new HostRequestError("HOST_REJECTED", "Host did not return storage data.");
      return result;
    };
    const closePopover = (id, reason) => lastReady?.features?.popovers !== true && !(lastReady?.surface === "popover" && lastReady.popover?.id === id) ? Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support popovers.")) : request({ ...envelope, type: "popover-close", id: nextId(ids), payload: reason ? { id, reason } : { id } });
    const setPopoverAnchorActive = (id, active2) => lastReady?.features?.popovers !== true && !(lastReady?.surface === "popover" && lastReady.popover?.id === id) ? Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support popovers.")) : request({ ...envelope, type: "popover-anchor", id: nextId(ids), payload: { id, active: active2 } });
    target.addEventListener("keydown", onPopoverEscape, true);
    target.addEventListener("pointerover", onPopoverPointerOver);
    target.addEventListener("pointermove", onPopoverPointerOver);
    target.addEventListener("pointerout", onPopoverPointerOut);
    target.addEventListener("focus", onPopoverFocus);
    target.addEventListener("blur", onPopoverBlur);
    return {
      onAction: (handler) => {
        actionHandler = handler;
        return () => {
          if (actionHandler === handler)
            actionHandler = null;
        };
      },
      ...guestWorkspaceCalls(send, () => nextId(ids), requireIdentity, (message) => Promise.reject(new HostRequestError("HOST_REJECTED", message))),
      onProjects: (listener) => subscribeWorkspace({ kind: "projects" }, (snapshot) => {
        if (snapshot.kind === "projects")
          listener(snapshot);
      }),
      onWorktrees: (projectId, listener) => subscribeWorkspace({ kind: "worktrees", projectId }, (snapshot) => {
        if (snapshot.kind === "worktrees")
          listener(snapshot);
      }),
      onSessions: (projectId, listener) => subscribeWorkspace({ kind: "sessions", projectId }, (snapshot) => {
        if (snapshot.kind === "sessions")
          listener(snapshot);
      }),
      onRunningShells: (scope, listener) => subscribeShells(scope, listener),
      readShellOutput: async (shellId, options2) => {
        requireIdentity(shellId, GUEST_SHELL_ID_MAX);
        const cursor = options2?.cursor;
        if (cursor !== void 0 && (!Number.isInteger(cursor) || cursor < 0)) {
          throw new HostRequestError("HOST_REJECTED", "Shell output cursor must be a non-negative integer.");
        }
        const tailBytes = options2?.tailBytes;
        if (tailBytes !== void 0 && (!Number.isInteger(tailBytes) || tailBytes < 1 || tailBytes > GUEST_SHELL_OUTPUT_TAIL_MAX)) {
          throw new HostRequestError("HOST_REJECTED", `Shell output tailBytes must be an integer between 1 and ${GUEST_SHELL_OUTPUT_TAIL_MAX}.`);
        }
        const result = await send({ ...envelope, type: "shell-output", id: nextId(ids), payload: { shellId, cursor, tailBytes } });
        const output = result;
        if (!output || typeof output.output !== "string" || !Number.isFinite(output.cursor)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return shell output.");
        }
        return output;
      },
      stopShell: async (shellId) => {
        requireIdentity(shellId, GUEST_SHELL_ID_MAX);
        const result = await send({ ...envelope, type: "shell-stop", id: nextId(ids), payload: { shellId } });
        if (result?.stopped !== true)
          throw new HostRequestError("HOST_REJECTED", "Host did not stop the shell.");
        return { stopped: true };
      },
      openSession: async (sessionId, options2) => {
        requireIdentity(sessionId);
        await request({ ...envelope, type: "open-session", id: nextId(ids), payload: { sessionId, messageId: options2?.messageId } });
      },
      storage: {
        get: async (key, options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "get", key };
          if (scope)
            payload.scope = scope;
          const result = await storage(payload);
          return result.op === "get" && result.found ? result.value : void 0;
        },
        set: async (key, value, options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "set", key, value };
          if (scope)
            payload.scope = scope;
          await storage(payload);
        },
        delete: async (key, options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "delete", key };
          if (scope)
            payload.scope = scope;
          await storage(payload);
        },
        keys: async (options2) => {
          const scope = deviceStorageScope(options2);
          const payload = { op: "keys" };
          if (scope)
            payload.scope = scope;
          const result = await storage(payload);
          if (result.op !== "keys")
            throw new HostRequestError("HOST_REJECTED", "Expected storage keys.");
          return result.keys;
        }
      },
      onReady: (listener) => {
        readyListeners.add(listener);
        if (lastReady)
          listener(lastReady);
        return () => {
          readyListeners.delete(listener);
        };
      },
      onDirectory: (listener) => {
        directoryListeners.add(listener);
        if (lastReady)
          listener(lastReady.directory);
        return () => {
          directoryListeners.delete(listener);
        };
      },
      onSession: (listener) => {
        sessionListeners.add(listener);
        if (lastReady)
          listener(lastReady.session);
        return () => {
          sessionListeners.delete(listener);
        };
      },
      onSessionLifecycle: (listener) => {
        lifecycleListeners.add(listener);
        if (lastLifecycle)
          listener(lastLifecycle);
        return () => {
          lifecycleListeners.delete(listener);
        };
      },
      onConnection: (listener) => {
        connectionListeners.add(listener);
        if (lastReady)
          listener(lastReady.connection);
        return () => {
          connectionListeners.delete(listener);
        };
      },
      onSettings: (listener) => {
        settingsListeners.add(listener);
        if (lastReady)
          listener(lastReady.settings);
        return () => {
          settingsListeners.delete(listener);
        };
      },
      onItem: (listener) => {
        itemListeners.add(listener);
        if (lastReady)
          listener(lastReady.item);
        return () => {
          itemListeners.delete(listener);
        };
      },
      onBlock: (listener) => {
        blockListeners.add(listener);
        if (lastReady?.block)
          listener(lastReady.block);
        return () => {
          blockListeners.delete(listener);
        };
      },
      onServiceEvent: (listener) => {
        serviceEventListeners.add(listener);
        return () => {
          serviceEventListeners.delete(listener);
        };
      },
      onStatusControl: (listener) => {
        statusControlListeners.add(listener);
        return () => {
          statusControlListeners.delete(listener);
        };
      },
      onPopoverClosed: (listener) => {
        popoverClosedListeners.add(listener);
        return () => {
          popoverClosedListeners.delete(listener);
        };
      },
      setStatusControls: (controls) => {
        if (lastReady?.features?.statusControls !== true) {
          return Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support status controls."));
        }
        if (!isGuestStatusControls(controls)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", "Status controls must have unique bounded ids and valid selected options."));
        }
        return request({ ...envelope, type: "status-controls", id: nextId(ids), payload: { controls } });
      },
      openPopover: (payload) => {
        if (lastReady?.features?.popovers !== true) {
          return Promise.reject(new HostRequestError("UNSUPPORTED", "This host does not support popovers."));
        }
        if (!isGuestPopoverRequest(payload)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", "Popover requests need bounded geometry and JSON data."));
        }
        return request({ ...envelope, type: "popover-open", id: nextId(ids), payload });
      },
      closePopover,
      setPopoverAnchorActive,
      onResolve: (handler) => {
        resolveHandler = handler;
        return () => {
          if (resolveHandler === handler)
            resolveHandler = null;
        };
      },
      toast: (payload) => {
        const message = payload.message.trim();
        if (!message || message.length > GUEST_TOAST_MAX) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `Toast message must contain 1 to ${GUEST_TOAST_MAX} characters.`));
        }
        if (payload.copy && payload.copy !== true && (!payload.copy.text.length || payload.copy.text.length > GUEST_CLIPBOARD_TEXT_MAX)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `Toast copy text must contain 1 to ${GUEST_CLIPBOARD_TEXT_MAX} characters.`));
        }
        return request({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "toast",
          id: nextId(ids),
          payload: { ...payload, message }
        });
      },
      openUrl: (url) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "open-url",
        id: nextId(ids),
        payload: { url }
      }),
      ...guestNavigationCalls(request, () => nextId(ids), (message) => Promise.reject(new HostRequestError("HOST_REJECTED", message))),
      answerBlock: (text) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "block-answer",
        id: nextId(ids),
        payload: { text: text.trim().slice(0, GUEST_BLOCK_ANSWER_MAX) }
      }),
      writeClipboard: (text) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "clipboard-write",
        id: nextId(ids),
        payload: { text }
      }),
      compose: (payload) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "compose",
        id: nextId(ids),
        payload
      }),
      attach: (payload) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "attach",
        id: nextId(ids),
        payload: clampAttachRequest(payload)
      }),
      startSession: async (payload) => {
        if (payload.projectId !== void 0)
          requireIdentity(payload.projectId);
        const worktree = payload.worktree;
        if (worktree && worktree !== true) {
          if (worktree.kind === "existing")
            requireIdentity(worktree.directory);
          else {
            if (worktree.name !== void 0)
              requireIdentity(worktree.name, 200);
            if (worktree.baseBranch !== void 0)
              requireIdentity(worktree.baseBranch, 200);
          }
        }
        const result = await send({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "start-session",
          id: nextId(ids),
          payload: clampStartSessionRequest(payload)
        }, options.requestTimeoutMs ?? 18e4);
        if (!isStartSessionResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return a session.");
        }
        return result;
      },
      prompt: (payload) => send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "prompt",
        id: nextId(ids),
        payload: clampPromptRequest(payload)
      }).then((result) => {
        if (!isPromptResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return a prompt result.");
        }
        return result;
      }),
      ...guestSessionLinkCalls(request, () => nextId(ids), (code, message) => Promise.reject(new HostRequestError(code, message)), () => lastReady?.features?.sessionLinks === true),
      close: () => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "close",
        id: nextId(ids)
      }),
      oauthStart: () => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "oauth-start",
        id: nextId(ids)
      }),
      oauthDisconnect: () => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "oauth-disconnect",
        id: nextId(ids)
      }),
      request: (payload) => (isGuestRequestPath(payload.path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "request",
        id: nextId(ids),
        payload
      }) : rejectBadPath()).then((result) => {
        if (!isGuestRequestResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host request result was empty.");
        }
        return result;
      }),
      serviceRequest: (payload) => (isGuestRequestPath(payload.path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "service-request",
        id: nextId(ids),
        payload
      }) : rejectBadPath()).then((result) => {
        if (!isGuestRequestResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host service request result was empty.");
        }
        return result;
      }),
      serviceStatus: () => send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "service-status",
        id: nextId(ids)
      }).then((result) => {
        if (!isServiceStatusResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return service status.");
        }
        return result;
      }),
      readFile: (path) => (isGuestFilePath(path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "file-read",
        id: nextId(ids),
        payload: { path }
      }) : rejectBadFilePath()).then((result) => {
        if (!isFileReadResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return file content.");
        }
        return result;
      }),
      writeFile: (path, content) => {
        if (!isGuestFilePath(path)) {
          return rejectBadFilePath();
        }
        if (content.length > GUEST_FILE_CONTENT_MAX) {
          return Promise.reject(new HostRequestError("FILE_TOO_LARGE", `Content is over ${GUEST_FILE_CONTENT_MAX} characters.`));
        }
        return send({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "file-write",
          id: nextId(ids),
          payload: { path, content }
        }).then((result) => {
          if (!isFileWriteResult(result)) {
            throw new HostRequestError("HOST_REJECTED", "Host did not confirm the write.");
          }
          return result;
        });
      },
      listDir: (path) => (isGuestFilePath(path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "file-list",
        id: nextId(ids),
        payload: { path }
      }) : rejectBadFilePath()).then((result) => {
        if (!isFileListResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return directory entries.");
        }
        return result;
      }),
      stat: (path) => (isGuestFilePath(path) ? send({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "file-stat",
        id: nextId(ids),
        payload: { path }
      }) : rejectBadFilePath()).then((result) => {
        if (!isFileStatResult(result)) {
          throw new HostRequestError("HOST_REJECTED", "Host did not return file status.");
        }
        return result;
      }),
      generate: (input) => {
        const prompt = input.prompt.trim();
        const system = input.system?.trim();
        if (prompt.length === 0 || prompt.length > GUEST_GENERATE_PROMPT_MAX) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `Prompt must be 1 to ${GUEST_GENERATE_PROMPT_MAX} characters.`));
        }
        if (system !== void 0 && (system.length === 0 || system.length > GUEST_GENERATE_SYSTEM_MAX)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", `System prompt must be 1 to ${GUEST_GENERATE_SYSTEM_MAX} characters.`));
        }
        const maxOutputTokens = input.maxOutputTokens === void 0 ? void 0 : Math.min(GUEST_GENERATE_OUTPUT_TOKENS_MAX, Math.max(1, Math.floor(input.maxOutputTokens)));
        if (maxOutputTokens !== void 0 && !Number.isFinite(maxOutputTokens)) {
          return Promise.reject(new HostRequestError("HOST_REJECTED", "maxOutputTokens must be a number."));
        }
        const payload = { prompt };
        if (system !== void 0)
          payload.system = system;
        if (maxOutputTokens !== void 0)
          payload.maxOutputTokens = maxOutputTokens;
        return send({
          channel: OPENCHAMBER_SDK_CHANNEL,
          v: OPENCHAMBER_SDK_API_VERSION,
          type: "generate",
          id: nextId(ids),
          payload
        }, options.requestTimeoutMs ?? GUEST_GENERATE_TIMEOUT_MS).then((result) => {
          if (!isGenerateResult(result)) {
            throw new HostRequestError("HOST_REJECTED", "Host did not return generated text.");
          }
          return result;
        });
      },
      onLateGenerateResult: (listener) => {
        lateGenerateListeners.add(listener);
        for (const result of unclaimedLateGenerate.splice(0))
          emit([listener], result);
        listenForLateGenerate();
        return () => {
          lateGenerateListeners.delete(listener);
        };
      },
      openMicrophone,
      setBadge: (count2) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "badge",
        id: nextId(ids),
        payload: { count: clampBadgeCount(count2) }
      }),
      setHeight: (height) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "resize",
        id: nextId(ids),
        payload: { height: clampFrameHeight(height) }
      }),
      onFileOpen: (listener) => {
        fileOpenListeners.add(listener);
        if (!saveShortcutInstalled) {
          saveShortcutInstalled = true;
          target.addEventListener("keydown", onSaveShortcut, true);
        }
        if (lastFile)
          listener(lastFile);
        return () => {
          fileOpenListeners.delete(listener);
        };
      },
      onFileSnapshot: (handler) => {
        fileSnapshotHandler = handler;
        return () => {
          if (fileSnapshotHandler === handler)
            fileSnapshotHandler = null;
        };
      },
      onFileSaved: (listener) => {
        fileSavedListeners.add(listener);
        return () => {
          fileSavedListeners.delete(listener);
        };
      },
      reportFileChange: (change) => notify({ ...envelope, type: "file-change", payload: { dirty: change.dirty, edited: change.edited } }),
      requestFileSave,
      reportFileUnsupported: () => notify({ ...envelope, type: "file-unsupported" }),
      dispose: () => {
        for (const subscriptionId of workspaceListeners.keys()) {
          post({ ...envelope, type: "workspace-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        }
        workspaceListeners.clear();
        for (const subscriptionId of shellsListeners.keys()) {
          post({ ...envelope, type: "shells-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        }
        shellsListeners.clear();
        if (microphone) {
          postMicrophoneClose();
          microphone.release();
          microphone = null;
        }
        disposed2 = true;
        resolveHandler = null;
        actionHandler = null;
        fileSnapshotHandler = null;
        fileOpenListeners.clear();
        fileSavedListeners.clear();
        if (saveShortcutInstalled)
          target.removeEventListener("keydown", onSaveShortcut, true);
        target.removeEventListener("message", onMessage);
        target.removeEventListener("keydown", onPopoverEscape, true);
        target.removeEventListener("pointerover", onPopoverPointerOver);
        target.removeEventListener("pointermove", onPopoverPointerOver);
        target.removeEventListener("pointerout", onPopoverPointerOut);
        target.removeEventListener("focus", onPopoverFocus);
        target.removeEventListener("blur", onPopoverBlur);
        for (const waiter of pending.values()) {
          clearTimeout(waiter.timer);
          waiter.reject(new HostRequestError("HOST_UNAVAILABLE", "Host client was disposed."));
        }
        pending.clear();
        readyListeners.clear();
        directoryListeners.clear();
        sessionListeners.clear();
        lifecycleListeners.clear();
        connectionListeners.clear();
        settingsListeners.clear();
        itemListeners.clear();
        blockListeners.clear();
        serviceEventListeners.clear();
        statusControlListeners.clear();
        popoverClosedListeners.clear();
        lateGenerateListeners.clear();
        unclaimedLateGenerate.length = 0;
      }
    };
  };

  // node_modules/@openchamber/sdk/dist/service-providers.js
  var BROWSER_CONTROL_ACTIONS = [
    "browser.open",
    "browser.snapshot",
    "browser.click",
    "browser.type",
    "browser.select",
    "browser.scroll",
    "browser.back",
    "browser.forward",
    "browser.inspect",
    "browser.capture",
    "browser.resize",
    "browser.close"
  ];
  var BROWSER_PROVIDER_IDLE_MS = 10 * 6e4;
  var CONTROL_ACTIONS = new Set(BROWSER_CONTROL_ACTIONS);
  var SOURCE_CONTROL_PROVIDER_IDLE_MS = 10 * 6e4;
  var NOTIFICATIONS_PROVIDER_IDLE_MS = 10 * 6e4;
  var TRACKER_PROVIDER_IDLE_MS = 10 * 6e4;
  var QUOTA_PROVIDER_IDLE_MS = 10 * 6e4;

  // node_modules/@openchamber/sdk/dist/service-surface.js
  var SURFACE_CONTROLLERS = ["none", "agent", "user"];
  var CONTROLLERS = new Set(SURFACE_CONTROLLERS);

  // node_modules/@openchamber/sdk/dist/ui/theme.js
  var TOKEN_VARS = [
    ["--oc-bg", "background"],
    ["--oc-elevated", "elevated"],
    ["--oc-fg", "foreground"],
    ["--oc-muted", "muted"],
    ["--oc-subtle", "subtle"],
    ["--oc-border", "border"],
    ["--oc-hover", "hover"],
    ["--oc-selection", "selection"],
    ["--oc-focus", "focus"],
    ["--oc-primary", "primary"],
    ["--oc-muted-surface", "mutedSurface"],
    ["--oc-elevated-fg", "elevatedForeground"],
    ["--oc-active", "active"],
    ["--oc-selection-fg", "selectionForeground"],
    ["--oc-primary-fg", "primaryForeground"],
    ["--oc-primary-text", "primaryText"],
    ["--oc-success-text", "successText"],
    ["--oc-warning-text", "warningText"],
    ["--oc-error-text", "errorText"],
    ["--oc-info-text", "infoText"],
    ["--oc-success", "success"],
    ["--oc-warning", "warning"],
    ["--oc-error", "error"],
    ["--oc-info", "info"],
    ["--oc-font", "font"],
    ["--oc-mono", "mono"],
    ["--oc-radius", "radius"],
    ["--surface-background", "background"],
    ["--surface-elevated", "elevated"],
    ["--surface-foreground", "foreground"],
    ["--surface-muted-foreground", "muted"],
    ["--surface-subtle", "subtle"],
    ["--interactive-border", "border"],
    ["--interactive-hover", "hover"],
    ["--interactive-selection", "selection"],
    ["--interactive-focus-ring", "focus"],
    ["--primary", "primary"],
    ["--surface-muted", "mutedSurface"],
    ["--surface-elevated-foreground", "elevatedForeground"],
    ["--interactive-active", "active"],
    ["--interactive-selection-foreground", "selectionForeground"],
    ["--primary-foreground", "primaryForeground"],
    ["--primary-text", "primaryText"],
    ["--success-text", "successText"],
    ["--warning-text", "warningText"],
    ["--error-text", "errorText"],
    ["--info-text", "infoText"],
    ["--status-success", "success"],
    ["--status-warning", "warning"],
    ["--status-error", "error"],
    ["--status-info", "info"],
    ["--font-sans", "font"],
    ["--font-mono", "mono"],
    ["--radius", "radius"]
  ];
  var SYNTAX_TOKEN_VARS = [
    ["--oc-syntax-keyword", "--syntax-keyword", "syntaxKeyword"],
    ["--oc-syntax-string", "--syntax-string", "syntaxString"],
    ["--oc-syntax-number", "--syntax-number", "syntaxNumber"],
    ["--oc-syntax-function", "--syntax-function", "syntaxFunction"],
    ["--oc-syntax-type", "--syntax-type", "syntaxType"],
    ["--oc-syntax-comment", "--syntax-comment", "syntaxComment"],
    ["--oc-syntax-variable", "--syntax-variable", "syntaxVariable"],
    ["--oc-syntax-operator", "--syntax-operator", "syntaxOperator"]
  ];
  var applyHostTheme = (theme, root2) => {
    root2.style.colorScheme = theme.mode;
    for (const [name, key] of TOKEN_VARS) {
      root2.style.setProperty(name, theme.tokens[key]);
    }
    for (const [alias, hostName, key] of SYNTAX_TOKEN_VARS) {
      const value = theme.tokens[key] ?? "";
      root2.style.setProperty(alias, value);
      root2.style.setProperty(hostName, value);
    }
    root2.style.setProperty("font-family", theme.tokens.font);
    root2.style.setProperty("font-size", theme.tokens.fontSize ?? "0.875rem");
    root2.style.setProperty("line-height", "1.45");
    root2.style.setProperty("color", theme.tokens.foreground);
  };
  var applyHostReady = (ctx, root2) => {
    applyHostTheme(ctx.theme, root2);
    if (root2.dataset) {
      root2.dataset.ocSurface = ctx.surface;
      root2.dataset.ocTheme = ctx.theme.mode;
    }
  };

  // node_modules/@openchamber/sdk/dist/ui/style.js
  var OC_ALIAS = {
    "surface-background": "bg",
    "surface-elevated": "elevated",
    "surface-elevated-foreground": "elevated-fg",
    "surface-foreground": "fg",
    "surface-muted-foreground": "muted",
    "surface-muted": "muted-surface",
    "surface-subtle": "subtle",
    "interactive-border": "border",
    "interactive-hover": "hover",
    "interactive-active": "active",
    "interactive-selection": "selection",
    "interactive-selection-foreground": "selection-fg",
    "interactive-focus-ring": "focus",
    "primary": "primary",
    "primary-foreground": "primary-fg",
    "primary-text": "primary-text",
    "success-text": "success-text",
    "warning-text": "warning-text",
    "error-text": "error-text",
    "info-text": "info-text",
    "status-success": "success",
    "status-warning": "warning",
    "status-error": "error",
    "status-info": "info",
    "font-sans": "font",
    "font-mono": "mono",
    "radius": "radius"
  };
  var v = (name, fallback) => `var(--${name}, var(--oc-${OC_ALIAS[name]}, ${fallback}))`;
  var bg = v("surface-background", "transparent");
  var elevated = v("surface-elevated", "transparent");
  var elevatedFg = v("surface-elevated-foreground", "inherit");
  var fg = v("surface-foreground", "inherit");
  var muted = v("surface-muted-foreground", "gray");
  var secondary = v("surface-muted", "transparent");
  var border = v("interactive-border", "currentColor");
  var hover = v("interactive-hover", "transparent");
  var active = v("interactive-active", "transparent");
  var selection = v("interactive-selection", "transparent");
  var selectionFg = v("interactive-selection-foreground", "inherit");
  var primary = v("primary", "currentColor");
  var primaryText = v("primary-text", "inherit");
  var errorText = v("error-text", "inherit");
  var font = v("font-sans", "inherit");
  var mono = v("font-mono", "monospace");
  var radius = v("radius", "9px");
  var controlRadius = `calc(${radius} - 2px)`;
  var smallRadius = `calc(${radius} - 4px)`;
  var mix = (color, pct, base = "transparent") => `color-mix(in srgb, ${color} ${pct}%, ${base})`;
  var focusFill = `background-image: linear-gradient(${hover}, ${hover});`;
  var field = (edge, width = "0.5px") => `box-shadow: inset 0 0 0 ${width} ${edge}, var(--oc-sdk-field-lift);`;
  var raised = "border-color: var(--oc-sdk-edge); box-shadow: var(--oc-sdk-raised-lift);";
  var litButton = "box-shadow: var(--oc-sdk-lit);";
  var darkLift = `inset 0 0.5px 0 0 ${mix(fg, 8)}, 0 1px 2px 0 rgb(0 0 0 / 0.4)`;
  var THEME_VARS = `
:root {
  --oc-sdk-edge: ${mix(fg, 16)};
  --oc-sdk-field-bg: ${elevated};
  --oc-sdk-raised-bg: ${bg};
  --oc-sdk-field-lift: inset 0 1px 2px 0 rgb(0 0 0 / 0.04);
  --oc-sdk-raised-lift: 0 1px 1.5px 0 rgb(0 0 0 / 0.08);
  --oc-sdk-lit: inset 0 1px 0 0 rgb(255 255 255 / 0.2), 0 1px 1.5px 0 rgb(0 0 0 / 0.1);
  --oc-sdk-float-edge: rgb(0 0 0 / 0.14);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.7), 0 1px 2px -0.5px rgb(0 0 0 / 0.06), 0 4px 8px -2px rgb(0 0 0 / 0.08), 0 12px 20px -4px rgb(0 0 0 / 0.06);
}
:root[data-oc-theme="dark"] {
  --oc-sdk-edge: ${mix(fg, 14)};
  --oc-sdk-field-bg: ${mix(bg, 50, elevated)};
  --oc-sdk-raised-bg: ${elevated};
  --oc-sdk-field-lift: ${darkLift};
  --oc-sdk-raised-lift: ${darkLift};
  --oc-sdk-lit: ${darkLift};
  --oc-sdk-float-edge: rgb(0 0 0 / 0.55);
  --oc-sdk-float: inset 0 1px 0 0 rgb(255 255 255 / 0.04), inset 0 0 0 0.5px rgb(255 255 255 / 0.08), 0 8px 16px 0 rgb(0 0 0 / 0.25), 0 4px 8px 0 rgb(0 0 0 / 0.25);
}`;
  var tone = (name) => {
    const color = v(`status-${name}`, "currentColor");
    return `
.oc-sdk[data-tone="${name}"], .oc-sdk [data-tone="${name}"] { --oc-sdk-tone: ${color}; --oc-sdk-tone-text: ${v(`${name}-text`, "inherit")}; }`;
  };
  var len = (px) => `calc(${px}rem / 14)`;
  var UI_SIZE_CSS = `
.oc-sdk { box-sizing: border-box; font-size: 0.875rem; line-height: 1.45; }
.oc-sdk *, .oc-sdk *::before, .oc-sdk *::after { box-sizing: border-box; }
/* :where() keeps the reset at zero specificity so every primitive class below overrides it. */
:where(.oc-sdk) :where(button, input, textarea), :where(button.oc-sdk, input.oc-sdk, textarea.oc-sdk) { font: inherit; color: inherit; margin: 0; }
:where(.oc-sdk) :where(button), :where(button.oc-sdk) { cursor: pointer; background: none; border: 0; padding: 0; }
.oc-sdk button:disabled, button.oc-sdk:disabled, .oc-sdk[aria-disabled="true"], .oc-sdk [aria-disabled="true"] { opacity: .5; pointer-events: none; }

.oc-sdk-btn { display: inline-flex; align-items: center; justify-content: center; gap: ${len(8)}; height: ${len(32)}; padding: 0 ${len(12)}; border: 1px solid transparent; font-size: 0.875rem; font-weight: 500; line-height: 1; white-space: nowrap; }
.oc-sdk-btn[data-size="sm"] { gap: ${len(6)}; height: ${len(28)}; padding: 0 ${len(10)}; font-size: 0.8125rem; }
.oc-sdk-btn[data-size="xs"] { gap: ${len(4)}; height: ${len(24)}; padding: 0 ${len(8)}; font-size: 0.75rem; }
.oc-sdk-btn[data-loading="true"] { opacity: .5; pointer-events: none; }
.oc-sdk-btn > .oc-sdk-spinner-ring { width: ${len(14)}; height: ${len(14)}; }

.oc-sdk-field { display: flex; flex-direction: column; gap: ${len(4)}; min-width: 0; }
.oc-sdk-field-label { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-field-note { font-size: 0.75rem; }
.oc-sdk-input { display: block; width: 100%; min-width: 0; height: ${len(32)}; padding: 0 ${len(10)}; border: 0; font-size: 0.875rem; line-height: 1.45; appearance: none; }
textarea.oc-sdk-input { height: auto; padding: ${len(8)} ${len(10)}; resize: vertical; }

.oc-sdk-search { position: relative; min-width: 0; }
.oc-sdk-search .oc-sdk-input { padding-left: ${len(34)}; padding-right: ${len(34)}; }
.oc-sdk-search-icon { position: absolute; left: ${len(11)}; top: 50%; transform: translateY(-50%); pointer-events: none; }
.oc-sdk-search-clear { position: absolute; right: ${len(6)}; top: 50%; transform: translateY(-50%); display: none; align-items: center; justify-content: center; width: ${len(24)}; height: ${len(24)}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-clear { display: inline-flex; }

.oc-sdk-select { position: relative; display: flex; flex-direction: column; gap: ${len(4)}; min-width: 0; }
.oc-sdk-trigger { display: inline-flex; align-items: center; gap: ${len(6)}; align-self: flex-start; width: auto; max-width: 100%; min-width: 0; height: ${len(28)}; padding: 0 ${len(10)}; border: 1px solid transparent; font-size: 0.8125rem; text-align: left; }
.oc-sdk-trigger-value { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-trigger-chevron { flex: 0 0 auto; }
.oc-sdk-popup { position: fixed; z-index: 50; display: flex; flex-direction: column; gap: ${len(2)}; min-width: ${len(160)}; max-width: calc(100vw - ${len(16)}); max-height: min(${len(320)}, calc(100vh - ${len(16)})); overflow: auto; padding: ${len(4)}; border: 1px solid transparent; }
.oc-sdk-popup-search { flex: 0 0 auto; padding: ${len(2)} ${len(2)} ${len(4)}; }
.oc-sdk-popup-search .oc-sdk-input { height: ${len(28)}; font-size: 0.8125rem; }
.oc-sdk-option { display: flex; align-items: center; gap: ${len(8)}; width: 100%; padding: ${len(6)} ${len(8)}; font-size: 0.8125rem; text-align: left; }
.oc-sdk-option-label { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-option-hint { flex: 0 0 auto; font-size: 0.75rem; }
.oc-sdk-option-check { flex: 0 0 auto; display: inline-flex; width: ${len(14)}; visibility: hidden; }
.oc-sdk-option[aria-selected="true"] > .oc-sdk-option-check { visibility: visible; }
.oc-sdk-popup-empty { padding: ${len(8)}; font-size: 0.8125rem; }

.oc-sdk-check { display: inline-flex; align-items: flex-start; gap: ${len(8)}; width: 100%; text-align: left; }
.oc-sdk-check-box { flex: 0 0 auto; display: inline-flex; align-items: center; justify-content: center; width: ${len(14)}; height: ${len(14)}; margin-top: ${len(3)}; border: 1px solid transparent; }
.oc-sdk-check-box > svg { display: none; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box > svg { display: block; }
.oc-sdk-check-thumb { flex: 0 0 auto; position: relative; width: ${len(36)}; height: ${len(20)}; --oc-sdk-thumb-travel: ${len(16)}; }
.oc-sdk-check-thumb::after { content: ""; position: absolute; top: ${len(2)}; left: ${len(2)}; width: ${len(16)}; height: ${len(16)}; }
.oc-sdk-check-text { display: flex; flex-direction: column; min-width: 0; }
.oc-sdk-check-label { font-size: 0.875rem; }
.oc-sdk-check-desc { font-size: 0.75rem; }

.oc-sdk-tabs { display: inline-flex; gap: ${len(2)}; padding: ${len(2)}; max-width: 100%; overflow: auto; }
.oc-sdk-tab { display: inline-flex; align-items: center; gap: ${len(6)}; height: ${len(28)}; padding: 0 ${len(10)}; border: 1px solid transparent; font-size: 0.8125rem; font-weight: 500; white-space: nowrap; }
.oc-sdk-tab-count { font-size: 0.75rem; font-variant-numeric: tabular-nums; }

.oc-sdk-badge { display: inline-flex; align-items: center; padding: ${len(1)} ${len(6)}; font-size: ${len(11)}; font-weight: 500; line-height: ${len(16)}; white-space: nowrap; }

.oc-sdk-list { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.oc-sdk-row { display: flex; align-items: center; gap: ${len(8)}; width: 100%; padding: ${len(6)} ${len(8)}; text-align: left; }
.oc-sdk-row-lead { flex: 0 0 auto; width: ${len(64)}; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-main { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; }
.oc-sdk-row-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.oc-sdk-row-sub { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 0.75rem; }
.oc-sdk-row-meta { flex: 0 0 auto; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-list-empty { padding: ${len(16)} ${len(8)}; text-align: center; font-size: 0.8125rem; }

.oc-sdk-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${len(4)}; padding: ${len(40)} ${len(16)}; text-align: center; }
.oc-sdk-empty-title { margin: 0; font-size: 0.8125rem; font-weight: 600; }
.oc-sdk-empty-body { margin: 0; max-width: 32rem; font-size: 0.8125rem; }
.oc-sdk-empty-action { margin-top: ${len(12)}; }

@keyframes oc-sdk-spin { to { transform: rotate(360deg); } }
.oc-sdk-spinner { display: inline-flex; align-items: center; gap: ${len(8)}; font-size: 0.8125rem; }
.oc-sdk-spinner-ring { width: ${len(16)}; height: ${len(16)}; border: 2px solid transparent; animation: oc-sdk-spin .8s linear infinite; }
.oc-sdk-spinner[data-size="sm"] .oc-sdk-spinner-ring { width: ${len(12)}; height: ${len(12)}; }

.oc-sdk-banner { display: flex; align-items: flex-start; gap: ${len(12)}; padding: ${len(8)} ${len(12)}; border: 1px solid transparent; }
.oc-sdk-banner-text { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: ${len(2)}; }
.oc-sdk-banner-title { font-size: 0.8125rem; font-weight: 500; }
.oc-sdk-banner-body { font-size: 0.8125rem; }
.oc-sdk-banner-action { flex: 0 0 auto; }

.oc-sdk-separator { display: flex; align-items: center; gap: ${len(8)}; width: 100%; margin: ${len(8)} 0; font-size: 0.75rem; }
.oc-sdk-separator::before, .oc-sdk-separator::after { content: ""; flex: 1 1 auto; height: 1px; }
.oc-sdk-separator[data-labeled="false"]::after { display: none; }
.oc-sdk-popup > .oc-sdk-separator { margin: ${len(4)} 0; }

.oc-sdk-progress { display: flex; flex-direction: column; gap: ${len(4)}; min-width: 0; }
.oc-sdk-progress-label { display: flex; justify-content: space-between; font-size: 0.75rem; font-variant-numeric: tabular-nums; }
.oc-sdk-progress-track { height: ${len(6)}; overflow: hidden; }
.oc-sdk-progress-fill { height: 100%; transform-origin: left; transition: transform 200ms ease-out; }
.oc-sdk-progress-value { display: inline-flex; align-items: center; gap: ${len(2)}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { font-weight: 600; }

.oc-sdk-menu { position: relative; display: inline-flex; }

.oc-sdk-text { white-space: pre-wrap; overflow-wrap: anywhere; }
.oc-sdk-text img { display: block; max-width: 100%; margin: ${len(8)} 0; }

/* Under a finger the controls reach the app's touch sizes: rows and options 44px like its sheets, every other
   control at least 36px. Inputs keep 16px text, below which iOS zooms the page on focus. */
@media (pointer: coarse) {
  .oc-sdk-btn, .oc-sdk-input { height: ${len(40)}; }
  .oc-sdk-btn[data-size="sm"], .oc-sdk-btn[data-size="xs"], .oc-sdk-trigger, .oc-sdk-tab, .oc-sdk-popup-search .oc-sdk-input { height: ${len(36)}; }
  .oc-sdk-input, .oc-sdk-popup-search .oc-sdk-input { font-size: max(16px, 0.875rem); }
  .oc-sdk-search-clear { width: ${len(36)}; height: ${len(36)}; right: 0; }
  .oc-sdk-row, .oc-sdk-option { min-height: ${len(44)}; }
  .oc-sdk-check { min-height: ${len(36)}; padding: ${len(8)} 0; }
}
`;
  var GUEST_UI_LOOK_CSS = `${THEME_VARS}
.oc-sdk { color: ${fg}; font-family: ${font}; }
.oc-sdk :focus-visible, .oc-sdk:focus-visible { outline: none; }
.oc-sdk :where(button, a[href], [role="button"], [role="tab"], [role="option"]):focus-visible, button.oc-sdk:focus-visible { ${focusFill} }
.oc-sdk-mono { font-family: ${mono}; }
.oc-sdk-muted { color: ${muted}; }
${tone("success")}${tone("warning")}${tone("error")}${tone("info")}
.oc-sdk[data-tone="primary"], .oc-sdk [data-tone="primary"] { --oc-sdk-tone: ${primary}; --oc-sdk-tone-text: ${primaryText}; }

.oc-sdk-btn { border-radius: ${controlRadius}; transition: background 150ms ease-out, color 150ms ease-out; }
.oc-sdk-btn[data-size="xs"] { border-radius: ${smallRadius}; }
.oc-sdk-btn[data-variant="default"] { color: ${primaryText}; background: ${mix(primary, 10, bg)}; border-color: ${mix(primary, 12)}; ${litButton} }
.oc-sdk-btn[data-variant="default"]:hover { background: ${mix(primary, 16, bg)}; }
.oc-sdk-btn[data-variant="default"]:active { background: ${mix(primary, 22, bg)}; box-shadow: none; }
.oc-sdk-btn[data-variant="secondary"] { background: ${secondary}; color: var(--oc-fg); }
.oc-sdk-btn[data-variant="secondary"]:hover { background-image: linear-gradient(${hover}, ${hover}); }
.oc-sdk-btn[data-variant="secondary"]:active { background-image: linear-gradient(${active}, ${active}); }
.oc-sdk-btn[data-variant="outline"] { background: var(--oc-sdk-raised-bg); color: ${elevatedFg}; ${raised} }
.oc-sdk-btn[data-variant="outline"]:hover { background-image: linear-gradient(${hover}, ${hover}); }
.oc-sdk-btn[data-variant="outline"]:active { background-image: linear-gradient(${active}, ${active}); box-shadow: none; }
.oc-sdk-btn[data-variant="ghost"] { background: transparent; }
.oc-sdk-btn[data-variant="ghost"]:hover { background: ${hover}; }
.oc-sdk-btn[data-variant="ghost"]:active { background: ${active}; }
.oc-sdk-btn[data-variant="destructive"] { --oc-sdk-tone: ${v("status-error", "red")}; color: ${errorText}; background: ${mix("var(--oc-sdk-tone)", 7, bg)}; border-color: ${mix("var(--oc-sdk-tone)", 12)}; ${litButton} }
.oc-sdk-btn[data-variant="destructive"]:hover { background: ${mix("var(--oc-sdk-tone)", 9, bg)}; }
.oc-sdk-btn[data-variant="destructive"]:active { background: ${mix("var(--oc-sdk-tone)", 11, bg)}; box-shadow: none; }

.oc-sdk-field-note { color: ${muted}; }
.oc-sdk-field[data-invalid="true"] .oc-sdk-field-note { color: ${errorText}; }
.oc-sdk-input { border-radius: ${controlRadius}; background: var(--oc-sdk-field-bg); color: ${elevatedFg}; ${field("var(--oc-sdk-edge)")} transition: background 150ms ease-out; }
.oc-sdk-input::placeholder { color: ${muted}; }
.oc-sdk-input:hover:not(:focus) { background-image: linear-gradient(${hover}, ${hover}); }
.oc-sdk-input:focus, .oc-sdk-input:focus-visible { ${field(mix(fg, 26), "1px")} }
.oc-sdk-field[data-invalid="true"] .oc-sdk-input, .oc-sdk-field[data-invalid="true"] .oc-sdk-input:focus { ${field(v("status-error", "red"), "1px")} }
.oc-sdk-input[data-mono="true"] { font-family: ${mono}; }

.oc-sdk-search-icon { color: ${muted}; }
.oc-sdk-search[data-active="true"] .oc-sdk-search-icon { color: ${primary}; }
.oc-sdk-search-clear { border-radius: ${smallRadius}; color: ${muted}; }
.oc-sdk-search-clear:hover { background: ${hover}; color: ${fg}; }

.oc-sdk-trigger { border-radius: ${controlRadius}; background: var(--oc-sdk-raised-bg); color: ${elevatedFg}; ${raised} transition: background 150ms ease-out; }
.oc-sdk-trigger:hover { background-image: linear-gradient(${hover}, ${hover}); }
.oc-sdk-trigger[aria-expanded="true"] { background-image: linear-gradient(${active}, ${active}); }
.oc-sdk-trigger-value[data-empty="true"] { color: ${muted}; }
.oc-sdk-trigger-chevron { color: ${muted}; }
/* The app's floating level: the glass edge (a hairline ring and a lit top line, dark outside and light inside in dark themes) over soft shadows. The outer ring is the border, over the page like the app's. */
.oc-sdk-popup { --surface-foreground: ${elevatedFg}; border-color: var(--oc-sdk-float-edge); border-radius: 12px; background: ${elevated}; background-clip: padding-box; color: ${elevatedFg}; box-shadow: var(--oc-sdk-float); }
.oc-sdk-option { border-radius: 8px; }
.oc-sdk-option[data-active="true"] { background: ${hover}; }
/* A selected option shows a check mark in the text colour, like the app's own pickers. Options without the mark come
   from bundles built before it existed and keep the selection fill as their only sign of the choice. */
.oc-sdk-option[aria-selected="true"]:not([data-mark]) { background: ${selection}; color: ${selectionFg}; }
.oc-sdk-option-check { color: ${fg}; }
.oc-sdk-option[data-destructive="true"] { color: ${errorText}; }
.oc-sdk-option[data-destructive="true"][data-active="true"] { background: ${mix(v("status-error", "red"), 10)}; }
.oc-sdk-option-hint { color: ${muted}; }
.oc-sdk-popup-empty { color: ${muted}; }

/* Checked stays neutral: the mark carries the state, and the primary colour stays with primary actions. */
.oc-sdk-check-box { border-color: ${border}; border-radius: 4px; color: ${fg}; transition: border-color 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-box { border-color: ${mix(fg, 60, border)}; }
.oc-sdk-check-thumb { border-radius: 9999px; background: ${border}; transition: background 150ms ease-out; }
.oc-sdk-check-thumb::after { border-radius: 9999px; background: ${bg}; transition: transform 150ms ease-out; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb { background: ${primary}; }
.oc-sdk-check[aria-checked="true"] .oc-sdk-check-thumb::after { transform: translateX(var(--oc-sdk-thumb-travel, 16px)); }
.oc-sdk-check:focus-visible { box-shadow: none; }
.oc-sdk-check:focus-visible .oc-sdk-check-box, .oc-sdk-check:focus-visible .oc-sdk-check-thumb { ${focusFill} }
.oc-sdk-check-desc { color: ${muted}; }

.oc-sdk-tabs { border-radius: 10px; }
.oc-sdk-tabs[data-track="true"] { background: ${mix(fg, 4)}; box-shadow: inset 0 1px 2px 0 rgb(0 0 0 / 0.16); }
.oc-sdk-tab { border-radius: 8px; color: ${muted}; transition: color 150ms ease-out, background 150ms ease-out; }
.oc-sdk-tab:hover { color: ${fg}; }
.oc-sdk-tab[aria-selected="true"] { color: ${selectionFg}; background: ${selection}; border-color: ${border}; }
.oc-sdk-tabs[data-track="true"] .oc-sdk-tab[aria-selected="true"] { color: ${elevatedFg}; background: var(--oc-sdk-raised-bg); ${raised} }
.oc-sdk-tab-count { color: ${muted}; }

/* The app's neutral badge: a step of the text colour, the same in every theme. */
.oc-sdk-badge { border-radius: 9999px; background: ${mix(fg, 6)}; color: ${muted}; }
.oc-sdk-badge[data-tone] { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); background: ${mix("var(--oc-sdk-tone)", 15)}; }

.oc-sdk-row { border-radius: 6px; transition: background 120ms ease-out; }
.oc-sdk-row:hover, .oc-sdk-row[data-active="true"] { background: ${hover}; }
.oc-sdk-row[aria-selected="true"] { background: ${selection}; color: ${selectionFg}; }
.oc-sdk-row-lead { font-family: ${mono}; color: ${muted}; }
.oc-sdk-row-sub { color: ${muted}; }
.oc-sdk-row-meta { color: ${muted}; }
.oc-sdk-row[aria-selected="true"] .oc-sdk-row-lead, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-sub, .oc-sdk-row[aria-selected="true"] .oc-sdk-row-meta { color: inherit; opacity: .75; }
.oc-sdk-list-empty { color: ${muted}; }

.oc-sdk-empty-body { color: ${muted}; }

.oc-sdk-spinner { color: ${muted}; }
.oc-sdk-spinner-ring { border-color: ${border}; border-top-color: ${primary}; border-radius: 9999px; }

/* Set apart by its tint alone, like the app's banners. */
.oc-sdk-banner { border-color: transparent; border-radius: 8px; background: ${mix("var(--oc-sdk-tone)", 10)}; }
.oc-sdk-banner-title { color: var(--oc-sdk-tone-text, var(--oc-sdk-tone)); }
.oc-sdk-banner-body { color: ${muted}; }

.oc-sdk-separator { color: ${muted}; }
.oc-sdk-separator::before, .oc-sdk-separator::after { background: ${mix(border, 40)}; }

.oc-sdk-progress-label { color: ${muted}; }
/* The app's progress: a groove a step of the text colour, green once done. Older bundles mark done only through aria-valuenow. */
.oc-sdk-progress-track { border-radius: 9999px; background: ${mix(fg, 6)}; }
.oc-sdk-progress-fill { border-radius: 9999px; background: var(--oc-sdk-tone, ${primary}); }
.oc-sdk-progress-track[aria-valuenow="100"] > .oc-sdk-progress-fill:not([data-tone]) { background: ${v("status-success", "currentColor")}; }
.oc-sdk-progress[data-done="true"] .oc-sdk-progress-value { color: ${v("success-text", "inherit")}; }

.oc-sdk-text a { color: ${primaryText}; text-decoration: underline; text-underline-offset: 2px; }
.oc-sdk-text img { border-radius: 8px; border: 1px solid ${mix(border, 60)}; }
`;
  var UI_CSS = `
${GUEST_SCROLLBAR_CSS}
${UI_SIZE_CSS}
${GUEST_UI_LOOK_CSS}`;

  // node_modules/@openchamber/sdk/dist/ui/dom.js
  var STYLE_ID = "oc-sdk-ui-style";
  var clearNode = (node) => {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  };
  var ensureStyle = (css) => {
    const existing = document.getElementById(STYLE_ID);
    if (existing instanceof HTMLStyleElement) {
      if (existing.textContent !== css) {
        existing.textContent = css;
      }
      return;
    }
    installGuestScrollbarActivity(document);
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = css;
    document.head.appendChild(style);
  };
  var el = (tag, className) => {
    const node = document.createElement(tag);
    if (className) {
      node.className = className;
    }
    return node;
  };
  var button = (className) => {
    const node = el("button", className);
    node.type = "button";
    return node;
  };
  var setText = (node, text) => {
    const next = text ?? "";
    if (node.textContent !== next) {
      node.textContent = next;
    }
  };
  var setAttr = (node, name, value) => {
    if (value === void 0 || value === null || value === "") {
      node.removeAttribute(name);
    } else if (node.getAttribute(name) !== value) {
      node.setAttribute(name, value);
    }
  };
  var onOutsideClick = (node, handler) => {
    const listener = (event) => {
      if (event.target instanceof Node && node.contains(event.target)) {
        return;
      }
      handler();
    };
    document.addEventListener("pointerdown", listener, true);
    return () => {
      document.removeEventListener("pointerdown", listener, true);
    };
  };

  // node_modules/@openchamber/sdk/dist/ui/button.js
  var ring = () => {
    const spinner = document.createElement("span");
    spinner.className = "oc-sdk-spinner-ring";
    spinner.setAttribute("aria-hidden", "true");
    return spinner;
  };
  var mountButton = (root2, initial) => {
    ensureStyle(UI_CSS);
    let props = initial;
    const node = button("oc-sdk oc-sdk-btn");
    const spinner = ring();
    const label = document.createElement("span");
    node.append(label);
    root2.append(node);
    const paint = () => {
      node.dataset.variant = props.variant ?? "default";
      node.dataset.size = props.size ?? "default";
      node.disabled = Boolean(props.disabled) || Boolean(props.loading);
      node.dataset.loading = props.loading ? "true" : "false";
      node.setAttribute("aria-busy", props.loading ? "true" : "false");
      if (props.loading && spinner.parentNode !== node) {
        node.prepend(spinner);
      } else if (!props.loading && spinner.parentNode === node) {
        spinner.remove();
      }
      setText(label, props.label);
    };
    const onClick = () => {
      if (props.disabled || props.loading) {
        return;
      }
      props.onClick();
    };
    node.addEventListener("click", onClick);
    paint();
    return {
      update: (next) => {
        props = { ...props, ...next };
        paint();
      },
      dispose: () => {
        node.removeEventListener("click", onClick);
        node.remove();
      }
    };
  };

  // node_modules/@openchamber/sdk/dist/ui/icons.js
  var SVG_NS = "http://www.w3.org/2000/svg";
  var ICON_PATH = {
    search: "M18.031 16.617l4.283 4.282-1.415 1.415-4.282-4.283A8.96 8.96 0 0 1 11 20c-4.968 0-9-4.032-9-9s4.032-9 9-9 9 4.032 9 9a8.96 8.96 0 0 1-1.969 5.617zm-2.006-.742A6.977 6.977 0 0 0 18 11c0-3.868-3.133-7-7-7-3.868 0-7 3.132-7 7 0 3.867 3.132 7 7 7a6.977 6.977 0 0 0 4.875-1.975l.15-.15z",
    chevron: "M12 13.172l4.95-4.95 1.414 1.414L12 16 5.636 9.636 7.05 8.222z",
    check: "M10 15.172l9.192-9.193 1.415 1.414L10 18l-6.364-6.364 1.414-1.414z",
    close: "M12 10.586l4.95-4.95 1.414 1.414-4.95 4.95 4.95 4.95-1.414 1.414-4.95-4.95-4.95 4.95-1.414-1.414 4.95-4.95-4.95-4.95L7.05 5.636z"
  };
  var icon = (name, size, className) => {
    const node = document.createElementNS(SVG_NS, "svg");
    node.setAttribute("viewBox", "0 0 24 24");
    node.setAttribute("width", String(size));
    node.setAttribute("height", String(size));
    node.style.width = len(size);
    node.style.height = len(size);
    node.setAttribute("aria-hidden", "true");
    node.setAttribute("fill", "currentColor");
    if (className) {
      node.setAttribute("class", className);
    }
    const path = document.createElementNS(SVG_NS, "path");
    path.setAttribute("d", ICON_PATH[name]);
    node.append(path);
    return node;
  };

  // node_modules/@openchamber/sdk/dist/ui/navigation.js
  var navigationKey = (event, axis = "vertical") => {
    const [next, previous] = axis === "vertical" ? ["ArrowDown", "ArrowUp"] : ["ArrowRight", "ArrowLeft"];
    if (event.key === next || event.ctrlKey && event.key.toLowerCase() === "n")
      return "next";
    if (event.key === previous || event.ctrlKey && event.key.toLowerCase() === "p")
      return "previous";
    if (event.key === "Home")
      return "first";
    if (event.key === "End")
      return "last";
    return null;
  };
  var moveListSelection = (items, currentId, key) => {
    const enabled2 = items.filter((item) => !item.disabled);
    if (enabled2.length === 0) {
      return null;
    }
    const first = enabled2[0];
    const last = enabled2[enabled2.length - 1];
    if (key === "first" || !first || !last) {
      return first?.id ?? null;
    }
    if (key === "last") {
      return last.id;
    }
    const index = enabled2.findIndex((item) => item.id === currentId);
    if (index === -1) {
      return key === "next" ? first.id : last.id;
    }
    const target = enabled2[Math.min(enabled2.length - 1, Math.max(0, index + (key === "next" ? 1 : -1)))];
    return target?.id ?? null;
  };

  // node_modules/@openchamber/sdk/dist/ui/option.js
  var optionId = (uid, id) => `${uid}-${id ?? ""}`;
  var createOption = (uid, role, spec, on) => {
    const node = button("oc-sdk-option");
    node.id = optionId(uid, spec.id);
    node.setAttribute("role", role);
    node.tabIndex = -1;
    node.disabled = Boolean(spec.disabled);
    if (role === "option") {
      node.setAttribute("aria-selected", spec.selected ? "true" : "false");
    }
    node.dataset.destructive = spec.destructive ? "true" : "false";
    const label = el("span", "oc-sdk-option-label");
    label.textContent = spec.label;
    node.append(label);
    if (spec.hint) {
      const hint = el("span", "oc-sdk-option-hint");
      hint.textContent = spec.hint;
      node.append(hint);
    }
    if (role === "option") {
      node.dataset.mark = "check";
      const check = el("span", "oc-sdk-option-check");
      check.append(icon("check", 14));
      node.append(check);
    }
    node.addEventListener("pointerenter", on.hover);
    node.addEventListener("click", on.pick);
    return node;
  };
  var highlightOption = (container, focusOwner, uid, id) => {
    const target = optionId(uid, id);
    for (const child of Array.from(container.children)) {
      if (child instanceof HTMLElement && child.classList.contains("oc-sdk-option")) {
        child.dataset.active = child.id === target ? "true" : "false";
      }
    }
    setAttr(focusOwner, "aria-activedescendant", id ? target : null);
    container.querySelector('[data-active="true"]')?.scrollIntoView({ block: "nearest" });
  };

  // node_modules/@openchamber/sdk/dist/ui/popup.js
  var placePopup = (popup, trigger) => {
    const rect = trigger.getBoundingClientRect();
    popup.style.minWidth = `${Math.round(rect.width)}px`;
    popup.style.left = `${Math.round(rect.left)}px`;
    popup.style.top = `${Math.round(rect.bottom + 4)}px`;
    const height = popup.offsetHeight;
    const roomBelow = window.innerHeight - rect.bottom - 8;
    if (height > roomBelow && rect.top - 8 > roomBelow) {
      popup.style.top = `${Math.max(8, Math.round(rect.top - 4 - height))}px`;
    }
    const overflow = rect.left + popup.offsetWidth - window.innerWidth + 8;
    if (overflow > 0) {
      popup.style.left = `${Math.max(8, Math.round(rect.left - overflow))}px`;
    }
  };
  var openPopup = (host2, trigger, popup, close) => {
    host2.append(popup);
    placePopup(popup, trigger);
    const stopOutside = onOutsideClick(host2, close);
    const onResize = () => {
      close();
    };
    const onScroll = (event) => {
      if (event.target instanceof Node && popup.contains(event.target)) {
        return;
      }
      close();
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      stopOutside();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onScroll, true);
      popup.remove();
    };
  };

  // node_modules/@openchamber/sdk/dist/ui/badge.js
  var applyTone = (node, tone2) => {
    setAttr(node, "data-tone", tone2 && tone2 !== "neutral" ? tone2 : null);
  };

  // node_modules/@openchamber/sdk/dist/ui/progress.js
  var clampProgress = (value) => Number.isFinite(value) ? Math.min(100, Math.max(0, Math.floor(value))) : 0;
  var mountProgress = (root2, initial) => {
    ensureStyle(UI_CSS);
    let props = initial;
    const node = el("div", "oc-sdk oc-sdk-progress");
    const caption = el("div", "oc-sdk-progress-label");
    const label = el("span");
    const percent = el("span", "oc-sdk-progress-value");
    const percentText = el("span");
    const doneMark = icon("check", 14);
    percent.append(doneMark, percentText);
    caption.append(label, percent);
    const track = el("div", "oc-sdk-progress-track");
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    const fill = el("div", "oc-sdk-progress-fill");
    track.append(fill);
    node.append(caption, track);
    root2.append(node);
    const paint = () => {
      const value = clampProgress(props.value);
      applyTone(fill, props.tone);
      fill.style.transform = `scaleX(${value / 100})`;
      track.setAttribute("aria-valuenow", String(value));
      if (props.label)
        track.setAttribute("aria-label", props.label);
      else
        track.removeAttribute("aria-label");
      setText(label, props.label);
      setText(percentText, `${value}%`);
      const done = value === 100 && (!props.tone || props.tone === "neutral");
      setAttr(node, "data-done", done ? "true" : null);
      doneMark.style.display = done ? "" : "none";
      caption.hidden = !props.label;
    };
    paint();
    return {
      update: (next) => {
        props = { ...props, ...next };
        paint();
      },
      dispose: () => {
        node.remove();
      }
    };
  };

  // node_modules/@openchamber/sdk/dist/ui/menu.js
  var actions = (items) => items.filter((item) => !("separator" in item));
  var menuCount = 0;
  var mountMenu = (root2, initial) => {
    ensureStyle(UI_CSS);
    let props = initial;
    const uid = `oc-sdk-menu-${menuCount += 1}`;
    const wrap = el("div", "oc-sdk oc-sdk-menu");
    root2.append(wrap);
    const popup = el("div", "oc-sdk oc-sdk-popup");
    popup.setAttribute("role", "menu");
    popup.tabIndex = -1;
    let closePopup = null;
    let activeId = null;
    const trigger = mountButton(wrap, {
      label: props.label,
      variant: props.variant,
      size: props.size,
      onClick: () => {
        if (closePopup)
          close();
        else
          open();
      }
    });
    const triggerNode = wrap.querySelector("button");
    triggerNode?.setAttribute("aria-haspopup", "menu");
    const setActive = (id) => {
      activeId = id;
      highlightOption(popup, popup, uid, id);
    };
    const paintItems = () => {
      clearNode(popup);
      for (const item of props.items) {
        if ("separator" in item) {
          const line = el("div", "oc-sdk-separator");
          line.dataset.labeled = "false";
          popup.append(line);
          continue;
        }
        popup.append(createOption(uid, "menuitem", item, {
          hover: () => setActive(item.id),
          pick: () => pick(item.id)
        }));
      }
      setActive(actions(props.items).some((item) => item.id === activeId) ? activeId : null);
    };
    const close = () => {
      const dispose = closePopup;
      closePopup = null;
      dispose?.();
      activeId = null;
      triggerNode?.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      if (closePopup || !triggerNode) {
        return;
      }
      paintItems();
      closePopup = openPopup(wrap, triggerNode, popup, close);
      triggerNode.setAttribute("aria-expanded", "true");
      popup.focus();
    };
    const pick = (id) => {
      close();
      triggerNode?.focus();
      props.onSelect(id);
    };
    const onPopupKey = (event) => {
      const step = navigationKey(event);
      if (step) {
        event.preventDefault();
        setActive(moveListSelection(actions(props.items), activeId, step));
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        if (activeId)
          pick(activeId);
      } else if (event.key === "Escape") {
        event.preventDefault();
        close();
        triggerNode?.focus();
      }
    };
    const onFocusOut = (event) => {
      if (closePopup && !(event.relatedTarget instanceof Node && wrap.contains(event.relatedTarget)))
        close();
    };
    popup.addEventListener("keydown", onPopupKey);
    wrap.addEventListener("focusout", onFocusOut);
    return {
      update: (next) => {
        props = { ...props, ...next };
        trigger.update({ label: props.label, variant: props.variant, size: props.size });
        if (closePopup)
          paintItems();
      },
      dispose: () => {
        close();
        popup.removeEventListener("keydown", onPopupKey);
        wrap.removeEventListener("focusout", onFocusOut);
        trigger.dispose();
        wrap.remove();
      }
    };
  };

  // src/model.ts
  function requiredArtifactIds(change) {
    const byId = new Map(change.artifacts.map((artifact) => [artifact.id, artifact]));
    const required = /* @__PURE__ */ new Set();
    const visit = (id) => {
      if (required.has(id)) return;
      required.add(id);
      byId.get(id)?.requires.forEach(visit);
    };
    change.applyRequires.forEach(visit);
    return required;
  }
  function deriveChange(change) {
    const required = requiredArtifactIds(change);
    const applicable = change.artifacts.filter((artifact) => required.has(artifact.id));
    const completedArtifacts = applicable.filter(
      (artifact) => artifact.status === "done" || artifact.status === "skipped"
    ).length;
    const pendingCondition = applicable.some(
      (artifact) => artifact.status !== "done" && artifact.status !== "skipped"
    );
    const stage = pendingCondition ? "planning" : change.totalTasks === 0 || change.completedTasks === 0 ? "ready" : change.completedTasks === change.totalTasks ? "complete" : "progress";
    return {
      ...change,
      stage,
      completedArtifacts,
      totalArtifacts: applicable.length,
      pendingCondition
    };
  }
  function isChangeName(value) {
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
  }
  function changeProgress(change) {
    const totalArtifacts = change.totalArtifacts ?? 0;
    const completedArtifacts = change.completedArtifacts ?? 0;
    const artifacts = totalArtifacts > 0 && (completedArtifacts < totalArtifacts || !change.totalTasks);
    const total = artifacts ? totalArtifacts : change.totalTasks;
    const completed = artifacts ? completedArtifacts : change.completedTasks;
    return {
      artifacts,
      value: total ? Math.round(100 * completed / total) : 0,
      label: total ? `${completed} of ${total} ${artifacts ? "artefacts" : "tasks"} complete` : void 0
    };
  }

  // src/contracts.ts
  function decodePlanning(value) {
    if (typeof value !== "string" || !value.length || value.length > 4096 || value.includes("\0"))
      throw new Error("Invalid planning identity.");
    return value;
  }
  var workflowSkills = [
    "openspec-propose",
    "openspec-ff-change",
    "openspec-continue-change",
    "openspec-new-change",
    "openspec-explore",
    "openspec-apply-change",
    "openspec-update-change",
    "openspec-verify-change",
    "openspec-archive-change",
    "openspec-sync-specs",
    "openspec-bulk-archive-change",
    "openspec-onboard"
  ];
  var configSkills = ["openspec-create-config", "openspec-update-config"];
  var discoveredSkills = [...workflowSkills, ...configSkills];
  var actionMenuSelectionTopic = "action-menu-selection";
  var documentKey = (artifactId, selector) => JSON.stringify([artifactId, selector]);
  function record(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid data.");
    return value;
  }
  function string(value) {
    if (typeof value !== "string" || !value.length) throw new Error("Invalid string.");
    return value;
  }
  function count(value) {
    if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0)
      throw new Error("Invalid task count.");
    return value;
  }
  function names(value) {
    if (!Array.isArray(value)) throw new Error("Invalid dependency list.");
    return value.map(string);
  }
  function decodeListingEntry(value, key = "id") {
    const item = record(value);
    const id = string(item[key]);
    if (!isChangeName(id)) throw new Error("Invalid change name.");
    const completedTasks = count(item.completedTasks);
    const totalTasks = count(item.totalTasks);
    if (completedTasks > totalTasks) throw new Error("Invalid task count bounds.");
    return { id, completedTasks, totalTasks };
  }
  function decodeListing(value) {
    const input = record(value);
    const directory = string(input.directory);
    const root2 = string(input.root);
    if (!Array.isArray(input.changes)) throw new Error("Invalid listing.");
    const changes = input.changes.map((item) => decodeListingEntry(item));
    if (new Set(changes.map((item) => item.id)).size !== changes.length)
      throw new Error("Duplicate change.");
    return {
      directory,
      root: root2,
      planning: decodePlanning(input.planning),
      planningRoot: string(input.planningRoot),
      changes
    };
  }
  function decodeMetadata(value) {
    const input = record(value);
    if (input.goal !== null && typeof input.goal !== "string") throw new Error("Invalid goal.");
    return { goal: input.goal, affectedAreas: names(input.affectedAreas) };
  }
  function decodeArchived(value) {
    const input = record(value);
    if (!Array.isArray(input.changes)) throw new Error("Invalid archived listing.");
    const changes = input.changes.map((item) => ({
      ...decodeListingEntry(item),
      ...decodeMetadata(item)
    }));
    if (new Set(changes.map((item) => item.id)).size !== changes.length)
      throw new Error("Duplicate change.");
    return { root: string(input.root), planning: decodePlanning(input.planning), changes };
  }
  function decodeDocuments(value) {
    const input = record(value);
    if (!Array.isArray(input.documents)) throw new Error("Invalid documents.");
    const documents = input.documents.map((value2) => {
      const item = record(value2);
      return {
        artifactId: string(item.artifactId),
        selector: string(item.selector),
        label: string(item.label)
      };
    });
    if (new Set(documents.map((item) => documentKey(item.artifactId, item.selector))).size !== documents.length)
      throw new Error("Duplicate document.");
    return documents;
  }
  function decodeVersion(value) {
    return { version: string(record(value).version) };
  }
  function decodeSettingsVersion(value) {
    const input = record(value);
    const update = record(input.update);
    if (typeof update.status !== "string" || !["available", "current", "offline", "disabled"].includes(update.status))
      throw new Error("Invalid update status.");
    if (update.latest !== null && typeof update.latest !== "string")
      throw new Error("Invalid latest version.");
    if (update.command !== null && typeof update.command !== "string")
      throw new Error("Invalid update command.");
    if (update.status === "available" && !update.latest) throw new Error("Missing update details.");
    return {
      ...decodeVersion(input),
      update: {
        status: update.status,
        latest: update.latest,
        command: update.command
      }
    };
  }
  function decodeSpecs(value) {
    const input = record(value);
    const specs = names(input.specs);
    if (specs.some((id) => !isChangeName(id)) || new Set(specs).size !== specs.length)
      throw new Error("Invalid spec IDs.");
    return specs;
  }
  function decodeSkills(value) {
    const input = record(value);
    if (typeof input.location !== "string" || !["project", "global", "both", "none"].includes(input.location))
      throw new Error("Invalid skills location.");
    const skills = names(input.skills);
    if (skills.some((skill) => !discoveredSkills.includes(skill)) || new Set(skills).size !== skills.length)
      throw new Error("Invalid skills.");
    return {
      location: input.location,
      skills,
      profile: decodeProfile(input.profile)
    };
  }
  function decodeProfile(value) {
    if (value === null) return null;
    const input = record(value);
    const name = string(input.name);
    const workflows2 = names(input.workflows);
    if ([name, ...workflows2].some((item) => item.length > 64) || workflows2.length > 64 || new Set(workflows2).size !== workflows2.length)
      throw new Error("Invalid profile.");
    return { name, workflows: workflows2 };
  }
  function decodeSettingsConfig(value) {
    const input = record(value);
    if (typeof input.enabled !== "boolean") throw new Error("Invalid telemetry.");
    return { enabled: input.enabled, profile: decodeProfile(input.profile) };
  }
  function decodeWorkflowSave(value) {
    const input = record(value);
    if (input.saved !== true) throw new Error("Invalid workflows save.");
    return { saved: true, update: decodeSkillsUpdate(input.update) };
  }
  function decodeSkillsUpdate(value) {
    const update = record(value);
    if (typeof update.status !== "string" || !["updated", "skipped", "failed", "missing", "unverified"].includes(update.status) || (["failed", "missing", "unverified"].includes(update.status) ? typeof update.message !== "string" || !update.message : update.message !== null))
      throw new Error("Invalid workflows save.");
    return {
      status: update.status,
      message: update.message
    };
  }
  function decodeSkillsCheck(value) {
    const input = record(value);
    if (typeof input.global !== "boolean") throw new Error("Invalid skills update location.");
    return { projectFiles: count(input.projectFiles), global: input.global };
  }
  function boundedString(value, limit = 4096) {
    const result = string(value);
    if (result.length > limit || result.includes("\0")) throw new Error("Invalid bounded string.");
    return result;
  }
  function decodeProjectConfig(value) {
    const item = record(value);
    if (item.config !== null && item.config !== "config.yaml" && item.config !== "config.yml")
      throw new Error("Invalid config presence.");
    return {
      root: boundedString(item.root),
      planning: decodePlanning(item.planning),
      config: item.config
    };
  }
  function decodeProjectConfigDocument(value) {
    const config = decodeProjectConfig(value);
    const { content } = record(value);
    if (config.config === null ? content !== null : typeof content !== "string" || content.length > 24e4)
      throw new Error("Invalid config document.");
    return { ...config, content };
  }
  function decodeBoardScope(value) {
    const item = record(value);
    if (item.sessionId !== null && typeof item.sessionId !== "string")
      throw new Error("Invalid session.");
    return {
      projectId: boundedString(item.projectId, 512),
      sessionId: item.sessionId === null ? null : boundedString(item.sessionId, 512),
      directory: boundedString(item.directory),
      root: boundedString(item.root),
      planning: decodePlanning(item.planning)
    };
  }
  function decodeRequestId(value) {
    return boundedString(value, 512);
  }
  function decodeActionMenuId(value) {
    const id = boundedString(value, 80);
    if (/[^a-zA-Z0-9_-]/.test(id)) throw new Error("Invalid action menu identity.");
    return id;
  }
  function decodeActionMenuSelection(value) {
    const item = record(value);
    if (Object.keys(item).length !== 3) throw new Error("Invalid action menu selection.");
    return {
      ownerId: decodeActionMenuId(item.ownerId),
      openingId: decodeActionMenuId(item.openingId),
      itemId: decodeActionMenuId(item.itemId)
    };
  }
  function decodeBoardAction(value) {
    const item = record(value);
    if (item.action === "create") return { action: "create" };
    if (item.action !== "change") throw new Error("Invalid board action.");
    const change = boundedString(item.change, 255);
    if (!isChangeName(change)) throw new Error("Invalid change.");
    return { action: "change", change };
  }
  function decodeBoardRequest(value) {
    const item = record(value);
    return {
      ...decodeBoardScope(item),
      ...decodeBoardAction(item),
      requestId: decodeRequestId(item.requestId)
    };
  }
  function sameBoardScope(left, right) {
    return left.projectId === right.projectId && left.sessionId === right.sessionId && left.directory === right.directory && left.root === right.root && left.planning === right.planning;
  }
  function decodeArtifacts(value, requires) {
    if (!Array.isArray(value)) throw new Error("Invalid artefacts.");
    const artifacts = value.map((value2) => {
      const item = record(value2);
      const id = string(item.id);
      const status = item.status;
      if (status !== "done" && status !== "skipped" && status !== "ready" && status !== "blocked")
        throw new Error("Invalid artefact status.");
      return { id, status, outputPath: string(item.outputPath), requires: names(item.requires) };
    });
    const byId = new Map(artifacts.map((item) => [item.id, item]));
    if (byId.size !== artifacts.length) throw new Error("Duplicate artefact.");
    const visiting = /* @__PURE__ */ new Set();
    const visited = /* @__PURE__ */ new Set();
    function visit(id) {
      const item = byId.get(id);
      if (!item || visiting.has(id)) throw new Error("Invalid artefact dependency.");
      if (visited.has(id)) return;
      visiting.add(id);
      item.requires.forEach(visit);
      visiting.delete(id);
      visited.add(id);
    }
    artifacts.forEach((item) => visit(item.id));
    names(requires).forEach((id) => {
      if (!byId.has(id)) throw new Error("Invalid apply requirement.");
    });
    return artifacts;
  }
  function decodeSummary(value) {
    const item = record(value);
    const id = string(item.id);
    if (!isChangeName(id)) throw new Error("Invalid change name.");
    if (item.goal !== null && typeof item.goal !== "string") throw new Error("Invalid goal.");
    const artifacts = decodeArtifacts(item.artifacts, item.applyRequires);
    if (!Array.isArray(item.documents)) throw new Error("Invalid documents.");
    const documents = item.documents.map((value2) => {
      const document2 = record(value2);
      const artifactId = string(document2.artifactId);
      if (!artifacts.some((item2) => item2.id === artifactId))
        throw new Error("Unknown document artefact.");
      return { artifactId, selector: string(document2.selector), label: string(document2.label) };
    });
    if (new Set(documents.map((item2) => documentKey(item2.artifactId, item2.selector))).size !== documents.length)
      throw new Error("Duplicate document.");
    return {
      id,
      root: string(item.root),
      goal: item.goal,
      affectedAreas: names(item.affectedAreas),
      artifacts,
      applyRequires: names(item.applyRequires),
      documents
    };
  }
  function decodeTasks(value) {
    if (!Array.isArray(value)) throw new Error("Invalid tasks.");
    const tasks = value.map((value2) => {
      const task = record(value2);
      if (typeof task.done !== "boolean") throw new Error("Invalid task state.");
      return {
        id: string(task.id),
        description: string(task.description),
        done: task.done
      };
    });
    if (new Set(tasks.map((task) => task.id)).size !== tasks.length)
      throw new Error("Duplicate task.");
    return tasks;
  }
  function decodeSummaries(value) {
    const input = record(value);
    const root2 = string(input.root);
    if (!Array.isArray(input.changes)) throw new Error("Invalid summaries.");
    const changes = input.changes.map((value2) => {
      const item = record(value2);
      const id = string(item.id);
      if (!isChangeName(id) || "summary" in item === "error" in item)
        throw new Error("Invalid summary entry.");
      if ("summary" in item) {
        const summary = decodeSummary(item.summary);
        if (summary.id !== id || summary.root !== root2) throw new Error("Invalid summary scope.");
        return { id, summary };
      }
      const error = record(item.error);
      return { id, error: { code: string(error.code), message: string(error.message) } };
    });
    if (new Set(changes.map((entry) => entry.id)).size !== changes.length)
      throw new Error("Duplicate change.");
    return { root: root2, planning: decodePlanning(input.planning), changes };
  }
  function decodeTaskResponse(value) {
    const item = record(value);
    return decodeTasks(item.tasks);
  }

  // src/panel/client.ts
  var ServiceRequestError = class extends Error {
    constructor(code, message, outcome, openspec) {
      super(message);
      this.code = code;
      this.outcome = outcome;
      this.openspec = openspec;
    }
    code;
    outcome;
    openspec;
  };
  function invalid() {
    return new ServiceRequestError(
      "BAD_SERVICE_DATA",
      "The local OpenSpec service returned invalid data."
    );
  }
  function createClient(host2) {
    async function request(path, body) {
      const result = await host2.serviceRequest({ method: "POST", path, body: JSON.stringify(body) });
      let value;
      try {
        value = JSON.parse(result.body);
      } catch {
        throw invalid();
      }
      if (result.status >= 400) {
        const issue = value && typeof value === "object" && "error" in value ? value.error : null;
        if (!issue || typeof issue !== "object" || !("code" in issue) || !("message" in issue) || typeof issue.code !== "string" || typeof issue.message !== "string")
          throw invalid();
        throw new ServiceRequestError(
          issue.code,
          issue.message,
          "outcome" in issue && issue.outcome === "unknown" ? "unknown" : void 0,
          "openspec" in issue && (issue.openspec === "absent" || issue.openspec === "present") ? issue.openspec : void 0
        );
      }
      return value;
    }
    function decode(value, decoder) {
      try {
        return decoder(value);
      } catch {
        throw invalid();
      }
    }
    const record2 = (value) => {
      if (!value || typeof value !== "object" || Array.isArray(value)) throw invalid();
      return value;
    };
    const scoped = (scope) => ({
      directory: scope.directory,
      expectedRoot: scope.root,
      expectedPlanning: scope.planning
    });
    async function mutation(path, body, decoder) {
      try {
        return decode(await request(path, body), decoder);
      } catch (caught) {
        if (caught instanceof ServiceRequestError && caught.outcome === "unknown") throw caught;
        if (caught instanceof ServiceRequestError && caught.outcome !== "unknown" && caught.code !== "BAD_SERVICE_DATA" && caught.code !== "CLI_TIMEOUT")
          throw caught;
        throw new ServiceRequestError(
          "MUTATION_UNKNOWN",
          "Outcome is unknown; refresh the original context before retrying.",
          "unknown"
        );
      }
    }
    const telemetryValue = (value) => {
      const item = record2(value);
      if (typeof item.enabled !== "boolean") throw invalid();
      return item.enabled;
    };
    const checkScope = (scope, value) => {
      if (value.root !== scope.root)
        throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec root changed.");
      if (value.planning !== scope.planning)
        throw new ServiceRequestError("PLANNING_CHANGED", "OpenSpec planning target changed.");
    };
    const boardScope = (scope) => ({
      ...scoped(scope),
      projectId: scope.projectId,
      sessionId: scope.sessionId
    });
    return {
      projectConfig: async (scope) => {
        const value = decode(await request("/project/config", scoped(scope)), decodeProjectConfig);
        checkScope(scope, value);
        return value;
      },
      projectConfigDocument: async (scope) => {
        const value = decode(
          await request("/project/config/document", scoped(scope)),
          decodeProjectConfigDocument
        );
        checkScope(scope, value);
        return value;
      },
      notifySettings: async (directory, key) => {
        const value = record2(await request("/settings/notify", { directory, key }));
        if (value.notified !== true) throw invalid();
      },
      selectActionMenu: async (selection2) => {
        const input = decode(selection2, decodeActionMenuSelection);
        const value = record2(await request("/action-menu/select", input));
        if (value.notified !== true) throw invalid();
      },
      setBoardRequest: async (scope, requestId, action) => mutation("/board-request", { ...boardScope(scope), requestId, ...action }, (value) => {
        if (record2(value).requestId !== requestId) throw invalid();
      }),
      claimBoardRequest: async (scope) => mutation("/board-request/claim", boardScope(scope), (value) => {
        const item = record2(value);
        if (item.request === null) return null;
        const claimed = decodeBoardRequest(item.request);
        if (!sameBoardScope(scope, claimed)) throw invalid();
        return claimed;
      }),
      cancelBoardRequest: async (scope, requestId) => mutation("/board-request/cancel", { ...boardScope(scope), requestId }, (value) => {
        const item = record2(value);
        if (typeof item.cancelled !== "boolean") throw invalid();
        return item.cancelled;
      }),
      archived: async (scope) => {
        const value = decode(await request("/archived", scoped(scope)), decodeArchived);
        if (value.root !== scope.root || value.planning !== scope.planning)
          throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec context changed.");
        return value;
      },
      archivedDocuments: async (scope, change) => decode(await request("/archived/documents", { ...scoped(scope), change }), decodeDocuments),
      archivedDocument: async (scope, change, artifactId, selector) => {
        const value = record2(
          await request("/archived/document", { ...scoped(scope), change, artifactId, selector })
        );
        if (value.artifactId !== artifactId || value.selector !== selector || typeof value.content !== "string")
          throw invalid();
        return value.content;
      },
      metadata: async (scope, change, field2, value) => mutation("/metadata", { ...scoped(scope), change, field: field2, value }, decodeMetadata),
      getMetadata: async (scope, change) => decode(await request("/metadata/get", { ...scoped(scope), change }), decodeMetadata),
      skills: async (scope) => decode(
        await request("/project/skills", {
          directory: scope.directory,
          ...scope.root ? { expectedRoot: scope.root } : {}
        }),
        decodeSkills
      ),
      skillsCheck: async (scope) => decode(await request("/project/skills-check", scoped(scope)), decodeSkillsCheck),
      sync: async (scope) => mutation("/project/sync", scoped(scope), (value) => {
        const update = decodeSkillsUpdate(value);
        if (update.status === "skipped") throw invalid();
        return update;
      }),
      settingsConfig: async (directory) => decode(await request("/settings/telemetry", { directory }), decodeSettingsConfig),
      workflows: async (directory, workflows2, scope) => mutation(
        "/settings/workflows",
        { directory, workflows: workflows2, ...scope ? scoped(scope) : {} },
        decodeWorkflowSave
      ),
      projectVersion: async (scope) => decode(await request("/project/version", scoped(scope)), decodeVersion),
      specs: async (scope) => decode(await request("/specs", scoped(scope)), decodeSpecs),
      spec: async (scope, id) => {
        const value = record2(await request("/spec", { ...scoped(scope), id }));
        if (value.id !== id || typeof value.content !== "string") throw invalid();
        return value.content;
      },
      setup: async (directory) => mutation("/setup", { directory }, (value) => {
        if (record2(value).root !== directory) throw invalid();
      }),
      telemetry: async (directory, enabled2) => enabled2 === void 0 ? decode(await request("/settings/telemetry", { directory }), telemetryValue) : mutation("/settings/telemetry", { directory, enabled: enabled2 }, telemetryValue),
      settingsVersion: async (directory) => decode(await request("/settings/version", { directory }), decodeSettingsVersion),
      list: async (directory, expectedRoot, expectedPlanning) => {
        const value = await request("/changes", {
          directory,
          ...expectedRoot ? { expectedRoot } : {},
          ...expectedPlanning ? { expectedPlanning } : {}
        });
        const listing = decode(value, decodeListing);
        if (listing.directory !== directory || expectedRoot && listing.root !== expectedRoot)
          throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec root changed.");
        if (expectedPlanning && listing.planning !== expectedPlanning)
          throw new ServiceRequestError("PLANNING_CHANGED", "OpenSpec planning target changed.");
        return listing;
      },
      summaries: async (scope, entries, { selected = false } = {}) => {
        const value = decode(
          await request("/summaries", {
            directory: scope.directory,
            expectedRoot: scope.root,
            expectedPlanning: scope.planning,
            ...selected ? { changeIds: entries.map(({ id }) => id) } : {}
          }),
          decodeSummaries
        );
        if (value.root !== scope.root)
          throw new ServiceRequestError("ROOT_CHANGED", "OpenSpec root changed.");
        if (value.planning !== scope.planning)
          throw new ServiceRequestError("PLANNING_CHANGED", "OpenSpec planning target changed.");
        const byId = new Map(value.changes.map((item) => [item.id, item]));
        return entries.map((entry) => {
          const item = byId.get(entry.id);
          if (!item)
            return {
              id: entry.id,
              error: new ServiceRequestError("CHANGE_UNAVAILABLE", "Change is no longer listed.")
            };
          if ("error" in item)
            return {
              id: entry.id,
              error: new ServiceRequestError(item.error.code, item.error.message)
            };
          return {
            id: entry.id,
            summary: {
              ...item.summary,
              completedTasks: entry.completedTasks,
              totalTasks: entry.totalTasks
            }
          };
        });
      },
      tasks: async (scope, change) => {
        return decode(
          await request("/tasks", {
            ...scope,
            expectedRoot: scope.root,
            expectedPlanning: scope.planning,
            change
          }),
          decodeTaskResponse
        );
      },
      document: async (scope, change, artifactId, selector) => {
        const value = record2(
          await request("/document", {
            ...scope,
            expectedRoot: scope.root,
            expectedPlanning: scope.planning,
            change,
            artifactId,
            selector
          })
        );
        if (value.artifactId !== artifactId || value.selector !== selector || typeof value.content !== "string")
          throw invalid();
        return value.content;
      },
      create: async (scope, name, goal) => {
        let value;
        try {
          value = record2(
            await request("/create", {
              ...scope,
              expectedRoot: scope.root,
              expectedPlanning: scope.planning,
              name,
              goal
            })
          );
        } catch (caught) {
          if (caught instanceof ServiceRequestError && caught.outcome === "unknown") throw caught;
          if (caught instanceof ServiceRequestError && caught.outcome !== "unknown" && caught.code !== "BAD_SERVICE_DATA" && caught.code !== "CLI_TIMEOUT")
            throw caught;
          throw new ServiceRequestError(
            "CREATE_UNKNOWN",
            caught instanceof ServiceRequestError && caught.code === "CLI_TIMEOUT" ? caught.message : "Creation outcome is unknown; check the original project before retrying.",
            "unknown"
          );
        }
        if (value.root !== scope.root || value.change !== name)
          throw new ServiceRequestError(
            "BAD_SERVICE_DATA",
            "Creation outcome is unknown.",
            "unknown"
          );
      },
      delete: async (scope, change) => {
        let value;
        try {
          value = record2(
            await request("/delete", {
              ...scope,
              expectedRoot: scope.root,
              expectedPlanning: scope.planning,
              change
            })
          );
        } catch (caught) {
          if (caught instanceof ServiceRequestError && caught.outcome !== "unknown" && caught.code !== "BAD_SERVICE_DATA")
            throw caught;
          throw new ServiceRequestError(
            "DELETE_UNKNOWN",
            "Deletion outcome is unknown; check the original project before retrying.",
            "unknown"
          );
        }
        if (value.root !== scope.root || value.change !== change)
          throw new ServiceRequestError(
            "DELETE_UNKNOWN",
            "Deletion outcome is unknown; check the original project before retrying.",
            "unknown"
          );
      }
    };
  }

  // src/panel/worktree.ts
  async function ready(read, subscribe) {
    const initial = await read();
    if (initial.state === "ready") return initial;
    if (initial.state === "error")
      throw new Error(
        "Host workspace inspection failed. Inspect worktrees and sessions before trying again."
      );
    let off;
    let finished = false;
    let timer;
    try {
      return await new Promise((resolve, reject) => {
        let snapshot;
        const complete = () => {
          if (snapshot && off) resolve(snapshot);
        };
        timer = setTimeout(() => {
          reject(new Error("Host workspace inspection timed out. No creation was requested."));
        }, 2e4);
        void subscribe((value) => {
          if (finished || snapshot || value.state === "loading") return;
          if (value.state === "ready") {
            snapshot = value;
            complete();
          } else reject(new Error("Host workspace inspection failed."));
        }).then((unsubscribe) => {
          if (finished) unsubscribe();
          else {
            off = unsubscribe;
            complete();
          }
        }, reject);
      });
    } finally {
      finished = true;
      clearTimeout(timer);
      off?.();
    }
  }
  async function inspectChatDestination(host2, directory) {
    const projects = await ready(
      () => host2.listProjects(),
      (listener) => host2.onProjects(listener)
    );
    const owners = projects.projects.filter((project) => project.directory === directory);
    if (!owners.length) {
      for (const project of projects.projects) {
        const trees = await ready(
          () => host2.listWorktrees(project.id),
          (listener) => host2.onWorktrees(project.id, listener)
        );
        if (trees.worktrees.some((tree) => tree.directory === directory)) owners.push(project);
      }
    }
    if (owners.length !== 1)
      throw new Error(
        "Cannot identify the originating registered project. No worktree was requested."
      );
    return owners[0];
  }
  async function inspectWorktreeDestination(host2, directory, name) {
    const project = await inspectChatDestination(host2, directory);
    const [trees, sessions] = await Promise.all([
      ready(
        () => host2.listWorktrees(project.id),
        (listener) => host2.onWorktrees(project.id, listener)
      ),
      ready(
        () => host2.listSessions(project.id),
        (listener) => host2.onSessions(project.id, listener)
      )
    ]);
    if (sessions.coverage.some((item) => item.state !== "ready"))
      throw new Error("Session inspection is incomplete. Inspect the project before trying again.");
    const collision = trees.worktrees.find((tree) => tree.name === name || tree.branch === name);
    const session = sessions.sessions.find(
      (session2) => session2.worktree?.name === name || session2.worktree?.branch === name
    );
    if (collision || session)
      throw new Error(
        `Worktree or session for ${name} already exists${collision ? ` at ${collision.directory}` : ` (session ${session.id})`}. Inspect it instead of creating another worktree.`
      );
    return project;
  }

  // src/panel/collapse.ts
  function identityHash(value) {
    let hash = 0xcbf29ce484222325n;
    for (const byte of new TextEncoder().encode(value))
      hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
    return hash.toString(16).padStart(16, "0");
  }

  // package.json
  var openchamber = {
    apiVersion: 1,
    engines: {
      openchamber: ">=2.9.0"
    },
    contributes: {
      panel: {
        id: "openspec-board",
        name: "OpenSpec",
        icon: "assets/openspec-logo.svg",
        entry: "panel/index.html",
        mobile: true
      },
      page: true,
      statusSection: {
        entry: "panel/status.html",
        title: "OpenSpec",
        height: 160,
        requiresProject: true
      },
      capabilities: [
        "prompt",
        "sessions",
        "model"
      ],
      service: {
        entry: "service/main.js",
        runtime: "host",
        permissions: {
          exec: [
            "openspec"
          ]
        }
      }
    }
  };

  // src/panel/panel-id.ts
  var PANEL_ID = openchamber.contributes.panel.id;

  // src/panel/tracked-change.ts
  function contextKey(scope) {
    return JSON.stringify([
      scope.projectId,
      scope.directory,
      scope.root,
      scope.planning,
      scope.sessionId
    ]);
  }
  function trackingItem(scope, change) {
    const id = identityHash(
      JSON.stringify([PANEL_ID, scope.directory, scope.root, scope.planning, change])
    );
    return {
      providerId: PANEL_ID,
      id: `change:v1:${id}`,
      title: change,
      url: `https://openspec.dev/docs/quickstart#openchamber-change-v1-${id}`,
      data: {
        directory: scope.directory,
        root: scope.root,
        planning: scope.planning,
        change,
        collection: "active"
      }
    };
  }
  function matchesTrackingItem(scope, item, change) {
    const data = item.data;
    return !!data && typeof data === "object" && !Array.isArray(data) && data.kind !== "project" && data.directory === scope.directory && data.root === scope.root && data.planning === scope.planning && data.collection === "active" && data.change === change && item.id === trackingItem(scope, change).id;
  }
  function currentTrackedSession(scope, snapshot) {
    if (!covered(scope, snapshot)) return null;
    return snapshot.sessions.find(
      (item) => item.id === scope.sessionId && item.projectId === scope.projectId && item.directory === scope.directory && !item.archivedAt
    ) ?? null;
  }
  function covered(scope, snapshot) {
    return snapshot !== null && snapshot.projectId === scope.projectId && snapshot.coverage.find((item) => item.directory === scope.directory)?.state === "ready";
  }
  function trackedChangeIds(scope, snapshot) {
    const ids = /* @__PURE__ */ new Set();
    if (!scope.sessionId) return ids;
    if (!covered(scope, snapshot)) return null;
    const session = currentTrackedSession(scope, snapshot);
    for (const item of session?.items ?? []) {
      const data = item.data;
      if (!data || typeof data !== "object" || Array.isArray(data)) continue;
      const change = data.change;
      if (typeof change === "string" && !ids.has(change) && matchesTrackingItem(scope, item, change))
        ids.add(change);
    }
    return ids;
  }
  async function changeTracking(host2, client, notify, scope, change, link, current, canDispatch) {
    const action = link ? "track" : "untrack";
    const uncertain = `Could not confirm ${action} for this chat. Inspect its links before trying again.`;
    const item = trackingItem(scope, change);
    const membership = async () => {
      const session = currentTrackedSession(scope, await host2.listSessions(scope.projectId));
      return session ? session.items.some((entry) => matchesTrackingItem(scope, entry, change)) : null;
    };
    let dispatched = false;
    let rejected;
    try {
      const listing = await client.list(scope.directory, scope.root, scope.planning);
      if (!current()) return;
      if (!listing.changes.some(({ id }) => id === change))
        throw new Error("This change is no longer available. Refresh before changing tracking.");
      const before = await membership();
      if (!current() || !canDispatch()) return;
      if (before === null) throw new Error("Current chat link coverage is unavailable.");
      if (before === link) return;
      dispatched = true;
      try {
        if (link) await host2.sessionLink({ ...item, sessionId: scope.sessionId });
        else await host2.sessionUnlink({ url: item.url, sessionId: scope.sessionId });
      } catch (error) {
        if (error instanceof HostRequestError && ["NOT_GRANTED", "NOT_FOUND", "UNSUPPORTED", "DISABLED", "NO_SESSION"].includes(error.code))
          rejected = error;
      }
      const confirmed = await membership();
      if (!current()) return;
      if (confirmed !== link) void notify("error", rejected?.message ?? uncertain);
      else if (!link) void notify("success", "Change untracked from this chat.");
    } catch (caught) {
      if (current())
        void notify(
          "error",
          dispatched ? rejected?.message ?? uncertain : caught instanceof Error ? caught.message : `Could not ${action} this change.`
        );
    }
  }

  // src/panel/status-cache.ts
  function createStatusCache(host2) {
    const memory = /* @__PURE__ */ new Map();
    let loaded;
    let writing = Promise.resolve();
    const remember = (snapshot) => {
      const key = contextKey(snapshot.identity);
      memory.delete(key);
      memory.set(key, snapshot);
      if (memory.size > 50) memory.delete(memory.keys().next().value);
    };
    async function load(device2) {
      if (!device2) return;
      return loaded ??= host2.storage.get("work-status:rows", { scope: "device" }).then((value) => {
        if (!Array.isArray(value)) return;
        const recent = [...memory.values()];
        for (const entry of value.slice(-50)) {
          try {
            const snapshot = entry;
            const identity = snapshot.identity;
            if (!identity || !["projectId", "directory", "root", "planning"].every(
              (key) => typeof identity[key] === "string"
            ) || identity.sessionId !== null && typeof identity.sessionId !== "string" || !Array.isArray(snapshot.rows))
              continue;
            const rows = snapshot.rows.map((row) => decodeListingEntry(row));
            remember({ identity, rows });
          } catch {
          }
        }
        recent.forEach(remember);
      }).catch(() => {
      });
    }
    return {
      get(scope) {
        return memory.get(contextKey(scope))?.rows;
      },
      async restore(scope, device2) {
        await load(device2);
        return memory.get(contextKey(scope))?.rows;
      },
      set(identity, rows, device2) {
        remember({ identity, rows });
        if (!device2) return;
        writing = writing.then(async () => {
          await load(true);
          const entries = [...memory.values()];
          while (entries.length && new TextEncoder().encode(JSON.stringify(entries)).length > GUEST_STORAGE_VALUE_BYTES)
            entries.shift();
          await host2.storage.set("work-status:rows", entries, {
            scope: "device"
          });
        }).catch(() => {
        });
      }
    };
  }

  // src/panel/tooltips.ts
  var enabled = true;
  var refreshHint;
  var dismissHint;
  function tooltip(node, text, mode = "native") {
    if (mode !== "native") {
      node.removeAttribute("title");
      delete node.dataset.tooltip;
      node.dataset.actionHint = text;
      node.toggleAttribute("data-hint-clipped", mode === "clipped");
      if (!refreshHint) mountActionHints();
      refreshHint?.(node);
      return;
    }
    node.dataset.tooltip = text;
    if (enabled && text) node.title = text;
    else node.removeAttribute("title");
  }
  function setTooltips(value) {
    enabled = value;
    if (!enabled) dismissHint?.();
    document.querySelectorAll("[data-tooltip]").forEach((node) => {
      tooltip(node, node.dataset.tooltip ?? "");
    });
  }
  function mountActionHints() {
    const hint = document.createElement("div");
    hint.className = "action-hint";
    hint.setAttribute("aria-hidden", "true");
    Object.assign(hint.style, {
      position: "fixed",
      pointerEvents: "none",
      zIndex: "100",
      width: "max-content",
      maxWidth: "min(24rem, calc(100% - 8px))",
      padding: "4px 8px",
      border: "1px solid var(--oc-border)",
      borderRadius: "5px",
      background: "var(--oc-bg)",
      color: "var(--oc-fg)",
      fontSize: "0.875rem",
      lineHeight: "1.35",
      overflowWrap: "anywhere"
    });
    let anchor = null;
    let keyboardAnchor = null;
    let hoverAnchor = null;
    const observer = new ResizeObserver(() => paint());
    const gap = 4;
    function paint(node) {
      if (!anchor) return;
      if (!anchor.isConnected) {
        if (anchor === keyboardAnchor) keyboardAnchor = null;
        if (anchor === hoverAnchor) hoverAnchor = null;
        setAnchor(focusedAnchor() ?? (hoverAnchor?.isConnected ? hoverAnchor : null));
        return;
      }
      if (node && node !== anchor) return;
      const box = anchor.getBoundingClientRect();
      if (!box.width || !box.height || box.bottom <= 0 || box.top >= innerHeight || box.right <= 0 || box.left >= innerWidth || anchor.matches(':disabled, [aria-disabled="true"], [aria-expanded="true"]') || getComputedStyle(anchor).visibility !== "visible" || anchor.hasAttribute("data-hint-clipped") && anchor.scrollWidth <= anchor.clientWidth) {
        hint.remove();
        return;
      }
      const text = anchor.dataset.actionHint ?? "";
      if (hint.textContent !== text) hint.textContent = text;
      if (!hint.isConnected) document.body.append(hint);
      const { width, height } = hint.getBoundingClientRect();
      const below = box.bottom + gap;
      const top = below + height + gap <= innerHeight ? below : box.top - height - gap;
      hint.style.left = `${Math.max(gap, Math.min(box.left, innerWidth - width - gap))}px`;
      hint.style.top = `${Math.max(gap, top)}px`;
    }
    function setAnchor(next) {
      if (next !== anchor) {
        observer.disconnect();
        anchor = next;
        if (anchor) observer.observe(anchor);
      }
      if (anchor) paint();
      else hint.remove();
    }
    function dismiss() {
      keyboardAnchor = null;
      hoverAnchor = null;
      setAnchor(null);
    }
    function find(target) {
      return target instanceof Element ? target.closest("[data-action-hint]") : null;
    }
    function focusedAnchor() {
      return keyboardAnchor === document.activeElement && keyboardAnchor?.matches(":focus-visible") ? keyboardAnchor : null;
    }
    document.addEventListener("pointerover", (event) => {
      const next = find(event.target);
      if (!enabled || event.pointerType === "touch" || !next || next === find(event.relatedTarget))
        return;
      hoverAnchor = next;
      setAnchor(next);
    });
    document.addEventListener("pointerout", (event) => {
      if (event.pointerType === "touch" || !hoverAnchor || find(event.target) !== hoverAnchor || find(event.relatedTarget) === hoverAnchor)
        return;
      const leaving = hoverAnchor;
      hoverAnchor = null;
      if (leaving === anchor) setAnchor(focusedAnchor());
    });
    document.addEventListener("focusin", (event) => {
      const next = find(event.target);
      if (!enabled || !next?.matches(":focus-visible")) return;
      keyboardAnchor = next;
      setAnchor(next);
    });
    document.addEventListener("focusout", (event) => {
      const leaving = find(event.target);
      if (leaving === keyboardAnchor) keyboardAnchor = null;
      if (leaving && leaving === anchor) setAnchor(hoverAnchor?.isConnected ? hoverAnchor : null);
    });
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("click", dismiss, true);
    window.addEventListener("blur", dismiss);
    window.addEventListener(
      "keydown",
      (event) => {
        if (event.key === "Escape") dismiss();
      },
      true
    );
    window.addEventListener("resize", () => paint());
    document.addEventListener("scroll", () => paint(), true);
    refreshHint = paint;
    dismissHint = dismiss;
  }

  // src/panel/button-icon.ts
  var paths = {
    refresh: "M20 11a8 8 0 1 1-2.4-5.7M20 4v5h-5",
    create: "M12 5v14M5 12h14",
    board: "M3 4h18v16H3zM9 4v16M15 4v16",
    list: "M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01",
    compact: "M3 4h18v6H3zM3 14h18v6H3zM7 7h10M7 17h10",
    copy: "M9 9h11v11H9zM15 9V4H4v11h5",
    archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
    delete: "M4 7h16M10 4h4m4 3-1 13H7L6 7m4 4v5m4-5v5",
    settings: "m9 3 6 0 1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    collapse: "m6 9 6 6 6-6M4 3h16M4 21h16",
    expand: "m6 15 6-6 6 6M4 3h16M4 21h16",
    filter: "M4 5h16l-6 7v7l-4-2v-5z",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    chevron: "m9 5 7 7-7 7",
    back: "m15 5-7 7 7 7",
    stop: "M8 3h8l5 5v8l-5 5H8l-5-5V8zM8 8l8 8M16 8l-8 8",
    wand: "m4 20 12-12 4 4L8 24M14 2v4M2 10h4M19 2v4M20 6h4",
    running: "m8 4 12 8-12 8z",
    waiting: "M8 4v16M16 4v16",
    failed: "M4 4h16v16H4z",
    warning: "m12 3 10 18H2zM12 9v5M12 17v1",
    idle: "M6 12h12",
    link: "M10 13a4 4 0 0 0 6 .4l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7M14 11a4 4 0 0 0-6-.4l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.7",
    open: "M15 3h6v6M10 14 21 3M21 14v7H3V3h7",
    github: "M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2 3-.3 6-1.5 6-6a5 5 0 0 0-1.5-3.5A5 5 0 0 0 18.4 3s-1.2-.4-3.8 1.4a13 13 0 0 0-7.2 0C4.8 2.6 3.6 3 3.6 3a5 5 0 0 0-.1 3.5A5 5 0 0 0 2 10c0 4.5 3 5.7 6 6-.7.6-1 1.4-1 2v4"
  };
  function createIcon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.append(document.createElementNS("http://www.w3.org/2000/svg", "path"));
    updateIcon(svg, name);
    return svg;
  }
  function updateIcon(svg, name) {
    const filled = name === "failed";
    svg.setAttribute("fill", filled ? "currentColor" : "none");
    svg.setAttribute("stroke", filled ? "none" : "currentColor");
    svg.querySelector("path").setAttribute("d", paths[name]);
  }
  var iconStyles;
  function addButtonIcon(root2, name) {
    if (!iconStyles) {
      iconStyles = document.createElement("style");
      iconStyles.textContent = `
      .loading-action .oc-sdk-btn > svg { width: 1rem; height: 1rem; flex: none; }
      .loading-action .oc-sdk-btn[data-loading="true"] > svg,
      .icon-control .oc-sdk-btn > span:empty:not(.oc-sdk-spinner-ring) { display: none; }
      .icon-button .oc-sdk-btn { color: var(--oc-muted); }
    `;
      document.head.append(iconStyles);
    }
    root2.classList.add("loading-action");
    if (!root2.querySelector("button").textContent?.trim()) root2.classList.add("icon-control");
    const icon2 = createIcon(name);
    root2.querySelector("button").prepend(icon2);
    return icon2;
  }

  // src/panel/activity.ts
  function activityState(session) {
    if (session.activity === "idle" && session.outcome === "failed") return "failed";
    if (session.activity === "waiting-question" || session.activity === "waiting-permission")
      return "waiting";
    if (session.activity === "running" || session.activity === "retrying") return "running";
    return null;
  }

  // src/panel/presentation.ts
  function createNotifier(host2) {
    return async (kind, message) => {
      if (message) await host2.toast({ kind, message, persistent: kind === "error" }).catch(() => {
      });
    };
  }
  function mountIconButton(root2, icon2, label, onClick, size = "sm") {
    root2.classList.add("icon-button");
    const handle = mountButton(root2, {
      label: "",
      variant: "ghost",
      size,
      onClick
    });
    addButtonIcon(root2, icon2);
    const button2 = root2.querySelector("button");
    button2.setAttribute("aria-label", label);
    tooltip(button2, label);
    return handle;
  }

  // src/panel/action-menus.ts
  var visibleActionTrigger = (button2) => button2.isConnected && !button2.disabled && button2.getClientRects().length > 0 && getComputedStyle(button2).visibility === "visible";
  var signature = ({ label, identity, items }) => JSON.stringify([label, identity, items]);
  var sameActionMenu = (current, captured) => !!current && signature(current) === signature(captured);
  function mountActionMenu(root2, menus, read, decorate, initial) {
    let props = initial;
    let trigger;
    let control;
    const expanded = () => trigger.getAttribute("aria-expanded") === "true";
    const currentMenu = () => {
      const content = read();
      return content && {
        ...content,
        identity: JSON.stringify([content.identity, props.formFactor])
      };
    };
    function mountTrigger() {
      const { label, variant, size, disabled } = props;
      root2.classList.toggle("desktop-action-menu", props.formFactor === "desktop");
      if (props.formFactor !== "desktop") {
        const button3 = mountButton(root2, {
          label,
          variant,
          size,
          disabled,
          onClick: () => menus.open(trigger, currentMenu)
        });
        return {
          update: ({ label: label2, variant: variant2, size: size2, disabled: disabled2 }) => button3.update({ label: label2, variant: variant2, size: size2, disabled: disabled2 }),
          obsolete: () => false,
          dispose() {
            menus.retire(trigger);
            button3.dispose();
          }
        };
      }
      let opening = null;
      let selectionEvent = null;
      const events = new AbortController();
      const { signal } = events;
      const current = (content) => visibleActionTrigger(trigger) && sameActionMenu(currentMenu(), content);
      const menu = mountMenu(root2, {
        label,
        variant,
        size,
        items: [],
        onSelect: (id) => {
          const captured = opening;
          const choice = captured?.choices.get(id);
          const liveEvent = selectionEvent && selectionEvent.eventPhase !== Event.NONE;
          selectionEvent = null;
          if (!liveEvent || !captured || choice === void 0 || !current(captured.content)) return;
          opening = null;
          captured.content.select(choice);
        }
      });
      const button2 = root2.querySelector("button");
      const observer = new MutationObserver(() => {
        if (!expanded()) replace();
      });
      const capture = (event) => {
        if (expanded()) return;
        const content = currentMenu();
        if (!content?.items.length || !visibleActionTrigger(button2)) {
          event.stopImmediatePropagation();
          return;
        }
        button2.focus({ preventScroll: true });
        const anchor = button2.getBoundingClientRect();
        const room = Math.max(anchor.top, window.innerHeight - anchor.bottom) - 8;
        root2.style.setProperty("--action-menu-room", `${Math.max(0, room)}px`);
        const choices = /* @__PURE__ */ new Map();
        const items = content.items.map((item, index) => {
          if ("separator" in item) return item;
          const id = String(index);
          if (!item.disabled) choices.set(id, item.id);
          return { ...item, id };
        });
        opening = { content, choices };
        menu.update({ items });
        observer.observe(button2, { attributes: true, attributeFilter: ["aria-expanded"] });
      };
      const accept = (event) => {
        const selector = event instanceof KeyboardEvent ? '[role="menu"]' : '[role="menuitem"]';
        if (!expanded() || !(event.target instanceof Element) || !event.target.closest(selector) || event instanceof KeyboardEvent && event.key !== "Enter" && event.key !== " ")
          return;
        selectionEvent = event;
      };
      root2.addEventListener("click", accept, { capture: true, signal });
      root2.addEventListener("keydown", accept, { capture: true, signal });
      button2.addEventListener("click", capture, { capture: true, signal });
      button2.addEventListener(
        "click",
        () => root2.querySelector('[role="menu"]')?.setAttribute("aria-label", props.name),
        { signal }
      );
      return {
        update: ({ label: label2, variant: variant2, size: size2 }) => menu.update({ label: label2, variant: variant2, size: size2 }),
        obsolete: () => !!opening && !current(opening.content),
        dispose() {
          opening = null;
          observer.disconnect();
          events.abort();
          menu.dispose();
        }
      };
    }
    function mount() {
      control = mountTrigger();
      trigger = root2.querySelector("button");
      trigger.setAttribute("aria-haspopup", "menu");
      trigger.setAttribute("aria-expanded", "false");
      decorate(trigger);
      paint();
    }
    function paint() {
      trigger.disabled = !!props.disabled;
      trigger.setAttribute("aria-label", props.name);
      tooltip(trigger, props.hint ?? props.name, props.hintMode);
    }
    function replace(restoreFocus = root2.contains(document.activeElement)) {
      control.dispose();
      mount();
      if (restoreFocus && visibleActionTrigger(trigger)) trigger.focus({ preventScroll: true });
    }
    mount();
    return {
      get trigger() {
        return trigger;
      },
      expanded,
      retire() {
        if (!expanded()) return;
        if (props.formFactor === "desktop") replace();
        else menus.retire(trigger);
      },
      reconcile() {
        if (control.obsolete()) replace();
      },
      update(next) {
        const previous = props;
        props = { ...props, ...next };
        const changedButton = previous.label !== props.label || previous.variant !== props.variant || previous.size !== props.size;
        if (previous.formFactor === "desktop" !== (props.formFactor === "desktop") || control.obsolete() || props.formFactor === "desktop" && expanded() && changedButton)
          replace();
        else {
          if (changedButton || previous.disabled !== props.disabled) control.update(props);
          paint();
        }
      },
      dispose() {
        control.dispose();
        root2.classList.remove("desktop-action-menu");
      }
    };
  }
  function mountActionMenus(host2, notify) {
    const ownerId = Array.from(
      crypto.getRandomValues(new Uint8Array(16)),
      (byte) => byte.toString(16).padStart(2, "0")
    ).join("");
    let sequence = 0;
    let supported = false;
    let active2 = null;
    function current(opening) {
      return supported && visibleActionTrigger(opening.trigger) && sameActionMenu(opening.read(), opening.content);
    }
    function retire(opening, close, focus = false) {
      if (active2 !== opening) return;
      active2 = null;
      opening.stop();
      opening.trigger.setAttribute("aria-expanded", "false");
      if (close) void host2.closePopover(opening.id).catch(() => {
      });
      if (focus && current(opening)) opening.trigger.focus({ preventScroll: true });
    }
    function reconcile() {
      if (active2 && !current(active2)) retire(active2, true);
    }
    const offReady = host2.onReady((ready2) => {
      supported = ready2.features?.popovers === true;
      reconcile();
    });
    const offClosed = host2.onPopoverClosed(({ id, reason }) => {
      if (active2?.id === id) retire(active2, false, reason === "escape");
    });
    const offSelection = host2.onServiceEvent(({ topic, data }) => {
      if (!active2 || topic !== actionMenuSelectionTopic) return;
      const opening = active2;
      let selected;
      try {
        selected = decodeActionMenuSelection(data);
      } catch {
        return;
      }
      if (selected.ownerId !== ownerId || selected.openingId !== opening.id) return;
      const choice = opening.choices.get(selected.itemId);
      if (choice === void 0) return;
      const applicable = current(opening);
      retire(opening, true, applicable);
      if (applicable && current(opening)) opening.content.select(choice);
    });
    return {
      open(trigger, read) {
        const content = read();
        if (!content?.items.length || !visibleActionTrigger(trigger)) return;
        if (active2) {
          const same = active2.trigger === trigger && current(active2);
          retire(active2, true);
          if (same) return;
        }
        if (!supported) {
          void notify("error", "Action menus require an OpenChamber host with popover support.");
          return;
        }
        trigger.focus({ preventScroll: true });
        const { x, y, width, height } = trigger.getBoundingClientRect();
        const id = `${ownerId}-${++sequence}`;
        const choices = /* @__PURE__ */ new Map();
        const items = content.items.map((item, index) => {
          if ("separator" in item) return item;
          const key = String(index);
          if (!item.disabled) choices.set(key, item.id);
          return { id: key, label: item.label, disabled: item.disabled ?? false };
        });
        const data = { ownerId, label: content.label, items };
        if (JSON.stringify(data).length > 16e3) {
          void notify("error", "The action menu is too large to open.");
          return;
        }
        const listeners = new AbortController();
        const { signal } = listeners;
        const observer = new MutationObserver(reconcile);
        const opening = {
          id,
          trigger,
          read,
          content,
          choices,
          stop: () => {
            listeners.abort();
            observer.disconnect();
          }
        };
        const dismiss = () => retire(opening, true);
        const outside = (event) => {
          if (!event.composedPath().includes(trigger)) dismiss();
        };
        const escape = (event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          event.stopPropagation();
          retire(opening, true, true);
        };
        const anchorActivity = () => {
          if (active2 === opening)
            void host2.setPopoverAnchorActive(
              id,
              trigger.matches(":hover") || document.activeElement === trigger
            ).catch(() => {
            });
        };
        active2 = opening;
        trigger.setAttribute("aria-expanded", "true");
        document.addEventListener("scroll", dismiss, { capture: true, signal });
        document.addEventListener("pointerdown", outside, { capture: true, signal });
        document.addEventListener("focusin", outside, { capture: true, signal });
        window.addEventListener("keydown", escape, { capture: true, signal });
        window.addEventListener("resize", dismiss, { signal });
        for (const event of ["pointerenter", "pointerleave", "focus", "blur"])
          trigger.addEventListener(event, anchorActivity, { signal });
        observer.observe(document.body, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ["hidden", "style", "class", "disabled"]
        });
        void host2.openPopover({
          id,
          anchor: { x, y, width, height },
          width: 232,
          height: Math.min(480, Math.max(48, 8 + items.length * 32)),
          side: "bottom",
          focus: true,
          data
        }).then(() => {
          if (active2 === opening && current(opening)) anchorActivity();
          else {
            if (active2 === opening) retire(opening, false);
            void host2.closePopover(id).catch(() => {
            });
          }
        }).catch(() => {
          if (active2 !== opening) return;
          const applicable = current(opening);
          retire(opening, true, applicable);
          if (applicable) void notify("error", "Could not open the action menu.");
        });
      },
      reconcile,
      retire(trigger) {
        if (active2?.trigger === trigger) retire(active2, true);
      },
      dispose() {
        if (active2) retire(active2, true);
        offReady();
        offClosed();
        offSelection();
      }
    };
  }

  // src/panel/workflow-button.ts
  function mountWorkflowButton(root2, menus) {
    const group = document.createElement("span");
    group.className = "workflow-button";
    const mainRoot = document.createElement("span");
    const menuRoot = document.createElement("span");
    group.append(mainRoot, menuRoot);
    root2.append(group);
    let props = null;
    const main = mountButton(mainRoot, {
      label: "",
      size: "sm",
      onClick: () => {
        if (props && !props.disabled) props.activate();
      }
    });
    mainRoot.querySelector("button").classList.add("workflow-main");
    const menu = mountActionMenu(
      menuRoot,
      menus,
      () => {
        const captured = props;
        if (!captured?.items.length || captured.disabled) return null;
        return {
          label: `Run ${captured.label} in`,
          identity: captured.identity,
          items: captured.items,
          select: captured.select
        };
      },
      (button2) => button2.classList.add("workflow-destination"),
      { label: "\u25BE", name: "", size: "sm", variant: "default" }
    );
    return {
      setSize(size) {
        main.update({ size });
        menu.update({ size });
      },
      update(next) {
        props = next;
        main.update({
          label: next.label,
          variant: next.variant ?? "default",
          disabled: next.disabled
        });
        menu.update({
          variant: next.variant ?? "default",
          disabled: next.disabled,
          formFactor: next.formFactor,
          name: `Run ${next.label} in`,
          hint: next.destinationHint ?? next.tooltip,
          hintMode: next.destinationHint ? "action" : void 0
        });
        tooltip(
          mainRoot.querySelector("button"),
          next.tooltip,
          next.destinationHint ? "action" : "native"
        );
      },
      dispose() {
        menu.dispose();
        main.dispose();
        group.remove();
        props = null;
      }
    };
  }

  // src/panel/workflow.ts
  var workflowDestinations = (workflow) => workflow === "apply" ? ["current", "chat", "worktree"] : ["current", "chat"];
  var workflows = {
    planning: ["propose", "explore"],
    ready: ["apply", "update", "explore"],
    progress: ["apply", "verify", "update"],
    complete: ["archive", "verify"]
  };
  var candidates = {
    planning: ["propose", "ff", "continue", "explore"],
    ready: workflows.ready,
    progress: workflows.progress,
    complete: workflows.complete
  };
  var workflowSkills2 = {
    propose: "openspec-propose",
    ff: "openspec-ff-change",
    continue: "openspec-continue-change",
    explore: "openspec-explore",
    apply: "openspec-apply-change",
    update: "openspec-update-change",
    verify: "openspec-verify-change",
    archive: "openspec-archive-change"
  };
  function availableWorkflows(skills) {
    const profile = skills?.profile;
    if (!skills || !profile) return null;
    return new Set(
      Object.keys(workflowSkills2).filter(
        (workflow) => profile.workflows.includes(workflow) || skills.skills.includes(workflowSkills2[workflow])
      )
    );
  }
  function stageWorkflows(stage, available) {
    if (!available) return workflows[stage];
    const offered = candidates[stage].filter((workflow) => available.has(workflow));
    return offered.length ? offered : workflows[stage];
  }

  // src/panel/primary-action.ts
  var actionLabel = (workflow) => workflow === "ff" ? "Fast-forward" : workflow[0].toUpperCase() + workflow.slice(1);
  var draftHint = (label) => `Prepare an unsent ${label} draft in the current chat.`;
  function mountPrimaryAction(root2, menus, { combined = false } = {}) {
    root2.classList.add("workflow-actions");
    const controls = /* @__PURE__ */ new Map();
    let state = null;
    let items = [];
    const primaryRoot = document.createElement("span");
    const primary2 = combined ? mountButton(primaryRoot, {
      label: "",
      size: "xs",
      onClick: () => {
        if (!state || state.disabled || state.pending) return;
        const workflow = stageWorkflows(state.stage, state.available)[0];
        if (workflow) state.action(`${workflow}:current`);
      }
    }) : null;
    const primaryButton = primaryRoot.querySelector("button");
    primaryButton?.classList.add("workflow-main");
    const moreRoot = document.createElement("span");
    moreRoot.className = "primary-more";
    let moreSize = combined ? "xs" : "sm";
    let revealScrollPending = false;
    let revealedLayout = "";
    let deferred = null;
    const presentation = () => root2.closest(".board-shell")?.dataset.presentation ?? "";
    const identity = (captured) => JSON.stringify([captured.context, captured.id, captured.stage, presentation()]);
    const readMore = () => {
      const captured = state;
      if (!captured || captured.disabled || captured.pending) return null;
      return {
        label: "More",
        identity: identity(captured),
        items,
        select: (id) => {
          if (id === "untrack") captured.untrack?.();
          else captured.action(id);
        }
      };
    };
    const more = mountActionMenu(
      moreRoot,
      menus,
      readMore,
      (button2) => {
        button2.classList.add("workflow-more");
        addButtonIcon(moreRoot, "more");
      },
      {
        label: "",
        name: "More",
        hint: "Show more actions for this change.",
        hintMode: "action",
        variant: combined ? "ghost" : "secondary",
        size: moreSize
      }
    );
    const ownedTrigger = (target) => target instanceof Element ? target.closest(".workflow-more, .workflow-main, .workflow-destination") : null;
    const revealFocus = () => {
      const style = getComputedStyle(root2);
      if (style.getPropertyValue("--constrained-actions").trim() !== "1") return;
      const button2 = ownedTrigger(document.activeElement);
      if (!button2 || !root2.contains(button2) || !root2.clientWidth) return;
      const viewport = root2.getBoundingClientRect();
      const box = button2.getBoundingClientRect();
      let left = viewport.left;
      let right = viewport.right;
      if (combined && button2 === primaryButton) {
        const clearance = Math.max(0, Math.floor((viewport.width - box.width) / 2));
        left += Math.min(parseFloat(style.paddingLeft), clearance);
        right -= Math.min(parseFloat(style.paddingRight), clearance);
      }
      const delta = box.left < left ? box.left - left : Math.max(0, box.right - right);
      const previous = root2.scrollLeft;
      root2.scrollLeft += delta;
      if (root2.scrollLeft !== previous) revealScrollPending = true;
    };
    const deferMenu = (event) => {
      const button2 = ownedTrigger(event.target);
      if (!button2 || button2.disabled || button2.classList.contains("workflow-main")) return;
      button2.focus({ preventScroll: true });
      if (!revealScrollPending) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (state && !state.disabled && !state.pending && !button2.disabled)
        deferred = { button: button2, state, presentation: presentation() };
    };
    const scrolled = (event) => {
      if (event.target !== root2) return;
      revealScrollPending = false;
      const activation = deferred;
      deferred = null;
      if (activation && activation.state === state && activation.presentation === presentation() && root2.isConnected && root2.getClientRects().length && root2.contains(activation.button) && document.activeElement === activation.button && !activation.button.disabled && !state?.disabled && !state?.pending)
        activation.button.click();
    };
    const focusLeft = () => {
      deferred = null;
    };
    root2.addEventListener("focusin", revealFocus);
    root2.addEventListener("focusout", focusLeft);
    root2.addEventListener("click", deferMenu, true);
    root2.addEventListener("scroll", scrolled);
    return {
      reconcileLayout() {
        const style = getComputedStyle(root2);
        const size = combined || style.getPropertyValue("--constrained-actions").trim() === "1" ? "xs" : "sm";
        moreSize = size;
        more.update({ size });
        for (const control of controls.values()) control.handle.setSize(size);
        if (deferred?.presentation !== presentation()) deferred = null;
        const layout = JSON.stringify([presentation(), size, style.fontSize, root2.clientWidth]);
        if (layout !== revealedLayout) {
          revealedLayout = layout;
          revealFocus();
        }
      },
      update(next) {
        deferred = null;
        state = next;
        const offered = stageWorkflows(next.stage, next.available);
        const order = combined ? [] : offered.slice(0, 1);
        const first = offered[0];
        const hasMore = combined && !!first || offered.length > 1 || !!next.untrack;
        if (primary2 && first) {
          if (primaryRoot.parentElement !== root2) root2.prepend(primaryRoot);
          const label = actionLabel(first);
          primary2.update({ label, disabled: next.disabled || next.pending });
          if (primaryButton) tooltip(primaryButton, draftHint(label), "action");
        } else primaryRoot.remove();
        if (!hasMore) moreRoot.remove();
        else if (moreRoot.parentElement !== root2) {
          if (combined) root2.append(moreRoot);
          else root2.prepend(moreRoot);
        }
        for (const [workflow, control] of controls)
          if (!order.includes(workflow)) {
            control.handle.dispose();
            control.root.remove();
            controls.delete(workflow);
          }
        for (const [index, workflow] of order.entries()) {
          let control = controls.get(workflow);
          if (!control) {
            const target = document.createElement("span");
            control = { root: target, handle: mountWorkflowButton(target, menus) };
            controls.set(workflow, control);
          }
          const label = actionLabel(workflow);
          const destinations = workflowDestinations(workflow).filter((item) => item !== "current");
          const items2 = destinations.map((destination) => ({
            id: destination,
            label: destination === "chat" ? "New chat" : "New worktree",
            disabled: next.disabled || next.pending
          }));
          control.handle.update({
            label,
            variant: workflow === offered[0] ? "default" : "secondary",
            tooltip: draftHint(label),
            destinationHint: `Choose where to run ${label}: ${items2.map((item) => item.label.toLowerCase()).join(" or ")}.`,
            disabled: next.disabled || next.pending,
            formFactor: next.formFactor,
            identity: identity(next),
            activate: () => next.action(`${workflow}:current`),
            items: items2,
            select: (id) => {
              const destination = destinations.find((item) => item === id);
              if (destination) next.action(`${workflow}:${destination}`);
            }
          });
          const position = index + (hasMore ? 1 : 0);
          if (root2.children[position] !== control.root)
            root2.insertBefore(control.root, root2.children[position] ?? null);
        }
        items = [];
        for (const [index, workflow] of offered.entries()) {
          if (index === 0 && !combined) continue;
          const destinations = workflowDestinations(workflow).filter(
            (destination) => index !== 0 || destination !== "current"
          );
          if (!destinations.length) continue;
          if (items.length) items.push({ separator: true });
          const label = actionLabel(workflow);
          for (const destination of destinations) {
            const place = { current: "current chat", chat: "new chat", worktree: "new worktree" }[destination];
            items.push({
              id: `${workflow}:${destination}`,
              label: `${label} in ${place}`,
              disabled: next.disabled || next.pending
            });
          }
        }
        if (next.untrack) {
          if (items.length) items.push({ separator: true });
          items.push({
            id: "untrack",
            label: "Untrack in this chat",
            disabled: next.disabled || next.pending
          });
        }
        more.update({ formFactor: next.formFactor, disabled: next.disabled || next.pending });
      },
      dispose() {
        deferred = null;
        revealScrollPending = false;
        root2.removeEventListener("focusin", revealFocus);
        root2.removeEventListener("focusout", focusLeft);
        root2.removeEventListener("click", deferMenu, true);
        root2.removeEventListener("scroll", scrolled);
        state = null;
        primary2?.dispose();
        primaryRoot.remove();
        more.dispose();
        moreRoot.remove();
        for (const control of controls.values()) {
          control.handle.dispose();
          control.root.remove();
        }
        controls.clear();
      }
    };
  }

  // src/panel/prompts.ts
  function actionPrompt(change, workflow) {
    const target = `OpenSpec change "${change.id}"`;
    const goal = change.goal?.trim() ? `
Goal: ${change.goal}` : "";
    const start = `Use your skill tool to load and invoke the ${workflowSkills2[workflow]} skill for ${target}.`;
    if (workflow === "explore")
      return `${start}${goal}

Investigate the goal, relevant code, options and trade-offs. Discuss findings without file changes or implementation. If no goal is recorded, inspect existing context and ask the user to clarify it if necessary; do not invent a goal.`;
    if (workflow === "propose")
      return `Use your skill tool to load and invoke the openspec-propose skill for ${target} (existing change).${goal}

Inspect ${target}'s status and current metadata. Preserve existing decisions and any recorded goal; only if current metadata has no goal, establish and record a concise goal from existing change context. Ask the user for clarification if the goal is unclear. Finish planning this existing scaffold and complete missing planning artefacts using OpenSpec's artefact instructions. Do not create another change or implement code. If the skill requires new-change creation, explain the conflict rather than creating another change.`;
    if (workflow === "ff")
      return `${start}${goal}

This change already exists. Skip the skill's steps for asking what to build and creating the change, and do not suggest continuing it instead: start at openspec status --change "${change.id}" --json and create its remaining planning artefacts in dependency order until it is ready to apply. Do not create another change or implement code.`;
    if (workflow === "continue")
      return `${start}${goal}

This change already exists. Create the next ready planning artefact for this change, then stop. Do not create another change or implement code.`;
    if (workflow === "update")
      return `${start}${goal}

Revise and reconcile this change's planning artefacts. Do not implement tasks or edit code.`;
    if (workflow === "apply")
      return `${start}${change.stage === "progress" ? `
${change.completedTasks} of ${change.totalTasks} tasks complete. Pick up where implementation left off.` : ""}

Complete all remaining tasks, then verify the implementation against its change artefacts. Resolve any issues found and verify again until all tasks are complete and verification passes. If blocked, report the blocker rather than marking unfinished work complete.`;
    if (workflow === "verify")
      return `${start}

Compare implementation with its planning artefacts and report gaps. Do not archive.`;
    return `${start}

Check archival prerequisites, including verification and spec synchronisation; do not assume prior verification.`;
  }

  // src/panel/workflow-dispatch.ts
  async function prepareChangePrompt(host2, notify, change, workflow, current) {
    try {
      await host2.compose({ text: actionPrompt(change, workflow), mode: "replace" });
    } catch (caught) {
      if (current())
        await notify(
          "error",
          caught instanceof HostRequestError ? caught.message : "The workflow prompt could not be prepared."
        );
      return false;
    }
    if (!current()) return false;
    void notify("success", "Workflow prompt prepared in the open composer.");
    return true;
  }
  async function startWorkflow(host2, client, notify, scope, launch, current, completion) {
    const { workflow, change, name, item, text, destination } = launch;
    let dispatched = false;
    let knownSession = null;
    try {
      const project = destination === "worktree" ? await inspectWorktreeDestination(host2, scope.directory, name) : await inspectChatDestination(host2, scope.directory);
      if (!current()) return;
      const listing = await client.list(scope.directory, scope.root, scope.planning);
      if (!current()) return;
      if (change && !listing.changes.some(({ id }) => id === change))
        throw new Error("This change is no longer available. Refresh before starting a workflow.");
      dispatched = true;
      const result = await host2.startSession({
        ...item,
        projectId: project.id,
        ...destination === "worktree" ? { worktree: { kind: "new", name } } : scope.directory !== project.directory ? { worktree: { kind: "existing", directory: scope.directory } } : {},
        navigation: "preserve",
        text
      });
      knownSession = result.sessionId;
      const resource = result.worktree ? ` Worktree ${result.worktree.name} at ${result.worktree.directory} is retained.` : "";
      if (destination === "worktree" && result.sessionId && (!result.directory || !result.worktree || result.worktree.name !== name || result.worktree.directory !== result.directory)) {
        if (completion) await completion.wait();
        if (current(true))
          await notify(
            "error",
            `Session ${result.sessionId} was returned with an unexpected worktree result.${resource} Inspect it before another attempt.`
          );
        return;
      }
      let linkIssue = result.sessionId && result.linked === false ? " Its workflow reference could not be saved." : "";
      if (destination === "worktree" && result.sessionId && result.directory && change) {
        try {
          const target = await client.list(result.directory);
          if (!target.changes.some(({ id }) => id === change))
            throw new Error("The change is not active in the new worktree.");
          const sessionId = result.sessionId;
          const targetScope = {
            directory: target.directory,
            root: target.root,
            planning: target.planning,
            projectId: project.id,
            sessionId
          };
          const link = trackingItem(targetScope, change);
          if (link.url !== item.url) {
            let failure;
            try {
              await host2.sessionLink({ ...link, sessionId });
            } catch (caught) {
              failure = caught;
            }
            const readSession = async () => currentTrackedSession(targetScope, await host2.listSessions(project.id));
            const session = await readSession();
            if (!session?.items.some((entry) => matchesTrackingItem(targetScope, entry, change)))
              throw failure ?? new Error("Could not confirm the new worktree's tracking link.");
            const hasLaunchLink = (record2) => record2.items.some((entry) => matchesTrackingItem(scope, entry, change));
            if (hasLaunchLink(session)) {
              try {
                await host2.sessionUnlink({ url: item.url, sessionId });
              } catch (caught) {
                const confirmed = await readSession();
                if (!confirmed || hasLaunchLink(confirmed)) throw caught;
              }
            }
            linkIssue = "";
          }
        } catch (caught) {
          linkIssue = ` Could not finish tracking in the new worktree. ${caught instanceof Error ? caught.message : "Inspect its session links."}`;
        }
      }
      if (completion) await completion.wait();
      if (!current(true)) return;
      if (!result.sessionId || result.sent !== "sent") {
        await notify(
          "error",
          result.sessionId ? `Session ${result.sessionId} exists, but ${workflow} submission was not confirmed (${result.sent}).${resource}${linkIssue} Inspect it before another attempt.` : `${workflow} creation failed (${"failure" in result ? result.failure : "unknown"}).${resource} Inspect worktrees and sessions before another attempt.`
        );
        return;
      }
      const navigationIssue = completion && !completion.canNavigate() ? " Work Status could not check the change listing, so the session was not opened. Open it from the session list." : "";
      if (linkIssue || navigationIssue || !change) {
        await notify(
          linkIssue || navigationIssue ? "info" : "success",
          `${workflow} submitted in session ${result.sessionId}.${linkIssue}${navigationIssue}`
        );
        if (navigationIssue) return;
        if (completion) await completion.wait();
      }
      if (completion ? completion.canNavigate() : current()) await host2.openSession(result.sessionId);
    } catch (caught) {
      if (dispatched && completion) await completion.wait();
      if (!current(dispatched)) return;
      const refused = !knownSession && caught instanceof HostRequestError && ["NOT_GRANTED", "DISABLED", "NO_DIRECTORY"].includes(caught.code);
      await notify(
        "error",
        knownSession ? `${workflow} session ${knownSession} exists, but it could not be opened. Inspect that session; submission will not be repeated.` : refused ? `${workflow} launch refused: ${caught.message}` : dispatched ? `${workflow} launch outcome is uncertain. A worktree, session or sent prompt may already exist. Inspect worktrees and sessions before another attempt; this launch will not be retried automatically. ${caught instanceof Error ? caught.message : ""}` : caught instanceof Error ? caught.message : "Worktree inspection failed. No creation was requested."
      );
    }
  }

  // src/panel/status-controller.ts
  function listedTrackedChanges(active2, links) {
    return [...active2].filter((id) => links.has(id));
  }
  function lostScope(failure) {
    return failure instanceof ServiceRequestError && ["ROOT_CHANGED", "PLANNING_CHANGED", "NO_OPENSPEC_ROOT"].includes(failure.code);
  }
  function mountStatusController(host2, root2) {
    const client = createClient(host2);
    const notify = createNotifier(host2);
    const menus = mountActionMenus(host2, notify);
    const cache = createStatusCache(host2);
    let directory = null;
    let sessionId = null;
    let scope = null;
    let listing;
    let snapshot = null;
    let snapshotVersion = 0;
    let offSessions;
    let project = null;
    let device2 = false;
    let sessionLinks = false;
    let skills = null;
    let epoch = 0;
    let disposed2 = false;
    let reading;
    let scopeConfirmed = false;
    let queued = false;
    let scheduled;
    let turnStarted = false;
    let ready2 = false;
    let waitingCoverage = false;
    let coveredLinks = null;
    let error = "";
    let selected = [];
    let rows = [];
    const pending = /* @__PURE__ */ new Set();
    const mounted2 = /* @__PURE__ */ new Map();
    const utilities = document.createElement("footer");
    utilities.className = "status-utilities";
    const icon2 = (parent, label, name, click) => {
      const target = document.createElement("span");
      target.className = "status-icon";
      parent.append(target);
      const handle = mountIconButton(target, name, label, click, "xs");
      const node = target.querySelector("button");
      tooltip(node, label, "action");
      return { handle, node };
    };
    const create = icon2(
      utilities,
      "New change",
      "create",
      () => void openBoard({ action: "create" })
    );
    const board = icon2(utilities, "Open board", "board", () => void openBoard());
    const refresh = icon2(utilities, "Refresh", "refresh", () => {
      void readTooltips();
      queueRead();
    });
    const empty = document.createElement("p");
    empty.setAttribute("role", "status");
    empty.className = "status-message";
    const content = document.createElement("div");
    content.className = "status-rows";
    root2.append(empty, content, utilities);
    function current(captured, generation = epoch) {
      return !disposed2 && epoch === generation && scope === captured;
    }
    function activeRow(id) {
      return ready2 && listing?.changes.some((entry) => entry.id === id) && rows.some((row) => row.id === id && row.live);
    }
    function metadataFailed() {
      return (snapshot?.coverage.find((entry) => entry.directory === directory)?.state ?? snapshot?.state) === "error";
    }
    function reportMetadata() {
      const failed = metadataFailed();
      const message = failed ? "Session metadata could not be read. Refresh to try again." : "Waiting for session metadata. Refresh when coverage is ready.";
      if (error !== message) notify(failed ? "error" : "info", message);
      error = message;
    }
    async function readTooltips() {
      const generation = epoch;
      try {
        const value = await host2.storage.get("settings:tooltips");
        if (!disposed2 && generation === epoch) setTooltips(value !== false);
      } catch {
      }
    }
    async function openBoard(action) {
      const captured = scope;
      const generation = epoch;
      const requestId = `status-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      let attempted = false;
      let cancelling = false;
      const valid = () => !disposed2 && epoch === generation && (!action || !!captured && current(captured, generation) && ready2 && (action.action === "create" || !!activeRow(action.change)));
      const cancel = async () => {
        if (!attempted || !captured || cancelling) return;
        cancelling = true;
        await client.cancelBoardRequest(captured, requestId).catch(() => {
        });
      };
      try {
        if (!directory || !valid()) return;
        if (action) {
          if (!captured) return;
          attempted = true;
          await client.setBoardRequest(captured, requestId, action);
          if (!valid()) {
            await cancel();
            return;
          }
        }
        await host2.openSurface(`plugin:${PANEL_ID}`);
      } catch (caught) {
        await cancel();
        if (valid())
          notify("error", caught instanceof Error ? caught.message : "Could not open board.");
      }
    }
    async function runRow(change, intent) {
      const captured = scope;
      if (!captured) return;
      const generation = epoch;
      const [workflow, destination] = intent.split(":");
      const currentAction = (dispatched = false) => current(captured, generation) && (dispatched || !!activeRow(change.id) && rows.some((row) => row.id === change.id && row.change?.stage === change.stage) && !!skills && stageWorkflows(change.stage, availableWorkflows(skills)).includes(workflow) && workflowDestinations(workflow).includes(destination));
      const key = JSON.stringify([generation, change.id]);
      if (pending.has(key) || !currentAction()) return;
      pending.add(key);
      render();
      try {
        if (destination === "current") {
          if (!await prepareChangePrompt(host2, notify, change, workflow, currentAction)) return;
          if (!captured.sessionId || !sessionLinks) {
            void notify("info", "The draft is ready, but tracking is unavailable in this chat.");
            return;
          }
          await changeTracking(
            host2,
            client,
            notify,
            { ...captured, sessionId: captured.sessionId },
            change.id,
            true,
            currentAction,
            () => sessionLinks && !!currentTrackedSession(captured, snapshot)
          );
          return;
        }
        await startWorkflow(
          host2,
          client,
          notify,
          captured,
          {
            change: change.id,
            workflow,
            destination,
            name: workflow === "apply" ? change.id : `${change.id}-${workflow}`,
            item: {
              ...trackingItem(captured, change.id),
              title: `${workflow[0].toUpperCase()}${workflow.slice(1)} ${change.id}`
            },
            text: actionPrompt(change, workflow)
          },
          currentAction,
          {
            wait: () => current(captured, generation) ? reading?.settled : void 0,
            canNavigate: () => current(captured, generation) && scopeConfirmed
          }
        );
      } finally {
        pending.delete(key);
        if (!disposed2) render();
      }
    }
    async function untrack(id) {
      const captured = scope;
      const generation = epoch;
      if (!captured?.sessionId || !sessionLinks || !activeRow(id) || !selected.includes(id)) return;
      const key = JSON.stringify([generation, id]);
      if (pending.has(key)) return;
      board.node.focus({ preventScroll: true });
      pending.add(key);
      render();
      try {
        await changeTracking(
          host2,
          client,
          notify,
          { ...captured, sessionId: captured.sessionId },
          id,
          false,
          () => current(captured, generation),
          () => sessionLinks && !!activeRow(id) && !!currentTrackedSession(captured, snapshot)
        );
      } finally {
        pending.delete(key);
        if (!disposed2) render();
      }
    }
    function mountRow(id) {
      const element = document.createElement("article");
      element.dataset.change = id;
      const line = document.createElement("div");
      line.className = "status-row";
      const activity = document.createElement("span");
      activity.className = "status-activity";
      activity.setAttribute("role", "img");
      const title = document.createElement("span");
      title.className = "status-title";
      const open = mountButton(title, {
        label: id,
        size: "xs",
        variant: "ghost",
        onClick: () => void openBoard({ action: "change", change: id })
      });
      const name = title.querySelector("button");
      name.classList.add("status-name");
      const lastKnown = document.createElement("span");
      lastKnown.className = "status-stale";
      lastKnown.textContent = "Last known";
      lastKnown.hidden = true;
      const actions2 = document.createElement("span");
      actions2.className = "status-actions";
      const workflow = mountPrimaryAction(actions2, menus, { combined: true });
      const track = document.createElement("div");
      track.className = "status-progress";
      const progress = mountProgress(track, { value: 0 });
      line.append(activity, title, lastKnown, actions2);
      element.append(line, track);
      let glyph = "";
      return {
        element,
        reconcileLayout: workflow.reconcileLayout,
        update(row) {
          const live = ready2 && row.live;
          const retainFocus = !live && !!reading && scope !== null && document.activeElement === name;
          element.dataset.stale = String(!live);
          open.update({ disabled: !live && !retainFocus });
          if (retainFocus) name.setAttribute("aria-disabled", "true");
          else name.removeAttribute("aria-disabled");
          lastKnown.hidden = live || !!reading;
          const captured = scope;
          const session = captured && currentTrackedSession(captured, snapshot);
          const state = session ? activityState(session) ?? (session.activity === "idle" ? "idle" : "unknown") : "unknown";
          const label = state === "unknown" ? "Session activity unavailable" : state[0].toUpperCase() + state.slice(1);
          if (glyph !== state) {
            glyph = state;
            activity.dataset.state = state;
            activity.replaceChildren(createIcon(state === "unknown" ? "idle" : state));
          }
          activity.setAttribute("aria-label", label);
          tooltip(activity, label);
          const metric = changeProgress(row.change ?? row);
          track.hidden = !metric.label;
          progress.update({ value: metric.value, tone: metric.artifacts ? "primary" : void 0 });
          const bar = track.querySelector('[role="progressbar"]');
          const counts = row.unavailable && !metric.label ? "Progress unavailable" : `${live ? "" : "Last known: "}${metric.label ?? "No tasks"}`;
          bar.setAttribute("aria-label", counts);
          tooltip(bar, counts);
          name.setAttribute(
            "aria-description",
            row.unavailable ? `${counts}. Workflow data unavailable.` : counts
          );
          tooltip(name, id, "clipped");
          const change = row.change;
          actions2.hidden = !change;
          if (change)
            workflow.update({
              id,
              context: JSON.stringify([epoch, scope, selected]),
              stage: change.stage,
              available: skills ? availableWorkflows(skills) : /* @__PURE__ */ new Set(),
              disabled: !live || !!row.unavailable,
              pending: pending.has(JSON.stringify([epoch, id])),
              action: (intent) => void runRow(change, intent),
              untrack: sessionLinks && selected.includes(id) ? () => void untrack(id) : void 0
            });
          workflow.reconcileLayout();
        },
        dispose() {
          open.dispose();
          workflow.dispose();
          progress.dispose();
          element.remove();
        }
      };
    }
    function render() {
      root2.hidden = !directory;
      if (rows.length) {
        empty.hidden = true;
      } else if (!reading || error) {
        empty.textContent = error ? "Tracking unavailable" : "Nothing tracked";
        empty.classList.toggle("status-message-muted", !error);
        empty.hidden = !error && !ready2;
      }
      create.handle.update({ disabled: !scope || !ready2 });
      board.handle.update({ disabled: !directory });
      refresh.handle.update({ disabled: !directory, loading: !!reading });
      for (const [id, item] of mounted2)
        if (!rows.some((row) => row.id === id)) {
          if (item.element.contains(document.activeElement)) board.node.focus();
          item.dispose();
          mounted2.delete(id);
        }
      rows.forEach((row, index) => {
        let item = mounted2.get(row.id);
        if (!item) {
          item = mountRow(row.id);
          mounted2.set(row.id, item);
        }
        if (content.children[index] !== item.element)
          content.insertBefore(item.element, content.children[index] ?? null);
        item.update(row);
      });
    }
    function queueRead() {
      if (disposed2 || !directory) return;
      if (reading) {
        queued = true;
        return;
      }
      if (scheduled !== void 0) return;
      scheduled = setTimeout(() => {
        scheduled = void 0;
        void read();
      }, 0);
    }
    async function read() {
      if (!directory || disposed2) return;
      const generation = epoch;
      const capturedDirectory = directory;
      const valid = () => !disposed2 && epoch === generation;
      let finish;
      const settled = new Promise((resolve) => {
        finish = resolve;
      });
      reading = { settled, finish };
      scopeConfirmed = false;
      error = "";
      ready2 = false;
      rows = rows.map((row) => ({ ...row, live: false }));
      render();
      try {
        const next = await client.list(capturedDirectory);
        if (!valid()) return;
        const active2 = new Set(next.changes.map((item) => item.id));
        const previousListing = listing;
        listing = next;
        if (previousListing === null || previousListing && (previousListing.directory !== next.directory || previousListing.root !== next.root || previousListing.planning !== next.planning)) {
          empty.hidden = true;
          scope = null;
          finish();
          rows = [];
          selected = [];
          waitingCoverage = false;
          coveredLinks = null;
        }
        rows = rows.filter((row) => active2.has(row.id));
        selected = selected.filter((id) => active2.has(id));
        render();
        if (!project) {
          const owner = await inspectChatDestination(host2, capturedDirectory);
          if (!valid()) return;
          project = owner;
        }
        if (!offSessions) {
          const off = await host2.onSessions(project.id, (value) => {
            if (!valid() || value.projectId !== project?.id) return;
            snapshot = value;
            snapshotVersion++;
            if (scope) {
              const links2 = trackedChangeIds(scope, snapshot);
              if (links2 === null) {
                waitingCoverage = true;
                ready2 = false;
                rows = rows.map((row) => ({ ...row, live: false }));
                reportMetadata();
              } else {
                const active3 = new Set((listing?.changes ?? []).map((item) => item.id));
                const names3 = listedTrackedChanges(active3, links2);
                const previous = coveredLinks;
                const addedMissingLink = previous !== null && [...links2].some((id) => !active3.has(id) && !previous.has(id));
                coveredLinks = links2;
                if (waitingCoverage || addedMissingLink || names3.join("\0") !== selected.join("\0")) {
                  waitingCoverage = false;
                  rows = rows.filter((row) => names3.includes(row.id));
                  queueRead();
                }
              }
            }
            render();
          });
          if (!valid()) {
            off();
            return;
          }
          offSessions = off;
        }
        if (!snapshot || waitingCoverage || metadataFailed()) {
          const version = snapshotVersion;
          const value = await host2.listSessions(project.id);
          if (!valid()) return;
          if (version === snapshotVersion) snapshot = value;
        }
        const identity = {
          directory: next.directory,
          root: next.root,
          planning: next.planning,
          projectId: project.id,
          sessionId
        };
        if (!scope || contextKey(scope) !== contextKey(identity)) {
          scope = identity;
          rows = [];
          selected = [];
          coveredLinks = null;
        }
        const captured = scope;
        scopeConfirmed = true;
        const links = trackedChangeIds(captured, snapshot);
        waitingCoverage = links === null;
        if (links === null) {
          reportMetadata();
          return;
        }
        if (coveredLinks === null && [...links].some((id) => !active2.has(id))) queueRead();
        coveredLinks = links;
        const names2 = listedTrackedChanges(active2, links);
        selected = names2;
        rows = rows.filter((row) => selected.includes(row.id));
        const restored = await cache.restore(captured, device2);
        if (!current(captured, generation)) return;
        const matches = () => {
          const latest = trackedChangeIds(captured, snapshot);
          return latest !== null && listedTrackedChanges(active2, latest).join("\0") === names2.join("\0");
        };
        if (!matches()) {
          queued = true;
          return;
        }
        const entries = next.changes.filter(({ id }) => selected.includes(id));
        if (entries.length) {
          const [summaries, profile] = await Promise.allSettled([
            client.summaries(captured, entries, { selected: true }),
            client.skills(captured)
          ]);
          if (!current(captured, generation)) return;
          if (summaries.status === "rejected" && lostScope(summaries.reason)) throw summaries.reason;
          if (profile.status === "rejected" && lostScope(profile.reason)) throw profile.reason;
          if (!matches()) {
            queued = true;
            return;
          }
          if (summaries.status === "rejected") {
            if (!rows.length && restored)
              rows = restored.filter((row) => names2.includes(row.id)).map((row) => ({ ...row, live: false, unavailable: true }));
            throw summaries.reason;
          }
          skills = profile.status === "fulfilled" ? profile.value : null;
          if (!skills)
            void notify(
              "error",
              "Work Status could not read workflow skills. Use Refresh to try again."
            );
          rows = summaries.value.map((item) => {
            const entry = entries.find(({ id }) => id === item.id);
            if ("summary" in item)
              return {
                ...entry,
                change: deriveChange(item.summary),
                live: true,
                unavailable: !skills
              };
            const previous = rows.find(({ id }) => id === item.id);
            return { ...entry, change: previous?.change, live: false, unavailable: true };
          });
        } else {
          rows = [];
        }
        ready2 = true;
        error = "";
        cache.set(
          captured,
          rows.map(({ id, completedTasks, totalTasks }) => ({ id, completedTasks, totalTasks })),
          device2
        );
      } catch (caught) {
        if (valid()) {
          if (lostScope(caught)) scope = null;
          if (caught instanceof ServiceRequestError && caught.code === "NO_OPENSPEC_ROOT" && caught.openspec === "absent") {
            listing = null;
            rows = [];
            selected = [];
            waitingCoverage = false;
            coveredLinks = null;
            ready2 = true;
          } else {
            error = caught instanceof Error ? caught.message : "Could not read OpenSpec progress.";
            notify("error", `${error} Use Refresh to try again.`);
            ready2 = false;
            rows = rows.map((row) => ({ ...row, live: false }));
          }
        }
      } finally {
        reading = void 0;
        finish();
        if (valid()) render();
        if (queued) {
          queued = false;
          queueRead();
        }
      }
    }
    function context(nextDirectory, nextSession) {
      if (directory === nextDirectory && sessionId === nextSession) return;
      epoch++;
      reading?.finish();
      directory = nextDirectory;
      sessionId = nextSession;
      scope = null;
      listing = void 0;
      project = null;
      snapshot = null;
      skills = null;
      offSessions?.();
      offSessions = void 0;
      rows = [];
      selected = [];
      ready2 = false;
      waitingCoverage = false;
      coveredLinks = null;
      error = "";
      turnStarted = false;
      empty.hidden = true;
      render();
      void readTooltips();
      queueRead();
    }
    const offReady = host2.onReady((value) => {
      device2 = value.features?.deviceStorage === true;
      sessionLinks = value.features?.sessionLinks === true;
      context(value.directory, value.session?.id ?? null);
      render();
    });
    const offDirectory = host2.onDirectory((value) => context(value, sessionId));
    const offSession = host2.onSession((value) => context(directory, value?.id ?? null));
    const offLifecycle = host2.onSessionLifecycle((event) => {
      if (event.sessionId !== sessionId) return;
      const complete = turnStarted && event.phase === "completed";
      turnStarted = event.phase === "started";
      if (complete) queueRead();
    });
    const offEvents = host2.onServiceEvent((event) => {
      if (event.topic === "settings-changed") void readTooltips();
    });
    const reconcileLayout = () => mounted2.forEach((item) => item.reconcileLayout());
    window.addEventListener("resize", reconcileLayout);
    render();
    return () => {
      disposed2 = true;
      epoch++;
      reading?.finish();
      clearTimeout(scheduled);
      offReady();
      offDirectory();
      offSession();
      offLifecycle();
      offEvents();
      offSessions?.();
      menus.dispose();
      window.removeEventListener("resize", reconcileLayout);
      create.handle.dispose();
      board.handle.dispose();
      refresh.handle.dispose();
      mounted2.forEach((item) => item.dispose());
    };
  }

  // src/panel/action-menu-content.ts
  function decodeContent(value) {
    if (!value || typeof value !== "object" || Array.isArray(value))
      throw new Error("Invalid action menu.");
    const { ownerId, label, items } = value;
    if (typeof label !== "string" || !label.trim() || label.length > 160 || !Array.isArray(items) || !items.length || items.length > 32)
      throw new Error("Invalid action menu.");
    const ids = /* @__PURE__ */ new Set();
    const rows = items.map((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item))
        throw new Error("Invalid action menu item.");
      const row = item;
      if (row.separator === true && Object.keys(row).length === 1) return { separator: true };
      const id = decodeActionMenuId(row.id);
      if (ids.has(id) || typeof row.label !== "string" || !row.label.trim() || row.label.length > 160 || row.disabled !== void 0 && typeof row.disabled !== "boolean")
        throw new Error("Invalid action menu item.");
      ids.add(id);
      return { id, label: row.label, disabled: row.disabled === true };
    });
    return { ownerId: decodeActionMenuId(ownerId), label, items: rows };
  }
  function mountActionMenuContent(root2, host2, popover) {
    const resize = new ResizeObserver(() => {
      void host2.setHeight(Math.ceil(root2.getBoundingClientRect().height)).catch(() => {
      });
    });
    resize.observe(root2);
    let content;
    let openingId;
    try {
      content = decodeContent(popover?.data);
      openingId = decodeActionMenuId(popover?.id);
    } catch {
      root2.textContent = "This action menu is unavailable.";
      root2.setAttribute("role", "alert");
      return () => resize.disconnect();
    }
    const client = createClient(host2);
    const menu = document.createElement("div");
    menu.className = "action-menu-list";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", content.label);
    menu.tabIndex = -1;
    root2.append(menu);
    const items = content.items.filter((row) => "id" in row);
    const buttons = /* @__PURE__ */ new Map();
    const handles = [];
    let attempted = false;
    let selected = null;
    function focusItem(id) {
      selected = id;
      for (const [key, button2] of buttons) button2.tabIndex = key === id ? 0 : -1;
      (id === null ? menu : buttons.get(id))?.focus();
    }
    function select(itemId) {
      if (attempted) return;
      attempted = true;
      for (const handle of handles) handle.update({ disabled: true });
      menu.focus({ preventScroll: true });
      void client.selectActionMenu({ ownerId: content.ownerId, openingId, itemId }).catch(() => {
        const message = "Could not confirm delivery of the menu selection.";
        void host2.toast({ kind: "error", message }).catch(() => {
          const alert = document.createElement("p");
          alert.setAttribute("role", "alert");
          alert.textContent = message;
          root2.append(alert);
        });
      });
    }
    for (const row of content.items) {
      if ("separator" in row) {
        const separator = document.createElement("div");
        separator.setAttribute("role", "separator");
        menu.append(separator);
        continue;
      }
      const handle = mountButton(menu, {
        label: row.label,
        variant: "ghost",
        disabled: row.disabled,
        onClick: () => select(row.id)
      });
      const button2 = menu.lastElementChild;
      button2.setAttribute("role", "menuitem");
      handles.push(handle);
      buttons.set(row.id, button2);
    }
    const navigate = (event) => {
      if (event.target === menu && (event.key === "Enter" || event.key === " ") && selected !== null && !attempted) {
        event.preventDefault();
        buttons.get(selected)?.click();
        return;
      }
      const key = navigationKey(event, "vertical");
      if (!key || attempted) return;
      event.preventDefault();
      focusItem(moveListSelection(items, selected, key));
    };
    menu.addEventListener("keydown", navigate);
    focusItem(moveListSelection(items, null, "first"));
    return () => {
      resize.disconnect();
      menu.removeEventListener("keydown", navigate);
      for (const handle of handles) handle.dispose();
      menu.remove();
    };
  }

  // src/panel/device.ts
  var SHRINK_TOLERANCE = 2;
  function deviceLayout(device2, frame, closed, insetReserved = false) {
    const keyboard = Math.max(0, device2?.keyboard ?? 0);
    const sameWidth = (size) => size?.width === frame.width ? size : null;
    const tallest = sameWidth(closed.tallest);
    if (keyboard === 0) {
      return {
        insetBottom: insetReserved ? 0 : Math.max(0, device2?.insets.bottom ?? 0),
        keyboard: 0,
        closed: {
          tallest: tallest && tallest.height > frame.height ? tallest : frame,
          latest: frame
        }
      };
    }
    const latest = sameWidth(closed.latest) ?? tallest;
    const unexplained = tallest && latest ? tallest.height - latest.height : 0;
    const reference = unexplained >= keyboard - SHRINK_TOLERANCE ? tallest : latest;
    const shrunk = reference ? Math.max(0, reference.height - frame.height) : 0;
    return {
      insetBottom: 0,
      keyboard: Math.max(0, keyboard - shrunk),
      closed: { tallest: reference, latest: reference }
    };
  }
  function mountDevice() {
    let device2;
    let insetReserved = false;
    const android = /\bAndroid\b/i.test(navigator.userAgent);
    let layout = {
      insetBottom: 0,
      keyboard: 0,
      closed: { tallest: null, latest: null }
    };
    function apply() {
      layout = deviceLayout(
        device2,
        { width: window.innerWidth, height: window.innerHeight },
        layout.closed,
        insetReserved
      );
      document.documentElement.style.setProperty("--oc-keyboard", `${layout.keyboard}px`);
      document.documentElement.style.setProperty("--oc-inset-bottom", `${layout.insetBottom}px`);
    }
    window.addEventListener("resize", apply);
    return {
      update(next, surface) {
        device2 = next;
        insetReserved = android && surface === "panel" && (next?.formFactor === "phone" || next?.formFactor === "tablet");
        apply();
      },
      dispose() {
        window.removeEventListener("resize", apply);
      }
    };
  }

  // src/status.ts
  var root = document.querySelector("#root");
  if (!root) throw new Error("Status section root is missing");
  var host = connectHost();
  var device = mountDevice();
  var mounted = false;
  var disposed = false;
  var unmount;
  var offTheme = host.onReady((ready2) => {
    applyHostReady(ready2, document.documentElement);
    device.update(ready2.device, ready2.surface);
    root.style.visibility = "visible";
    if (mounted) return;
    mounted = true;
    if (ready2.surface === "popover") {
      unmount = mountActionMenuContent(root, host, ready2.popover);
    } else if (ready2.surface === "status") {
      queueMicrotask(() => {
        if (disposed) return;
        const dispose = mountStatusController(host, root);
        let height = -1;
        const resize = new ResizeObserver(() => {
          const next = Math.ceil(root.getBoundingClientRect().height);
          if (next === height) return;
          height = next;
          void host.setHeight(next).catch(() => {
          });
        });
        resize.observe(root);
        unmount = () => {
          resize.disconnect();
          dispose();
        };
      });
    }
  });
  window.addEventListener(
    "pagehide",
    () => {
      disposed = true;
      offTheme();
      device.dispose();
      unmount?.();
      host.dispose();
    },
    { once: true }
  );
})();
