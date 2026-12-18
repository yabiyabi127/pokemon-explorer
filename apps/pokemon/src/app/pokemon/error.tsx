"use client";

import { Button, Container } from "@pokemon-explorer/ui";

export default function PokemonError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <Container className="py-24 text-center">
      <p className="section-label">Something went wrong</p>
      <h1 className="mt-3 text-3xl font-black text-slate-950">We could not load the Pokémon library.</h1>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">Please check your connection and database availability, then try again.</p>
      <Button className="mt-7" onClick={reset}>Try again</Button>
    </Container>
  );
}
