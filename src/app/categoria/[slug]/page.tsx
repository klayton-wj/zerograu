import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StoreHeader } from "@/components/store/store-header";
import { StoreFooter, WhatsAppFloat } from "@/components/store/store-footer";
import { CatalogView } from "@/components/store/catalog-view";
import { StaticGrid } from "@/components/store/static-grid";
import { brandOptions } from "@/lib/filters";

import { buildProducts, SITE_URL } from "@/lib/catalog-build";
import { DEMO_CATEGORIES, imageUrl, minPrice } from "@/lib/catalog";
import { productTitle, SECTION_SEO, sectionHref } from "@/lib/seo";

/** Quantos produtos vão no HTML da seção (o resto carrega na página): 900 vinhos no HTML deixavam a página com 8 MB. */
const FIRST = 48;

// Uma página de verdade para cada seção (/categoria/cervejas/): título, texto e todos os produtos
// no HTML gerado no build, para o Google encontrar e indexar. Os filtros funcionam por cima, no navegador.
export const dynamicParams = false;
export function generateStaticParams() {
  return DEMO_CATEGORIES.map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const seo = SECTION_SEO[slug];
  const cat = DEMO_CATEGORIES.find((c) => c.slug === slug);
  if (!seo || !cat) return {};
  const url = `${SITE_URL}${sectionHref(slug)}`;
  const first = (await buildProducts()).find((p) => p.categories?.slug === slug && p.images[0]);
  const image = imageUrl(first?.images[0]);
  return {
    title: seo.title,
    description: seo.description,
    alternates: { canonical: url },
    openGraph: { type: "website", title: `${seo.title} | Zero Grau`, description: seo.description, url, images: image ? [{ url: image }] : [] },
  };
}

export default async function CategoriaPage({ params }: Props) {
  const { slug } = await params;
  const seo = SECTION_SEO[slug];
  const cat = DEMO_CATEGORIES.find((c) => c.slug === slug);
  if (!seo || !cat) notFound();
  // Na lista não precisa do texto longo de cada produto (deixa a página leve)
  const products = (await buildProducts()).filter((p) => p.categories?.slug === slug).map((p) => ({ ...p, description: null, seo_description: null }));
  const url = `${SITE_URL}${sectionHref(slug)}`;
  const abs = (path: string | null) => (path && !/^https?:/.test(path) ? `${SITE_URL}${path.replace(process.env.NEXT_PUBLIC_BASE_PATH || "", "")}` : path);

  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage", name: seo.title, description: seo.description, url,
      mainEntity: {
        "@type": "ItemList", numberOfItems: products.length,
        itemListElement: products.slice(0, 100).map((p, i) => ({
          "@type": "ListItem", position: i + 1, url: `${SITE_URL}/produto/${p.slug}/`, name: productTitle(p),
          image: abs(imageUrl(p.images[0])) ?? undefined,
        })),
      },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: cat.name, item: url },
      ],
    },
  ];
  const cheapest = products.length ? Math.min(...products.map(minPrice)) : 0;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StoreHeader />
      <main className="mx-auto max-w-7xl px-5 py-10">
        <nav aria-label="Você está em" className="text-sm text-tinta-soft"><Link href="/" className="hover:underline">Início</Link> / {cat.name}</nav>
        <h1 className="mt-2 text-4xl sm:text-5xl">{seo.title}</h1>
        <p className="mt-3 max-w-3xl text-lg text-tinta-soft">
          {seo.intro} {products.length} {products.length === 1 ? "produto" : "produtos"}{cheapest ? `, a partir de ${(cheapest / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}` : ""}.
        </p>
        <Suspense fallback={<StaticGrid products={products.slice(0, FIRST)} total={products.length} />}>
          <CatalogView basePath={sectionHref(slug)} categorySlug={slug} initial={products.slice(0, FIRST)} brandChoices={brandOptions(products)} />
        </Suspense>
        <section className="mt-16 max-w-3xl" aria-labelledby="sobre-h">
          <h2 id="sobre-h" className="text-3xl">Sobre {cat.name.toLowerCase()} na Zero Grau</h2>
          {seo.about.map((t) => <p key={t.slice(0, 20)} className="mt-3 leading-relaxed text-tinta-soft">{t}</p>)}
          <p className="mt-3 font-bold text-tinta">Venda proibida para menores de 18 anos. Beba com moderação.</p>
        </section>
      </main>
      <StoreFooter />
      <WhatsAppFloat />
    </>
  );
}
