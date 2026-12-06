import Image from "next/image"

const values = [
  { title: "Emozione", text: "Dalla quiete alla burrasca" },
  { title: "Materia", text: "Texture e rilievi" },
  { title: "Accessibilità", text: "Arte per ogni spazio" },
]

export function About() {
  return (
    <section
      id="about"
      className="mx-auto flex max-w-7xl scroll-mt-6 flex-wrap items-center gap-8 px-5 py-16 sm:px-8 lg:gap-[72px] lg:py-[120px]"
    >
      <span className="w-full text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted lg:hidden">Chi sono</span>
      <div className="flex min-w-0 flex-[1_1_320px] justify-center">
        <div className="relative aspect-[4/5] w-full max-w-[440px] overflow-hidden rounded-t-full rounded-b-[22px] bg-tan lg:rounded-b-[28px]">
          <Image
            src="/assets/picprofile.JPG"
            alt="Ritratto di Giovanna"
            fill
            sizes="(min-width: 1024px) 440px, 100vw"
            className="object-cover"
          />
        </div>
      </div>
      <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-5 lg:gap-6">
        <span className="hidden text-[13px] font-semibold uppercase tracking-[0.14em] text-ink-muted lg:block">
          Chi sono
        </span>
        <h2 className="font-display text-[34px] font-normal leading-[1.08] tracking-[-0.02em] lg:text-[56px] lg:leading-[1.05]">
          Un’artista autodidatta, guidata dalla natura.
        </h2>
        <p className="text-base leading-[1.7] text-ink-soft lg:text-lg">
          Esprimo la mia visione attraverso dipinti unici e opere materiche. L’ispirazione nasce dall’armonia della
          natura: le sfumature cangianti del mare e delle spiagge, i colori vividi dei fiori, la poesia dei gesti
          semplici.
        </p>
        <p className="text-base leading-[1.7] text-ink-soft lg:text-lg">
          Ogni opera prende vita con cura e amore per il gesto creativo, per evocare emozioni dalla quiete alla
          burrasca, dall’enigma alla meraviglia. Credo che l’arte debba essere accessibile e trasformare gli spazi con
          un tocco di eleganza e autenticità.
        </p>
        <ul className="mt-2 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
          {values.map((v) => (
            <li
              key={v.title}
              className="flex items-baseline justify-between gap-3 rounded-[18px] border border-line bg-paper px-[18px] py-4 sm:flex-[1_1_150px] sm:flex-col sm:justify-start sm:gap-1 sm:rounded-[20px] sm:p-5"
            >
              <span className="font-display text-[19px] sm:text-[22px]">{v.title}</span>
              <span className="text-[13px] text-ink-soft sm:text-sm">{v.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
