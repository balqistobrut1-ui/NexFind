export type MediaKind = "images" | "videos";
export interface MediaItem {
  id: string;
  title: string;
  url: string;
  thumbnail: string;
  source: string;
  author?: string;
  license?: string;
  width?: number;
  height?: number;
  duration?: number;
  pageUrl?: string;
  downloadUrl?: string;
}
export interface SearchResult {
  items: MediaItem[];
  page: number;
  perPage: number;
  total: number;
  providers: string[];
  warnings: string[];
}
export interface SearchOptions {
  query: string;
  kind: MediaKind;
  page: number;
  perPage: number;
  safeSearch: boolean;
  providers?: string[];
}
