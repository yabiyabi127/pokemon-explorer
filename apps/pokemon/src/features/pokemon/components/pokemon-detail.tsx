import Image from "next/image";
import Link from "next/link";
import { Badge, Card, Container } from "@pokemon-explorer/ui";
import type { PokemonDetailViewModel } from "../types/pokemon-detail-view-model";
import { PokemonStats } from "./pokemon-stats";

type PokemonDetailProps = {
  pokemon: PokemonDetailViewModel;
};

/** Server-rendered presentation for official and custom Pokémon detail records. */
export function PokemonDetail({ pokemon }: PokemonDetailProps) {
  return (
    <main className="pb-16">
      <Container className="pt-10 sm:pt-14">
        <Link href="/pokemon" className="text-sm font-bold text-slate-500 hover:text-amber-700">
          ← Back to Pokémon Library
        </Link>

        <div className="mt-7 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
          <Card className="relative flex min-h-[360px] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-amber-50 via-white to-sky-50 p-8">
            <div className="absolute -right-10 -top-10 size-48 rounded-full bg-amber-200/25 blur-3xl" />
            <Badge tone={pokemon.isCustom ? "success" : "pokemon"} className="relative">
              {pokemon.idLabel}
            </Badge>
            <div className="relative mt-6 grid size-64 place-items-center">
              {pokemon.artworkUrl ? (
                <Image
                  src={pokemon.artworkUrl}
                  alt={pokemon.displayName}
                  width={260}
                  height={260}
                  priority
                  unoptimized
                  className="h-full w-full object-contain drop-shadow-xl"
                />
              ) : (
                <span className="grid size-48 place-items-center rounded-full bg-gradient-to-br from-emerald-100 to-cyan-100 text-8xl font-black text-emerald-700 shadow-inner">
                  {pokemon.nameInitial}
                </span>
              )}
            </div>
            <p className="relative text-xs font-semibold text-slate-400">
              {pokemon.isCustom ? "Your original discovery" : "Official PokéAPI record"}
            </p>
          </Card>

          <div className="space-y-5">
            <div>
              <p className="section-label">Pokémon profile</p>
              <h1 className="mt-2 text-4xl font-black capitalize tracking-[-0.05em] text-slate-950 sm:text-5xl">
                {pokemon.displayName}
              </h1>
              <div className="mt-4 flex flex-wrap gap-2">
                {pokemon.types.map((type) => (
                  <Badge key={type} tone="pokemon" className="capitalize">
                    {type}
                  </Badge>
                ))}
              </div>
            </div>

            <Card className="p-6">
              <h2 className="text-base font-extrabold text-slate-950">Abilities</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {pokemon.abilities.map((ability) => (
                  <span
                    key={ability.name}
                    className="rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold capitalize text-slate-700"
                  >
                    {ability.name.replaceAll("-", " ")}
                    {ability.hidden ? (
                      <span className="ml-2 text-[10px] font-bold uppercase text-slate-400">
                        Hidden
                      </span>
                    ) : null}
                  </span>
                ))}
              </div>
              {!pokemon.isCustom ? (
                <p className="mt-4 text-xs text-slate-400">
                  Height: {pokemon.heightMeters?.toFixed(1)} m · Weight:{" "}
                  {pokemon.weightKilograms?.toFixed(1)} kg
                </p>
              ) : null}
            </Card>

            <Card className="p-6">
              <div className="mb-5 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-950">Base stats</h2>
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  Max 255
                </span>
              </div>
              <PokemonStats stats={pokemon.stats} />
              <div className="mt-5 border-t border-slate-100 pt-4 text-xs text-slate-400">
                Total base stats:{" "}
                <strong className="text-slate-700">{pokemon.totalBaseStats}</strong>
              </div>
            </Card>
          </div>
        </div>
      </Container>
    </main>
  );
}
