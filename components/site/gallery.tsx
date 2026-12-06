"use client"

import { useMemo, useState } from "react"
import { Play } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { kindOf, mediaUrl, type MediaItem } from "@/lib/media"
import { MediaLightbox } from "./media-lightbox"
import { ReelViewer } from "./reel-viewer"

type Filter = "all" | "paint" | "video"

const filterLabels: Record<Filter, string> = {
  all: "Tutti",
  paint: "Dipinti",
  video: "Video",
}

const tones = ["bg-tan", "bg-blush", "bg-wood"]

function Tile({ item, index, onOpen }: { item: MediaItem; index: number; onOpen: () => void }) {
  const isVideo = kindOf(item) === "video"
  return (
    <button
      type="button"
      onClick={onOpen}
      className={cn(
        "group relative mb-2.5 block w-full overflow-hidden rounded-[18px] text-left break-inside-avoid sm:mb-4 sm:rounded-3xl",
        tones[index % tones.length]
      )}
    >
      {isVideo ? (
        <video
          src={`${mediaUrl(item)}#t=0.1`}
          muted
          playsInline
          preload="metadata"
          aria-hidden
          className="block aspect-[4/5] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mediaUrl(item)}
          alt={item.alt || item.title}
          loading="lazy"
          className="block min-h-40 w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
      )}
      <span className="absolute bottom-2.5 left-2.5 inline-flex max-w-[calc(100%-20px)] items-center gap-1.5 rounded-full bg-cream px-2.5 py-1.5 text-[11px] font-medium text-ink sm:bottom-4 sm:left-4 sm:gap-2 sm:px-3.5 sm:py-2 sm:text-[13px]">
        {isVideo && <Play className="size-2.5 fill-ink sm:size-3" aria-hidden />}
        <span className="truncate">{item.title}</span>
      </span>
    </button>
  )
}

export function Gallery({
  gallery,
  reels,
  loading,
}: {
  gallery: MediaItem[]
  reels: MediaItem[]
  loading: boolean
}) {
  const [filter, setFilter] = useState<Filter>("all")
  const [open, setOpen] = useState<number | null>(null)
  const [openReel, setOpenReel] = useState<number | null>(null)

  const lists = useMemo(
    () =>
      ({
        all: gallery,
        paint: gallery.filter((g) => kindOf(g) === "image"),
        video: gallery.filter((g) => kindOf(g) === "video"),
      }) satisfies Record<Filter, MediaItem[]>,
    [gallery],
  )

  const items = lists[filter]

  return (
    <section id="gallery" className="scroll-mt-6 border-y border-line bg-paper">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 py-16 sm:gap-10 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
          <div className="flex flex-col gap-2.5 sm:gap-3">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted sm:text-[13px]">Opere</span>
            <h2 className="font-display text-[34px] font-normal tracking-[-0.02em] lg:text-[56px] lg:leading-[1.05]">Galleria</h2>
          </div>
          <div role="group" aria-label="Filtra le opere" className="no-scrollbar -mx-5 flex w-[calc(100%+40px)] gap-2 overflow-x-auto px-5 sm:mx-0 sm:w-auto sm:flex-wrap sm:px-0">
            {(Object.keys(filterLabels) as Filter[]).map((f) => (
              <button
                key={f}
                type="button"
                aria-pressed={filter === f}
                onClick={() => setFilter(f)}
                className={cn(
                  "min-h-11 flex-none rounded-full border px-[18px] text-sm font-medium transition-colors",
                  filter === f ? "border-ink bg-ink text-cream" : "border-line-strong bg-paper text-ink hover:bg-cream"
                )}
              >
                {filterLabels[f]}
              </button>
            ))}
          </div>
        </div>

        {(loading || reels.length > 0) && <ReelStrip reels={reels} loading={loading} onOpen={setOpenReel} />}

        <div className="columns-2 gap-2.5 px-5 sm:columns-[260px] sm:gap-4 sm:px-8">
          {loading &&
            [280, 200, 240, 320, 220, 260].map((h, i) => (
              <Skeleton key={i} className="mb-2.5 break-inside-avoid sm:mb-4" style={{ height: h }} />
            ))}
          {!loading &&
            items.map((item, i) => <Tile key={`${filter}-${item.id}`} item={item} index={i} onOpen={() => setOpen(i)} />)}
        </div>

        {!loading && items.length === 0 && (
          <p className="px-5 text-center text-ink-soft sm:px-8">Nessuna opera da mostrare in questa sezione, per ora.</p>
        )}
      </div>

      {open !== null && (
        <MediaLightbox items={items} index={open} onClose={() => setOpen(null)} onIndexChange={setOpen} />
      )}
      {openReel !== null && <ReelViewer items={reels} startIndex={openReel} onClose={() => setOpenReel(null)} />}
    </section>
  )
}

/** Horizontal row of vertical reel cards; a tap opens the full-screen feed at that reel. */
function ReelStrip({
  reels,
  loading,
  onOpen,
}: {
  reels: MediaItem[]
  loading: boolean
  onOpen: (i: number) => void
}) {
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      <div className="flex items-baseline justify-between px-5 sm:px-8">
        <h3 className="font-display text-2xl font-normal tracking-[-0.01em] lg:text-3xl">Reel</h3>
        {!loading && reels.length > 0 && (
          <button
            type="button"
            onClick={() => onOpen(0)}
            className="inline-flex min-h-11 items-center gap-2 text-sm font-medium text-ink-soft hover:text-ink"
          >
            <Play className="size-3.5 fill-current" aria-hidden />
            Guarda tutti
          </button>
        )}
      </div>
      <div className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto scroll-px-5 px-5 sm:gap-4 sm:scroll-px-8 sm:px-8">
        {loading
          ? [0, 1, 2, 3].map((i) => (
              <Skeleton key={i} className="aspect-[9/16] w-[38vw] max-w-[220px] flex-none rounded-[18px] sm:w-[200px]" />
            ))
          : reels.map((item, i) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpen(i)}
                aria-label={`Apri il reel: ${item.title}`}
                className={cn(
                  "group relative aspect-[9/16] w-[38vw] max-w-[220px] flex-none snap-start overflow-hidden rounded-[18px] sm:w-[200px] sm:rounded-3xl",
                  tones[i % tones.length],
                )}
              >
                {kindOf(item) === "video" ? (
                  <video
                    src={`${mediaUrl(item)}#t=0.1`}
                    muted
                    playsInline
                    preload="metadata"
                    aria-hidden
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl(item)}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
                <span aria-hidden className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/60 to-transparent" />
                <span className="absolute left-2.5 top-2.5 flex size-7 items-center justify-center rounded-full bg-black/35 backdrop-blur-sm sm:left-3 sm:top-3">
                  <Play className="size-3 fill-white text-white" aria-hidden />
                </span>
                <span className="absolute inset-x-2.5 bottom-2.5 line-clamp-2 text-left text-xs font-medium text-white sm:inset-x-3 sm:bottom-3 sm:text-sm">
                  {item.title}
                </span>
              </button>
            ))}
      </div>
    </div>
  )
}
