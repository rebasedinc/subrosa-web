import type { SortedResult } from "fumadocs-core/search";
import { experimental_useSearch } from "fumadocs-core/search/client";
import { flexsearchStaticClient } from "fumadocs-core/search/client/flexsearch-static";
import { useI18n } from "fumadocs-ui/contexts/i18n";
import { useCallback } from "react";
import {
  SearchDialog,
  SearchDialogClose,
  SearchDialogContent,
  SearchDialogHeader,
  SearchDialogIcon,
  SearchDialogInput,
  SearchDialogList,
  SearchDialogOverlay,
  type SharedProps,
} from "fumadocs-ui/components/dialog/search";
import { searchChinese } from "@/components/site/search-chinese";

const index = flexsearchStaticClient({ from: "/search-index.json" });

function titleMatch(result: SortedResult, query: string) {
  if (result.type === "text") return 0;
  const title = result.content.toLowerCase();
  if (title === query) return 3;
  if (title.startsWith(`${query} `) || title.startsWith(`${query}:`)) return 2;
  return Number(query.split(" ").every((term) => title.includes(term)));
}

async function searchDocs(input: string, chinese: boolean) {
  const query = input.trim().toLowerCase().replace(/\s+/g, " ");
  if (!query) return [];

  // Keep each Fumadocs page and its matching snippets together.
  const pages = new Map<
    string,
    { results: SortedResult[]; titleScore: number; archive: boolean }
  >();
  const results = chinese ? await searchChinese(query) : await index.search(query);
  // Let Chinese readers look up the original CLI reference by command name or diagnostic code.
  if (chinese && /^(?:sr\s|sr\d{4}\b)/i.test(query)) {
    results.push(
      ...(await index.search(query)).map((result) => ({
        ...result,
        breadcrumbs: ["英文", ...(result.breadcrumbs ?? [])],
      })),
    );
  }
  for (const result of results) {
    const path = result.url.split("#", 1)[0];
    let page = pages.get(path);
    if (!page) {
      page = { results: [], titleScore: 0, archive: /\/docs\/benchmarks\/archive\//.test(path) };
      pages.set(path, page);
    }
    page.titleScore = Math.max(page.titleScore, titleMatch(result, query));
    page.results.push({
      ...result,
      breadcrumbs: result.breadcrumbs?.filter((crumb, i, all) => i === 0 || crumb !== all[i - 1]),
    });
  }

  return Array.from(pages.values())
    .sort((a, b) => b.titleScore - a.titleScore || Number(a.archive) - Number(b.archive))
    .flatMap((page) => page.results);
}

export default function DocsSearchDialog(props: SharedProps) {
  const { locale } = useI18n();
  const run = useCallback((query: string) => searchDocs(query, locale === "zh"), [locale]);
  const search = experimental_useSearch(run, { delayMs: 80 });

  return (
    <SearchDialog {...search} {...props}>
      <SearchDialogOverlay />
      <SearchDialogContent>
        <SearchDialogHeader>
          <SearchDialogIcon />
          <SearchDialogInput />
          <SearchDialogClose />
        </SearchDialogHeader>
        <SearchDialogList />
      </SearchDialogContent>
    </SearchDialog>
  );
}
