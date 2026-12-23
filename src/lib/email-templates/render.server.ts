import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { parse, type DefaultTreeAdapterMap } from "parse5";

const DOCTYPE =
  '<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">';
const BLOCKS = new Set([
  "p",
  "div",
  "section",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "tr",
  "li",
]);
const SKIP = new Set(["head", "script", "style", "img"]);

/** Convert our static templates without selectors or domutils. */
export function emailToPlainText(html: string): string {
  const parts: string[] = [];
  type Node = DefaultTreeAdapterMap["node"];
  type Work = { node: Node } | { text: string };
  const stack: Work[] = [{ node: parse(html) }];
  // Iterative traversal avoids call-stack overflow for deeply nested HTML.
  while (stack.length) {
    const work = stack.pop()!;
    if ("text" in work) {
      parts.push(work.text);
      continue;
    }
    const node = work.node;
    if ("value" in node) {
      parts.push(node.value.replace(/\s+/g, " "));
      continue;
    }
    if (!("childNodes" in node)) continue;
    const tag = "tagName" in node ? node.tagName : "";
    const attrs = "attrs" in node ? node.attrs : [];
    const attr = (name: string) => attrs.find((a) => a.name === name)?.value;
    if (SKIP.has(tag) || attr("data-skip-in-text") === "true") continue;
    if (tag === "br") {
      parts.push("\n");
      continue;
    }
    const boundary = BLOCKS.has(tag)
      ? "\n\n"
      : tag === "td" || tag === "th"
        ? "\n"
        : "";
    parts.push(boundary);
    stack.push({ text: boundary });
    if (tag === "a") {
      const href = attr("href");
      // Keep action URLs usable in text-only mail, without repeating mailto labels.
      if (href && !href.startsWith("mailto:")) stack.push({ text: ` ${href}` });
    }
    for (let i = node.childNodes.length - 1; i >= 0; i--) {
      stack.push({ node: node.childNodes[i]! });
    }
  }
  return parts
    .join("")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n[ \t]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Static email HTML, not interactive UI; all existing elements retain their styles. */
export async function render(
  element: ReactElement,
  options?: { plainText?: boolean },
): Promise<string> {
  const markup = renderToStaticMarkup(element)
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*\/?\s*>/gi, "");
  const html = DOCTYPE + markup;
  return options?.plainText ? emailToPlainText(html) : html;
}
