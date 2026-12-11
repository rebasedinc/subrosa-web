import type { SortedResult } from "fumadocs-core/search";
import { experimental_useSearch } from "fumadocs-core/search/client";
import { flexsearchStaticClient } from "fumadocs-core/search/client/flexsearch-static";
import { useI18n } from "fumadocs-ui/contexts/i18n";
import { useCallback, useEffect, useRef } from "react";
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
import { recordSearch } from "@/lib/search-analytics";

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
  const { locale = "en" } = useI18n();
  const run = useCallback((query: string) => searchDocs(query, locale === "zh"), [locale]);
  const search = experimental_useSearch(run, { delayMs: 80 });
  const lastReported = useRef("");
  const edited = useRef(false);
  const data = search.data;
  const ready = !search.isLoading && !search.error && data?.query === search.search;
  const reportResults = useCallback(() => {
    const query = data?.query.trim().toLowerCase();
    if (!data || !query || query === lastReported.current) return;
    lastReported.current = query;
    recordSearch(query, locale, data.items.length ? "results" : "empty");
  }, [data, locale]);

  useEffect(() => {
    if (!props.open || !search.search.trim()) {
      lastReported.current = "";
      if (!props.open) edited.current = false;
      return;
    }
    if (!ready || !edited.current) return;
    const timer = window.setTimeout(reportResults, 800);
    return () => window.clearTimeout(timer);
  }, [props.open, ready, reportResults, search.search]);

  return (
    <SearchDialog
      {...search}
      {...props}
      onSearchChange={(query) => {
        edited.current = true;
        search.onSearchChange(query);
      }}
      onOpenChange={(open) => {
        if (!open && ready && edited.current) reportResults();
        props.onOpenChange(open);
      }}
      onSelect={() => {
        if (!data?.query.trim()) return;
        reportResults();
        recordSearch(data.query, locale, "selected");
      }}
    >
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
