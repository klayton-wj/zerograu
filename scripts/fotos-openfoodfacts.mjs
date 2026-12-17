// Procura no Open Food Facts (banco aberto, fotos com licença CC BY-SA) uma foto para cada produto de
// data/sem-foto.json. Busca por MARCA (todos os produtos da marca de uma vez) e escolhe aqui o mais parecido, com o
// mesmo volume. Baixa a melhor candidata para data/off/<slug>.webp, para REVISÃO (nada vai direto ao site), e grava
// data/off/candidatos.json com nome, volume, código de barras e link (crédito). Limite do OFF: 10 buscas por minuto.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import sharp from "sharp";

const UA = "ZeroGrauCatalogBot/1.0 (github.com/klayton-wj/zerograu)";
const list = JSON.parse(await readFile("data/sem-foto.json", "utf8"));
await mkdir("data/off", { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const fold = (s) => String(s ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const STOP = new Set("cerveja whisky whiskey bourbon vodka gin licor aperitivo energetico energy drink refrigerante suco agua lata latao long neck garrafa litrao de do da com e ml l lt unidade pilsen premium".split(" "));
const ZERO = /\b0[.,]0|zero|sem alcool|sem acucar|sugar ?free|diet/;
const toks = (s) => new Set(fold(s).replace(/\d+(?:[.,]\d+)?\s*(ml|l|cl|lt)\b/g, " ").match(/[a-z0-9]+/g)?.filter((w) => !STOP.has(w) && (w.length > 1 || /\d/.test(w))) ?? []);
const ml = (s) => {
  const m = fold(s).match(/(\d+(?:[.,]\d+)?)\s*(ml|cl|l|lt|litros?)\b/);
  if (!m) return null; const n = parseFloat(m[1].replace(",", "."));
  return Math.round(m[2] === "ml" ? n : m[2] === "cl" ? n * 10 : n * 1000);
};
const jac = (a, b) => { const i = [...a].filter((x) => b.has(x)).length; return i / (a.size + b.size - i || 1); };

async function getJson(url) {
  for (let t = 0; t < 3; t++) {
    try { const r = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(40000) }); if (r.ok) return await r.json(); await sleep(15000); }
    catch { await sleep(8000); }
  }
  return null;
}
// Mesma foto em outros endereços do OFF (o principal às vezes não responde)
function mirrors(u) {
  const m = u.match(/\/images\/products\/(.+)$/);
  return m ? [u, `https://static.openfoodfacts.org/images/products/${m[1]}`, `https://openfoodfacts-images.s3.eu-west-3.amazonaws.com/data/${m[1]}`,
    u.replace("images.openfoodfacts.org", "world.openfoodfacts.org")] : [u];
}
async function download(u, out) {
  let last = "";
  for (const url of mirrors(u)) {
    try {
      const r = await fetch(url, { headers: { "user-agent": UA }, signal: AbortSignal.timeout(30000) });
      if (!r.ok) { last = `${r.status} ${url}`; continue; }
      const buf = Buffer.from(await r.arrayBuffer());
      await sharp(buf).rotate().resize({ width: 600, height: 600, fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" }).webp({ quality: 80 }).toFile(out);
      return null;
    } catch (e) { last = `${e?.cause?.code ?? e?.message ?? e} ${url}`; }
  }
  return last;
}

const FIELDS = "code,product_name,product_name_pt,brands,quantity,image_front_url,countries_tags";
const cache = new Map();
async function byBrand(brand) {
  if (cache.has(brand)) return cache.get(brand);
  const url = `https://world.openfoodfacts.org/cgi/search.pl?action=process&json=1&page_size=200&fields=${FIELDS}` +
    `&tagtype_0=brands&tag_contains_0=contains&tag_0=${encodeURIComponent(brand)}`;
  const d = await getJson(url); await sleep(6500);
  const res = d?.products ?? []; cache.set(brand, res); console.log(`marca ${brand}: ${res.length} produtos`); return res;
}
async function byText(q) {
  const d = await getJson(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=50&fields=${FIELDS}`);
  await sleep(6500); return d?.products ?? [];
}

let out = {};
try { out = JSON.parse(await readFile("data/off/candidatos.json", "utf8")); } catch {}
for (const [i, p] of list.entries()) {
  if (out[p.slug]?.v === 2) continue;
  const pool = p.brand ? await byBrand(p.brand) : await byText(p.name.replace(/\d+\s*(ml|g)\b/gi, ""));
  const want = toks(p.name), wantMl = ml(p.vol || p.name), wantZero = ZERO.test(fold(p.name));
  const cands = pool.filter((c) => c.image_front_url).map((c) => {
    const name = `${c.brands ?? ""} ${c.product_name_pt || c.product_name || ""}`; const cm = ml(c.quantity ?? "") ?? ml(name);
    let score = jac(want, toks(name));
    if (wantMl && cm !== wantMl) score *= cm ? 0.2 : 0.6;        // volume diferente ou sem volume
    if (ZERO.test(fold(name)) !== wantZero) score *= 0.2;        // zero x normal
    if (/\b(pack|fardo|caixa|\d+\s*x\s*\d+|\d+\s*unidades)\b/.test(fold(name + " " + (c.quantity ?? "")))) score *= 0.3; // foto de pack
    if ((c.countries_tags ?? []).includes("en:brazil")) score += 0.05;
    return { score: +score.toFixed(3), code: c.code, name: c.product_name_pt || c.product_name || "", brands: c.brands ?? "", quantity: c.quantity ?? "",
      image: c.image_front_url, link: `https://world.openfoodfacts.org/product/${c.code}` };
  }).sort((a, b) => b.score - a.score).slice(0, 3);
  out[p.slug] = { v: 2, product: `${p.name} ${p.vol}`, candidates: cands };
  const best = cands[0];
  if (best && best.score >= 0.5) {
    const err = await download(best.image, `data/off/${p.slug}.webp`);
    if (err) out[p.slug].error = err; else out[p.slug].saved = true;
  }
  console.log(`${i + 1}/${list.length} ${p.slug}: ${best ? `${best.score} ${best.name} ${best.quantity}` : "nada"}${out[p.slug].saved ? " [salva]" : out[p.slug].error ? " [erro " + out[p.slug].error + "]" : ""}`);
  if (i % 5 === 0) await writeFile("data/off/candidatos.json", JSON.stringify(out, null, 1));
}
await writeFile("data/off/candidatos.json", JSON.stringify(out, null, 1));
console.log("salvas:", Object.values(out).filter((x) => x.saved).length, "de", list.length);
