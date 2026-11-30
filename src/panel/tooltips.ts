let enabled = true;

export function tooltip(node: HTMLElement, text: string) {
  node.dataset.tooltip = text;
  if (enabled && text) node.title = text;
  else node.removeAttribute("title");
}

export function setTooltips(value: boolean) {
  enabled = value;
  document.querySelectorAll<HTMLElement>("[data-tooltip]").forEach((node) => {
    tooltip(node, node.dataset.tooltip ?? "");
  });
}
