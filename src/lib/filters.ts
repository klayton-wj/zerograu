// Filtros da lista de produtos (fabricante, marca, volume, preço, caixa fechada e ordem). Tudo no navegador,
// sobre a lista que já veio do catálogo; os valores ficam na URL (?fab=&marca=&vol=&preco=&caixa=&ordem=).
import { hasBox, minPrice, type Product } from "./catalog";
import { BRANDS, MANUFACTURERS } from "./brands";

export type Range = { id: string; label: string; min: number; max: number };

/** Faixas de volume da embalagem, em ml. */
export const SIZE_RANGES: Range[] = [
  { id: "ate350", label: "Até 350 ml (lata e long neck)", min: 0, max: 360 },
  { id: "361a750", label: "361 a 750 ml", min: 361, max: 750 },
  { id: "751a1000", label: "751 ml a 1 L", min: 751, max: 1000 },
  { id: "acima1l", label: "Acima de 1 L", min: 1001, max: Infinity },
];

/** Faixas de preço pelo menor preço do produto (a unidade), em centavos. */
export const PRICE_RANGES: Range[] = [
  { id: "ate10", label: "Até R$ 10", min: 0, max: 1000 },
  { id: "10a50", label: "R$ 10 a 50", min: 1001, max: 5000 },
  { id: "50a100", label: "R$ 50 a 100", min: 5001, max: 10000 },
  { id: "100a200", label: "R$ 100 a 200", min: 10001, max: 20000 },
  { id: "acima200", label: "Acima de R$ 200", min: 20001, max: Infinity },
];

export const SORTS = [
  { id: "", label: "Mais relevantes" },
  { id: "menor-preco", label: "Menor preço" },
  { id: "maior-preco", label: "Maior preço" },
  { id: "nome", label: "Nome (A a Z)" },
] as const;

export type Filters = { makers: string[]; brands: string[]; sizes: string[]; prices: string[]; box: boolean; sort: string };
export const EMPTY_FILTERS: Filters = { makers: [], brands: [], sizes: [], prices: [], box: false, sort: "" };

/** Volume da embalagem em ml, lido de "350 ml", "1 L", "2 L" ou "998 ml". Sem volume (ex.: "saco 5 kg"): null. */
export function volumeMl(p: Pick<Product, "dimensions">): number | null {
  const m = (p.dimensions ?? "").toLowerCase().match(/(\d+(?:[.,]\d+)?)\s*(ml|l)\b/);
  if (!m) return null;
  const n = Number(m[1].replace(",", "."));
  return m[2] === "l" ? Math.round(n * 1000) : n;
}

const inAny = (value: number | null, ids: string[], ranges: Range[]) =>
  !ids.length || (value !== null && ranges.some((r) => ids.includes(r.id) && value >= r.min && value <= r.max));

export function applyFilters(list: Product[], f: Filters): Product[] {
  const out = list.filter((p) =>
    (!f.makers.length || f.makers.includes(p.brands?.manufacturers?.slug ?? "")) &&
    (!f.brands.length || f.brands.includes(p.brands?.slug ?? "")) &&
    inAny(volumeMl(p), f.sizes, SIZE_RANGES) &&
    inAny(minPrice(p), f.prices, PRICE_RANGES) &&
    (!f.box || hasBox(p)));
  switch (f.sort) {
    case "menor-preco": return out.sort((a, b) => minPrice(a) - minPrice(b));
    case "maior-preco": return out.sort((a, b) => minPrice(b) - minPrice(a));
    case "nome": return out.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    default: return out;
  }
}

/** Lê os filtros da URL. */
export function filtersFromParams(params: URLSearchParams): Filters {
  const list = (k: string) => (params.get(k) ?? "").split(",").filter(Boolean);
  return {
    makers: list("fab").filter((id) => MANUFACTURERS.some((m) => m.slug === id)),
    brands: list("marca").filter((id) => BRANDS.some((b) => b.slug === id)),
    sizes: list("vol").filter((id) => SIZE_RANGES.some((r) => r.id === id)),
    prices: list("preco").filter((id) => PRICE_RANGES.some((r) => r.id === id)),
    box: params.get("caixa") === "1",
    sort: SORTS.some((s) => s.id === params.get("ordem")) ? params.get("ordem")! : "",
  };
}

/** Escreve os filtros na URL, mantendo categoria e busca. */
export function filtersToQuery(base: URLSearchParams, f: Filters): string {
  const q = new URLSearchParams(base);
  const set = (k: string, v: string) => (v ? q.set(k, v) : q.delete(k));
  set("fab", f.makers.join(","));
  set("marca", f.brands.join(","));
  set("vol", f.sizes.join(","));
  set("preco", f.prices.join(","));
  set("caixa", f.box ? "1" : "");
  set("ordem", f.sort);
  const s = q.toString();
  return s ? `?${s}` : "";
}

export const activeCount = (f: Filters) => f.makers.length + f.brands.length + f.sizes.length + f.prices.length + (f.box ? 1 : 0);

/** Fabricantes e marcas que aparecem na lista (para o filtro só mostrar o que existe). */
export function brandOptions(list: Product[], makers: string[] = []) {
  const brandSlugs = new Set(list.map((p) => p.brands?.slug).filter(Boolean));
  const makerSlugs = new Set(list.map((p) => p.brands?.manufacturers?.slug).filter(Boolean));
  return {
    makers: MANUFACTURERS.filter((m) => makerSlugs.has(m.slug)),
    brands: BRANDS.filter((b) => brandSlugs.has(b.slug) && (!makers.length || makers.includes(b.manufacturer.slug))),
  };
}
