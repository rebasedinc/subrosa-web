import type { InferPageType } from "fumadocs-core/source";
import { site } from "@/lib/site";
import type { source } from "@/lib/source";

type DocsPage = InferPageType<typeof source>;

/** The address of a page's Markdown copy, which agents read instead of the HTML page. */
export function markdownUrl(slugs: string[]) {
  return `${site.url}/docs-text/${slugs.length ? slugs.join("/") : "index"}.md`;
}

/** A docs page as plain Markdown: no frontmatter, imports, or component tags, and absolute links. */
export async function pageMarkdown(page: DocsPage) {
  const raw = await page.data.getText("raw");
  const body = raw
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
    .replace(/^import[\s\S]*?from\s+["'][^"']+["'];?[ \t]*$/gm, "")
    .replace(/^[ \t]*<\/?[A-Z][^>]*>[ \t]*$/gm, "")
    .replace(/^(#{1,6} .*?) \[#[^\]]+\][ \t]*$/gm, "$1")
    .replace(
      /\]\(\/docs\/([^)#\s]+)(#[^)\s]*)?\)/g,
      (_, path: string, hash = "") => `](${markdownUrl(path.split("/"))}${hash})`,
    )
    .replace(/\]\(\/(?!\/)/g, `](${site.url}/`)
    .replace(/\n{3,}/g, "\n\n");
  const lead = page.data.description ? `> ${page.data.description}\n\n` : "";
  return `# ${page.data.title}\n\n${lead}${body.trim()}\n`;
}
