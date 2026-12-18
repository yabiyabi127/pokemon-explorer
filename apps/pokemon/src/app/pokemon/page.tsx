import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, ButtonLink, Container } from "@pokemon-explorer/ui";
import {
  PokemonCatalog,
  PokemonCatalogSkeleton,
} from "@/features/pokemon/components/pokemon-catalog";
import { PokemonSearch } from "@/features/pokemon/components/pokemon-search";

export const metadata: Metadata = { title: "Pokémon Library" };

export default function PokemonLibraryPage() {
  return (
    <main className="pb-16">
      <Container className="pt-12 sm:pt-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Badge tone="pokemon">01 / Pokémon collection</Badge>
            <h1 className="page-title">Pokémon Library</h1>
            <p className="page-description">
              Meet the Pokémon, learn their strengths, and explore the details that make every
              discovery unique.
            </p>
          </div>
          <ButtonLink href="/pokemon/new">＋ Add custom Pokémon</ButtonLink>
        </div>

        <div className="mt-9 flex flex-col gap-4 border-y border-slate-200/80 py-5 sm:flex-row sm:items-center sm:justify-between">
          <Suspense
            fallback={
              <div className="h-12 w-full max-w-md animate-pulse rounded-xl bg-slate-200" />
            }
          >
            <PokemonSearch placeholder="Search Pokémon by name..." />
          </Suspense>
        </div>

        <Suspense fallback={<PokemonCatalogSkeleton />}>
          <PokemonCatalog />
        </Suspense>
      </Container>
    </main>
  );
}
