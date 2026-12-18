"use client";

import { TextInput } from "@pokemon-explorer/ui";
import { usePokemonSearch } from "./use-pokemon-search";

type PokemonSearchProps = {
  placeholder?: string;
};

/** Presentational search control. URL synchronization lives in usePokemonSearch. */
export function PokemonSearch({ placeholder = "Search Pokémon by name..." }: PokemonSearchProps) {
  const { searchTerm, setSearchTerm } = usePokemonSearch();

  return (
    <label className="relative block w-full max-w-md">
      <span className="sr-only">Search Pokémon</span>
      <span
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400"
        aria-hidden="true"
      >
        ⌕
      </span>
      <TextInput
        value={searchTerm}
        maxLength={80}
        onChange={(event) => setSearchTerm(event.currentTarget.value)}
        placeholder={placeholder}
        autoComplete="off"
        aria-label="Search Pokémon"
        className="pl-11"
      />
    </label>
  );
}
