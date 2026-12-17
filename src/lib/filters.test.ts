import { describe, expect, test } from "vitest";
import { applyFilters, brandOptions, EMPTY_FILTERS, filtersFromParams, filtersToQuery, volumeMl } from "./filters";
import type { Product } from "./catalog";

const make = (id: string, vol: string | null, price: number, box = false, brand?: [string, string]): Product => ({
  id, name: id, slug: id, description: null, images: [], is_customizable: false, customization_schema: [], production_days: 0,
  sold_retail: true, featured: false, category_id: null, dimensions: vol,
  brands: brand ? { slug: brand[0], name: brand[0], manufacturers: { slug: brand[1], name: brand[1] } } : null,
  product_variants: [
    { id: id + "-u", sku: id, name: "Unidade", attributes: { embalagem: "Unidade" }, retail_price_cents: price, compare_at_price_cents: null, active: true, sort_order: 0 },
    ...(box ? [{ id: id + "-c", sku: id + "-CX", name: "Caixa com 12", attributes: { embalagem: "Caixa", quantidade: "12" }, retail_price_cents: price * 11, compare_at_price_cents: null, active: true, sort_order: 1 }] : []),
  ],
});
const list = [make("lata", "350 ml", 599, true, ["heineken", "heineken"]), make("whisky", "1 L", 10790, false, ["johnnie-walker", "diageo"]),
  make("gin", "750 ml", 13890, false, ["tanqueray", "diageo"]), make("kit", "unidade", 1199)];

describe("filtros de bebidas", () => {
  test("lê o volume em ml", () => {
    expect(volumeMl({ dimensions: "350 ml" })).toBe(350);
    expect(volumeMl({ dimensions: "1 L" })).toBe(1000);
    expect(volumeMl({ dimensions: "998 ml" })).toBe(998);
    expect(volumeMl({ dimensions: "saco 5 kg" })).toBeNull();
  });
  test("filtra por volume e preço", () => {
    expect(applyFilters(list, { ...EMPTY_FILTERS, sizes: ["ate350"] }).map((p) => p.id)).toEqual(["lata"]);
    expect(applyFilters(list, { ...EMPTY_FILTERS, prices: ["100a200"] }).map((p) => p.id)).toEqual(["whisky", "gin"]);
  });
  test("mostra só os vendidos em caixa fechada", () => {
    expect(applyFilters(list, { ...EMPTY_FILTERS, box: true }).map((p) => p.id)).toEqual(["lata"]);
  });
  test("ordena por preço", () => {
    expect(applyFilters(list, { ...EMPTY_FILTERS, sort: "maior-preco" })[0].id).toBe("gin");
  });
  test("ida e volta pela URL", () => {
    const base = new URLSearchParams("categoria=cervejas");
    const f = { ...EMPTY_FILTERS, makers: ["diageo"], brands: ["tanqueray"], sizes: ["ate350"], box: true, sort: "menor-preco" };
    const q = filtersToQuery(base, f);
    expect(q).toBe("?categoria=cervejas&fab=diageo&marca=tanqueray&vol=ate350&caixa=1&ordem=menor-preco");
    expect(filtersFromParams(new URLSearchParams(q))).toEqual(f);
  });
  test("ignora marca ou fabricante que não existe na URL", () => {
    expect(filtersFromParams(new URLSearchParams("fab=nada&marca=inventada,heineken"))).toMatchObject({ makers: [], brands: ["heineken"] });
  });
  test("filtra por fabricante e por marca", () => {
    expect(applyFilters(list, { ...EMPTY_FILTERS, makers: ["diageo"] }).map((p) => p.id)).toEqual(["whisky", "gin"]);
    expect(applyFilters(list, { ...EMPTY_FILTERS, brands: ["tanqueray", "heineken"] }).map((p) => p.id)).toEqual(["lata", "gin"]);
  });
  test("opções do filtro só trazem o que está na lista", () => {
    const o = brandOptions(list);
    expect(o.makers.map((m) => m.slug)).toEqual(["heineken", "diageo"]);
    expect(brandOptions(list, ["diageo"]).brands.map((b) => b.slug)).toEqual(["johnnie-walker", "tanqueray"]);
  });
});
