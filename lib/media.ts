export type MediaKind = "image" | "video"

export interface MediaItem {
  id: string
  alt: string
  title: string
  description: string
  medium: string
  year: string
  show_reel?: boolean
  reel_only?: boolean
}

/** Where a media item appears on the public site. */
export type Visibility = "gallery" | "reels" | "both" | "none"

export const visibilityOptions: { value: Visibility; label: string; hint: string }[] = [
  { value: "gallery", label: "Galleria", hint: "Solo nella galleria" },
  { value: "reels", label: "Reel", hint: "Solo tra i reel" },
  { value: "both", label: "Entrambi", hint: "Galleria e reel" },
  { value: "none", label: "Nascosto", hint: "Non visibile sul sito" },
]

export function kindOf(item: Pick<MediaItem, "medium">): MediaKind {
  return item.medium === "video" ? "video" : "image"
}

export function mediaUrl(item: Pick<MediaItem, "id" | "medium">, cacheBuster?: number) {
  const base = `/api/${kindOf(item)}/${item.id}`
  return cacheBuster ? `${base}?cb=${cacheBuster}` : base
}

export function visibilityOf(item: Pick<MediaItem, "show_reel" | "reel_only">): Visibility {
  if (item.show_reel) return item.reel_only ? "reels" : "both"
  return item.reel_only ? "none" : "gallery"
}

export function flagsFor(visibility: Visibility) {
  return {
    show_reel: visibility === "reels" || visibility === "both",
    reel_only: visibility === "reels" || visibility === "none",
  }
}

export const MEDIA_UPDATED_EVENT = "mediaUpdated"
