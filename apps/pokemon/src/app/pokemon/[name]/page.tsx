import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { titleCase } from "@pokemon-explorer/domain";
import { PokemonDetail } from "@/features/pokemon/components/pokemon-detail";
import { getPokemonDetailBySlug } from "@/features/pokemon/server/catalog";
import { toPokemonDetailViewModel } from "@/features/pokemon/server/pokemon-detail-view-model";

type PageProps = {
  params: Promise<{ name: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { name } = await params;
  return { title: `${titleCase(name.replace(/^custom-/, ""))} details` };
}

export default async function PokemonDetailPage({ params }: PageProps) {
  const { name } = await params;
  const pokemon = await getPokemonDetailBySlug(name);

  if (!pokemon) notFound();

  const viewModel = toPokemonDetailViewModel(pokemon);
  return <PokemonDetail pokemon={viewModel} />;
}
