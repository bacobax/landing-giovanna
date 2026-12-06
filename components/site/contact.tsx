import Link from "next/link"
import { Button } from "@/components/ui/button"

export const CONTACT_EMAIL_HREF = "mailto:giovanna.frigo66@gmail.com?subject=Richiesta%20da%20sito%20web"

export function Contact() {
  return (
    <section id="contact" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-14 sm:px-8 lg:py-28">
      <div className="flex flex-col items-center gap-5 rounded-[28px] bg-blush px-6 py-11 text-center sm:gap-7 lg:rounded-[40px] lg:px-12 lg:py-20">
        <h2 className="max-w-[760px] font-display text-[34px] font-normal leading-[1.08] tracking-[-0.02em] lg:text-[64px] lg:leading-[1.05]">
          Hai un’idea? Creiamo insieme un’opera.
        </h2>
        <p className="max-w-[560px] text-base leading-relaxed text-ink-soft lg:text-[19px]">
          Domande, richieste di commissione o solo un saluto: sono sempre felice di ricevere messaggi.
        </p>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:gap-3">
          <Button asChild size="lg">
            <a href={CONTACT_EMAIL_HREF}>Scrivimi una email</a>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/social">Seguimi sui social</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}
