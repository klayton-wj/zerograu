"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ProductCard } from "@/components/store/product-card";
import { fetchProducts, fetchWholesalePrices, type Product } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { SectionTitle } from "./wave";

function useProducts(opts: { featured?: boolean; categorySlug?: string; box?: boolean }, initial?: Product[]) {
  const [list, setList] = useState<Product[] | null>(initial ?? null);
  const [ws, setWs] = useState<Record<string, number>>({});
  useEffect(() => {
    let alive = true;
    if (!initial) setList(null);
    fetchProducts(opts).then(async (l) => {
      if (!alive) return;
      setList(l);
      setWs(await fetchWholesalePrices(l.flatMap((p) => p.product_variants.map((v) => v.id))));
    });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts.featured, opts.categorySlug]);
  return { list, ws };
}

/** Prateleira que rola de lado, com setas no computador. */
/** Uma prateleira mostra no máximo 16 produtos; o resto fica no "Ver todos". */
const ROW_MAX = 16;

export function ProductRow({ list, ws }: { list: Product[] | null; ws: Record<string, number> }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-6 pt-1" aria-busy={!list}>
        {(list?.slice(0, ROW_MAX) ?? Array.from({ length: 4 }, () => null)).map((p, i) => (
          <div key={p?.id ?? i} className="w-[68vw] max-w-72 shrink-0 snap-start sm:w-64">
            {p ? (
              <ProductCard product={p} seed={i} wholesaleFrom={(() => { const v = p.product_variants.map((x) => ws[x.id]).filter((x): x is number => x !== undefined); return v.length ? Math.min(...v) : undefined; })()} />
            ) : <div className="aspect-[3/5] animate-pulse rounded-[1.75rem] bg-white" />}
          </div>
        ))}
        {list && !list.length && <p className="rounded-3xl bg-white p-8 text-tinta-soft">Nenhum produto aqui ainda.</p>}
      </div>
      <button onClick={() => move(-1)} aria-label="Ver produtos anteriores" className="absolute -left-5 top-1/3 hidden size-12 place-items-center rounded-full bg-white shadow-md hover:bg-elefante-100 lg:grid"><ChevronLeft className="size-6" /></button>
      <button onClick={() => move(1)} aria-label="Ver mais produtos" className="absolute -right-5 top-1/3 hidden size-12 place-items-center rounded-full bg-white shadow-md hover:bg-elefante-100 lg:grid"><ChevronRight className="size-6" /></button>
    </div>
  );
}

/** `initial`: produtos já prontos no HTML (geradas no build), para o Google ver os links. */
export function FeaturedShelf({ initial }: { initial?: Product[] }) {
  const { list, ws } = useProducts({ featured: true }, initial);
  return (
    <section className="mx-auto max-w-7xl px-5 pt-16" aria-labelledby="queridinhos-h">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <SectionTitle kicker="os que mais saem">
          <span id="queridinhos-h">Mais pedidos</span>
        </SectionTitle>
        <Link href="/produtos/" className="shrink-0 rounded-full border-2 border-tinta/15 px-5 py-2 font-extrabold hover:border-tinta">Ver tudo</Link>
      </div>
      <ProductRow list={list} ws={ws} />
    </section>
  );
}

const TABS = [
  { slug: "cervejas", label: "Cervejas", on: "bg-sol" },
  { slug: "whisky", label: "Whisky", on: "bg-algodao" },
  { slug: "vodka", label: "Vodka", on: "bg-elefante" },
  { slug: "gin", label: "Gin", on: "bg-menta-100" },
  { slug: "drinks-prontos", label: "Drinks prontos", on: "bg-menta-100" },
  { slug: "rum", label: "Rum", on: "bg-sol-100" },
  { slug: "licores", label: "Aperitivos", on: "bg-algodao" },
  { slug: "energeticos", label: "Energéticos", on: "bg-elefante-100" },
  { slug: "sem-alcool", label: "Refrigerantes", on: "bg-nuvem" },
];

/** Prateleira com abas por categoria. */
export function CategoryShelf() {
  const [tab, setTab] = useState(TABS[0].slug);
  const { list, ws } = useProducts({ categorySlug: tab });
  return (
    <section className="mx-auto max-w-7xl px-5 pt-16" aria-labelledby="quartinho-h">
      <SectionTitle kicker="navegue pelas abas"><span id="quartinho-h">Escolha sua bebida</span></SectionTitle>
      <div role="tablist" aria-label="Categorias" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-4">
        {TABS.map((t) => (
          <button key={t.slug} role="tab" aria-selected={tab === t.slug} onClick={() => setTab(t.slug)}
            className={cn("min-h-12 shrink-0 rounded-full px-5 font-extrabold transition-colors", tab === t.slug ? cn(t.on, "text-tinta") : "bg-white text-tinta-soft hover:text-tinta")}>
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel"><ProductRow list={list} ws={ws} /></div>
      <Link href={`/categoria/${tab}/`} className="font-extrabold text-rosa hover:underline">Ver todos de {TABS.find((t) => t.slug === tab)?.label.toLowerCase()}</Link>
    </section>
  );
}

/** Produtos vendidos em caixa fechada (atacado). */
export function BoxShelf({ initial }: { initial?: Product[] }) {
  const { list, ws } = useProducts({ box: true }, initial);
  return (
    <section className="mx-auto max-w-7xl px-5 pt-16" aria-labelledby="caixa-h">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <SectionTitle kicker="caixa fechada sai mais barato"><span id="caixa-h">Para festa, bar e revenda</span></SectionTitle>
        <Link href="/produtos/?caixa=1" className="shrink-0 rounded-full border-2 border-tinta/15 px-5 py-2 font-extrabold hover:border-tinta">Ver todos</Link>
      </div>
      <ProductRow list={list} ws={ws} />
      <p className="max-w-2xl text-sm text-tinta-soft">Na página do produto, escolha <strong>Caixa</strong> para comprar a caixa fechada. Com cadastro de CNPJ aprovado, o preço de atacado aparece direto no site.</p>
    </section>
  );
}
