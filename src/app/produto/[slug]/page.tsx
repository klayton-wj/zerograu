import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StoreHeader } from "@/components/store/store-header";
import { StoreFooter, WhatsAppFloat } from "@/components/store/store-footer";
import { ProductDetail } from "@/components/store/product-detail";
import { buildProducts, SITE_URL } from "@/lib/catalog-build";
import Link from "next/link";
import { ProductCard } from "@/components/store/product-card";
import { imageUrl, minPrice } from "@/lib/catalog";
import { productAlt, productTitle, sectionHref } from "@/lib/seo";

/** Endereço completo de uma foto (o Google pede URL absoluta nos dados estruturados). */
const abs = (path: string | null) => (path && !/^https?:/.test(path) ? `${SITE_URL}${path.replace(process.env.NEXT_PUBLIC_BASE_PATH || "", "")}` : path);

// Página gerada no build para cada produto ativo (o Google lê o HTML pronto).
// Produto novo cadastrado depois do build abre pela página 404 inteligente até o próximo build.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await buildProducts()).map((p) => ({ slug: p.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await buildProducts()).find((x) => x.slug === slug);
  if (!p) return {};
  const title = `${(p.seo_title || productTitle(p)).replace(/\s*\|\s*Zero Grau( Bebidas)?$/, "")} | Zero Grau Bebidas`;
  const description = p.seo_description || (p.description ?? "").replace(/\s+/g, " ").slice(0, 155);
  const image = imageUrl(p.images[0]);
  return {
    title: { absolute: title },
    description,
    keywords: p.tags,
    alternates: { canonical: `${SITE_URL}/produto/${p.slug}/` },
    openGraph: { type: "website", title, description, url: `${SITE_URL}/produto/${p.slug}/`, images: image ? [{ url: abs(image)!, alt: productAlt(p) }] : [] },
    twitter: { card: "summary_large_image", title, description, images: image ? [abs(image)!] : [] },
  };
}

export default async function ProdutoSlugPage({ params }: Props) {
  const { slug } = await params;
  const all = await buildProducts();
  const p = all.find((x) => x.slug === slug);
  if (!p) notFound();
  // Produtos da mesma seção (links internos: ajudam o Google a achar e ligar as páginas)
  const related = all.filter((x) => x.id !== p.id && x.categories?.slug === p.categories?.slug).slice(0, 8).map((x) => ({ ...x, description: null }));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: productTitle(p),
    description: p.description,
    image: p.images.map((i) => abs(imageUrl(i))).filter(Boolean),
    sku: p.product_variants[0]?.sku,
    ...(p.reference ? { mpn: p.reference } : {}),
    ...(p.dimensions ? { additionalProperty: [{ "@type": "PropertyValue", name: "Volume", value: p.dimensions }] } : {}),
    brand: { "@type": "Brand", name: p.name.replace(/^(Cerveja|Whisky|Whiskey|Bourbon|Vodka|Gin|Cachaça|Rum|Tequila|Conhaque( de Alcatrão)?|Aperitivo|Vermute|Licor|Energético|Refrigerante|Vinho|Espumante)\s+/i, "").split(" ").slice(0, 2).join(" ") },
    category: p.categories?.name,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "BRL",
      lowPrice: (minPrice(p) / 100).toFixed(2),
      highPrice: (Math.max(...p.product_variants.map((v) => v.retail_price_cents)) / 100).toFixed(2),
      offerCount: p.product_variants.length,
      availability: "https://schema.org/InStock",
      itemCondition: "https://schema.org/NewCondition",
      url: `${SITE_URL}/produto/${p.slug}/`,
      seller: { "@type": "Organization", name: "Zero Grau Bebidas" },
    },
  };
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Início", item: `${SITE_URL}/` },
      ...(p.categories ? [{ "@type": "ListItem", position: 2, name: p.categories.name, item: `${SITE_URL}/categoria/${p.categories.slug}/` }] : []),
      { "@type": "ListItem", position: p.categories ? 3 : 2, name: p.name, item: `${SITE_URL}/produto/${p.slug}/` },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      <StoreHeader />
      <ProductDetail slug={p.slug} initial={p} />
      {related.length > 0 && p.categories && (
        <section className="mx-auto max-w-7xl px-5 pb-16" aria-labelledby="parecidas-h">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h2 id="parecidas-h" className="text-3xl">Mais {p.categories.name.toLowerCase()}</h2>
            <Link href={sectionHref(p.categories.slug)} className="font-extrabold text-rosa hover:underline">Ver todas</Link>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">
            {related.map((r, i) => <ProductCard key={r.id} product={r} seed={i} />)}
          </div>
        </section>
      )}
      <StoreFooter />
      <WhatsAppFloat />
    </>
  );
}
