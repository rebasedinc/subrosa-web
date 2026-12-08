import { createFileRoute } from "@tanstack/react-router";
import { llms } from "fumadocs-core/source";
import { markdownPages } from "@/lib/markdown-pages";
import { site } from "@/lib/site";
import { source } from "@/lib/source";

const index = llms(source, { renderUrl: (item) => `${site.url}${item.url}` });

const guides = markdownPages.map((path) => {
  const title = source.getPage(path.split("/"))?.data.title ?? path;
  return `- [${title}](${site.url}/docs-text/${path}.md)`;
});

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          [
            "# Subrosa",
            "> Build and test Rust projects from a Cargo or native Subrosa workspace.",
            "## Markdown for developers and coding agents",
            guides.join("\n"),
            "## Documentation index",
            index.index(),
          ].join("\n\n"),
          { headers: { "content-type": "text/plain; charset=utf-8" } },
        ),
    },
  },
});
