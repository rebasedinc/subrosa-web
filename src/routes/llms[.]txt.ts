import { createFileRoute } from "@tanstack/react-router";
import type { Node } from "fumadocs-core/page-tree";
import { markdownUrl, pageMarkdown } from "@/lib/markdown-pages";
import { source } from "@/lib/source";

// Reference sections with one page per entry. The index lists the section, not every entry.
const perEntry: Record<string, string> = {
  "/docs/reference/commands":
    "Each command has its own page, such as reference/commands/sr-build.md.",
  "/docs/reference/codes": "Each code has its own page, such as reference/codes/sr1010.md.",
};

function pageLine(url: string) {
  const page = source.getPages().find((candidate) => candidate.url === url);
  if (!page) return [];
  const note = perEntry[url] ? ` ${perEntry[url]}` : "";
  return [
    `- [${page.data.title}](${markdownUrl(page.slugs)}): ${page.data.description ?? ""}${note}`,
  ];
}

function index(nodes: Node[], depth = 2): string[] {
  return nodes.flatMap((node) => {
    if (node.type === "separator") return [`\n${"#".repeat(depth + 1)} ${String(node.name)}\n`];
    if (node.type === "page") return node.external ? [] : pageLine(node.url);
    const own = node.index ? pageLine(node.index.url) : [];
    if (node.index && perEntry[node.index.url]) return own;
    if (node.root) return [`\n## ${String(node.name)}\n`, ...own, ...index(node.children, depth)];
    return [...own, ...index(node.children, depth)];
  });
}

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        // The summary is the Overview page up to its "Start" section, so the two never drift apart.
        const overview = source.getPage([]);
        const summary = overview
          ? (await pageMarkdown(overview))
              .split("\n## ")[0]
              .replace(/^# .*\n\n(?:> .*\n\n)?/, "")
              .trim()
          : "";
        const text = [
          "# subrosa",
          summary,
          "For agents: run `sr --format json <command>` and check the exit code. `sr explain <code>` explains any SR code. Each link below is the Markdown copy of a page.",
          "## Docs",
          index(source.getPageTree().children).join("\n"),
        ].join("\n\n");
        return new Response(text.replace(/\n{3,}/g, "\n\n") + "\n", {
          headers: { "content-type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
