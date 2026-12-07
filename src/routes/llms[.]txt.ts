import { createFileRoute } from "@tanstack/react-router";
import { llms } from "fumadocs-core/source";
import { site } from "@/lib/site";
import { source } from "@/lib/source";

const index = llms(source, { renderUrl: (item) => `${site.url}${item.url}` });

export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: () =>
        new Response(index.index(), { headers: { "content-type": "text/plain; charset=utf-8" } }),
    },
  },
});
