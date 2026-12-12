import { createFileRoute } from "@tanstack/react-router";
import { markdownUrl } from "@/lib/markdown-pages";
import release from "../../content/release.json";
import { site } from "@/lib/site";
import { source } from "@/lib/source";

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () => {
        const link = (path: string) => markdownUrl(path.split("/"));
        const headings: Record<string, string> = {
          guides: "Workflow guides",
          concepts: "Concepts",
          reference: "Reference",
          benchmarks: "Performance",
        };
        const sections = new Map<string, string[]>(
          ["Getting started and support", ...Object.values(headings)].map((title) => [title, []]),
        );
        for (const page of source.getPages().sort((a, b) => a.url.localeCompare(b.url, "en"))) {
          const [section, topic, entry] = page.slugs;
          // The generated command and code indexes link every entry.
          if (section === "reference" && ["commands", "codes"].includes(topic) && entry) continue;
          const heading = headings[section] ?? "Getting started and support";
          sections
            .get(heading)!
            .push(
              `- [${page.data.title}](${markdownUrl(page.slugs)})${page.data.description ? " — " + page.data.description : ""}`,
            );
        }
        const text = [
          `# Subrosa ${release.tag.replace(/^subrosa-/, "")}`.trim(),
          "> Build, check, and test Rust workspaces with stock rustc. The 0.x interface is experimental.",
          `Read [the agent protocol](${link("reference/guides/agent-workflows")}) first. Use \`sr --format json test\`, read one record per line, and check the exit status.`,
          `[All English pages](${site.url}/llms-full.txt) · [Exact benchmark data](${site.url}/benchmark-data.json)`,
          ...[...sections].map(([heading, pages]) => `## ${heading}\n\n${pages.join("\n")}`),
        ];
        return new Response(text.join("\n\n") + "\n", {
          headers: { "content-type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
