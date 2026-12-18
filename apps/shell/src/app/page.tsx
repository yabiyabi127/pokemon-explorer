import { Badge, ButtonLink, Card, Container } from "@pokemon-explorer/ui";

const highlights = [
  {
    value: "Pokémon",
    detail: "Stats, abilities, types and custom entries",
    href: "/pokemon",
    icon: "✦",
    tone: "from-amber-100 to-orange-50",
    label: "01 / PokeApi library",
  },
  {
    value: "Berries",
    detail: "Growth properties, flavors and effects",
    href: "/berries",
    icon: "◉",
    tone: "from-rose-100 to-pink-50",
    label: "02 / Berry index",
  },
];

export default function HomePage() {
  return (
    <main>
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 top-10 size-80 rounded-full bg-amber-200/25 blur-3xl" />
        <div className="pointer-events-none absolute -left-24 bottom-0 size-72 rounded-full bg-sky-200/25 blur-3xl" />
        <Container className="relative grid min-h-[650px] items-center gap-12 py-20 lg:grid-cols-[1.1fr_.9fr] lg:py-28">
          <div>
            <Badge tone="pokemon" className="px-3 py-1.5">
              A field guide for curious explorers
            </Badge>
            <p className="section-label mt-8">The world is waiting</p>
            <h1 className="mt-4 max-w-3xl text-5xl font-black leading-[1.04] tracking-[-0.06em] text-slate-950 sm:text-6xl lg:text-7xl">
              Discover more.
              <span className="mt-2 block text-amber-600">Explore everything.</span>
            </h1>
            <div className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href="/pokemon">
                Explore Pokémon <span aria-hidden="true">↗</span>
              </ButtonLink>
              <ButtonLink href="/berries" variant="secondary">
                Discover berries
              </ButtonLink>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-emerald-500" /> Powered by PokéAPI
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-sky-500" /> Server-rendered experience
              </span>
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-amber-500" /> Custom collections
              </span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute inset-8 rounded-[3rem] bg-gradient-to-br from-amber-200/60 via-orange-100/50 to-sky-100/60 blur-2xl" />
          </div>
        </Container>
      </section>

      <section className="pb-24">
        <Container>
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="section-label">Choose your path</p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950">
                Explore the libraries
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-500">
              Two focused experiences, one consistent design system, and room for your own
              discoveries.
            </p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {highlights.map((item) => (
              <Card
                key={item.value}
                className="hover:shadow-soft group overflow-hidden p-7 transition duration-300 hover:-translate-y-1 sm:p-9"
              >
                <div
                  className={`mb-8 grid size-16 place-items-center rounded-2xl bg-gradient-to-br ${item.tone} text-3xl text-slate-800`}
                >
                  {item.icon}
                </div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-slate-400">
                  {item.label}
                </p>
                <div className="mt-2 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="text-3xl font-black tracking-tight text-slate-950">
                      {item.value}
                    </h3>
                    <p className="mt-2 text-sm text-slate-500">{item.detail}</p>
                  </div>
                  <a
                    href={item.href}
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-slate-950 text-xl text-white transition group-hover:bg-amber-500"
                    aria-label={`Explore ${item.value}`}
                  >
                    ↗
                  </a>
                </div>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}
