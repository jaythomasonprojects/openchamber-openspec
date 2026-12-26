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
  const observer = new ResizeObserver(() => paint());
  const gap = 4;

  function paint(node?: HTMLElement) {
    if (!anchor || (node && node !== anchor)) return;
    if (!anchor.isConnected) {
      dismiss();
      return;
    }
    const box = anchor.getBoundingClientRect();
    if (
      !box.width ||
      !box.height ||
      box.bottom <= 0 ||
      box.top >= innerHeight ||
      box.right <= 0 ||
      box.left >= innerWidth ||
      anchor.matches(':disabled, [aria-expanded="true"]') ||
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
  function dismiss() {
    anchor = null;
    observer.disconnect();
    hint.remove();
  }
  function find(target: EventTarget | null) {
    return target instanceof Element ? target.closest<HTMLElement>("[data-action-hint]") : null;
  }
  function enter(target: EventTarget | null) {
    const next = find(target);
    if (!enabled || !next || next === anchor) return;
    dismiss();
    anchor = next;
    observer.observe(next);
    paint();
  }
  document.addEventListener("pointerover", (event) => {
    if (event.pointerType !== "touch" && find(event.target) !== find(event.relatedTarget))
      enter(event.target);
  });
  document.addEventListener("pointerout", (event) => {
    if (anchor && find(event.target) === anchor && find(event.relatedTarget) !== anchor) dismiss();
  });
  document.addEventListener("focusin", (event) => {
    if (find(event.target)?.matches(":focus-visible")) enter(event.target);
  });
  document.addEventListener("focusout", (event) => {
    if (anchor && find(event.target) === anchor) dismiss();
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
