import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Container } from "@pokemon-explorer/ui";
import { CustomPokemonForm } from "@/features/pokemon/components/custom-pokemon-form";

export const metadata: Metadata = { title: "Add Custom Pokémon" };

export default function NewPokemonPage() {
  return (
    <main className="pb-16">
      <Container className="max-w-4xl pt-12 sm:pt-16">
        <Link href="/pokemon" className="text-sm font-bold text-slate-500 hover:text-amber-700">← Back to Pokémon Library</Link>
        <div className="mt-8">
          <Badge tone="success">Community collection</Badge>
          <h1 className="page-title">Create a Pokémon</h1>
          <p className="page-description">Bring an original discovery to life. Add its type, abilities, and base stats to your shared custom collection.</p>
        </div>
        <div className="mt-8"><CustomPokemonForm /></div>
      </Container>
    </main>
  );
}
