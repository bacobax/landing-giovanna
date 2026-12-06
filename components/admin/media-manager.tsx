"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { Pencil, Play, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import {
  flagsFor,
  kindOf,
  MEDIA_UPDATED_EVENT,
  mediaUrl,
  visibilityOf,
  visibilityOptions,
  type MediaItem,
  type Visibility,
} from "@/lib/media"
import { uploadToCloudinary } from "@/lib/upload-client"
import { MediaEditor, type MediaDraft } from "./media-editor"

type Filter = "all" | Visibility
type Panel = { mode: "new" } | { mode: "edit"; id: string; confirmDelete?: boolean } | null

const chipStyle: Record<Visibility, string> = {
  gallery: "bg-cream text-ink",
  reels: "bg-blush text-blush-ink",
  both: "bg-ink text-cream",
  none: "border border-dashed border-ink-muted bg-cream text-ink-muted",
}

const tones = ["bg-tan", "bg-blush", "bg-wood"]

async function ensureOk(res: Response) {
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  return res
}

export function MediaManager() {
  const [media, setMedia] = useState<MediaItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)
  const [filter, setFilter] = useState<Filter>("all")
  const [panel, setPanel] = useState<Panel>(null)
  const [cacheBuster, setCacheBuster] = useState(() => Date.now())

  const fetchAll = useCallback(async () => {
    try {
      const [imgs, vids] = await Promise.all([
        fetch("/api/image?all=1").then(ensureOk).then((r) => r.json()),
        fetch("/api/video?all=1").then(ensureOk).then((r) => r.json()),
      ])
      setMedia([...imgs, ...vids.map((v: MediaItem) => ({ ...v, medium: "video" }))])
      setLoadError(false)
    } catch {
      setLoadError(true)
    } finally {
      setLoading(false)
      setCacheBuster(Date.now())
    }
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const afterChange = async () => {
    await fetchAll()
    window.dispatchEvent(new Event(MEDIA_UPDATED_EVENT))
    setPanel(null)
  }

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: media.length, gallery: 0, reels: 0, both: 0, none: 0 }
    media.forEach((m) => c[visibilityOf(m)]++)
    return c
  }, [media])

  const visible = filter === "all" ? media : media.filter((m) => visibilityOf(m) === filter)
  const selected = panel?.mode === "edit" ? media.find((m) => m.id === panel.id) ?? null : null
  const imageCount = media.filter((m) => kindOf(m) === "image").length

  async function save(draft: MediaDraft, onProgress: (fraction: number) => void) {
    const flags = flagsFor(draft.visibility)
    const fields = { title: draft.title, description: draft.description, year: draft.year, alt: draft.alt, ...flags }
    const json = (method: string, url: string, body: object) =>
      fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }).then(ensureOk)

    if (panel?.mode === "new") {
      // The file goes straight to Cloudinary; our API only records it (Vercel caps requests at 4.5 MB).
      const publicId = await uploadToCloudinary(draft.file!, draft.kind, { onProgress })
      await json("POST", `/api/${draft.kind}`, { public_id: publicId, ...fields })
    } else if (selected) {
      const kind = kindOf(selected)
      const base = `/api/${kind}/${selected.id}`
      await json("PATCH", base, fields)
      if (draft.file) {
        const publicId = await uploadToCloudinary(draft.file, kind, { replaceId: selected.id, onProgress })
        await json("PUT", base, { public_id: publicId })
      }
    }
    await afterChange()
  }

  async function remove() {
    if (!selected) return
    await fetch(`/api/${kindOf(selected)}/${selected.id}`, { method: "DELETE" }).then(ensureOk)
    await afterChange()
  }

  const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "Tutti" },
    ...visibilityOptions.map((o) => ({ value: o.value as Filter, label: o.value === "none" ? "Nascosti" : o.label })),
  ]

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 px-5 pb-10 pt-7 sm:px-8 lg:gap-7 lg:pb-24 lg:pt-12">
      <div className="flex flex-col gap-5 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:gap-6">
        <div className="flex flex-col gap-2 lg:gap-2.5">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted lg:text-[13px]">Gestione media</span>
          <h1 className="font-display text-4xl font-normal tracking-[-0.02em] lg:text-[56px] lg:leading-[1.05]">Le tue opere</h1>
          {!loading && (
            <p className="text-sm text-ink-soft lg:text-base">
              {imageCount} immagini · {media.length - imageCount} video · {counts.none} nascosti
            </p>
          )}
        </div>
        <Button size="lg" onClick={() => setPanel({ mode: "new" })}>
          <Plus className="size-[18px]" strokeWidth={2} aria-hidden />
          Aggiungi media
        </Button>
      </div>

      <div role="group" aria-label="Filtra per visibilità" className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "min-h-11 flex-none rounded-full border px-4 text-sm font-medium lg:px-[18px]",
              filter === f.value ? "border-ink bg-ink text-cream" : "border-line-strong bg-paper text-ink hover:bg-cream"
            )}
          >
            {f.label} <span className="opacity-70">{counts[f.value]}</span>
          </button>
        ))}
      </div>

      {loadError && (
        <p role="alert" className="rounded-2xl border border-danger-line bg-danger-soft p-4 text-sm">
          Non è stato possibile caricare i media.{" "}
          <button type="button" onClick={fetchAll} className="font-medium underline">
            Riprova
          </button>
        </p>
      )}

      <div className="flex flex-wrap items-start gap-6">
        <ul className="grid min-w-0 flex-[999_1_560px] grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] sm:gap-4">
          {loading &&
            Array.from({ length: 6 }).map((_, i) => (
              <li key={i}>
                <Skeleton className="h-[116px] rounded-[20px] sm:h-[290px] sm:rounded-[22px]" />
              </li>
            ))}

          {!loading && visible.length === 0 && (
            <li className="col-span-full rounded-[22px] border border-dashed border-line-strong p-8 text-center text-ink-soft">
              Nessun media in questa sezione.
            </li>
          )}

          {visible.map((item, i) => {
            const vis = visibilityOf(item)
            const isVideo = kindOf(item) === "video"
            const isSelected = panel?.mode === "edit" && panel.id === item.id
            return (
              <li
                key={item.id}
                className={cn(
                  "flex items-center gap-3 overflow-hidden rounded-[20px] bg-paper p-2.5 sm:flex-col sm:items-stretch sm:gap-0 sm:rounded-[22px] sm:p-0",
                  isSelected ? "border-2 border-ink" : "border border-line"
                )}
              >
                <div
                  className={cn(
                    "relative h-24 w-[84px] flex-none overflow-hidden rounded-[14px] sm:h-[170px] sm:w-full sm:rounded-none",
                    tones[i % tones.length],
                    vis === "none" && "opacity-55"
                  )}
                >
                  {isVideo ? (
                    <video src={`${mediaUrl(item, cacheBuster)}#t=0.1`} muted playsInline preload="metadata" aria-hidden className="size-full object-cover" />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={mediaUrl(item, cacheBuster)} alt="" loading="lazy" className="size-full object-cover" />
                  )}
                  {isVideo && (
                    <span className="absolute left-1/2 top-1/2 flex size-[26px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cream sm:hidden">
                      <Play className="size-2.5 fill-ink" aria-hidden />
                    </span>
                  )}
                  <div className="absolute inset-x-3 top-3 hidden items-start justify-between sm:flex">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-2.5 py-1.5 text-xs font-medium">
                      {isVideo && <Play className="size-2.5 fill-ink" aria-hidden />}
                      {isVideo ? "Video" : "Immagine"}
                    </span>
                    <span className={cn("rounded-full px-2.5 py-1.5 text-xs font-medium", chipStyle[vis])}>
                      {visibilityOptions.find((o) => o.value === vis)?.label}
                    </span>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col items-start gap-1 sm:p-4">
                  <span className="w-full truncate font-display text-lg leading-tight sm:text-xl">{item.title || "Senza titolo"}</span>
                  <span className="text-xs text-ink-soft sm:text-[13px]">
                    <span className="sm:hidden">{isVideo ? "Video" : "Immagine"} · </span>
                    {item.year || "—"}
                  </span>
                  <span className={cn("rounded-full px-2 py-1 text-[11px] font-medium sm:hidden", chipStyle[vis])}>
                    {visibilityOptions.find((o) => o.value === vis)?.label}
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 sm:flex-row sm:gap-2 sm:px-3 sm:pb-3">
                  <button
                    type="button"
                    onClick={() => setPanel({ mode: "edit", id: item.id })}
                    aria-label={`Modifica ${item.title}`}
                    className="flex size-11 items-center justify-center rounded-full border border-line-strong bg-paper text-sm font-medium hover:bg-cream sm:h-11 sm:w-auto sm:flex-1"
                  >
                    <Pencil className="size-[17px] sm:hidden" aria-hidden />
                    <span className="hidden sm:inline" aria-hidden>
                      Modifica
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPanel({ mode: "edit", id: item.id, confirmDelete: true })}
                    aria-label={`Elimina ${item.title}`}
                    className="flex size-11 flex-none items-center justify-center rounded-full border border-line-strong bg-paper hover:bg-danger-soft"
                  >
                    <Trash2 className="size-[17px] text-danger" aria-hidden />
                  </button>
                </div>
              </li>
            )
          })}
        </ul>

        {panel && (panel.mode === "new" || selected) && (
          <MediaEditor
            key={panel.mode === "new" ? "new" : `${panel.id}-${panel.confirmDelete ? "d" : "e"}`}
            item={panel.mode === "new" ? null : selected}
            cacheBuster={cacheBuster}
            startWithDeleteConfirm={panel.mode === "edit" && panel.confirmDelete}
            onClose={() => setPanel(null)}
            onSave={save}
            onDelete={remove}
          />
        )}
      </div>
    </div>
  )
}
