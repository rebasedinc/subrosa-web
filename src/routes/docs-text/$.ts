import { createFileRoute } from "@tanstack/react-router";
import { markdownPages } from "@/lib/markdown-pages";
import { site } from "@/lib/site";
import { source } from "@/lib/source";

export const Route = createFileRoute("/docs-text/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const slug = markdownPages.find((path) => params._splat === path + ".md");
        const page = slug && source.getPage(slug.split("/"));
        if (!page) return new Response(null, { status: 404 });
        const raw = await page.data.getText("raw");
        const body = raw
          .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
          .replaceAll(
            /\]\((\/(?:docs(?:-text)?\/|install\b)[^)]+|\/install)\)/g,
            `](${site.url}$1)`,
          );
        return new Response(`# ${page.data.title}\n\n${body.trim()}\n`, {
          headers: { "content-type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
