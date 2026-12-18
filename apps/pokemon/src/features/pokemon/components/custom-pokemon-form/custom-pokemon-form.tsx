"use client";

import { Button, Card, TextInput } from "@pokemon-explorer/ui";
import { POKEMON_STAT_FIELDS } from "./custom-pokemon-form.constants";
import { useCustomPokemonForm } from "./use-custom-pokemon-form";

/** Renders the custom Pokémon form; submission state is owned by its hook. */
export function CustomPokemonForm() {
  const { feedback, handleSubmit, isPending } = useCustomPokemonForm();

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="pokemon-name" className="mb-2 block text-sm font-bold text-slate-700">
            Pokémon name
          </label>
          <TextInput
            id="pokemon-name"
            name="name"
            placeholder="e.g. emberlyn"
            minLength={2}
            maxLength={80}
            required
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="pokemon-types" className="mb-2 block text-sm font-bold text-slate-700">
              Types
            </label>
            <TextInput id="pokemon-types" name="types" placeholder="fire, flying" required />
            <p className="mt-1.5 text-xs text-slate-400">
              Separate multiple types with commas (maximum 2).
            </p>
          </div>
          <div>
            <label
              htmlFor="pokemon-abilities"
              className="mb-2 block text-sm font-bold text-slate-700"
            >
              Abilities
            </label>
            <TextInput
              id="pokemon-abilities"
              name="abilities"
              placeholder="blaze, flame body"
              required
            />
            <p className="mt-1.5 text-xs text-slate-400">
              Separate multiple abilities with commas.
            </p>
          </div>
        </div>

        <div>
          <div className="mb-3">
            <h2 className="text-sm font-extrabold text-slate-900">Base stats</h2>
            <p className="mt-1 text-xs text-slate-400">
              Enter a whole number from 1 to 255 for each stat.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {POKEMON_STAT_FIELDS.map(([name, label]) => (
              <div key={name}>
                <label
                  htmlFor={`stat-${name}`}
                  className="mb-2 block text-xs font-bold text-slate-600"
                >
                  {label}
                </label>
                <TextInput
                  id={`stat-${name}`}
                  name={name}
                  type="number"
                  min={1}
                  max={255}
                  defaultValue={60}
                  required
                />
              </div>
            ))}
          </div>
        </div>

        {feedback?.message ? (
          <p
            role="status"
            aria-live="polite"
            className={`rounded-xl px-4 py-3 text-sm font-semibold ${
              feedback.status === "success"
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {feedback.message}
          </p>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">
          <p className="max-w-sm text-xs leading-5 text-slate-400">
            Your entry is stored in the shared PostgreSQL database and will be visible to all users
            of this environment.
          </p>
          <Button type="submit" disabled={isPending}>
            {isPending ? "Saving..." : "Save custom Pokémon"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
