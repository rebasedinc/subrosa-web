import { createFileRoute } from "@tanstack/react-router";
import { pageMarkdown } from "@/lib/markdown-pages";
import { source } from "@/lib/source";

export const Route = createFileRoute("/docs-text/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat?.match(/^(.+)\.md$/)?.[1];
        const page = path && source.getPage(path === "index" ? [] : path.split("/"));
        if (!page) return new Response(null, { status: 404 });
        return new Response(await pageMarkdown(page), {
          headers: { "content-type": "text/markdown; charset=utf-8" },
        });
      },
    },
  },
});
