"use client"

import type { MediaKind } from "./media"

type SignedUpload = {
  url: string
  apiKey: string
  params: Record<string, string | number | boolean>
  signature: string
}

/** Files above this go to Cloudinary in parts (Cloudinary's chunked upload API). */
const CHUNK_SIZE = 20 * 1024 * 1024
/** Images bigger than this are scaled down in the browser first, when the browser can decode them. */
const IMAGE_SHRINK_THRESHOLD = 9 * 1024 * 1024
const IMAGE_MAX_SIDE = 3000

export class UploadError extends Error {}

/** Scales a large image down (jpg, max 3000px). Returns the original file if the browser can't decode it (e.g. HEIC on Chrome). */
async function shrinkIfLarge(file: File): Promise<File> {
  if (file.size <= IMAGE_SHRINK_THRESHOLD) return file
  try {
    const bitmap = await createImageBitmap(file)
    const scale = Math.min(1, IMAGE_MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const canvas = document.createElement("canvas")
    canvas.width = Math.round(bitmap.width * scale)
    canvas.height = Math.round(bitmap.height * scale)
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.9))
    if (!blob) return file
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" })
  } catch {
    return file
  }
}

function send(
  url: string,
  body: FormData,
  headers: Record<string, string>,
  onProgress: (loaded: number) => void
): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", url)
    Object.entries(headers).forEach(([k, v]) => xhr.setRequestHeader(k, v))
    xhr.upload.onprogress = (e) => onProgress(e.loaded)
    xhr.onerror = () => reject(new UploadError("Connessione interrotta durante il caricamento."))
    xhr.onload = () => {
      let json: Record<string, unknown> = {}
      try {
        json = JSON.parse(xhr.responseText)
      } catch {}
      if (xhr.status >= 200 && xhr.status < 300) return resolve(json)
      const message = (json.error as { message?: string } | undefined)?.message
      reject(new UploadError(message ? `Cloudinary: ${message}` : `Caricamento non riuscito (${xhr.status}).`))
    }
    xhr.send(body)
  })
}

/**
 * Uploads a file straight from the browser to Cloudinary (signed by our API) and
 * returns the new asset's public_id. Nothing heavy goes through Vercel.
 */
export async function uploadToCloudinary(
  rawFile: File,
  kind: MediaKind,
  { replaceId, onProgress }: { replaceId?: string; onProgress?: (fraction: number) => void } = {}
): Promise<string> {
  const file = kind === "image" ? await shrinkIfLarge(rawFile) : rawFile

  const signRes = await fetch("/api/upload/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, filename: file.name, replaceId }),
  })
  if (!signRes.ok) throw new UploadError("Impossibile preparare il caricamento.")
  const signed: SignedUpload = await signRes.json()

  const baseForm = () => {
    const form = new FormData()
    Object.entries(signed.params).forEach(([k, v]) => form.append(k, String(v)))
    form.append("api_key", signed.apiKey)
    form.append("signature", signed.signature)
    return form
  }

  const report = (loaded: number) => onProgress?.(Math.min(1, loaded / file.size))
  let result: Record<string, unknown> = {}

  if (file.size <= CHUNK_SIZE) {
    const form = baseForm()
    form.append("file", file)
    result = await send(signed.url, form, {}, report)
  } else {
    const uploadId = crypto.randomUUID()
    for (let start = 0; start < file.size; start += CHUNK_SIZE) {
      const end = Math.min(start + CHUNK_SIZE, file.size)
      const form = baseForm()
      form.append("file", file.slice(start, end), file.name)
      result = await send(
        signed.url,
        form,
        { "X-Unique-Upload-Id": uploadId, "Content-Range": `bytes ${start}-${end - 1}/${file.size}` },
        (loaded) => report(start + loaded)
      )
    }
  }

  onProgress?.(1)
  if (typeof result.public_id !== "string") throw new UploadError("Risposta di Cloudinary non valida.")
  return result.public_id
}
