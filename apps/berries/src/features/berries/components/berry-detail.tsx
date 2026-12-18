import Image from "next/image";
import Link from "next/link";
import { Badge, Card, Container } from "@pokemon-explorer/ui";
import type { BerryDetailViewModel } from "../types/berry-detail-view-model";

type BerryDetailProps = {
  berry: BerryDetailViewModel;
};

const FLAVOR_COLORS: Record<string, string> = {
  spicy: "bg-rose-500",
  dry: "bg-amber-500",
  sweet: "bg-pink-400",
  bitter: "bg-emerald-600",
  sour: "bg-lime-500",
};

/** Server-rendered presentation for official and custom berry detail records. */
export function BerryDetail({ berry }: BerryDetailProps) {
  return (
    <main className="pb-16">
      <Container className="pt-10 sm:pt-14">
        <Link href="/berries" className="text-sm font-bold text-slate-500 hover:text-rose-700">
          ← Back to Berries Library
        </Link>

        <div className="mt-7 grid gap-6 lg:grid-cols-[.8fr_1.2fr]">
          <Card className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-rose-50 via-white to-amber-50 p-8">
            <Badge tone={berry.isCustom ? "success" : "berry"}>{berry.idLabel}</Badge>
            <div className="my-8 grid size-56 place-items-center rounded-full bg-white/70 shadow-inner">
              {berry.itemSpriteUrl ? (
                <Image
                  src={berry.itemSpriteUrl}
                  alt={berry.displayName}
                  width={120}
                  height={120}
                  unoptimized
                  className="h-28 w-28 object-contain"
                />
              ) : (
                <span
                  aria-label={`${berry.displayName} image unavailable`}
                  className="grid size-32 place-items-center rounded-full bg-gradient-to-br from-rose-100 to-orange-100 text-6xl font-black uppercase text-rose-700 shadow-inner"
                >
                  {berry.displayName.slice(0, 1)}
                </span>
              )}
            </div>
            <p className="text-xs font-semibold text-slate-400">
              {berry.isCustom ? "Your original creation" : "Official PokéAPI record"}
            </p>
          </Card>

          <div className="space-y-5">
            <div>
              <p className="section-label">Berry profile</p>
              <h1 className="mt-2 text-4xl font-black capitalize tracking-[-0.05em] text-slate-950 sm:text-5xl">
                {berry.displayName}
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-7 text-slate-500">
                Explore the growing conditions, properties and flavor profile of this berry.
              </p>
            </div>

            <Card className="p-6">
              <h2 className="text-base font-extrabold text-slate-950">Properties</h2>
              <dl className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {berry.properties.map(({ label, value }) => (
                  <div key={label} className="rounded-2xl bg-slate-50 p-4">
                    <dt className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {label}
                    </dt>
                    <dd className="mt-2 text-sm font-extrabold text-slate-800">{value}</dd>
                  </div>
                ))}
              </dl>
            </Card>

            <Card className="p-6">
              <h2 className="text-base font-extrabold text-slate-950">Flavor profile</h2>
              <div className="mt-5 space-y-4">
                {berry.flavors.map(({ flavor, potency }) => (
                  <div
                    key={flavor}
                    className="grid grid-cols-[72px_1fr_32px] items-center gap-3"
                  >
                    <span className="text-xs font-bold capitalize text-slate-500">{flavor}</span>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${FLAVOR_COLORS[flavor] ?? "bg-rose-400"}`}
                        style={{ width: `${Math.min(100, Math.max(0, potency))}%` }}
                      />
                    </div>
                    <span className="text-right text-xs font-black tabular-nums text-slate-700">
                      {potency}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h2 className="text-base font-extrabold text-slate-950">Effects</h2>
              {berry.effects.length > 0 ? (
                <ul className="mt-3 space-y-3">
                  {berry.effects.map((effect, index) => (
                    <li
                      key={`${index}-${effect}`}
                      className="flex gap-3 text-sm leading-7 text-slate-600"
                    >
                      <span className="mt-2 size-2 shrink-0 rounded-full bg-rose-400" />
                      {effect}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm leading-6 text-slate-500">
                  No additional effect description is available from the source API for this berry.
                </p>
              )}
            </Card>
          </div>
        </div>
      </Container>
    </main>
  );
}
