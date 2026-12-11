import type { MediaItem, SearchOptions } from "../types.js";

export async function searchOpenverse(options: SearchOptions): Promise<{items: MediaItem[]; total: number}> {
  if (options.kind !== "images") return { items: [], total: 0 };
  const params = new URLSearchParams({ q: options.query, page: String(options.page), page_size: String(options.perPage), mature: options.safeSearch ? "false" : "true" });
  const response = await fetch(`https://api.openverse.org/v1/images/?${params}`, { headers: { "User-Agent": "NEXFIND/0.1 (media discovery app)" }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Openverse returned HTTP ${response.status}`);
  const data = await response.json() as { results?: Array<Record<string, unknown>>; result_count?: number };
  const items = (data.results ?? []).map((item, index): MediaItem => ({
    id: String(item.id ?? `openverse-${index}`), title: String(item.title ?? "Untitled image"),
    url: String(item.url ?? ""), thumbnail: String(item.thumbnail ?? item.url ?? ""), source: "Openverse",
    author: typeof item.creator === "string" ? item.creator : undefined,
    license: typeof item.license === "string" ? item.license : undefined,
    width: typeof item.width === "number" ? item.width : undefined,
    height: typeof item.height === "number" ? item.height : undefined,
    pageUrl: typeof item.foreign_landing_url === "string" ? item.foreign_landing_url : undefined,
    downloadUrl: typeof item.url === "string" ? item.url : undefined,
  })).filter(item => item.url && item.thumbnail);
  return { items, total: Number(data.result_count ?? items.length) };
}
