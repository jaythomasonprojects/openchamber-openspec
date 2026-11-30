import { renderDocument } from "./document-renderer.js";
import type { Notify } from "./presentation.js";

export function mountDocumentView(
  root: HTMLElement,
  callbacks: { openUrl: (url: string) => void; notify?: Notify } = { openUrl: () => {} },
) {
  const content = document.createElement("div");
  content.className = "document-content";
  const onLink = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || !content.contains(link)) return;
    event.preventDefault();
    if (event.button > 1) return;
    const href = link.dataset.documentHref!;
    if (href.startsWith("#")) {
      let id: string;
      try {
        id = decodeURIComponent(href.slice(1));
      } catch {
        return;
      }
      const heading = Array.from(content.querySelectorAll<HTMLElement>("[id]")).find(
        (node) => node.id === `document-${id}`,
      );
      heading?.scrollIntoView({ block: "nearest" });
    } else if (/^https?:\/\//i.test(href)) callbacks.openUrl(href);
  };
  content.addEventListener("click", onLink);
  content.addEventListener("auxclick", onLink);
  const status = document.createElement("p");
  status.className = "document-status";
  root.append(content, status);
  let displayed: string | null = null;
  let format: string | null = null;
  return {
    update(next: {
      text: string;
      format?: "markdown" | "text";
      hasContent: boolean;
      status: string | null;
    }) {
      if (next.hasContent && (displayed !== next.text || format !== (next.format ?? "text"))) {
        try {
          if (next.format === "markdown") content.replaceChildren(renderDocument(next.text));
          else {
            const pre = document.createElement("pre");
            pre.textContent = next.text;
            content.replaceChildren(pre);
          }
        } catch {
          const pre = document.createElement("pre");
          pre.textContent = next.text;
          content.replaceChildren(pre);
          callbacks.notify?.("error", "Document rendering failed. Original source is shown.");
        }
        displayed = next.text;
        format = next.format ?? "text";
      }
      content.hidden = !next.hasContent;
      status.textContent = next.status ?? "";
      status.hidden = !next.status;
    },
    dispose() {
      content.removeEventListener("click", onLink);
      content.removeEventListener("auxclick", onLink);
      root.replaceChildren();
    },
  };
}
