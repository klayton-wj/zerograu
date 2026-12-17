"use client";
import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "./product-card";
import { fetchProducts, fetchWholesalePrices, type Product } from "@/lib/catalog";
import { applyFilters, type Filters } from "@/lib/filters";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

/** Quantos produtos aparecem por vez na lista (o catálogo tem centenas). */
const PAGE = 48;

type Props = {
  categorySlug?: string; brandSlug?: string; q?: string; featured?: boolean; limit?: number; box?: boolean;
  /** Filtros da lista (tamanho, preço, acabamento, ordem). */
  filters?: Filters;
  /** Avisa quantos produtos sobraram depois dos filtros (para o contador da página). */
  onTotal?: (total: number) => void;
  onClearFilters?: () => void;
  /** Lista já pronta (gerada no build): aparece na hora e o Google lê; o banco atualiza depois. */
  initial?: Product[];
};

export function ProductGrid({ categorySlug, brandSlug, q, featured, limit, box, filters, onTotal, onClearFilters, initial }: Props) {
  const [all, setAll] = useState<Product[] | null>(initial ?? null);
  const [wholesale, setWholesale] = useState<Record<string, number>>({});
  const [page, setPage] = useState(1);

  useEffect(() => {
    let alive = true;
    if (!initial) setAll(null);
    fetchProducts({ categorySlug, brandSlug, q, featured, box }).then((list) => {
      if (!alive) return;
      setAll(list);
      // Registra o termo buscado (sem dado pessoal) para o painel ver o que os clientes procuram
      if (q && q.trim().length >= 2 && isSupabaseConfigured) getSupabase().rpc("log_search", { p_term: q, p_results: list.length }).then(() => {}, () => {});
    });
    return () => { alive = false; };
  }, [categorySlug, brandSlug, q, featured, box]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => (all && filters ? applyFilters(all, filters) : all), [all, filters]);
  const filterKey = JSON.stringify(filters ?? null);
  useEffect(() => { setPage(1); }, [filterKey, categorySlug, brandSlug, q, box]);
  useEffect(() => { if (filtered) onTotal?.(filtered.length); }, [filtered, onTotal]);

  const shown = useMemo(() => filtered?.slice(0, limit ?? page * PAGE) ?? null, [filtered, limit, page]);
  const shownIds = shown?.flatMap((p) => p.product_variants.map((v) => v.id)).join(",") ?? "";
  useEffect(() => {
    if (!shownIds) return;
    let alive = true;
    fetchWholesalePrices(shownIds.split(",")).then((w) => { if (alive) setWholesale((cur) => ({ ...cur, ...w })); });
    return () => { alive = false; };
  }, [shownIds]);

  if (!shown || !filtered) {
    return (
      <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4" aria-busy>
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-square animate-pulse rounded-3xl bg-nuvem" />)}
      </div>
    );
  }
  if (!shown.length) {
    const byFilter = (all?.length ?? 0) > 0;
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-nuvem p-8 text-center text-tinta-soft">
        <p>{byFilter ? "Nenhum produto com esses filtros." : "Nenhum produto encontrado. Tente outra busca ou fale com a gente no WhatsApp."}</p>
        {byFilter && onClearFilters && (
          <button onClick={onClearFilters} className="min-h-12 rounded-full bg-tinta px-6 font-extrabold text-white hover:bg-rosa">Limpar filtros</button>
        )}
      </div>
    );
  }
  return (
    <>
      <div className={cn("grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3", filters ? "xl:grid-cols-4" : "lg:grid-cols-4")}>
        {shown.map((p, i) => {
          const ws = p.product_variants.map((v) => wholesale[v.id]).filter((x): x is number => x !== undefined);
          return <ProductCard key={p.id} product={p} seed={i} wholesaleFrom={ws.length ? Math.min(...ws) : undefined} />;
        })}
      </div>
      {!limit && filtered.length > shown.length && (
        <div className="mt-10 flex flex-col items-center gap-2">
          <p className="text-sm text-tinta-soft">Mostrando {shown.length} de {filtered.length} produtos</p>
          <button onClick={() => setPage(page + 1)} className="min-h-12 rounded-full bg-tinta px-7 font-extrabold text-white hover:bg-rosa">Mostrar mais produtos</button>
        </div>
      )}
    </>
  );
}
