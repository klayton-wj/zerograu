"use client";
import { Suspense, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { StoreHeader } from "@/components/store/store-header";
import { StoreFooter, WhatsAppFloat } from "@/components/store/store-footer";
import { CatalogView } from "@/components/store/catalog-view";
import { filtersFromParams } from "@/lib/filters";
import { CATEGORY_ALIASES } from "@/lib/catalog";
import { sectionHref } from "@/lib/seo";

/** Todos os produtos e a busca. Seções têm página própria (/categoria/<slug>/); links antigos com ?categoria= vão para lá. */
function Lista() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("categoria");
  const q = params.get("q") ?? undefined;
  const caixa = filtersFromParams(new URLSearchParams(params.toString())).box;

  useEffect(() => {
    if (!raw) return;
    const rest = new URLSearchParams(params.toString());
    rest.delete("categoria");
    const qs = rest.toString();
    router.replace(`${sectionHref(CATEGORY_ALIASES[raw] ?? raw)}${qs ? `?${qs}` : ""}`);
  }, [raw, params, router]);

  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <nav aria-label="Você está em" className="text-sm text-tinta-soft"><Link href="/" className="hover:underline">Início</Link> / Produtos</nav>
      <h1 className="mt-2 text-4xl sm:text-5xl">{q ? `Resultados para "${q}"` : caixa ? "Bebidas em caixa fechada" : "Cardápio completo"}</h1>
      {caixa && <p className="mt-4 max-w-2xl text-tinta-soft">Na página do produto, escolha <strong>Caixa</strong>. Com CNPJ aprovado, o preço de atacado aparece direto no site.</p>}
      {!raw && <CatalogView basePath="/produtos/" q={q} />}
    </main>
  );
}

export default function ProdutosPage() {
  return (
    <>
      <StoreHeader />
      <Suspense><Lista /></Suspense>
      <StoreFooter />
      <WhatsAppFloat />
    </>
  );
}
