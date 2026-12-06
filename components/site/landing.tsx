"use client"

import { About } from "./about"
import { Contact } from "./contact"
import { Gallery } from "./gallery"
import { Hero, ThemesStrip } from "./hero"
import { SiteFooter } from "./site-footer"
import { SiteHeader } from "./site-header"
import { usePublicMedia } from "./use-public-media"

export function Landing() {
  const { gallery, reels, loading } = usePublicMedia()

  return (
    <div className="overflow-x-clip">
      <SiteHeader />
      <main>
        <Hero artworks={gallery} />
        <ThemesStrip />
        <About />
        <Gallery gallery={gallery} reels={reels} loading={loading} />
        <Contact />
      </main>
      <SiteFooter />
    </div>
  )
}
