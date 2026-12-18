import { Container } from "./container";

export type ActiveSection = "home" | "pokemon" | "berries";

export function SiteHeader({ active = "home" }: { active?: ActiveSection }) {
  const linkClass = (section: ActiveSection) =>
    active === section ? "text-slate-950" : "text-slate-500 hover:text-slate-900";

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
      <Container className="flex h-[76px] items-center justify-between gap-5">
        <a href="/" className="group flex items-center gap-3" aria-label="Pokémon Explorer home">
          <span className="grid size-10 place-items-center rounded-2xl bg-slate-950 text-lg font-black text-white shadow-lg shadow-slate-900/15 transition group-hover:-rotate-6">
            P
          </span>
          <span>
            <span className="block text-sm font-extrabold tracking-tight text-slate-950">
              Pokémon Explorer
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Discover · Collect · Explore
            </span>
          </span>
        </a>
        <nav
          aria-label="Main navigation"
          className="flex items-center gap-5 text-sm font-semibold sm:gap-8"
        >
          <a href="/" className={linkClass("home")}>
            Home
          </a>
          <a href="/pokemon" className={linkClass("pokemon")}>
            Pokémon
          </a>
          <a href="/berries" className={linkClass("berries")}>
            Berries
          </a>
        </nav>
      </Container>
    </header>
  );
}
