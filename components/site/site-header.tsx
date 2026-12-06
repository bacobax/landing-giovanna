"use client"

import Link from "next/link"
import { useState } from "react"
import { Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"

const links = [
  { href: "/#about", label: "Chi sono" },
  { href: "/#gallery", label: "Opere" },
  { href: "/social", label: "Social" },
]

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="font-display text-xl font-medium tracking-tight sm:text-[22px]">
      Minimal Atelier <span className="text-sm italic text-ink-muted sm:text-base">by Gio</span>
    </Link>
  )
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  return (
    <header className="mx-auto max-w-7xl px-5 py-4 sm:px-8 sm:py-6">
      <div className="flex items-center justify-between gap-4">
        <Logo />

        <nav
          aria-label="Principale"
          className="hidden items-center gap-1 rounded-full border border-line bg-paper p-1.5 md:flex"
        >
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="rounded-full px-4 py-3 text-sm font-medium hover:bg-cream">
              {l.label}
            </Link>
          ))}
          <Link href="/#contact" className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream hover:bg-ink/90">
            Contattami
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Chiudi menu" : "Apri menu"}
          className="flex size-11 items-center justify-center rounded-full border border-line bg-paper md:hidden"
        >
          {open ? <X className="size-5" aria-hidden /> : <Menu className="size-5" aria-hidden />}
        </button>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Menu mobile"
        className={cn("mt-3 flex-col rounded-3xl border border-line bg-paper p-2 md:hidden", open ? "flex" : "hidden")}
      >
        {links.map((l) => (
          <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="px-4 py-3.5 font-medium">
            {l.label}
          </Link>
        ))}
        <Link
          href="/#contact"
          onClick={() => setOpen(false)}
          className="rounded-full bg-ink px-4 py-3.5 text-center font-medium text-cream"
        >
          Contattami
        </Link>
      </nav>
    </header>
  )
}
