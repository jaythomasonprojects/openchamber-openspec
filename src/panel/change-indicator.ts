import { createIcon } from "./button-icon.js";
import { tooltip } from "./tooltips.js";

type State = {
  completedTasks: number;
  totalTasks: number;
  activity: "running" | "waiting" | "failed" | "idle" | "unknown";
  activityLabel: string;
};

let styles: HTMLStyleElement | undefined;

export function mountChangeIndicator(parent: HTMLElement) {
  if (!styles) {
    styles = document.createElement("style");
    styles.textContent = `
      .change-indicator { display: inline-flex; position: relative; width: 2rem; height: 2rem; flex: none; align-items: center; justify-content: center; color: var(--oc-muted); }
      .change-indicator > svg { width: 100%; height: 100%; overflow: visible; }
      .indicator-outline { stroke: var(--oc-border); }
      .change-indicator[data-state="running"] .indicator-outline { stroke: var(--oc-success-text); }
      .change-indicator[data-state="waiting"] .indicator-outline { stroke: var(--oc-warning-text); }
      .change-indicator[data-state="failed"] .indicator-outline { stroke: var(--oc-error-text); }
      .indicator-track { stroke: var(--oc-border); }
      .indicator-arc { stroke: var(--oc-fg); transform: rotate(-90deg); transform-origin: center; }
      .indicator-glyph { position: absolute; width: .75rem; height: .75rem; }
      .indicator-glyph > svg { width: 100%; height: 100%; }
      .change-indicator[data-state="running"] .indicator-glyph { color: var(--oc-success-text); }
      .change-indicator[data-state="waiting"] .indicator-glyph { color: var(--oc-warning-text); }
      .change-indicator[data-state="failed"] .indicator-glyph { color: var(--oc-error-text); }
      .indicator-progress { position: absolute; inset: 0; }
    `;
    document.head.append(styles);
  }
  const element = document.createElement("span");
  element.className = "change-indicator";
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 32 32");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("fill", "none");
  const circle = (className: string, radius: number) => {
    const node = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    node.setAttribute("class", className);
    node.setAttribute("cx", "16");
    node.setAttribute("cy", "16");
    node.setAttribute("r", String(radius));
    node.setAttribute("stroke-width", "2");
    svg.append(node);
    return node;
  };
  circle("indicator-outline", 14);
  const track = circle("indicator-track", 10);
  const arc = circle("indicator-arc", 10);
  arc.setAttribute("pathLength", "100");
  const progress = document.createElement("span");
  progress.className = "indicator-progress";
  progress.setAttribute("role", "progressbar");
  progress.setAttribute("aria-valuemin", "0");
  const glyph = document.createElement("span");
  glyph.className = "indicator-glyph";
  glyph.setAttribute("role", "img");
  element.append(svg, progress, glyph);
  parent.append(element);
  return {
    element,
    update(state: State) {
      const taskLabel = state.totalTasks
        ? `${state.completedTasks} of ${state.totalTasks} tasks complete`
        : "";
      progress.hidden = !state.totalTasks;
      track.style.display = arc.style.display = state.totalTasks ? "" : "none";
      progress.setAttribute("aria-label", taskLabel);
      progress.setAttribute("aria-valuenow", String(state.completedTasks));
      progress.setAttribute("aria-valuemax", String(state.totalTasks));
      arc.setAttribute(
        "stroke-dasharray",
        `${state.totalTasks ? (100 * state.completedTasks) / state.totalTasks : 0} 100`,
      );
      if (element.dataset.state !== state.activity) {
        element.dataset.state = state.activity;
        glyph.replaceChildren();
        if (state.activity !== "idle" && state.activity !== "unknown")
          glyph.append(createIcon(state.activity));
      }
      glyph.setAttribute("aria-label", state.activityLabel);
      tooltip(element, [taskLabel, state.activityLabel].filter(Boolean).join(". "));
    },
    dispose() {
      element.remove();
    },
  };
}
