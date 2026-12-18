"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createCustomPokemonAction } from "../server/create-pokemon.action";
import { pokemonKeys } from "./pokemon.keys";

export function useCreateCustomPokemon() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCustomPokemonAction,
    onSuccess: async (response) => {
      if (response.success) {
        await queryClient.invalidateQueries({ queryKey: pokemonKeys.lists() });
      }
    },
  });
}
