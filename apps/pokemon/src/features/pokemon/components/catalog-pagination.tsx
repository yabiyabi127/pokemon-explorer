"use client";

export function CatalogPagination({
  currentPage,
  totalPages,
  disabled = false,
}: {
  currentPage: number;
  totalPages: number;
  disabled?: boolean;
}) {
  if (totalPages <= 1) return null;

  const goToPage = (page: number) => {
    if (disabled) return;
    const url = new URL(window.location.href);
    url.searchParams.set("page", String(Math.max(1, Math.min(totalPages, 10_000, page))));
    window.history.pushState(null, "", url.pathname + url.search + url.hash);
  };

  return (
    <nav aria-label="Pokémon pagination" className="mt-10 flex items-center justify-center gap-3">
      <button
        type="button"
        onClick={() => goToPage(currentPage - 1)}
        disabled={disabled || currentPage === 1}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-amber-300 disabled:cursor-not-allowed disabled:border-slate-100 disabled:text-slate-300"
      >
        Previous
      </button>
      <span className="text-xs font-semibold tabular-nums text-slate-500">
        Page {currentPage} of {totalPages}
      </span>
      <button
        type="button"
        onClick={() => goToPage(currentPage + 1)}
        disabled={disabled || currentPage >= Math.min(totalPages, 10_000)}
        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-amber-300 disabled:cursor-not-allowed disabled:border-slate-100 disabled:text-slate-300"
      >
        Next
      </button>
    </nav>
  );
}
