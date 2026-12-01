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

export function mountDocumentLayout(root: HTMLElement, className: string) {
  const layout = mountLayout(root, `document-view ${className}`);
  const propertiesSection = document.createElement("div");
  propertiesSection.className = "document-properties section-stack";
  const notices = document.createElement("div");
  notices.hidden = true;
  const properties = document.createElement("div");
  properties.className = "field-group";
  const toolbar = document.createElement("div");
  toolbar.className = "document-toolbar";
  const panel = document.createElement("div");
  panel.className = "document-tab-panel";
  panel.setAttribute("role", "tabpanel");
  panel.tabIndex = 0;
  propertiesSection.append(notices, properties);
  layout.content.append(propertiesSection, toolbar, panel);
  const alignDocument = () => {
    layout.content.scrollTop +=
      panel.getBoundingClientRect().top -
      layout.content.getBoundingClientRect().top -
      toolbar.getBoundingClientRect().height;
  };
  return { ...layout, notices, properties, toolbar, panel, alignDocument };
}
