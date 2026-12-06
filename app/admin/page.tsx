"use client"

import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { AdminBar } from "@/components/admin/admin-bar"
import { MediaManager } from "@/components/admin/media-manager"
import { LoginDialog } from "@/components/auth/login-dialog"
import { Logo } from "@/components/site/site-header"

export default function AdminPage() {
  const { status } = useSession()
  const router = useRouter()

  if (status === "loading") {
    return <p className="p-8 text-center text-ink-muted">Caricamento…</p>
  }

  if (status === "unauthenticated") {
    return (
      <div className="min-h-screen">
        <header className="mx-auto max-w-7xl px-5 py-4 sm:px-8 sm:py-6">
          <Logo />
        </header>
        <LoginDialog open onClose={() => router.push("/")} onSuccess={() => router.refresh()} />
      </div>
    )
  }

  return (
    <div className="min-h-screen overflow-x-clip">
      <AdminBar />
      <MediaManager />
    </div>
  )
}
