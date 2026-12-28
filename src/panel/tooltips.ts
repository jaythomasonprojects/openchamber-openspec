let enabled = true;
let refreshHint: ((node?: HTMLElement) => void) | undefined;
let dismissHint: (() => void) | undefined;

export function tooltip(
  node: HTMLElement,
  text: string,
  mode: "native" | "action" | "clipped" = "native",
) {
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

export function setTooltips(value: boolean) {
  enabled = value;
  if (!enabled) dismissHint?.();
  document.querySelectorAll<HTMLElement>("[data-tooltip]").forEach((node) => {
    tooltip(node, node.dataset.tooltip ?? "");
  });
}

function mountActionHints() {
  const hint = document.createElement("div");
  hint.className = "action-hint";
  // The trigger keeps its own accessible name and description.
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
    overflowWrap: "anywhere",
  });
  let anchor: HTMLElement | null = null;
  let keyboardAnchor: HTMLElement | null = null;
  let hoverAnchor: HTMLElement | null = null;
  const observer = new ResizeObserver(() => paint());
  const gap = 4;

  function paint(node?: HTMLElement) {
    if (!anchor) return;
    if (!anchor.isConnected) {
      if (anchor === keyboardAnchor) keyboardAnchor = null;
      if (anchor === hoverAnchor) hoverAnchor = null;
      setAnchor(focusedAnchor() ?? (hoverAnchor?.isConnected ? hoverAnchor : null));
      return;
    }
    if (node && node !== anchor) return;
    const box = anchor.getBoundingClientRect();
    if (
      !box.width ||
      !box.height ||
      box.bottom <= 0 ||
      box.top >= innerHeight ||
      box.right <= 0 ||
      box.left >= innerWidth ||
      anchor.matches(':disabled, [aria-disabled="true"], [aria-expanded="true"]') ||
      getComputedStyle(anchor).visibility !== "visible" ||
      (anchor.hasAttribute("data-hint-clipped") && anchor.scrollWidth <= anchor.clientWidth)
    ) {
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
  function setAnchor(next: HTMLElement | null) {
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
  function find(target: EventTarget | null) {
    return target instanceof Element ? target.closest<HTMLElement>("[data-action-hint]") : null;
  }
  function focusedAnchor() {
    return keyboardAnchor === document.activeElement && keyboardAnchor?.matches(":focus-visible")
      ? keyboardAnchor
      : null;
  }
  document.addEventListener("pointerover", (event) => {
    const next = find(event.target);
    if (!enabled || event.pointerType === "touch" || !next || next === find(event.relatedTarget))
      return;
    hoverAnchor = next;
    setAnchor(next);
  });
  document.addEventListener("pointerout", (event) => {
    if (
      event.pointerType === "touch" ||
      !hoverAnchor ||
      find(event.target) !== hoverAnchor ||
      find(event.relatedTarget) === hoverAnchor
    )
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
    true,
  );
  window.addEventListener("resize", () => paint());
  document.addEventListener("scroll", () => paint(), true);
  refreshHint = paint;
  dismissHint = dismiss;
}
