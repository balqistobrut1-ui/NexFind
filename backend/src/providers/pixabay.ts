import type { MediaItem, SearchOptions } from "../types.js";

export async function searchPixabay(options: SearchOptions, apiKey: string): Promise<{items: MediaItem[]; total: number}> {
  if (!apiKey) throw new Error("PIXABAY_API_KEY is not configured");
  const video = options.kind === "videos";
  const params = new URLSearchParams({ key: apiKey, q: options.query, page: String(options.page), per_page: String(options.perPage), safesearch: String(options.safeSearch) });
  const response = await fetch(`https://pixabay.com/api/${video ? "videos/" : ""}?${params}`, { signal: AbortSignal.timeout(12000) });
  if (!response.ok) throw new Error(`Pixabay returned HTTP ${response.status}`);
  const data = await response.json() as { hits?: Array<Record<string, any>>; totalHits?: number };
  const items = (data.hits ?? []).map((hit): MediaItem => {
    const variant = video ? (hit.videos?.medium ?? hit.videos?.small) : null;
    return { id: `pixabay-${hit.id}`, title: String(hit.tags ?? "Pixabay media"), url: String(video ? variant?.url ?? "" : hit.largeImageURL ?? hit.webformatURL ?? ""), thumbnail: String(video ? hit.videos?.tiny?.url ?? hit.videos?.small?.thumbnail ?? "" : hit.previewURL ?? hit.webformatURL ?? ""), source: "Pixabay", author: String(hit.user ?? ""), width: Number(video ? variant?.width : hit.imageWidth) || undefined, height: Number(video ? variant?.height : hit.imageHeight) || undefined, duration: video ? Number(hit.duration) || undefined : undefined, pageUrl: String(hit.pageURL ?? "") };
  }).filter(item => item.url && item.thumbnail);
  return { items, total: Number(data.totalHits ?? items.length) };
}
