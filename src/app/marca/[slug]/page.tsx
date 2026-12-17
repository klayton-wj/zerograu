import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { StoreHeader } from "@/components/store/store-header";
import { StoreFooter, WhatsAppFloat } from "@/components/store/store-footer";
import { CatalogView } from "@/components/store/catalog-view";
import { StaticGrid } from "@/components/store/static-grid";
import { buildProducts, SITE_URL } from "@/lib/catalog-build";
import { imageUrl, minPrice } from "@/lib/catalog";
import { BRANDS, brandHref, brandBySlugOrNull, brandsOf } from "@/lib/brands";
import { brandSeo, productTitle, sectionHref } from "@/lib/seo";

// Uma página para cada marca (/marca/heineken/): título, texto e todos os produtos dela no HTML gerado no build,
// para o Google achar buscas como "Heineken atacado São Paulo". Os filtros funcionam por cima, no navegador.
export const dynamicParams = false;
export async function generateStaticParams() {
  const withProducts = new Set((await buildProducts()).map((p) => p.brands?.slug).filter(Boolean));
  return BRANDS.filter((b) => withProducts.has(b.slug)).map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string) {
  const brand = brandBySlugOrNull(slug);
  if (!brand) return null;
  // Na lista não precisa do texto longo de cada produto (deixa a página leve)
  const products = (await buildProducts()).filter((p) => p.brands?.slug === slug).map((p) => ({ ...p, description: null, seo_description: null }));
  const sections = [...new Map(products.map((p) => [p.categories?.slug, p.categories])).values()].filter((c): c is { name: string; slug: string } => !!c);
  return { brand, products, sections, seo: brandSeo(brand, sections.map((s) => s.name)) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await load((await params).slug);
  if (!data) return {};
  const url = `${SITE_URL}${brandHref(data.brand.slug)}`;
  const image = imageUrl(data.products.find((p) => p.images[0])?.images[0]);
  return {
    title: data.seo.title,
    description: data.seo.description,
    alternates: { canonical: url },
    openGraph: { type: "website", title: `${data.seo.title} | Zero Grau`, description: data.seo.description, url, images: image ? [{ url: image }] : [] },
  };
}

export default async function MarcaPage({ params }: Props) {
  const data = await load((await params).slug);
  if (!data) notFound();
  const { brand, products, sections, seo } = data;
  const url = `${SITE_URL}${brandHref(brand.slug)}`;
  const abs = (path: string | null) => (path && !/^https?:/.test(path) ? `${SITE_URL}${path.replace(process.env.NEXT_PUBLIC_BASE_PATH || "", "")}` : path);
  const all = await buildProducts();
  const siblings = brandsOf(brand.manufacturer.slug).filter((b) => b.slug !== brand.slug && all.some((p) => p.brands?.slug === b.slug));
  const cheapest = products.length ? Math.min(...products.map(minPrice)) : 0;

  const jsonLd = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage", name: seo.title, description: seo.description, url,
      about: { "@type": "Brand", name: brand.name },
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
        { "@type": "ListItem", position: 2, name: "Marcas", item: `${SITE_URL}/#marcas` },
        { "@type": "ListItem", position: 3, name: brand.name, item: url },
      ],
    },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StoreHeader />
      <main className="mx-auto max-w-7xl px-5 py-10">
        <nav aria-label="Você está em" className="text-sm text-tinta-soft">
          <Link href="/" className="hover:underline">Início</Link> / <Link href="/#marcas" className="hover:underline">Marcas</Link> / {brand.name}
        </nav>
        <h1 className="mt-2 text-4xl sm:text-5xl">{brand.name}</h1>
        <p className="mt-3 max-w-3xl text-lg text-tinta-soft">
          {seo.intro} {products.length} {products.length === 1 ? "produto" : "produtos"}{cheapest ? `, a partir de ${(cheapest / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}` : ""}.
        </p>
        {sections.length > 1 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Seções desta marca">
            {sections.map((s) => (
              <li key={s.slug}><Link href={sectionHref(s.slug)} className="inline-flex min-h-10 items-center rounded-full bg-white px-4 text-sm font-bold hover:bg-elefante-100">{s.name}</Link></li>
            ))}
          </ul>
        )}
        <Suspense fallback={<StaticGrid products={products} />}>
          <CatalogView basePath={brandHref(brand.slug)} brandSlug={brand.slug} initial={products} />
        </Suspense>
        <section className="mt-16 max-w-3xl" aria-labelledby="sobre-h">
          <h2 id="sobre-h" className="text-3xl">Sobre {brand.name} na Zero Grau</h2>
          {seo.about.map((t) => <p key={t.slice(0, 20)} className="mt-3 leading-relaxed text-tinta-soft">{t}</p>)}
          {siblings.length > 0 && (
            <p className="mt-3 leading-relaxed text-tinta-soft">
              Outras marcas da {brand.manufacturer.name}:{" "}
              {siblings.map((b, i) => (
                <span key={b.slug}>{i > 0 && (i === siblings.length - 1 ? " e " : ", ")}<Link href={brandHref(b.slug)} className="font-bold text-elefante-600 hover:underline">{b.name}</Link></span>
              ))}.
            </p>
          )}
          <p className="mt-3 font-bold text-tinta">Venda proibida para menores de 18 anos. Beba com moderação.</p>
        </section>
      </main>
      <StoreFooter />
      <WhatsAppFloat />
    </>
  );
}
