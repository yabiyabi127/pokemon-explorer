"use client";

import { ButtonLink, EmptyState } from "@pokemon-explorer/ui";
import { useSearchParams } from "next/navigation";
import { readCatalogListRequest } from "@pokemon-explorer/contracts";
import { useBerryList } from "../client/berry.queries";
import { BerryCard } from "./berry-card";
import { CatalogPagination } from "./catalog-pagination";

export function BerryCatalogSkeleton() {
  return (
    <div
      className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      aria-label="Loading berries"
    >
      {Array.from({ length: 8 }, (_, index) => (
        <div key={index} className="h-64 animate-pulse rounded-3xl bg-rose-50" />
      ))}
    </div>
  );
}

export function BerryCatalog() {
  const request = readCatalogListRequest(useSearchParams());
  const { data, isPending, isError, error, refetch, isPlaceholderData, isFetching } =
    useBerryList(request);

  if (isPending) return <BerryCatalogSkeleton />;

  if (isError || !data) {
    return (
      <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
        <p className="font-bold text-rose-800">Could not load the Berry catalog.</p>
        <p className="mt-2 text-sm text-rose-700">
          {error instanceof Error ? error.message : "Please try again."}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-xl bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-800"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <p className="mt-5 text-xs font-semibold text-slate-500">
        {new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(data.totalItems)}{" "}
        {request.q ? "matching" : "available"} entries
        {isFetching && (
          <span role="status" className="ml-2">
            Updating…
          </span>
        )}
      </p>

      {data.items.length > 0 ? (
        <>
          <div
            aria-busy={isFetching}
            className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            {data.items.map((berry) => (
              <BerryCard key={berry.slug} berry={berry} />
            ))}
          </div>
          <CatalogPagination
            currentPage={data.currentPage}
            totalPages={data.totalPages}
            disabled={isPlaceholderData}
          />
        </>
      ) : (
        <div className="mt-8">
          <EmptyState
            icon="🍓"
            title="No berries found"
            description="Try another search term, or create a custom berry for your collection."
            action={<ButtonLink href="/berries/new">Create custom berry</ButtonLink>}
          />
        </div>
      )}
    </>
  );
}
