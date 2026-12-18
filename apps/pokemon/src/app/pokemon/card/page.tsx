"use client";

import { Badge, Container } from "@pokemon-explorer/ui";
import { useEffect, useState } from "react";

export default function CardPokemonPage() {
  const [cart, setCart] = useState<string[]>([]);

  useEffect(() => {
    const savedCart: string[] = JSON.parse(localStorage.getItem("pokemonCart") || "[]");

    setCart(savedCart);
  }, []);

  const handleRemoveFromCart = (pokemonName: string) => {
    const updatedCart = cart.filter((name) => name !== pokemonName);

    localStorage.setItem("pokemonCart", JSON.stringify(updatedCart));

    setCart(updatedCart);
  };

  return (
    <main className="pb-16">
      <Container className="max-w-4xl pt-12 sm:pt-16">
        <h1 className="text-3xl font-bold">My Pokémon Cart</h1>

        <p className="mt-2 text-slate-500">Total items: {cart.length}</p>

        {cart.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {cart.map((pokemonName) => (
              <li
                key={pokemonName}
                className="flex items-center justify-between rounded-lg bg-slate-100 p-4"
              >
                <span className="font-semibold capitalize">{pokemonName}</span>

                <div className="flex items-center gap-3">
                  <Badge tone="pokemon">Pokémon</Badge>

                  <button
                    type="button"
                    onClick={() => handleRemoveFromCart(pokemonName)}
                    className="rounded-lg bg-red-500 px-3 py-2 text-sm text-white hover:bg-red-600"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-500">Your Pokémon cart is empty.</p>
        )}
      </Container>
    </main>
  );
}
