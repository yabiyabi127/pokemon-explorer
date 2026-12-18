"use client";

import { TextInput } from "@pokemon-explorer/ui";
import { useBerrySearch } from "./use-berry-search";

type BerrySearchProps = {
  placeholder?: string;
};

/** Presentational search control. URL synchronization lives in useBerrySearch. */
export function BerrySearch({ placeholder = "Search berries by name..." }: BerrySearchProps) {
  const { searchTerm, setSearchTerm } = useBerrySearch();

  return (
    <label className="relative block w-full max-w-md">
      <span className="sr-only">Search berries</span>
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
        aria-label="Search berries"
        className="pl-11"
      />
    </label>
  );
}
