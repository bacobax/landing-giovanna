"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { kindOf, mediaUrl, type MediaItem } from "@/lib/media"

function Artwork({ item, className, label }: { item?: MediaItem; className: string; label: string }) {
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {item && kindOf(item) === "image" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaUrl(item)} alt={item.alt || item.title} className="absolute inset-0 size-full object-cover" />
      )}
      <span className="absolute bottom-4 left-4 rounded-full bg-cream px-3 py-1.5 text-xs font-medium">
        {item?.title || label}
      </span>
    </div>
  )
}

export function Hero({ artworks }: { artworks: MediaItem[] }) {
  const images = artworks.filter((a) => kindOf(a) === "image")

  return (
    <section id="top" className="mx-auto flex max-w-7xl flex-wrap items-center gap-12 px-5 pb-16 pt-6 sm:px-8 lg:gap-14 lg:pb-24 lg:pt-12">
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-6 lg:gap-7">
        <span className="self-start rounded-full bg-blush px-4 py-2 text-xs font-medium text-blush-ink sm:text-[13px]">
          Dipinti unici · Opere materiche
        </span>
        <h1 className="font-display text-[44px] font-normal leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-[88px] lg:leading-[0.98] lg:tracking-[-0.03em]">
          Dove la bellezza <em className="text-ink-muted">fiorisce</em> in ogni dettaglio.
        </h1>
        <p className="max-w-[520px] text-[17px] leading-relaxed text-ink-soft lg:text-[19px]">
          Scopri un mondo di dipinti unici e creazioni artistiche, ispirati al mare, ai fiori e alla poesia dei gesti
          quotidiani.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Button asChild size="lg">
            <Link href="#gallery">Esplora le opere</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="#contact">Richiedi una commissione</Link>
          </Button>
        </div>
      </div>

      <div className="grid min-w-0 flex-[1_1_360px] grid-cols-2 gap-3 sm:gap-4">
        <Artwork
          item={images[0]}
          label="Opera"
          className="row-span-2 min-h-[300px] rounded-t-full rounded-b-[22px] bg-wood sm:min-h-[440px] sm:rounded-b-[28px]"
        />
        <Artwork item={images[1]} label="Mare" className="min-h-[144px] rounded-[22px] bg-tan sm:min-h-[210px] sm:rounded-[28px]" />
        <div className="flex min-h-[144px] items-center justify-center rounded-full bg-blush p-4 text-center font-display text-lg italic text-blush-ink sm:min-h-[210px] sm:text-[22px]">
          Fatto a mano
        </div>
      </div>
    </section>
  )
}

export function ThemesStrip() {
  const themes = ["Mare", "Spiagge", "Fiori", "Opere materiche", "Vita quotidiana"]
  return (
    <div className="bg-ink px-5 py-5 text-cream sm:px-8">
      <ul className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-5 gap-y-1.5 font-display text-lg sm:justify-between sm:text-2xl">
        {themes.map((t, i) => (
          <li key={t} className="flex items-center gap-5 sm:gap-10">
            {i > 0 && (
              <span aria-hidden className="hidden text-tan sm:inline">
                ✦
              </span>
            )}
            {t}
          </li>
        ))}
      </ul>
    </div>
  )
}
