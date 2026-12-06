"use client"

import Link from "next/link"
import { signOut } from "next-auth/react"

export function AdminBar() {
  return (
    <div className="bg-ink text-cream">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 py-1 pl-5 pr-3 text-[13px] sm:px-8 sm:py-2 sm:text-sm">
        <span className="flex items-center gap-2.5">
          <span aria-hidden className="size-2 rounded-full bg-online" />
          Modalità admin<span className="hidden sm:inline"> · Connessa come Giovanna</span>
        </span>
        <span className="flex gap-1">
          <Link href="/" className="rounded-full px-3 py-3 hover:bg-cream/10 sm:px-4">
            Vedi il sito
          </Link>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="rounded-full px-3 py-3 hover:bg-cream/10 sm:border sm:border-ink-muted sm:px-4"
          >
            Esci
          </button>
        </span>
      </div>
    </div>
  )
}
