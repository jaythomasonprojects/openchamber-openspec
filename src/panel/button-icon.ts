const paths = {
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
  github:
    "M9 19c-4 1-4-2-6-2m12 5v-4c0-1-.3-2-1-2 3-.3 6-1.5 6-6a5 5 0 0 0-1.5-3.5A5 5 0 0 0 18.4 3s-1.2-.4-3.8 1.4a13 13 0 0 0-7.2 0C4.8 2.6 3.6 3 3.6 3a5 5 0 0 0-.1 3.5A5 5 0 0 0 2 10c0 4.5 3 5.7 6 6-.7.6-1 1.4-1 2v4",
} as const;

export function createIcon(name: keyof typeof paths) {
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

export function updateIcon(svg: SVGSVGElement, name: keyof typeof paths) {
  const filled = name === "failed";
  svg.setAttribute("fill", filled ? "currentColor" : "none");
  svg.setAttribute("stroke", filled ? "none" : "currentColor");
  svg.querySelector("path")!.setAttribute("d", paths[name]);
}

let iconStyles: HTMLStyleElement | undefined;

export function addButtonIcon(root: HTMLElement, name: keyof typeof paths) {
  if (!iconStyles) {
    // Both iframe entries need this adaptation because SDK buttons expose a text label slot only.
    iconStyles = document.createElement("style");
    iconStyles.textContent = `
      .loading-action .oc-sdk-btn > svg { width: 1rem; height: 1rem; flex: none; }
      .loading-action .oc-sdk-btn[data-loading="true"] > svg,
      .icon-control .oc-sdk-btn > span:empty:not(.oc-sdk-spinner-ring) { display: none; }
      .icon-button .oc-sdk-btn { color: var(--oc-muted); }
    `;
    document.head.append(iconStyles);
  }
  root.classList.add("loading-action");
  if (!root.querySelector("button")!.textContent?.trim()) root.classList.add("icon-control");
  const icon = createIcon(name);
  root.querySelector("button")!.prepend(icon);
  return icon;
}
