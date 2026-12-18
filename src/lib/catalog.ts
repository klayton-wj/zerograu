// Leitura do catálogo público (RLS deixa anon ver só o que está ativo).
import CATALOGO from "./catalogo-demo.json";
import SECOES from "./secoes.json";
import { getSupabase, isSupabaseConfigured } from "./supabase/client";
import { brandBySlugOrNull } from "./brands";
import { chunk, fetchAll } from "./supabase/fetch-all";

export type Category = { id: string; name: string; slug: string; image_url: string | null; sort_order: number };
export type Variant = {
  id: string; sku: string; name: string; attributes: Record<string, string>;
  retail_price_cents: number; compare_at_price_cents: number | null; active: boolean; sort_order: number;
};
export type CustomField = { key: string; label: string; type: "text" | "select" | "date"; required?: boolean; max_length?: number; options?: string[] };
export type Product = {
  id: string; name: string; slug: string; description: string | null; images: string[];
  is_customizable: boolean; customization_schema: CustomField[]; production_days: number;
  sold_retail: boolean; featured: boolean; category_id: string | null;
  cutout_url?: string | null; // foto recortada (fundo transparente) para o efeito flutuante
  seo_title?: string | null; seo_description?: string | null; tags?: string[]; reference?: string | null; dimensions?: string | null;
  categories?: { name: string; slug: string } | null;
  /** Marca e fabricante (tabelas brands/manufacturers). */
  brands?: { slug: string; name: string; manufacturers: { slug: string; name: string } | null } | null;
  product_variants: Variant[];
};
export type Banner = {
  id: string; title: string; subtitle: string | null; cta_label: string | null; cta_href: string | null;
  image_url: string | null; image_mobile_url: string | null; text_side: "left" | "right" | "center"; dark_text: boolean;
  side_image_url?: string | null; theme?: "azul" | "rosa" | "linho" | "branco";
};

const PRODUCT_SELECT =
  "id, name, slug, description, images, is_customizable, customization_schema, production_days, sold_retail, featured, category_id, cutout_url, seo_title, seo_description, tags, reference, dimensions, categories(name, slug), brands(slug, name, manufacturers(slug, name)), product_variants(id, sku, name, attributes, retail_price_cents, compare_at_price_cents, active, sort_order)";

/** Caminho no bucket "produtos" ou link completo -> URL pública. */
export function imageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  if (path.startsWith("/")) return `${process.env.NEXT_PUBLIC_BASE_PATH || ""}${path}`; // arquivo do próprio site (public/)
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/produtos/${path.replace(/^\/+/, "")}`;
}

export const productHref = (slug: string) => `/produto/${slug}/`;

export const minPrice = (p: Product) => {
  const prices = p.product_variants.filter((v) => v.active).map((v) => v.retail_price_cents);
  return prices.length ? Math.min(...prices) : 0;
};

// ---- Catálogo de reserva (DEMONSTRAÇÃO, gerado por scripts/montar-demo.py) ----
// Usado quando o Supabase não responde, para o site nunca abrir vazio. Preços de referência, ilustrações no lugar de fotos.
/** Seções da loja. */
export const DEMO_CATEGORIES: Category[] = (SECOES as [string, string, number][]).map(([slug, name, sort_order]) =>
  ({ id: `c-${slug}`, name, slug, image_url: null, sort_order }));
/** Endereços curtos ou antigos que caem numa seção. */
export const CATEGORY_ALIASES: Record<string, string> = {
  cerveja: "cervejas", whiskies: "whisky", energetico: "energeticos", licor: "licores", aperitivos: "licores",
  destilados: "rum", refrigerantes: "sem-alcool", refrigerante: "sem-alcool", agua: "sem-alcool", drinks: "drinks-prontos",
  vinho: "vinhos", espumante: "espumantes", champagne: "espumantes", tequila: "outros-destilados", conhaque: "outros-destilados",
  saque: "outros-destilados", gelo: "gelo-carvao", carvao: "gelo-carvao", petiscos: "gourmet", kits: "combos",
};
const v = (id: string, name: string, price: number, compare: number | null = null): Variant => ({ id, sku: id, name, attributes: {}, retail_price_cents: price, compare_at_price_cents: compare, active: true, sort_order: 0 });
const catOf = new Map(DEMO_CATEGORIES.map((c) => [c.slug, c]));
/** Linha compacta: [slug, nome, volume, seção, preço unidade, qtd da caixa (0 = sem caixa), preço da caixa, destaque, marca,
 *  "w" = tem foto real em /produtos/<slug>.webp (senão é a ilustração .svg)]. */
type Row = [string, string, string, string, number, number, number, number, string, string];
export const DEMO_PRODUCTS: Product[] = (CATALOGO as Row[]).map(([slug, name, vol, cat, price, boxQty, boxPrice, featured, brandSlug, foto], i) => {
  const sku = `ZG-${slug}`.toUpperCase();
  const c = catOf.get(cat) ?? DEMO_CATEGORIES[0];
  const b = brandBySlugOrNull(brandSlug);
  return {
    brands: b ? { slug: b.slug, name: b.name, manufacturers: { slug: b.manufacturer.slug, name: b.manufacturer.name } } : null,
    id: `p${i + 1}`, name, slug, reference: null, dimensions: vol || null,
    description: null, images: [`/produtos/${slug}.${foto ? "webp" : "svg"}`], is_customizable: false, customization_schema: [], production_days: 0,
    sold_retail: true, featured: featured === 1, category_id: c.id, categories: { name: c.name, slug: c.slug },
    product_variants: [
      { ...v(sku, cat === "combos" ? "Combo" : "Unidade", price), attributes: { embalagem: "Unidade" } as Record<string, string> },
      ...(boxQty ? [{ ...v(`${sku}-CX${boxQty}`, `Caixa com ${boxQty}`, boxPrice), attributes: { embalagem: "Caixa", quantidade: String(boxQty) } as Record<string, string>, sort_order: 1 }] : []),
    ],
  };
});
/** Compara textos sem acento e sem maiúsculas (busca da loja). */
export const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const B = (id: string, title: string, subtitle: string, cta_label: string, cta_href: string, side: string, theme: Banner["theme"]): Banner =>
  ({ id, title, subtitle, cta_label, cta_href, image_url: null, image_mobile_url: null, text_side: "left", dark_text: true, side_image_url: DEMO_PRODUCTS.find((p) => p.slug === side)?.images[0] ?? `/produtos/${side}.svg`, theme });
export const DEMO_BANNERS: Banner[] = [
  B("b1", "As marcas que você procura", "Ambev, Heineken, Petrópolis, Diageo, Pernod Ricard, Bacardi, Brown-Forman, Campari e Coca-Cola. Entrega em São Paulo em 1 a 3 dias úteis.", "Ver cardápio", "/produtos/", "johnnie-walker-red-label-1l", "azul"),
  B("b2", "Caixa fechada sai mais barato", "Para festa, bar e revenda: escolha a caixa na página do produto. CNPJ tem preço de atacado.", "Comprar no atacado", "/revenda/", "corona-long-neck-330", "linho"),
  B("b3", "Kits e presentes", "Kits com taça, copo e balde para presentear, com preço fechado.", "Ver kits", "/categoria/combos/", "tanqueray-750", "rosa"),
];

export async function fetchCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured) return DEMO_CATEGORIES;
  const { data, error } = await getSupabase().from("categories").select("id, name, slug, image_url, sort_order").eq("active", true).order("sort_order");
  if (error || !data?.length) return DEMO_CATEGORIES;
  return data as Category[];
}

export async function fetchBanners(): Promise<Banner[]> {
  if (!isSupabaseConfigured) return DEMO_BANNERS;
  const { data, error } = await getSupabase().from("banners").select("*").order("sort_order");
  if (error || !data?.length) return DEMO_BANNERS; // sem a migration 0005 ainda: usa os padrões
  return data as Banner[];
}

/** Texto usado na busca: nome, volume, seção, marca e fabricante. */
export const searchText = (p: Product) =>
  `${p.name} ${p.dimensions ?? ""} ${p.categories?.name ?? ""} ${p.brands?.name ?? ""} ${p.brands?.manufacturers?.name ?? ""}`;

/** O produto também é vendido em caixa fechada? */
export const hasBox = (p: Product) => p.product_variants.some((v) => v.active && v.attributes?.embalagem === "Caixa");

export async function fetchProducts(opts: { featured?: boolean; categorySlug?: string; brandSlug?: string; q?: string; box?: boolean } = {}): Promise<Product[]> {
  const filterDemo = (list: Product[]) =>
    list.filter((p) =>
      (!opts.featured || p.featured) &&
      (!opts.box || hasBox(p)) &&
      (!opts.categorySlug || p.categories?.slug === opts.categorySlug) &&
      (!opts.brandSlug || p.brands?.slug === opts.brandSlug) &&
      (!opts.q || fold(searchText(p)).includes(fold(opts.q))));
  if (!isSupabaseConfigured) return filterDemo(DEMO_PRODUCTS);
  // Seção e marca filtradas no banco (join !inner), para não baixar o catálogo inteiro.
  let select = PRODUCT_SELECT;
  if (opts.categorySlug) select = select.replace("categories(", "categories!inner(");
  if (opts.brandSlug) select = select.replace("brands(", "brands!inner(");
  const { data, error } = await fetchAll<Product>((from, to) => {
    let query = getSupabase().from("products").select(select).eq("active", true);
    if (opts.featured) query = query.eq("featured", true);
    if (opts.q) query = query.ilike("name", `%${opts.q}%`);
    if (opts.categorySlug) query = query.eq("categories.slug", opts.categorySlug);
    if (opts.brandSlug) query = query.eq("brands.slug", opts.brandSlug);
    return query.order("featured", { ascending: false }).order("name").order("id").range(from, to) as unknown as PromiseLike<{ data: Product[] | null; error: { message: string } | null }>;
  });
  if (error && !data.length) return filterDemo(DEMO_PRODUCTS);
  let list = data;
  if (opts.categorySlug) list = list.filter((p) => p.categories?.slug === opts.categorySlug);
  if (opts.brandSlug) list = list.filter((p) => p.brands?.slug === opts.brandSlug);
  if (opts.box) list = list.filter(hasBox);
  return list.map((p) => ({ ...p, product_variants: [...p.product_variants].sort((a, b) => a.sort_order - b.sort_order) }));
}

export async function fetchProduct(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured) {
    const p = DEMO_PRODUCTS.find((x) => x.slug === slug);
    return p ? (await import("./describe")).withDescription(p) : null;
  }
  const { data } = await getSupabase().from("products").select(PRODUCT_SELECT).eq("slug", slug).eq("active", true).maybeSingle();
  if (!data) return null;
  const p = data as unknown as Product;
  return { ...p, product_variants: p.product_variants.filter((x) => x.active).sort((a, b) => a.sort_order - b.sort_order) };
}

/** Preços de atacado: o RLS só devolve linhas para revendedor aprovado. */
export async function fetchWholesalePrices(variantIds: string[]): Promise<Record<string, number>> {
  if (!isSupabaseConfigured || !variantIds.length) return {};
  // Em pedaços: centenas de ids num só filtro estouram o tamanho do endereço da requisição.
  const parts = await Promise.all(chunk(variantIds, 150).map((ids) =>
    getSupabase().from("wholesale_prices").select("variant_id, unit_price_cents").eq("min_qty", 1).in("variant_id", ids)));
  return Object.fromEntries(parts.flatMap(({ data }) => (data ?? []) as { variant_id: string; unit_price_cents: number }[]).map((r) => [r.variant_id, r.unit_price_cents]));
}
