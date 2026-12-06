"use client"

import Link from "next/link"
import { useState } from "react"
import { signOut, useSession } from "next-auth/react"
import { LoginDialog } from "@/components/auth/login-dialog"

export function SiteFooter() {
  const { status } = useSession()
  const [loginOpen, setLoginOpen] = useState(false)
  const linkClass = "rounded-full px-4 py-3 text-ink-muted hover:bg-ink/5 hover:text-ink"

  return (
    <footer className="mx-auto flex max-w-7xl flex-col items-center gap-2 px-5 pb-8 text-center text-[13px] text-ink-muted sm:flex-row sm:justify-between sm:px-8 sm:pb-10 sm:text-sm">
      <span>© {new Date().getFullYear()} Minimal Atelier by Gio. Tutti i diritti riservati.</span>
      <div className="flex gap-1">
        {status === "authenticated" ? (
          <>
            <Link href="/admin" className={linkClass}>
              Area admin
            </Link>
            <button type="button" onClick={() => signOut()} className={linkClass}>
              Esci
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setLoginOpen(true)} className={linkClass}>
            Admin
          </button>
        )}
      </div>
      <LoginDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </footer>
  )
}
