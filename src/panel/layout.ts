export function mountLayout(root: HTMLElement, className: string) {
  const shell = document.createElement("section");
  shell.className = `view-shell ${className}`;
  const header = document.createElement("header");
  header.className = "view-header";
  const content = document.createElement("div");
  content.className = "view-scroll";
  const footer = document.createElement("footer");
  footer.className = "view-footer";
  const row = document.createElement("div");
  row.className = "view-footer-row";
  const utilities = document.createElement("div");
  utilities.className = "view-utilities";
  const actions = document.createElement("div");
  actions.className = "view-actions";
  row.append(utilities, actions);
  footer.append(row);
  shell.append(header, content, footer);
  root.append(shell);
  return { shell, header, content, footer, utilities, actions };
}
