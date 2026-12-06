"use client"

import { useCallback, useEffect, useState } from "react"
import { MEDIA_UPDATED_EVENT, type MediaItem } from "@/lib/media"

async function getJson(url: string): Promise<MediaItem[]> {
  try {
    const res = await fetch(url)
    if (!res.ok) return []
    return await res.json()
  } catch {
    return []
  }
}

/** Public media: what the gallery and reels show to visitors. */
export function usePublicMedia() {
  const [gallery, setGallery] = useState<MediaItem[]>([])
  const [reels, setReels] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    const [images, videos, reelItems] = await Promise.all([
      getJson("/api/image"),
      getJson("/api/video"),
      getJson("/api/reel"),
    ])
    setGallery([...images, ...videos.map((v) => ({ ...v, medium: "video" }))])
    setReels(reelItems)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
    window.addEventListener(MEDIA_UPDATED_EVENT, load)
    return () => window.removeEventListener(MEDIA_UPDATED_EVENT, load)
  }, [load])

  return { gallery, reels, loading }
}
