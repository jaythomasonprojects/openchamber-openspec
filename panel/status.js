"use strict";
(() => {
  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/api-version.js
  var OPENCHAMBER_SDK_CHANNEL = "openchamber.sdk";
  var OPENCHAMBER_SDK_API_VERSION = 1;

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/scrollbar-style.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/workspace.js
  var GUEST_STORAGE_KEY_MAX = 128;
  var GUEST_STORAGE_VALUE_BYTES = 65536;

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/shells.js
  var GUEST_SHELL_ID_MAX = 128;
  var GUEST_SHELL_OUTPUT_TAIL_MAX = 65536;

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/microphone.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/status-controls.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/manifest.js
  var GUEST_PROVIDER_LOGO_BYTES_MAX = 1024 * 1024;
  var TRACKER_URL_TOKENS = ["{id}", "{segment}", "{segments+}"];
  var TRACKER_URL_TOKEN_SET = new Set(TRACKER_URL_TOKENS);

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/session-events.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/service-host.js
  var SERVICE_SCHEDULE_IDLE_MS = 10 * 6e4;
  var MENTIONS_IDLE_MS = 10 * 6e4;

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/file-editor.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/popover.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/contract.js
  var GUEST_BLOCK_ANSWER_MAX = 2e3;
  var GUEST_FILE_STAT_KINDS = ["file", "directory", "other", "missing"];
  var isStartSessionResult = (value) => Boolean(value && "sessionId" in value);
  var isPromptResult = (value) => Boolean(value && "sent" in value && !("sessionId" in value));
  var GUEST_COMMIT_SHA = /^[0-9a-f]{7,64}$/i;
  var isGuestCommitSha = (value) => GUEST_COMMIT_SHA.test(value);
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
  var clampFrameHeight = (height2) => {
    if (!Number.isFinite(height2))
      return 0;
    return Math.min(GUEST_FRAME_HEIGHT_MAX, Math.max(0, Math.ceil(height2)));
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/host.js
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
    let disposed = false;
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
      if (disposed || target.parent === target || lateGenerateListeners.size === 0 || lastReady?.features?.lateGenerateResults !== true)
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
          if (!disposed)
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
          if (!disposed)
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
      if (disposed || target.parent === target) {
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
      if (!disposed && target.parent !== target)
        post(message);
    };
    const requestFileSave = () => notify({ ...envelope, type: "file-save" });
    const postMicrophoneClose = () => {
      if (!disposed && target.parent !== target)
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
    const readWorkspace = async (query) => {
      if (query.kind !== "projects")
        requireIdentity(query.projectId);
      const result = await send({ ...envelope, type: "workspace-read", id: nextId(ids), payload: query });
      if (!result || !("kind" in result) || !("state" in result) || result.kind !== query.kind) {
        throw new HostRequestError("HOST_REJECTED", "Host did not return workspace data.");
      }
      return result;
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
        if (!disposed)
          post({ ...envelope, type: "workspace-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        throw error;
      }
      return () => {
        if (!workspaceListeners.delete(subscriptionId) || disposed)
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
        if (!disposed)
          post({ ...envelope, type: "shells-unsubscribe", id: nextId(ids), payload: { subscriptionId } });
        throw error;
      }
      return () => {
        if (!shellsListeners.delete(subscriptionId) || disposed)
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
      listProjects: async () => {
        const result = await readWorkspace({ kind: "projects" });
        if (result.kind !== "projects")
          throw new HostRequestError("HOST_REJECTED", "Expected projects.");
        return result;
      },
      listWorktrees: async (projectId) => {
        const result = await readWorkspace({ kind: "worktrees", projectId });
        if (result.kind !== "worktrees")
          throw new HostRequestError("HOST_REJECTED", "Expected worktrees.");
        return result;
      },
      listSessions: async (projectId) => {
        const result = await readWorkspace({ kind: "sessions", projectId });
        if (result.kind !== "sessions")
          throw new HostRequestError("HOST_REJECTED", "Expected sessions.");
        return result;
      },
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
      openSession: async (sessionId) => {
        requireIdentity(sessionId);
        await request({ ...envelope, type: "open-session", id: nextId(ids), payload: { sessionId } });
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
      openCommit: (sha) => isGuestCommitSha(sha) ? request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "open-commit",
        id: nextId(ids),
        payload: { sha }
      }) : Promise.reject(new HostRequestError("HOST_REJECTED", "Commit id must be 7 to 64 hex characters.")),
      answerBlock: (text) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "block-answer",
        id: nextId(ids),
        payload: { text: text.trim().slice(0, GUEST_BLOCK_ANSWER_MAX) }
      }),
      openSurface: (surfaceId) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "open-surface",
        id: nextId(ids),
        payload: { surfaceId }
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
      sessionLink: (payload) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "session-link",
        id: nextId(ids),
        payload: clampAttachRequest(payload)
      }),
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
      setHeight: (height2) => request({
        channel: OPENCHAMBER_SDK_CHANNEL,
        v: OPENCHAMBER_SDK_API_VERSION,
        type: "resize",
        id: nextId(ids),
        payload: { height: clampFrameHeight(height2) }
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
        disposed = true;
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/service-providers.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/service-surface.js
  var SURFACE_CONTROLLERS = ["none", "agent", "user"];
  var CONTROLLERS = new Set(SURFACE_CONTROLLERS);

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/ui/theme.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/ui/style.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/ui/dom.js
  var STYLE_ID = "oc-sdk-ui-style";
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/ui/button.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/ui/icons.js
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

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/ui/badge.js
  var applyTone = (node, tone2) => {
    setAttr(node, "data-tone", tone2 && tone2 !== "neutral" ? tone2 : null);
  };

  // ../../../../../../Projects/openchamber-openspec/node_modules/@openchamber/sdk/dist/ui/progress.js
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

  // src/model.ts
  function isChangeName(value) {
    return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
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
    if (update.status === "available" && (!update.latest || !update.command))
      throw new Error("Missing update details.");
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
    const workflows = names(input.workflows);
    if ([name, ...workflows].some((item) => item.length > 64) || workflows.length > 64 || new Set(workflows).size !== workflows.length)
      throw new Error("Invalid profile.");
    return { name, workflows };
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
      workflows: async (directory, workflows, scope) => mutation(
        "/settings/workflows",
        { directory, workflows, ...scope ? scoped(scope) : {} },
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
      summaries: async (scope, entries) => {
        const value = decode(
          await request("/summaries", {
            directory: scope.directory,
            expectedRoot: scope.root,
            expectedPlanning: scope.planning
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
          if (caught instanceof ServiceRequestError && caught.outcome !== "unknown" && caught.code !== "BAD_SERVICE_DATA" && caught.code !== "CLI_TIMEOUT")
            throw caught;
          throw new ServiceRequestError(
            "CREATE_UNKNOWN",
            "Creation outcome is unknown; check the original project before retrying.",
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
    let settled = false;
    let timer;
    try {
      return await new Promise((resolve, reject) => {
        timer = setTimeout(() => {
          settled = true;
          reject(new Error("Host workspace inspection timed out. No creation was requested."));
        }, 2e4);
        void subscribe((value) => {
          if (value.state === "loading") return;
          settled = true;
          if (value.state === "ready") resolve(value);
          else reject(new Error("Host workspace inspection failed."));
        }).then((unsubscribe) => {
          off = unsubscribe;
          if (settled) off();
        }, reject);
      });
    } finally {
      settled = true;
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
      const mappings = await Promise.all(
        projects.projects.map(async (project) => ({
          project,
          trees: await ready(
            () => host2.listWorktrees(project.id),
            (listener) => host2.onWorktrees(project.id, listener)
          )
        }))
      );
      owners.push(
        ...mappings.filter(({ trees }) => trees.worktrees.some((tree) => tree.directory === directory)).map(({ project }) => project)
      );
    }
    if (owners.length !== 1)
      throw new Error(
        "Cannot identify the originating registered project. No worktree was requested."
      );
    return owners[0];
  }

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
  function inferredTracking(scope, snapshot, active2) {
    if (!scope.sessionId) return [];
    if (!snapshot || snapshot.projectId !== scope.projectId || snapshot.coverage.find((item) => item.directory === scope.directory)?.state !== "ready")
      return null;
    const session = snapshot.sessions.find(
      (item) => item.id === scope.sessionId && item.projectId === scope.projectId && item.directory === scope.directory
    );
    for (const item of session?.items ?? []) {
      const data = item.data;
      if (data && typeof data === "object" && !Array.isArray(data) && data.directory === scope.directory && data.root === scope.root && data.planning === scope.planning && data.collection === "active" && typeof data.change === "string" && item.id === data.change && active2.has(data.change))
        return [data.change];
    }
    const name = session?.worktree?.name;
    return name && active2.has(name) ? [name] : [];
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
    async function load(device) {
      if (!device) return;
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
      async restore(scope, device) {
        await load(device);
        return memory.get(contextKey(scope))?.rows;
      },
      set(identity, rows, device) {
        remember({ identity, rows });
        if (!device) return;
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
  function tooltip(node, text) {
    node.dataset.tooltip = text;
    if (enabled && text) node.title = text;
    else node.removeAttribute("title");
  }
  function setTooltips(value) {
    enabled = value;
    document.querySelectorAll("[data-tooltip]").forEach((node) => {
      tooltip(node, node.dataset.tooltip ?? "");
    });
  }

  // src/panel/button-icon.ts
  var paths = {
    refresh: "M20 11a8 8 0 1 1-2.4-5.7M20 4v5h-5",
    create: "M12 5v14M5 12h14",
    board: "M3 4h18v16H3zM9 4v16M15 4v16",
    copy: "M9 9h11v11H9zM15 9V4H4v11h5",
    archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
    delete: "M4 7h16M10 4h4m4 3-1 13H7L6 7m4 4v5m4-5v5",
    settings: "m9 3 6 0 1 4 4 1v8l-4 1-1 4H9l-1-4-4-1V8l4-1zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
    collapse: "m6 9 6 6 6-6M4 3h16M4 21h16",
    expand: "m6 15 6-6 6 6M4 3h16M4 21h16",
    filter: "M4 5h16l-6 7v7l-4-2v-5z",
    chevron: "m9 5 7 7-7 7",
    back: "m15 5-7 7 7 7",
    stop: "M8 3h8l5 5v8l-5 5H8l-5-5V8zM8 8l8 8M16 8l-8 8",
    wand: "m4 20 12-12 4 4L8 24M14 2v4M2 10h4M19 2v4M20 6h4",
    running: "m8 4 12 8-12 8z",
    waiting: "M8 4v16M16 4v16",
    failed: "m12 3 10 18H2zM12 9v5M12 17v1",
    idle: "M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
    open: "M15 3h6v6M10 14 21 3M21 14v7H3V3h7",
    github: "M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2 3-.3 6-1.5 6-6a5 5 0 0 0-1.5-3.5A5 5 0 0 0 18.4 3s-1.2-.4-3.8 1.4a13 13 0 0 0-7.2 0C4.8 2.6 3.6 3 3.6 3a5 5 0 0 0-.1 3.5A5 5 0 0 0 2 10c0 4.5 3 5.7 6 6-.7.6-1 1.4-1 2v4"
  };
  function createIcon(name) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.8");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", paths[name]);
    svg.append(path);
    return svg;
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
    root2.querySelector("button").prepend(createIcon(name));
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
  function mountIconButton(root2, icon2, label, onClick) {
    root2.classList.add("icon-button");
    const handle = mountButton(root2, {
      label: "",
      variant: "ghost",
      size: "sm",
      onClick
    });
    addButtonIcon(root2, icon2);
    const button2 = root2.querySelector("button");
    button2.setAttribute("aria-label", label);
    tooltip(button2, label);
    return handle;
  }

  // package.json
  var openchamber = {
    apiVersion: 1,
    engines: {
      openchamber: ">=2.7.3"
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

  // src/panel/status-controller.ts
  function mountStatusController(host2, root2) {
    const client = createClient(host2);
    const notify = createNotifier(host2);
    const cache = createStatusCache(host2);
    let directory = null;
    let sessionId = null;
    let scope = null;
    let listing = null;
    let snapshot = null;
    let offSessions;
    let project = null;
    let device = false;
    let epoch = 0;
    let disposed = false;
    let reading = false;
    let queued = false;
    let scheduled;
    let turnStarted = false;
    let ready2 = false;
    let waitingCoverage = false;
    let error = "";
    let selected = [];
    let rows = [];
    const mounted = /* @__PURE__ */ new Map();
    const top = document.createElement("header");
    top.className = "status-top";
    const summary = document.createElement("span");
    const utilities = document.createElement("span");
    utilities.className = "status-utilities";
    const icon2 = (parent, label, name, click) => {
      const target = document.createElement("span");
      target.className = "status-icon";
      parent.append(target);
      const handle = mountIconButton(target, name, label, click);
      const node = target.querySelector("button");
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
    top.append(summary, utilities);
    const empty = document.createElement("p");
    empty.textContent = "No changes tracked in this session.";
    const content = document.createElement("div");
    root2.append(top, empty, content);
    function current(captured, generation = epoch) {
      return !disposed && epoch === generation && scope === captured;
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
        if (!disposed && generation === epoch) setTooltips(value !== false);
      } catch {
      }
    }
    async function openBoard(action) {
      const captured = scope;
      const generation = epoch;
      const requestId = `status-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      let attempted = false;
      let cancelling = false;
      const valid = () => !disposed && epoch === generation && (!action || !!captured && current(captured, generation) && ready2 && (action.action === "create" || !!activeRow(action.change)));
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
    function mountRow(id) {
      const element = document.createElement("article");
      element.dataset.change = id;
      const line = document.createElement("div");
      line.className = "status-row";
      const activity = document.createElement("span");
      activity.className = "status-activity";
      activity.setAttribute("role", "img");
      const name = document.createElement("span");
      name.className = "status-name";
      name.textContent = id;
      line.append(activity, name);
      const open = icon2(line, "Open", "open", () => void openBoard({ action: "change", change: id }));
      open.node.setAttribute("aria-description", id);
      tooltip(open.node, `Open ${id}`);
      const progressRoot = document.createElement("div");
      progressRoot.className = "status-progress";
      const progress = mountProgress(progressRoot, { value: 0, label: "0 of 0 tasks complete" });
      element.append(line, progressRoot);
      return {
        element,
        update(row) {
          const live = ready2 && row.live;
          element.dataset.stale = String(!live);
          open.handle.update({ disabled: !live });
          progressRoot.hidden = row.totalTasks === 0;
          progress.update({
            value: row.totalTasks ? Math.round(100 * row.completedTasks / row.totalTasks) : 0,
            label: `${live ? "" : "Last known: "}${row.completedTasks} of ${row.totalTasks} tasks complete`
          });
          const captured = scope;
          const session = captured && snapshot?.projectId === captured.projectId && snapshot.coverage.find((entry) => entry.directory === captured.directory)?.state === "ready" ? snapshot.sessions.find(
            (entry) => entry.id === sessionId && entry.projectId === captured.projectId && entry.directory === captured.directory
          ) : void 0;
          const state = session ? activityState(session) ?? (session.activity === "idle" ? "idle" : "unknown") : "unknown";
          if (activity.dataset.state !== state) {
            activity.dataset.state = state;
            activity.replaceChildren(createIcon(state === "unknown" ? "idle" : state));
          }
          const label = state === "unknown" ? "Session activity unavailable" : state[0].toUpperCase() + state.slice(1);
          activity.setAttribute("aria-label", label);
          tooltip(activity, label);
        },
        dispose() {
          open.handle.dispose();
          progress.dispose();
          element.remove();
        }
      };
    }
    function render() {
      root2.hidden = !directory;
      summary.textContent = rows.length ? `${rows.length} tracked` : error ? "Tracking unavailable" : ready2 ? "Nothing tracked" : "Loading tracked changes\u2026";
      empty.hidden = !ready2 || !!error || !sessionId || rows.length > 0 || selected.length > 0;
      create.handle.update({ disabled: !scope || !ready2 });
      board.handle.update({ disabled: !directory });
      refresh.handle.update({ disabled: !directory, loading: reading });
      for (const [id, item] of mounted)
        if (!rows.some((row) => row.id === id)) {
          item.dispose();
          mounted.delete(id);
        }
      rows.forEach((row, index) => {
        let item = mounted.get(row.id);
        if (!item) {
          item = mountRow(row.id);
          mounted.set(row.id, item);
        }
        if (content.children[index] !== item.element)
          content.insertBefore(item.element, content.children[index] ?? null);
        item.update(row);
      });
    }
    function queueRead() {
      if (disposed || !directory) return;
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
      if (!directory || disposed) return;
      const generation = epoch;
      const capturedDirectory = directory;
      const valid = () => !disposed && epoch === generation;
      reading = true;
      error = "";
      ready2 = false;
      rows = rows.map((row) => ({ ...row, live: false }));
      render();
      try {
        const next = await client.list(capturedDirectory);
        if (!valid()) return;
        const active2 = new Set(next.changes.map((item) => item.id));
        listing = next;
        if (scope && (scope.directory !== next.directory || scope.root !== next.root || scope.planning !== next.planning)) {
          scope = null;
          rows = [];
          selected = [];
          waitingCoverage = false;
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
            if (!valid()) return;
            snapshot = value;
            if (scope) {
              const names3 = inferredTracking(
                scope,
                snapshot,
                new Set((listing?.changes ?? []).map((item) => item.id))
              );
              if (names3 === null) {
                waitingCoverage = true;
                ready2 = false;
                rows = rows.map((row) => ({ ...row, live: false }));
                reportMetadata();
              } else if (waitingCoverage || names3.join("\0") !== selected.join("\0")) {
                waitingCoverage = false;
                queueRead();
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
          const value = await host2.listSessions(project.id);
          if (!valid()) return;
          snapshot = value;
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
        }
        const captured = scope;
        const names2 = inferredTracking(captured, snapshot, active2);
        waitingCoverage = names2 === null;
        if (names2 === null) {
          reportMetadata();
          return;
        }
        selected = names2.filter((name) => active2.has(name));
        rows = rows.filter((row) => selected.includes(row.id));
        const restored = await cache.restore(captured, device);
        if (!current(captured, generation)) return;
        const latest = inferredTracking(captured, snapshot, active2);
        if (latest === null || latest.join("\0") !== names2.join("\0")) {
          queued = true;
          return;
        }
        if (!rows.length && restored) {
          rows = restored.filter((row) => selected.includes(row.id)).map((row) => ({ ...row, live: false }));
          render();
        }
        rows = selected.map((id) => ({
          ...next.changes.find((entry) => entry.id === id),
          live: true
        }));
        ready2 = true;
        error = "";
        cache.set(
          captured,
          rows.map(({ id, completedTasks, totalTasks }) => ({ id, completedTasks, totalTasks })),
          device
        );
      } catch (caught) {
        if (valid()) {
          if (caught instanceof ServiceRequestError && caught.code === "NO_OPENSPEC_ROOT" && caught.openspec === "absent") {
            scope = null;
            listing = null;
            rows = [];
            selected = [];
            waitingCoverage = false;
            ready2 = true;
          } else {
            error = caught instanceof Error ? caught.message : "Could not read OpenSpec progress.";
            notify("error", `${error} Use Refresh to try again.`);
            ready2 = false;
            rows = rows.map((row) => ({ ...row, live: false }));
          }
        }
      } finally {
        reading = false;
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
      directory = nextDirectory;
      sessionId = nextSession;
      scope = null;
      listing = null;
      project = null;
      snapshot = null;
      offSessions?.();
      offSessions = void 0;
      rows = [];
      selected = [];
      ready2 = false;
      waitingCoverage = false;
      error = "";
      turnStarted = false;
      render();
      void readTooltips();
      queueRead();
    }
    const offReady = host2.onReady((value) => {
      device = value.features?.deviceStorage === true;
      context(value.directory, value.session?.id ?? null);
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
    render();
    return () => {
      disposed = true;
      epoch++;
      clearTimeout(scheduled);
      offReady();
      offDirectory();
      offSession();
      offLifecycle();
      offEvents();
      offSessions?.();
      create.handle.dispose();
      board.handle.dispose();
      refresh.handle.dispose();
      mounted.forEach((item) => item.dispose());
    };
  }

  // src/status.ts
  var root = document.querySelector("#root");
  if (!root) throw new Error("Status section root is missing");
  var host = connectHost();
  var offTheme = host.onReady((ready2) => {
    applyHostReady(ready2, document.documentElement);
    root.style.visibility = "visible";
  });
  var dispose = mountStatusController(host, root);
  var height = -1;
  var resize = new ResizeObserver(() => {
    const next = Math.ceil(root.getBoundingClientRect().height);
    if (next === height) return;
    height = next;
    void host.setHeight(next).catch(() => {
    });
  });
  resize.observe(root);
  window.addEventListener(
    "pagehide",
    () => {
      resize.disconnect();
      offTheme();
      dispose();
      host.dispose();
    },
    { once: true }
  );
})();
