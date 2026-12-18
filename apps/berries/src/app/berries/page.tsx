import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge, ButtonLink, Container } from "@pokemon-explorer/ui";
import { BerryCatalog, BerryCatalogSkeleton } from "@/features/berries/components/berry-catalog";
import { BerrySearch } from "@/features/berries/components/berry-search";

export const metadata: Metadata = { title: "Berries Library" };

export default function BerriesLibraryPage() {
  return (
    <main className="pb-16">
      <Container className="pt-12 sm:pt-16">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <Badge tone="berry">02 / Berry collection</Badge>
            <h1 className="page-title">Berries Library</h1>
            <p className="page-description">
              Explore berry growth, firmness, flavors and effects. Discover how each berry
              contributes to the Pokémon world.
            </p>
          </div>
          <ButtonLink href="/berries/new">＋ Add custom berry</ButtonLink>
        </div>

        <div className="mt-9 flex flex-col gap-4 border-y border-slate-200/80 py-5 sm:flex-row sm:items-center sm:justify-between">
          <Suspense
            fallback={
              <div className="h-12 w-full max-w-md animate-pulse rounded-xl bg-slate-200" />
            }
          >
            <BerrySearch placeholder="Search berries by name..." />
          </Suspense>
        </div>

        <Suspense fallback={<BerryCatalogSkeleton />}>
          <BerryCatalog />
        </Suspense>
      </Container>
    </main>
  );
}
