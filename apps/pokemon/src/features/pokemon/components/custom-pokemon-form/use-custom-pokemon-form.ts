"use client";

import { useState, type FormEvent } from "react";
import type { CreateCustomPokemonRequest } from "@pokemon-explorer/contracts";
import { useCreateCustomPokemon } from "../../client/pokemon.mutations";

function parseList(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string") return [];
  return value
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function toRequest(formData: FormData): CreateCustomPokemonRequest {
  return {
    name: String(formData.get("name") ?? ""),
    types: parseList(formData.get("types")),
    abilities: parseList(formData.get("abilities")),
    hp: Number(formData.get("hp")),
    attack: Number(formData.get("attack")),
    defense: Number(formData.get("defense")),
    specialAttack: Number(formData.get("specialAttack")),
    specialDefense: Number(formData.get("specialDefense")),
    speed: Number(formData.get("speed")),
  };
}

export function useCustomPokemonForm() {
  const mutation = useCreateCustomPokemon();
  const [feedback, setFeedback] = useState<{
    status: "success" | "error";
    message: string;
  } | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setFeedback(null);

    try {
      const response = await mutation.mutateAsync(toRequest(new FormData(form)));
      if (response.success) {
        setFeedback({
          status: "success",
          message: "Your custom Pokémon has been saved successfully.",
        });
        form.reset();
      } else {
        setFeedback({ status: "error", message: response.error.message });
      }
    } catch {
      setFeedback({
        status: "error",
        message: "We could not save this Pokémon. Please try again.",
      });
    }
  };

  return {
    feedback,
    handleSubmit,
    isPending: mutation.isPending,
  };
}
