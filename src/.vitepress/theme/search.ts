import sources from "@localSearchIndex";
import MiniSearch from "minisearch";
import type { GlassSearchItem } from "@/components/liquid-glass/glass-search";

type Section = { title: string; titles: string[]; text: string };
const indexes = new Map<string, Promise<MiniSearch<Section>>>();

export function loadIndex(lang: string) {
  const cached = indexes.get(lang);
  if (cached) return cached;
  const pending = sources[lang]().then(({ default: json }) =>
    MiniSearch.loadJSON<Section>(json, {
      fields: ["title", "titles", "text"],
      storeFields: ["title", "titles"],
      searchOptions: { prefix: true, fuzzy: 0.2, boost: { title: 4, text: 2 } },
    }),
  );
  indexes.set(lang, pending);
  pending.catch(() => indexes.delete(lang));
  return pending;
}

export async function findSections(
  lang: string,
  query: string,
  signal: AbortSignal,
): Promise<GlassSearchItem[]> {
  if (!query.trim()) return [];
  const index = await loadIndex(lang);
  if (signal.aborted) return [];
  return index
    .search(query)
    .slice(0, 40)
    .map(({ id, title, titles }) => ({
      value: id,
      label: title,
      description: titles.join(" / ") || id.split("#")[0],
    }));
}
