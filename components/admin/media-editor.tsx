"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowLeft, RefreshCw, Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, Input, Textarea } from "@/components/ui/field"
import { cn } from "@/lib/utils"
import { UploadError } from "@/lib/upload-client"
import { kindOf, mediaUrl, visibilityOf, visibilityOptions, type MediaItem, type MediaKind, type Visibility } from "@/lib/media"

export interface MediaDraft {
  kind: MediaKind
  title: string
  description: string
  year: string
  alt: string
  visibility: Visibility
  file?: File
}

const emptyDraft: MediaDraft = { kind: "image", title: "", description: "", year: "", alt: "", visibility: "gallery" }

function draftFrom(item: MediaItem): MediaDraft {
  return {
    kind: kindOf(item),
    title: item.title ?? "",
    description: item.description ?? "",
    year: item.year ?? "",
    alt: item.alt ?? "",
    visibility: visibilityOf(item),
  }
}

export function MediaEditor({
  item,
  cacheBuster,
  startWithDeleteConfirm,
  onClose,
  onSave,
  onDelete,
}: {
  /** null = new media */
  item: MediaItem | null
  cacheBuster: number
  startWithDeleteConfirm?: boolean
  onClose: () => void
  onSave: (draft: MediaDraft, onProgress: (fraction: number) => void) => Promise<void>
  onDelete: () => Promise<void>
}) {
  const isNew = item === null
  const [draft, setDraft] = useState<MediaDraft>(() => (item ? draftFrom(item) : emptyDraft))
  const [confirming, setConfirming] = useState(!!startWithDeleteConfirm)
  const [busy, setBusy] = useState<"save" | "delete" | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!draft.file) return setPreviewUrl(null)
    const url = URL.createObjectURL(draft.file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [draft.file])

  const set = <K extends keyof MediaDraft>(key: K, value: MediaDraft[K]) => setDraft((d) => ({ ...d, [key]: value }))

  async function run(kind: "save" | "delete", fn: () => Promise<void>) {
    setBusy(kind)
    setError(null)
    setProgress(null)
    try {
      await fn()
    } catch (err) {
      const detail = err instanceof UploadError ? ` ${err.message}` : ""
      setError((kind === "save" ? "Salvataggio non riuscito." : "Eliminazione non riuscita.") + detail + " Riprova.")
      setBusy(null)
      setProgress(null)
    }
  }

  const accept = draft.kind === "video" ? "video/*,.mov" : "image/*,.heic,.heif"
  const previewSrc = previewUrl ?? (item ? mediaUrl(item, cacheBuster) : null)

  return (
    <div
      className={cn(
        "fixed inset-0 z-40 overflow-y-auto bg-cream",
        "lg:static lg:z-auto lg:flex-[1_1_380px] lg:self-start lg:overflow-visible lg:rounded-[28px] lg:border lg:border-line lg:bg-paper"
      )}
    >
      {/* Mobile top bar */}
      <div className="sticky top-0 z-10 flex items-center gap-1 border-b border-line bg-paper px-3 py-2 lg:hidden">
        <button type="button" onClick={onClose} aria-label="Torna all’elenco" className="flex size-11 items-center justify-center rounded-full">
          <ArrowLeft className="size-5" aria-hidden />
        </button>
        <span className="font-display text-[22px]">{isNew ? "Nuovo media" : "Modifica opera"}</span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (isNew && !draft.file) return setError("Scegli un file da caricare.")
          run("save", () => onSave(draft, setProgress))
        }}
        className="flex flex-col gap-[18px] p-5 lg:p-7"
      >
        <div className="hidden items-center justify-between lg:flex">
          <h2 ref={headingRef} tabIndex={-1} className="font-display text-[28px] font-normal outline-none">
            {isNew ? "Nuovo media" : "Modifica opera"}
          </h2>
          <button type="button" onClick={onClose} aria-label="Chiudi pannello" className="flex size-11 items-center justify-center rounded-full bg-cream">
            <X className="size-4" aria-hidden />
          </button>
        </div>

        {isNew && (
          <div className="flex flex-col gap-2 text-sm font-medium">
            Tipo
            <div className="grid grid-cols-2 gap-1.5 rounded-full border border-line bg-paper p-1 lg:bg-cream">
              {(["image", "video"] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={draft.kind === k}
                  onClick={() => setDraft((d) => ({ ...d, kind: k, file: undefined }))}
                  className={cn("min-h-10 rounded-full text-sm font-medium", draft.kind === k ? "bg-ink text-cream" : "text-ink")}
                >
                  {k === "image" ? "Immagine" : "Video"}
                </button>
              ))}
            </div>
          </div>
        )}

        {previewSrc ? (
          <div className="relative flex h-[220px] items-end justify-end overflow-hidden rounded-[20px] bg-wood p-3 lg:h-[180px]">
            {draft.kind === "video" ? (
              <video src={previewSrc} muted playsInline controls className="absolute inset-0 size-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={previewSrc} alt="" className="absolute inset-0 size-full object-cover" />
            )}
            <label className="relative inline-flex cursor-pointer items-center gap-2 rounded-full bg-cream px-4 py-2.5 text-sm font-medium focus-within:outline-2 focus-within:outline-ink">
              <RefreshCw className="size-4" aria-hidden />
              {draft.file ? "Cambia file" : "Sostituisci file"}
              <input type="file" accept={accept} className="sr-only" onChange={(e) => set("file", e.target.files?.[0])} />
            </label>
          </div>
        ) : (
          <label className="flex min-h-[150px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[20px] border-[1.5px] border-dashed border-tan bg-paper p-5 text-center focus-within:outline-2 focus-within:outline-ink lg:bg-cream">
            <Upload className="size-7 text-ink-muted" strokeWidth={1.6} aria-hidden />
            <span className="text-[15px] font-medium">
              <span className="lg:hidden">Scegli un file dal telefono</span>
              <span className="hidden lg:inline">
                Trascina qui il file o <u>sfoglia</u>
              </span>
            </span>
            <span className="text-[13px] text-ink-muted">{draft.kind === "video" ? "Video MP4 o MOV" : "Immagine JPG, PNG, WEBP o HEIC"}</span>
            <input type="file" accept={accept} className="sr-only" onChange={(e) => set("file", e.target.files?.[0])} />
          </label>
        )}
        {draft.file && <p className="-mt-2 truncate text-xs text-ink-muted">File selezionato: {draft.file.name}</p>}

        <Field label="Titolo">
          <Input value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="Es. Onde di sera" />
        </Field>
        <Field label="Descrizione">
          <Textarea
            rows={3}
            value={draft.description}
            onChange={(e) => set("description", e.target.value)}
            placeholder="Tecnica, ispirazione, dimensioni…"
          />
        </Field>
        <div className="flex flex-col gap-[18px] sm:flex-row sm:gap-3">
          <Field label="Anno" className="sm:w-[110px] sm:flex-none">
            <Input inputMode="numeric" value={draft.year} onChange={(e) => set("year", e.target.value)} placeholder="2025" />
          </Field>
          <Field label="Testo alternativo" className="min-w-0 flex-1">
            <Input value={draft.alt} onChange={(e) => set("alt", e.target.value)} placeholder="Descrivi l’opera in breve" />
          </Field>
        </div>

        <fieldset className="flex flex-col gap-2">
          <legend className="mb-2 text-sm font-medium">Dove mostrarlo</legend>
          <div className="grid grid-cols-2 gap-2">
            {visibilityOptions.map((o) => (
              <button
                key={o.value}
                type="button"
                aria-pressed={draft.visibility === o.value}
                onClick={() => set("visibility", o.value)}
                className={cn(
                  "min-h-11 rounded-2xl bg-paper px-3.5 py-3 text-left text-sm text-ink",
                  draft.visibility === o.value ? "border-2 border-ink lg:bg-cream" : "border border-line-strong"
                )}
              >
                <span className="block font-semibold">{o.label}</span>
                <span className="mt-0.5 block text-xs text-ink-soft">{o.hint}</span>
              </button>
            ))}
          </div>
        </fieldset>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        {confirming && !isNew && (
          <div role="alert" className="flex flex-col gap-3 rounded-[18px] border border-danger-line bg-danger-soft p-4">
            <span className="text-sm leading-normal">
              Eliminare definitivamente <b>{item?.title || "questo media"}</b>? L’operazione non si può annullare.
            </span>
            <div className="flex gap-2">
              <Button type="button" variant="soft" size="sm" className="flex-1" onClick={() => setConfirming(false)} disabled={busy === "delete"}>
                Annulla
              </Button>
              <Button type="button" variant="danger" size="sm" className="flex-1" onClick={() => run("delete", onDelete)} disabled={busy === "delete"}>
                {busy === "delete" ? "Eliminazione…" : "Elimina"}
              </Button>
            </div>
          </div>
        )}

        <div className="mt-1 flex flex-col gap-2 lg:flex-row">
          <Button type="submit" size="lg" className="lg:flex-1" disabled={busy !== null}>
            {busy === "save"
              ? progress !== null && progress < 1
                ? `Caricamento ${Math.round(progress * 100)}%`
                : isNew
                  ? "Caricamento…"
                  : "Salvataggio…"
              : isNew
                ? "Aggiungi al sito"
                : "Salva modifiche"}
          </Button>
          {!isNew && !confirming && (
            <Button type="button" size="lg" variant="danger-outline" onClick={() => setConfirming(true)} disabled={busy !== null}>
              Elimina<span className="lg:hidden">&nbsp;opera</span>
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
