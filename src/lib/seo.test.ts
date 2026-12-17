import { describe, expect, test } from "vitest";
import { brandSeo, productAlt, productTitle, SECTION_SEO } from "./seo";
import { BRANDS } from "./brands";
import SECOES from "./secoes.json";

describe("SEO", () => {
  test("título junta nome e volume sem repetir", () => {
    expect(productTitle({ name: "Whisky Johnnie Walker Red Label", dimensions: "1 L" })).toBe("Whisky Johnnie Walker Red Label 1 L");
    expect(productTitle({ name: "Combo Churrasco", dimensions: "12 latas e 1 Guaraná" })).toBe("Combo Churrasco");
    expect(productTitle({ name: "Heineken 350 ml", dimensions: "350 ml" })).toBe("Heineken 350 ml");
    expect(productTitle({ name: "x".repeat(80), dimensions: null }).length).toBeLessThanOrEqual(60);
  });
  test("alt descreve o produto", () => {
    expect(productAlt({ name: "Vodka Smirnoff", dimensions: "998 ml" })).toBe("Vodka Smirnoff, 998 ml");
  });
  test("toda seção tem textos de SEO", () => {
    for (const [slug] of SECOES as [string, string, number][]) {
      const s = SECTION_SEO[slug];
      expect(s, slug).toBeDefined();
      expect(s.description.length).toBeLessThanOrEqual(160);
      expect(s.about.length).toBeGreaterThan(0);
    }
  });
  test("página de marca tem título e descrição no tamanho certo", () => {
    for (const b of BRANDS) {
      const s = brandSeo(b, ["Cervejas", "Drinks prontos", "Refrigerantes, águas e sucos"]);
      expect(s.title).toContain(b.name);
      expect(s.description.length, b.slug).toBeLessThanOrEqual(160);
    }
    expect(brandSeo(BRANDS[0], ["Cervejas", "Energéticos"]).description).toContain("cervejas e energéticos");
  });
});
