"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { ChevronDown, ChevronUp, Link2, Play, Share2, Volume2, VolumeX, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { kindOf, mediaUrl, type MediaItem } from "@/lib/media"

/**
 * Full-screen vertical reel feed: one reel per screen, swipe/scroll snaps to the next,
 * the visible video plays on its own. On desktop the feed is a centered 9:16 column.
 */
export function ReelViewer({
  items,
  startIndex,
  onClose,
}: {
  items: MediaItem[]
  startIndex: number
  onClose: () => void
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const slides = useRef<(HTMLElement | null)[]>([])
  const [active, setActive] = useState(startIndex)
  // Browsers only autoplay muted video: start muted, one tap on the speaker unmutes every reel.
  const [muted, setMuted] = useState(true)

  // Lock the page behind, jump to the reel that was tapped.
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = "hidden"
    slides.current[startIndex]?.scrollIntoView({ block: "start" })
    scroller.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [startIndex])

  // The slide that fills most of the screen is the active one.
  useEffect(() => {
    const root = scroller.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index))
        }
      },
      { root, threshold: 0.6 },
    )
    slides.current.forEach((s) => s && io.observe(s))
    return () => io.disconnect()
  }, [items.length])

  const goTo = useCallback(
    (i: number) => {
      const target = Math.max(0, Math.min(items.length - 1, i))
      slides.current[target]?.scrollIntoView({ behavior: "smooth", block: "start" })
    },
    [items.length],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
      else if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault()
        goTo(active + 1)
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault()
        goTo(active - 1)
      } else if (e.key === "m") setMuted((m) => !m)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, goTo, onClose])

  return (
    <div role="dialog" aria-modal="true" aria-label="Reel" className="fixed inset-0 z-50 bg-black text-white">
      {/* Desktop backdrop: the current reel, blurred, behind the column. */}
      <Backdrop item={items[active]} />

      <div
        ref={scroller}
        tabIndex={-1}
        className="no-scrollbar relative mx-auto h-dvh snap-y snap-mandatory overflow-y-scroll overscroll-contain outline-none lg:my-4 lg:h-[calc(100dvh-32px)] lg:aspect-[9/16] lg:rounded-[20px]"
      >
        {items.map((item, i) => (
          <section
            key={item.id}
            ref={(el) => {
              slides.current[i] = el
            }}
            data-index={i}
            aria-label={`${item.title}, ${i + 1} di ${items.length}`}
            className="relative h-full w-full snap-start snap-always overflow-hidden bg-black"
          >
            <ReelSlide
              item={item}
              isActive={i === active}
              // Only the reels next to the visible one load, so scrolling stays light.
              isNear={Math.abs(i - active) <= 1}
              muted={muted}
              onToggleMute={() => setMuted((m) => !m)}
            />
          </section>
        ))}
      </div>

      {/* Top bar */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-gradient-to-b from-black/50 to-transparent px-3 pb-8 pt-[max(12px,env(safe-area-inset-top))] lg:bg-none lg:px-6 lg:pt-6">
        <span className="pointer-events-auto pl-2 font-display text-xl tracking-[-0.01em] lg:text-2xl">Reel</span>
        <div className="pointer-events-auto flex items-center gap-1">
          <span className="mr-2 text-xs tabular-nums text-white/70">
            {active + 1} / {items.length}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Chiudi i reel"
            className="flex size-11 items-center justify-center rounded-full hover:bg-white/10 lg:bg-white/10 lg:hover:bg-white/20"
          >
            <X className="size-6" aria-hidden />
          </button>
        </div>
      </div>

      {/* Desktop: up/down buttons beside the column. */}
      <div className="absolute right-8 top-1/2 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
        <NavButton label="Reel precedente" disabled={active === 0} onClick={() => goTo(active - 1)}>
          <ChevronUp className="size-6" aria-hidden />
        </NavButton>
        <NavButton label="Reel successivo" disabled={active === items.length - 1} onClick={() => goTo(active + 1)}>
          <ChevronDown className="size-6" aria-hidden />
        </NavButton>
      </div>
    </div>
  )
}

function Backdrop({ item }: { item?: MediaItem }) {
  if (!item) return null
  return (
    <div aria-hidden className="absolute inset-0 hidden overflow-hidden lg:block">
      {kindOf(item) === "video" ? (
        <video
          key={item.id}
          src={`${mediaUrl(item)}#t=0.1`}
          muted
          playsInline
          preload="metadata"
          className="size-full scale-110 object-cover opacity-40 blur-3xl"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={mediaUrl(item)} alt="" className="size-full scale-110 object-cover opacity-40 blur-3xl" />
      )}
    </div>
  )
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-12 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 disabled:opacity-30"
    >
      {children}
    </button>
  )
}

function ReelSlide({
  item,
  isActive,
  isNear,
  muted,
  onToggleMute,
}: {
  item: MediaItem
  isActive: boolean
  isNear: boolean
  muted: boolean
  onToggleMute: () => void
}) {
  const video = useRef<HTMLVideoElement>(null)
  const isVideo = kindOf(item) === "video"
  const [paused, setPaused] = useState(false)
  const [progress, setProgress] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (video.current) video.current.muted = muted
  }, [muted, isNear])

  // Play when it scrolls into view, rewind and stop when it leaves.
  useEffect(() => {
    const v = video.current
    if (!v) return
    if (isActive) {
      v.play().catch(() => setPaused(true))
      setPaused(false)
    } else {
      v.pause()
      v.currentTime = 0
      setExpanded(false)
    }
  }, [isActive])

  function togglePlay() {
    const v = video.current
    if (!v) return
    if (v.paused) {
      v.play().catch(() => {})
      setPaused(false)
    } else {
      v.pause()
      setPaused(true)
    }
  }

  async function share() {
    const url = `${window.location.origin}/#gallery`
    try {
      if (navigator.share) {
        await navigator.share({ title: item.title, text: item.title, url })
      } else {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        setTimeout(() => setCopied(false), 1600)
      }
    } catch {
      // The user closed the share sheet.
    }
  }

  const caption = item.description && item.description !== item.title ? item.description : ""

  return (
    <>
      {isVideo ? (
        <video
          ref={video}
          src={isNear ? mediaUrl(item) : undefined}
          muted={muted}
          loop
          playsInline
          preload={isNear ? "auto" : "none"}
          onTimeUpdate={(e) => {
            const v = e.currentTarget
            if (v.duration) setProgress(v.currentTime / v.duration)
          }}
          onClick={togglePlay}
          className="absolute inset-0 size-full cursor-pointer object-cover"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mediaUrl(item)}
          alt={item.alt || item.title}
          loading={isNear ? "eager" : "lazy"}
          className="absolute inset-0 size-full object-contain"
        />
      )}

      {isVideo && paused && (
        <span
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 flex size-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40"
        >
          <Play className="ml-1 size-9 fill-white" />
        </span>
      )}

      {/* Bottom shade so the text stays readable on any video. */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />

      {/* Caption, bottom left */}
      <div className="absolute bottom-0 left-0 right-[72px] px-4 pb-[max(24px,calc(env(safe-area-inset-bottom)+16px))]">
        <div className="mb-2 flex items-center gap-2.5">
          <span className="flex size-8 flex-none items-center justify-center rounded-full bg-blush font-display text-sm text-blush-ink">
            G
          </span>
          <span className="text-sm font-semibold">Minimal Atelier</span>
          {item.year && <span className="text-sm text-white/70">· {item.year}</span>}
        </div>
        <h3 className="text-[15px] font-semibold leading-snug">{item.title}</h3>
        {caption && (
          <button
            type="button"
            onClick={() => setExpanded((x) => !x)}
            className={cn(
              "mt-1 block text-left text-sm leading-snug text-white/85",
              expanded ? "max-h-[40dvh] overflow-y-auto whitespace-pre-line" : "line-clamp-2",
            )}
            aria-expanded={expanded}
          >
            {caption}
          </button>
        )}
      </div>

      {/* Actions, right column */}
      <div className="absolute bottom-0 right-2 flex flex-col items-center gap-4 pb-[max(28px,calc(env(safe-area-inset-bottom)+20px))]">
        {isVideo && (
          <ActionButton label={muted ? "Attiva audio" : "Disattiva audio"} onClick={onToggleMute}>
            {muted ? <VolumeX className="size-6" aria-hidden /> : <Volume2 className="size-6" aria-hidden />}
          </ActionButton>
        )}
        <ActionButton label={copied ? "Link copiato" : "Condividi"} onClick={share} caption={copied ? "Copiato" : "Condividi"}>
          {copied ? <Link2 className="size-6" aria-hidden /> : <Share2 className="size-6" aria-hidden />}
        </ActionButton>
      </div>

      {/* Progress */}
      {isVideo && (
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-white/20">
          <div className="h-full bg-white" style={{ width: `${progress * 100}%` }} />
        </div>
      )}
    </>
  )
}

function ActionButton({
  label,
  caption,
  onClick,
  children,
}: {
  label: string
  caption?: string
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button type="button" aria-label={label} onClick={onClick} className="flex flex-col items-center gap-1">
      <span className="flex size-12 items-center justify-center rounded-full bg-black/30 backdrop-blur-sm transition-colors hover:bg-black/50">
        {children}
      </span>
      {caption && <span className="text-[11px] font-medium text-white/90">{caption}</span>}
    </button>
  )
}
