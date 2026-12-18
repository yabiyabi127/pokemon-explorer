"use client";

import { Button, Card, TextArea, TextInput } from "@pokemon-explorer/ui";
import { BERRY_FLAVORS, BERRY_PROPERTY_FIELDS } from "./custom-berry-form.constants";
import { useCustomBerryForm } from "./use-custom-berry-form";

/** Renders the custom berry form; submission state is owned by its hook. */
export function CustomBerryForm() {
  const { feedback, handleSubmit, isPending } = useCustomBerryForm();

  return (
    <Card className="p-6 sm:p-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="berry-name" className="mb-2 block text-sm font-bold text-slate-700">
              Berry name
            </label>
            <TextInput
              id="berry-name"
              name="name"
              placeholder="e.g. moonberry"
              minLength={2}
              maxLength={80}
              required
            />
          </div>
          <div>
            <label
              htmlFor="berry-firmness"
              className="mb-2 block text-sm font-bold text-slate-700"
            >
              Firmness
            </label>
            <TextInput
              id="berry-firmness"
              name="firmness"
              placeholder="e.g. soft"
              maxLength={40}
              required
            />
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-sm font-extrabold text-slate-900">Berry properties</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {BERRY_PROPERTY_FIELDS.map(([name, label, defaultValue]) => (
              <div key={name}>
                <label
                  htmlFor={`berry-${name}`}
                  className="mb-2 block text-xs font-bold text-slate-600"
                >
                  {label}
                </label>
                <TextInput
                  id={`berry-${name}`}
                  name={name}
                  type="number"
                  min={1}
                  max={10000}
                  defaultValue={defaultValue}
                  required
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="mb-1 text-sm font-extrabold text-slate-900">Flavor profile</h2>
          <p className="mb-3 text-xs text-slate-400">
            Enter a potency from 0 to 100 for each flavor.
          </p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {BERRY_FLAVORS.map((flavor) => (
              <div key={flavor}>
                <label
                  htmlFor={`flavor-${flavor}`}
                  className="mb-2 block text-xs font-bold capitalize text-slate-600"
                >
                  {flavor}
                </label>
                <TextInput
                  id={`flavor-${flavor}`}
                  name={flavor}
                  type="number"
                  min={0}
                  max={100}
                  defaultValue={0}
                  required
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="berry-effect" className="mb-2 block text-sm font-bold text-slate-700">
            Effect / description
          </label>
          <TextArea
            id="berry-effect"
            name="effect"
            placeholder="Describe what this berry does..."
            minLength={5}
            maxLength={1000}
            required
          />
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
            {isPending ? "Saving..." : "Save custom berry"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
