import { createFileRoute } from "@tanstack/react-router";
import { Charset } from "flexsearch";
import { flexsearchFromSource } from "fumadocs-core/search/flexsearch";
import { chineseSource } from "@/lib/source";

const { staticGET } = flexsearchFromSource(chineseSource, { document: { encoder: Charset.CJK } });

export const Route = createFileRoute("/zh/search-index.json")({
  server: { handlers: { GET: staticGET } },
});
