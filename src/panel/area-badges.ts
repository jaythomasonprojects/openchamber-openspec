import { mountBadge } from "@openchamber/sdk/ui";

export function mountAreaBadges(parent: HTMLElement, { compact = false } = {}) {
  const group = document.createElement("div");
  group.className = `affected-areas${compact ? " affected-areas-compact" : ""}`;
  group.hidden = true;
  parent.append(group);
  let signature = "[]";
  let handles: ReturnType<typeof mountBadge>[] = [];
  let targets: HTMLElement[] = [];
  let frame = 0;
  let disposed = false;
  const counterRoot = document.createElement("span");
  counterRoot.className = "area-count";
  counterRoot.hidden = true;
  const counter = compact ? mountBadge(counterRoot, { label: "", tone: "neutral" }) : null;
  const countText = document.createElement("span");
  countText.className = "area-count-text";
  if (counter) {
    counterRoot.querySelector(".oc-sdk-badge")!.setAttribute("aria-hidden", "true");
    counterRoot.append(countText);
    group.append(counterRoot);
  }
  function measure() {
    frame = 0;
    const width = group.getBoundingClientRect().width;
    if (!counter || !targets.length) return;
    targets.forEach((target) => (target.hidden = false));
    counterRoot.hidden = true;
    if (!width) {
      targets.forEach((target) => (target.hidden = true));
      return;
    }
    const style = getComputedStyle(group);
    const rows = style.flexWrap === "wrap" ? 2 : 1;
    const gap = parseFloat(style.columnGap) || 0;
    const widths = targets.map((target) => target.getBoundingClientRect().width);
    const fits = (shown: number, countWidth = 0) => {
      let row = 1;
      let used = 0;
      const sizes = widths.slice(0, shown);
      if (countWidth) sizes.push(countWidth);
      for (const size of sizes) {
        if (size > width) return false;
        if (used && used + gap + size > width) {
          row++;
          used = 0;
        }
        if (row > rows) return false;
        used += (used ? gap : 0) + size;
      }
      return true;
    };
    let shown = 0;
    while (shown < widths.length && fits(shown + 1)) shown++;
    if (shown === widths.length) return;
    counterRoot.hidden = false;
    while (true) {
      const hidden = widths.length - shown;
      counter.update({ label: `+${hidden}` });
      countText.textContent = `${hidden} more ${hidden === 1 ? "label" : "labels"}`;
      if (!shown || fits(shown, counterRoot.getBoundingClientRect().width)) break;
      shown--;
    }
    targets.forEach((target, index) => (target.hidden = index >= shown));
    // The parent allocation stays mounted so a yielded preview can recover on resize.
    if (counterRoot.getBoundingClientRect().width > width) counterRoot.hidden = true;
  }
  const schedule = () => {
    if (!disposed && compact && !frame) frame = requestAnimationFrame(measure);
  };
  const resize = compact ? new ResizeObserver(schedule) : null;
  resize?.observe(group);
  const typography = compact ? new MutationObserver(schedule) : null;
  typography?.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["style", "class"],
  });
  if (compact) {
    void document.fonts.ready.then(schedule);
    document.fonts.addEventListener("loadingdone", schedule);
  }
  function clear() {
    handles.forEach((handle) => handle.dispose());
    handles = [];
    targets.forEach((target) => target.remove());
    targets = [];
  }
  return {
    update(areas: string[]) {
      const next = JSON.stringify(areas);
      if (signature === next) {
        // A selected card mode can change wrapping without changing this group's dimensions.
        schedule();
        return;
      }
      clear();
      signature = next;
      group.hidden = !areas.length;
      for (const label of areas) {
        const target = document.createElement("span");
        target.className = "area-label";
        group.insertBefore(target, compact ? counterRoot : null);
        targets.push(target);
        handles.push(mountBadge(target, { label, tone: "neutral" }));
      }
      schedule();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize?.disconnect();
      typography?.disconnect();
      document.fonts.removeEventListener("loadingdone", schedule);
      clear();
      counter?.dispose();
      group.remove();
    },
  };
}
