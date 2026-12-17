"use client";
import { useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductGrid } from "./featured-products";
import { useProductFilters } from "./product-filters";
import { EMPTY_FILTERS, filtersFromParams, filtersToQuery, type Filters } from "@/lib/filters";
import type { Product } from "@/lib/catalog";

/** Lista de produtos com filtros (volume, preço, caixa, ordem) guardados na URL de `basePath`. */
export function CatalogView({ basePath, categorySlug, q, initial }: { basePath: string; categorySlug?: string; q?: string; initial?: Product[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const filters = useMemo(() => filtersFromParams(new URLSearchParams(params.toString())), [params]);
  const [total, setTotal] = useState<number | null>(initial ? initial.length : null);
  const setFilters = useCallback((f: Filters) => {
    router.replace(`${basePath}${filtersToQuery(new URLSearchParams(params.toString()), f)}`, { scroll: false });
  }, [router, params, basePath]);
  const ui = useProductFilters({ value: filters, onChange: setFilters, total });
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      {ui.sidebar}
      <div className="flex min-w-0 flex-col gap-6">
        {ui.toolbar}
        <ProductGrid categorySlug={categorySlug} q={q} filters={filters} initial={initial} onTotal={setTotal}
          onClearFilters={() => setFilters({ ...EMPTY_FILTERS, sort: filters.sort })} />
      </div>
    </div>
  );
}
