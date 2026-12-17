// Fabricantes (grupos) e marcas com que a loja trabalha. Fonte: scripts/catalogo_marcas.py -> marcas.json
// (no banco: tabelas manufacturers e brands, migration 20261217002100_marcas).
import MARCAS from "./marcas.json";

export type Manufacturer = { slug: string; name: string; channel: string };
export type Brand = { slug: string; name: string; manufacturer: Manufacturer };

export const MANUFACTURERS: Manufacturer[] = (MARCAS.fabricantes as [string, string, string][]).map(([slug, name, channel]) => ({ slug, name, channel }));
const makerBySlug = new Map(MANUFACTURERS.map((m) => [m.slug, m]));

export const BRANDS: Brand[] = (MARCAS.marcas as [string, string, string][]).map(([slug, name, maker]) => ({
  slug, name, manufacturer: makerBySlug.get(maker) ?? { slug: maker, name: maker, channel: "" },
}));
const brandBySlug = new Map(BRANDS.map((b) => [b.slug, b]));

export const brandBySlugOrNull = (slug: string | null | undefined) => (slug ? brandBySlug.get(slug) ?? null : null);
export const brandHref = (slug: string) => `/marca/${slug}/`;

/** Marcas de cada fabricante, na ordem da lista. */
export const brandsOf = (makerSlug: string) => BRANDS.filter((b) => b.manufacturer.slug === makerSlug);
