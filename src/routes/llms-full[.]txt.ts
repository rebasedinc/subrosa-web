import { createFileRoute } from "@tanstack/react-router";
import { llms } from "fumadocs-core/source";
import { pageMarkdown } from "@/lib/markdown-pages";
import { source } from "@/lib/source";

const docs = llms(source, { renderPage: pageMarkdown });

export const Route = createFileRoute("/llms-full.txt")({
  server: {
    handlers: {
      GET: async () =>
        new Response(await docs.full(), {
          headers: { "content-type": "text/plain; charset=utf-8" },
        }),
    },
  },
});
