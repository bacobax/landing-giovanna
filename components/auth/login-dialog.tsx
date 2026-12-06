"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { AlertCircle, Lock, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, Input } from "@/components/ui/field"

export function LoginDialog({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean
  onClose: () => void
  /** Default: close the dialog and go to /admin. */
  onSuccess?: () => void
}) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const firstField = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    setError(null)
    firstField.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    window.addEventListener("keydown", onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onClose])

  if (!open) return null

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    const data = new FormData(e.currentTarget)
    startTransition(async () => {
      const res = await signIn("credentials", {
        username: data.get("username")?.toString() ?? "",
        password: data.get("password")?.toString() ?? "",
        redirect: false,
      })
      if (res?.ok && !res.error) {
        if (onSuccess) {
          onSuccess()
        } else {
          onClose()
          router.push("/admin")
        }
      } else if (res?.error === "TooManyAttempts") {
        setError("Troppi tentativi sbagliati. Riprova tra 15 minuti.")
      } else {
        setError("Credenziali non valide. Riprova.")
      }
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/45 sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-title"
        className="relative w-full rounded-t-[28px] bg-cream px-6 pb-9 pt-5 sm:max-w-[420px] sm:rounded-[32px] sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <span aria-hidden className="mx-auto mb-3 block h-1 w-10 rounded-full bg-line-strong sm:hidden" />
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full hover:bg-ink/5 sm:right-4 sm:top-4"
        >
          <X className="size-[18px]" aria-hidden />
        </button>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="flex size-12 items-center justify-center rounded-full bg-blush">
              <Lock className="size-[22px]" strokeWidth={1.6} aria-hidden />
            </span>
            <h2 id="login-title" className="mt-1.5 font-display text-[30px] font-normal tracking-[-0.02em] sm:text-[34px]">
              Area riservata
            </h2>
            <p className="text-[15px] leading-normal text-ink-soft">Accedi per gestire opere, video e reel del sito.</p>
          </div>

          <Field label="Username">
            <Input ref={firstField} name="username" autoComplete="username" placeholder="Il tuo username" disabled={pending} required />
          </Field>
          <Field label="Password">
            <Input
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              disabled={pending}
              aria-invalid={!!error}
              required
            />
          </Field>

          {error && (
            <p role="alert" className="-mt-1.5 flex items-center gap-2 text-sm text-danger">
              <AlertCircle className="size-4" aria-hidden />
              {error}
            </p>
          )}

          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Accesso in corso…" : "Accedi"}
          </Button>
        </form>
      </div>
    </div>
  )
}
