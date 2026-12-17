"use client";
import { useCallback, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ProductGrid } from "./featured-products";
import { useProductFilters } from "./product-filters";
import { brandOptions, EMPTY_FILTERS, filtersFromParams, filtersToQuery, type Filters } from "@/lib/filters";
import { BRANDS, MANUFACTURERS, type Brand, type Manufacturer } from "@/lib/brands";
import type { Product } from "@/lib/catalog";

/** Lista de produtos com filtros (fabricante, marca, volume, preço, caixa, ordem) guardados na URL de `basePath`.
 *  Em `brandSlug` (página da marca) a lista já vem só daquela marca e o filtro de marca some. */
export function CatalogView({ basePath, categorySlug, brandSlug, q, initial, brandChoices }: {
  basePath: string; categorySlug?: string; brandSlug?: string; q?: string; initial?: Product[];
  /** Fabricantes/marcas da lista inteira (quando `initial` é só o começo da lista). */
  brandChoices?: { makers: Manufacturer[]; brands: Brand[] };
}) {
  const params = useSearchParams();
  const router = useRouter();
  const filters = useMemo(() => filtersFromParams(new URLSearchParams(params.toString())), [params]);
  const [total, setTotal] = useState<number | null>(initial ? initial.length : null);
  const setFilters = useCallback((f: Filters) => {
    router.replace(`${basePath}${filtersToQuery(new URLSearchParams(params.toString()), f)}`, { scroll: false });
  }, [router, params, basePath]);
  const choices = useMemo(() => brandChoices ?? (initial ? brandOptions(initial) : { makers: MANUFACTURERS, brands: BRANDS }), [initial, brandChoices]);
  const ui = useProductFilters({ value: filters, onChange: setFilters, total, choices: { ...choices, hide: !!brandSlug } });
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
      {ui.sidebar}
      <div className="flex min-w-0 flex-col gap-6">
        {ui.toolbar}
        <ProductGrid categorySlug={categorySlug} brandSlug={brandSlug} q={q} filters={filters} initial={initial} onTotal={setTotal}
          onClearFilters={() => setFilters({ ...EMPTY_FILTERS, sort: filters.sort })} />
      </div>
    </div>
  );
}
