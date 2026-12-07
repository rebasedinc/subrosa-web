import { Charset, Document, type DocumentData } from "flexsearch";
import type { SortedResult } from "fumadocs-core/search";
import type { ExportedData } from "fumadocs-core/search/flexsearch";

type SearchRecord = SortedResult & DocumentData & { page_id: string; tags: string[] };

async function loadIndex() {
  const response = await fetch("/zh/search-index.json");
  if (!response.ok) throw new Error("Unable to load the Chinese search index.");
  const data: ExportedData = await response.json();
  if (data.type !== "default") throw new Error("Unexpected Chinese search index format.");

  // Match Fumadocs' static document fields and the encoder used to build this index.
  const index = new Document<SearchRecord>({
    encoder: Charset.CJK,
    tokenize: "full",
    document: { id: "id", index: ["content"], tag: ["tags"], store: true },
  });
  for (const [key, value] of Object.entries(data.raw)) index.import(key, value);
  const pageRecords = new Map<string, SearchRecord>();
  for (let id = 0, record = index.get(id); record; record = index.get(++id)) {
    if (record.type === "page") pageRecords.set(record.id, record);
  }
  return { index, pageRecords };
}

let cached: ReturnType<typeof loadIndex> | undefined;

export async function searchChinese(query: string): Promise<SortedResult[]> {
  cached ??= loadIndex().catch((error) => {
    cached = undefined;
    throw error;
  });
  const { index, pageRecords } = await cached;
  const [matches] = await index.searchAsync(query, { index: "content", limit: 60, enrich: false });
  const grouped = new Map<string, SortedResult[]>();
  for (const id of matches?.result ?? []) {
    const record = index.get(id);
    if (!record) continue;
    const page = pageRecords.get(record.page_id);
    if (!page) continue;
    let items = grouped.get(page.id);
    if (!items) grouped.set(page.id, (items = [page]));
    if (record.type !== "page") items.push(record);
  }
  return [...grouped.values()].flat();
}
