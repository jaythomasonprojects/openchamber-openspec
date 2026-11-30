import { mountDocumentView } from "./document-view.js";
import type { Notify } from "./presentation.js";

export type PanelDocument = {
  key: string;
  label: string;
  text: string;
  format: "markdown" | "text";
  hasContent: boolean;
  status: string | null;
};

export function mountDocumentPanel(
  root: HTMLElement,
  callbacks: { openUrl: (url: string) => void; notify: Notify; expand?: (key: string) => void },
) {
  root.classList.add("document-panel");
  const files = new Map<
    string,
    { node: HTMLDetailsElement; view: ReturnType<typeof mountDocumentView> }
  >();
  let selection = "";
  function reset() {
    for (const entry of files.values()) entry.view.dispose();
    files.clear();
    root.replaceChildren();
    selection = "";
  }
  return {
    update(documents: PanelDocument[], nextSelection: string, multi = true) {
      if (selection !== nextSelection) {
        selection = nextSelection;
        for (const entry of files.values()) entry.node.open = false;
      }
      const ids = new Set(documents.map((item) => item.key));
      for (const [key, entry] of files)
        if (!ids.has(key)) {
          entry.view.dispose();
          entry.node.remove();
          files.delete(key);
        }
      for (const [index, item] of documents.entries()) {
        let entry = files.get(item.key);
        if (!entry) {
          const node = document.createElement("details");
          const summary = document.createElement("summary");
          summary.textContent = item.label;
          const body = document.createElement("div");
          const view = mountDocumentView(body, callbacks);
          node.append(summary, body);
          node.addEventListener("toggle", () => {
            if (!node.open || files.get(item.key)?.node !== node) return;
            for (const other of files.values()) if (other.node !== node) other.node.open = false;
            callbacks.expand?.(item.key);
          });
          entry = { node, view };
          files.set(item.key, entry);
        }
        entry.view.update(item);
        entry.node.classList.toggle("single-document", !multi);
        if (!multi) entry.node.open = true;
        if (root.children[index] !== entry.node)
          root.insertBefore(entry.node, root.children[index] ?? null);
      }
    },
    expanded() {
      return [...files].filter(([, entry]) => entry.node.open).map(([key]) => key);
    },
    reset,
    dispose: reset,
  };
}
