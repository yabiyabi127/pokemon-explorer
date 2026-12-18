"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge, Card } from "@pokemon-explorer/ui";
import type { BerryCatalogItem } from "@pokemon-explorer/contracts";

type BerryCardProps = {
  berry: BerryCatalogItem;
};

export function BerryCard({ berry }: BerryCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const hasImage = Boolean(berry.imageUrl) && !imageFailed;

  return (
    <Link
      href={`/berries/${berry.slug}`}
      className="group block h-full rounded-3xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-300/60"
    >
      <Card className="flex h-full flex-col overflow-hidden p-5 transition duration-300 group-hover:-translate-y-1 group-hover:border-rose-200 group-hover:shadow-soft">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-extrabold tracking-[0.16em] text-slate-400">
            {typeof berry.id === "number"
              ? `BERRY #${String(berry.id).padStart(3, "0")}`
              : "CUSTOM"}
          </span>
          <Badge tone={berry.source === "custom" ? "success" : "berry"}>
            {berry.source === "custom" ? "Custom" : "PokéAPI"}
          </Badge>
        </div>

        <div className="my-5 grid h-36 place-items-center rounded-2xl bg-gradient-to-br from-rose-50 to-orange-50">
          {hasImage && berry.imageUrl ? (
            <Image
              src={berry.imageUrl}
              alt={berry.name.replaceAll("-", " ")}
              width={128}
              height={128}
              unoptimized
              onError={() => setImageFailed(true)}
              className="h-32 w-32 object-contain drop-shadow-md transition duration-300 group-hover:scale-110"
            />
          ) : (
            <span
              aria-label={`${berry.name} image unavailable`}
              className="grid size-24 place-items-center rounded-full bg-gradient-to-br from-rose-100 to-orange-100 text-4xl font-black uppercase text-rose-700 shadow-inner"
            >
              {berry.name.slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>

        <div className="mt-auto">
          <h2 className="text-lg font-extrabold capitalize tracking-tight text-slate-950 group-hover:text-rose-700">
            {berry.name.replaceAll("-", " ")}
          </h2>
          <p className="mt-1 text-xs capitalize text-slate-500">
            {berry.firmness
              ? `${berry.firmness} firmness`
              : berry.source === "custom"
                ? "Created in your collection"
                : "Official berry record"}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-500">
            <span>View properties</span>
            <span
              className="text-base transition group-hover:translate-x-1 group-hover:text-rose-600"
              aria-hidden="true"
            >
              →
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
