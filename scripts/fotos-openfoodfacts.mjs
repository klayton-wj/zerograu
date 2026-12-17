// Procura no Open Food Facts (banco aberto, fotos com licença CC BY-SA) uma foto para cada produto de
// data/sem-foto.json e baixa a melhor candidata para data/off/<slug>.webp, para REVISÃO (não vai direto ao site).
// Grava data/off/candidatos.json com nome, marca, volume, código de barras e link de cada candidato (crédito).
// Limite do OFF: 10 buscas por minuto. Roda no GitHub Actions (workflow fotos-off).
import { readFile, writeFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

const UA = "ZeroGrauCatalogBot/1.0 (github.com/klayton-wj/zerograu)";
const list = JSON.parse(await readFile("data/sem-foto.json", "utf8"));
await mkdir("data/off", { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const STOP = new Set("cerveja whisky whiskey bourbon vodka gin licor aperitivo energetico refrigerante suco agua lata latao long neck garrafa litrao de do da com e ml l lt unidade pilsen".split(" "));
const toks = (s) => new Set(fold(s).replace(/\d+(?:[.,]\d+)?\s*(ml|l|cl|lt)\b/g, " ").match(/[a-z0-9]+/g)?.filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w))) ?? []);
const ml = (s) => {
  const m = fold(s).match(/(\d+(?:[.,]\d+)?)\s*(ml|cl|l|lt|litros?)\b/);
  if (!m) return null; const n = parseFloat(m[1].replace(",", "."));
  return Math.round(m[2] === "ml" ? n : m[2] === "cl" ? n * 10 : n * 1000);
};
const jac = (a, b) => { const i = [...a].filter((x) => b.has(x)).length; return i / (a.size + b.size - i || 1); };

const out = {};
for (const [i, p] of list.entries()) {
  const q = `${p.brand && !fold(p.name).includes(fold(p.brand)) ? p.brand + " " : ""}${p.name}`.replace(/\b(Cerveja|Refrigerante|Energético|Whisky|Whiskey|Vodka|Gin|Licor|Aperitivo|Bourbon)\b/gi, "").trim();
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=24&fields=code,product_name,brands,quantity,image_front_url,countries_tags`;
  let data = null;
  for (let t = 0; t < 3 && !data; t++) {
    try { const r = await fetch(url, { headers: { "user-agent": UA } }); if (r.ok) data = await r.json(); else await sleep(15000); } catch { await sleep(8000); }
  }
  const want = toks(p.name), wantMl = ml(p.vol || p.name);
  const cands = (data?.products ?? []).filter((c) => c.image_front_url).map((c) => {
    const name = `${c.brands ?? ""} ${c.product_name ?? ""}`; const cm = ml(c.quantity ?? "") ?? ml(c.product_name ?? "");
    let score = jac(want, toks(name));
    if (wantMl && cm && cm !== wantMl) score *= 0.3; // volume diferente: outra embalagem
    if ((c.countries_tags ?? []).includes("en:brazil")) score += 0.05;
    return { score: +score.toFixed(3), code: c.code, name: c.product_name, brands: c.brands, quantity: c.quantity, image: c.image_front_url,
      link: `https://world.openfoodfacts.org/product/${c.code}` };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
  out[p.slug] = { query: q, product: `${p.name} ${p.vol}`, candidates: cands };
  const best = cands[0];
  if (best && best.score >= 0.45) {
    try {
      const r = await fetch(best.image, { headers: { "user-agent": UA } });
      const buf = Buffer.from(await r.arrayBuffer());
      await sharp(buf).rotate().resize({ width: 600, height: 600, fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" }).webp({ quality: 80 }).toFile(`data/off/${p.slug}.webp`);
      out[p.slug].saved = true;
    } catch (e) { out[p.slug].error = String(e?.message ?? e); }
  }
  console.log(`${i + 1}/${list.length} ${p.slug}: ${best ? best.score + " " + best.name : "nada"}`);
  await sleep(6500);
}
await writeFile("data/off/candidatos.json", JSON.stringify(out, null, 1));
console.log("salvas:", Object.values(out).filter((x) => x.saved).length, "de", list.length);
