export type CaptureMedium = "digital" | "film";
export type PhotoTone = "color" | "bw";

export interface RequiredMeta {
  year: number;
  medium: CaptureMedium;
  tone: PhotoTone;
}

export interface GalleryItem {
  id: string;
  slug: string;
  src: string;
  alt: string;
  requiredMeta: RequiredMeta;
  tags: string[] | string;
  facets?: Record<string, string[] | string>;
  createdAt: string;
  thumbnailSrc?: string;
  /** Smaller copy for the full-screen viewer (falls back to src). */
  displaySrc?: string;
  /** Album id, taken from the photo's folder (or its first tag for remote photos). */
  album?: string;
  description?: string;
  width?: number;
  height?: number;
  disabled?: boolean;
  featured?: boolean;
}

export interface GalleryAlbumMeta {
  id: string;
  title: string;
  description?: string;
  /** File name of the cover photo inside the album folder. */
  cover?: string;
  order?: number;
}

export interface GalleryAlbum extends GalleryAlbumMeta {
  count: number;
  coverSrc: string;
  years: number[];
}

export interface GalleryDataFile {
  generatedAt: string;
  items: GalleryItem[];
  albums?: GalleryAlbumMeta[];
}
