import { createFileRoute } from "@tanstack/react-router";
import { flexsearchFromSource } from "fumadocs-core/search/flexsearch";
import { source } from "@/lib/source";

const { staticGET } = flexsearchFromSource(source);

export const Route = createFileRoute("/search-index.json")({
  server: { handlers: { GET: staticGET } },
});
