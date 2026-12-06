import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight, Facebook, Instagram, Linkedin, ShoppingBag } from "lucide-react"
import { Logo } from "@/components/site/site-header"
import { Button } from "@/components/ui/button"
import { CONTACT_EMAIL_HREF } from "@/components/site/contact"
import { cn } from "@/lib/utils"

export const metadata: Metadata = {
  title: "I miei social – Minimal Atelier by Gio",
}

const socialLinks = [
  {
    name: "Instagram",
    detail: "@gio_frizzer · Opere e reel",
    url: "https://www.instagram.com/gio_frizzer",
    Icon: Instagram,
    card: "bg-blush",
    detailColor: "text-ink-soft",
  },
  {
    name: "Facebook",
    detail: "Giovanna Frigo · Aggiornamenti",
    url: "https://www.facebook.com/giovanna.frigo.7",
    Icon: Facebook,
    card: "bg-wood",
    detailColor: "text-[#3d352f]",
  },
  {
    name: "LinkedIn",
    detail: "Profilo professionale",
    url: "https://www.linkedin.com/in/giovanna-frigo-038405264",
    Icon: Linkedin,
    card: "border border-line bg-paper",
    detailColor: "text-ink-soft",
  },
  {
    name: "Vinted",
    detail: "Acquista le mie opere",
    url: "https://www.vinted.it/member/54669180-giofrigo",
    Icon: ShoppingBag,
    card: "bg-ink text-cream",
    detailColor: "text-line",
  },
]

export default function SocialPage() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8 sm:py-6">
        <Logo />
        <Link
          href="/"
          aria-label="Torna alla Home"
          className="flex min-h-11 items-center gap-2 rounded-full border border-line bg-paper px-3 text-sm font-medium hover:bg-cream sm:px-5"
        >
          <ArrowLeft className="size-[18px]" aria-hidden />
          <span className="hidden sm:inline">Torna alla Home</span>
        </Link>
      </header>

      <main className="mx-auto flex max-w-[1080px] flex-col gap-7 px-5 pb-12 pt-8 sm:gap-14 sm:px-8 sm:pb-28 sm:pt-[72px]">
        <div className="flex flex-wrap items-end justify-between gap-3.5 sm:gap-8">
          <div className="flex min-w-0 flex-[1_1_480px] flex-col gap-3.5 sm:gap-5">
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted sm:text-[13px]">Social</span>
            <h1 className="font-display text-5xl font-normal leading-[1.02] tracking-[-0.025em] sm:text-[80px] sm:leading-none sm:tracking-[-0.03em]">
              Restiamo in <em className="text-ink-muted">contatto</em>.
            </h1>
          </div>
          <p className="flex-[0_1_360px] text-base leading-relaxed text-ink-soft sm:text-lg">
            Seguimi sui social per rimanere aggiornato sui miei lavori, sulle nuove opere e sul dietro le quinte
            dell’atelier.
          </p>
        </div>

        <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] sm:gap-4">
          {socialLinks.map(({ name, detail, url, Icon, card, detailColor }) => (
            <li key={name}>
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "flex h-full items-center gap-4 rounded-3xl p-5 transition-transform hover:-translate-y-0.5 sm:min-h-60 sm:flex-col sm:items-stretch sm:justify-between sm:gap-12 sm:rounded-[32px] sm:p-8",
                  card
                )}
              >
                <span className="flex items-center sm:justify-between">
                  <span className="flex size-[52px] flex-none items-center justify-center rounded-full border border-line bg-cream text-ink sm:size-14">
                    <Icon className="size-6" strokeWidth={1.6} aria-hidden />
                  </span>
                  <ArrowUpRight className="hidden size-[22px] sm:block" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-2xl tracking-[-0.01em] sm:text-4xl">{name}</span>
                  <span className={cn("mt-0.5 block text-sm sm:mt-1.5 sm:text-[15px]", detailColor)}>{detail}</span>
                </span>
                <ArrowUpRight className="size-5 flex-none sm:hidden" aria-hidden />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex flex-col items-center gap-3.5 rounded-3xl border border-line bg-paper p-6 text-center sm:flex-row sm:justify-between sm:rounded-[28px] sm:px-8 sm:py-7 sm:text-left">
          <span className="font-display text-[21px] sm:text-2xl">Preferisci scrivermi direttamente?</span>
          <Button asChild size="lg" className="w-full sm:w-auto">
            <a href={CONTACT_EMAIL_HREF}>Scrivimi una email</a>
          </Button>
        </div>
      </main>

      <footer className="mx-auto max-w-7xl px-5 pb-8 text-center text-[13px] text-ink-muted sm:px-8 sm:pb-10 sm:text-left sm:text-sm">
        © {new Date().getFullYear()} Minimal Atelier by Gio. Tutti i diritti riservati.
      </footer>
    </div>
  )
}
