import type { MediaItem, SearchOptions } from "../types.js";

export async function searchPexels(options: SearchOptions, apiKey: string): Promise<{items: MediaItem[]; total: number}> {
  if (!apiKey) throw new Error("PEXELS_API_KEY is not configured");
  const endpoint = options.kind === "videos" ? "https://api.pexels.com/videos/search" : "https://api.pexels.com/v1/search";
  const params = new URLSearchParams({ query: options.query, page: String(options.page), per_page: String(options.perPage) });
  const response = await fetch(`${endpoint}?${params}`, { headers: { Authorization: apiKey }, signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Pexels returned HTTP ${response.status}`);
  const data = await response.json() as { photos?: Array<Record<string, any>>; videos?: Array<Record<string, any>>; total_results?: number };
  const rows = options.kind === "videos" ? data.videos ?? [] : data.photos ?? [];
  const items = rows.map((row): MediaItem => {
    const file = row.video_files?.find((f: any) => f.quality === "sd") ?? row.video_files?.[0];
    return { id: `pexels-${row.id}`, title: String(row.alt ?? row.url ?? "Pexels media"), url: String(options.kind === "videos" ? file?.link ?? "" : row.src?.large ?? row.src?.original ?? ""), thumbnail: String(options.kind === "videos" ? row.image ?? "" : row.src?.medium ?? row.src?.small ?? ""), source: "Pexels", author: String(row.photographer ?? ""), width: Number(row.width) || undefined, height: Number(row.height) || undefined, duration: Number(row.duration) || undefined, pageUrl: String(row.url ?? "") };
  }).filter(item => item.url && item.thumbnail);
  return { items, total: Number(data.total_results ?? items.length) };
}
