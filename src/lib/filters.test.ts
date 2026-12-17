import { describe, expect, test } from "vitest";
import { applyFilters, EMPTY_FILTERS, filtersFromParams, filtersToQuery, volumeMl } from "./filters";
import type { Product } from "./catalog";

const make = (id: string, vol: string | null, price: number, box = false): Product => ({
  id, name: id, slug: id, description: null, images: [], is_customizable: false, customization_schema: [], production_days: 0,
  sold_retail: true, featured: false, category_id: null, dimensions: vol,
  product_variants: [
    { id: id + "-u", sku: id, name: "Unidade", attributes: { embalagem: "Unidade" }, retail_price_cents: price, compare_at_price_cents: null, active: true, sort_order: 0 },
    ...(box ? [{ id: id + "-c", sku: id + "-CX", name: "Caixa com 12", attributes: { embalagem: "Caixa", quantidade: "12" }, retail_price_cents: price * 11, compare_at_price_cents: null, active: true, sort_order: 1 }] : []),
  ],
});
const list = [make("lata", "350 ml", 599, true), make("whisky", "1 L", 10790), make("gin", "750 ml", 13890), make("gelo", "saco 5 kg", 1199)];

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
    const q = filtersToQuery(base, { sizes: ["ate350"], prices: [], box: true, sort: "menor-preco" });
    expect(q).toBe("?categoria=cervejas&vol=ate350&caixa=1&ordem=menor-preco");
    expect(filtersFromParams(new URLSearchParams(q))).toEqual({ sizes: ["ate350"], prices: [], box: true, sort: "menor-preco" });
  });
});
