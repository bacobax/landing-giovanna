"use client"

import { useEffect, useRef } from "react"
import { ChevronLeft, ChevronRight, X } from "lucide-react"
import { kindOf, mediaUrl, type MediaItem } from "@/lib/media"

export function MediaLightbox({
  items,
  index,
  onClose,
  onIndexChange,
}: {
  items: MediaItem[]
  index: number
  onClose: () => void
  onIndexChange: (i: number) => void
}) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const item = items[index]
  const many = items.length > 1

  useEffect(() => {
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowRight" && many) onIndexChange((index + 1) % items.length)
      else if (e.key === "ArrowLeft" && many) onIndexChange((index - 1 + items.length) % items.length)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, items.length, many, onClose, onIndexChange])

  if (!item) return null
  const isVideo = kindOf(item) === "video"

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex flex-col bg-ink/90 text-cream lg:flex-row"
      onClick={onClose}
    >
      <div className="relative flex min-h-0 flex-1 items-center justify-center p-4 pt-16 lg:p-10" onClick={(e) => e.stopPropagation()}>
        {isVideo ? (
          <video
            key={item.id}
            src={mediaUrl(item)}
            controls
            autoPlay
            playsInline
            className="max-h-full max-w-full rounded-2xl"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={item.id}
            src={mediaUrl(item)}
            alt={item.alt || item.title}
            className="max-h-full max-w-full rounded-2xl object-contain"
          />
        )}
        {many && (
          <>
            <button
              type="button"
              onClick={() => onIndexChange((index - 1 + items.length) % items.length)}
              aria-label="Opera precedente"
              className="absolute left-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-ink lg:left-6"
            >
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => onIndexChange((index + 1) % items.length)}
              aria-label="Opera successiva"
              className="absolute right-3 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream text-ink lg:right-6"
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        )}
      </div>

      <aside
        className="max-h-[40vh] overflow-y-auto bg-cream p-6 text-ink lg:max-h-none lg:w-[380px] lg:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
          {isVideo ? "Video" : "Opera"}
          {item.year ? ` · ${item.year}` : ""}
          {many ? ` · ${index + 1} di ${items.length}` : ""}
        </p>
        <h2 className="mt-3 font-display text-3xl font-normal leading-tight tracking-[-0.02em] lg:text-4xl">{item.title}</h2>
        {item.description && item.description !== item.title && (
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-ink-soft">{item.description}</p>
        )}
      </aside>

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Chiudi"
        className="absolute right-4 top-4 flex size-11 items-center justify-center rounded-full bg-cream text-ink"
      >
        <X className="size-5" aria-hidden />
      </button>
    </div>
  )
}
