import { Container } from "./container";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white/70">
      <Container className="flex flex-col gap-2 py-8 text-xs leading-5 text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <p>Built for curious explorers and collaborative teams.</p>
        <p>Pokémon and Pokémon character names are trademarks of Nintendo. Data provided by PokéAPI.</p>
      </Container>
    </footer>
  );
}
