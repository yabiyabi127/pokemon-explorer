"use client";

import { useState } from "react";
import Image from "next/image";
import { Badge, Card } from "@pokemon-explorer/ui";
import type { PokemonCatalogItem } from "@pokemon-explorer/contracts";
import { useRouter } from "next/navigation";

type PokemonCardProps = {
  pokemon: PokemonCatalogItem;
};

export function PokemonCard({ pokemon }: PokemonCardProps) {
  const router = useRouter();
  const [imageFailed, setImageFailed] = useState(false);

  const numberLabel =
    typeof pokemon.id === "number" ? `#${String(pokemon.id).padStart(4, "0")}` : "CUSTOM";

  const hasImage = Boolean(pokemon.imageUrl) && !imageFailed;

  const handleAddToCart = (pokemonName: string) => {
    const existingCart: string[] = JSON.parse(localStorage.getItem("pokemonCart") || "[]");

    const isAlreadyInCart = existingCart.includes(pokemonName);

    if (isAlreadyInCart) {
      alert(`${pokemonName} is already in your cart.`);
      return;
    }

    const updatedCart = [...existingCart, pokemonName];

    localStorage.setItem("pokemonCart", JSON.stringify(updatedCart));

    alert(`${pokemonName} has been added to your cart.`);

    router.push("/pokemon/card");
  };

  return (
    // <Link
    //   href={`/pokemon/${pokemon.slug}`}
    //   className="group block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/60"
    // >
    <Card className="group-hover:shadow-soft flex h-full flex-col overflow-hidden p-5 transition duration-300 group-hover:-translate-y-1 group-hover:border-amber-200">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-extrabold tracking-[0.16em] text-slate-400">
          {numberLabel}
        </span>
        <Badge tone={pokemon.source === "custom" ? "success" : "pokemon"}>
          {pokemon.source === "custom" ? "Custom" : "PokéAPI"}
        </Badge>
      </div>

      <div className="my-5 grid h-36 place-items-center rounded-2xl bg-gradient-to-br from-slate-50 to-amber-50/70">
        {hasImage && pokemon.imageUrl ? (
          <Image
            src={pokemon.imageUrl}
            alt={pokemon.name}
            width={128}
            height={128}
            unoptimized
            onError={() => setImageFailed(true)}
            className="h-32 w-32 object-contain drop-shadow-md transition duration-300 group-hover:scale-110"
          />
        ) : (
          <span
            aria-label={`${pokemon.name} image unavailable`}
            className="grid size-24 place-items-center rounded-full bg-gradient-to-br from-emerald-100 to-cyan-100 text-4xl font-black text-emerald-700 shadow-inner"
          >
            {pokemon.name.slice(0, 1).toUpperCase()}
          </span>
        )}
      </div>

      <div className="mt-auto">
        <h2 className="text-lg font-extrabold capitalize tracking-tight text-slate-950 group-hover:text-amber-700">
          {pokemon.name.replaceAll("-", " ")}
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          {pokemon.source === "custom" ? "Created in your collection" : "Official Pokédex entry"}
        </p>
        {pokemon.types.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {pokemon.types.map((type) => (
              <Badge key={type} className="capitalize">
                {type}
              </Badge>
            ))}
          </div>
        ) : null}
        <div className="z-50 mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <button
            type="button"
            onClick={() => handleAddToCart(pokemon.name)}
            className="mt-7 rounded-xl bg-amber-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-amber-600"
          >
            Add to Cart
          </button>
        </div>
        <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-500">
          <span>View details</span>
          <span
            className="text-base transition group-hover:translate-x-1 group-hover:text-amber-600"
            aria-hidden="true"
          >
            →
          </span>
        </div>
      </div>
    </Card>
    // </Link>
  );
}
