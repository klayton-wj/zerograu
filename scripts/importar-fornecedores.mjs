// Robô que lê o catálogo público das lojas dos sócios/fornecedores (Mega Adega, Adega Zaidan) e grava
// data/fornecedores/<loja>.json. Roda no GitHub Actions (workflow importar-fornecedores), não no site.
// Regras: obedece o robots.txt de cada loja, uma requisição por vez com pausa, se identifica no User-Agent,
// não baixa fotos (guarda só o endereço). Uso: node scripts/importar-fornecedores.mjs [megaadega|zaidan ...]
import { mkdirSync, writeFileSync } from "node:fs";

const SITES = {
  megaadega: "https://www.megaadega.com.br",
  zaidan: "https://www.adegazaidan.com.br",
};
const UA = "ZeroGrauCatalogBot/1.0 (+https://github.com/klayton-wj/zerograu; catalogo de socio)";
const PAUSE_MS = Number(process.env.PAUSE_MS ?? 700);
const MAX_PAGES = Number(process.env.MAX_PAGES ?? 6000);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function get(url) {
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, { headers: { "user-agent": UA, accept: "text/html,application/xml,*/*" }, redirect: "follow" });
      if (r.status === 429 || r.status >= 500) { await sleep(5000 * (i + 1)); continue; }
      return { status: r.status, url: r.url, text: r.ok ? await r.text() : "" };
    } catch (e) { await sleep(3000); }
  }
  return { status: 0, url, text: "" };
}

/** Regras do robots.txt para "*" (Disallow/Allow por prefixo, com * e $). */
function robotsRules(txt) {
  const groups = []; let cur = null;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim(); if (!line) continue;
    const [k, ...v] = line.split(":"); const key = k.trim().toLowerCase(); const val = v.join(":").trim();
    if (key === "user-agent") { if (!cur || cur.rules.length) { cur = { agents: [], rules: [] }; groups.push(cur); } cur.agents.push(val.toLowerCase()); }
    else if ((key === "disallow" || key === "allow") && cur) cur.rules.push({ allow: key === "allow", path: val });
  }
  const mine = groups.filter((g) => g.agents.some((a) => a.includes("zerogrou") || a.includes("zerograu")));
  const rules = (mine.length ? mine : groups.filter((g) => g.agents.includes("*"))).flatMap((g) => g.rules).filter((r) => r.path);
  const toRe = (p) => new RegExp("^" + p.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + (p.endsWith("$") ? "" : ""));
  const compiled = rules.map((r) => ({ ...r, re: toRe(r.path), len: r.path.length }));
  return (pathAndQuery) => {
    let best = null;
    for (const r of compiled) if (r.re.test(pathAndQuery) && (!best || r.len > best.len || (r.len === best.len && r.allow))) best = r;
    return !best || best.allow;
  };
}

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&nbsp;/g, " ");
const meta = (html, prop) => {
  const m = html.match(new RegExp(`<meta[^>]+(?:property|name|itemprop)=["']${prop}["'][^>]*>`, "i"));
  return m ? decode((m[0].match(/content=["']([^"']*)["']/i) || [])[1] ?? "").trim() || null : null;
};

/** Produto pelo JSON-LD (schema.org Product) ou, na falta, pelas metatags og:/product:. */
function parseProduct(html, url) {
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data; try { data = JSON.parse(m[1].trim()); } catch { continue; }
    const list = [data].flat().flatMap((d) => (d && d["@graph"] ? d["@graph"] : [d]));
    const all = list.filter((d) => d && [d["@type"]].flat().includes("Product"));
    if (!all.length) continue;
    // A página pode trazer vários Product (relacionados, "compre junto"): fica o desta página
    const path = (u) => { try { return new URL(u, url).pathname.replace(/\/+$/, ""); } catch { return ""; } };
    const here = path(url);
    const og = (meta(html, "og:title") ?? "").toLowerCase();
    const urlsOf = (d) => [d.url, d["@id"], ...[d.offers].flat().filter(Boolean).map((o) => o.url)].filter(Boolean).map(path);
    const p = all.find((d) => urlsOf(d).includes(here))
      ?? all.find((d) => og && og.includes(String(d.name ?? "").toLowerCase().slice(0, 25)))
      ?? (all.length === 1 ? all[0] : null);
    if (!p) continue;
    const offers = [p.offers].flat().filter(Boolean).flatMap((o) => (o.offers ? [o.offers].flat() : [o]));
    const prices = offers.map((o) => Number(o.price ?? o.lowPrice)).filter((n) => n > 0);
    const avail = offers.map((o) => String(o.availability ?? "")).join(" ");
    return {
      url, name: decode(String(p.name ?? "")).trim(), price: prices.length ? Math.min(...prices) : null,
      available: avail ? /InStock|PreOrder|LimitedAvailability/i.test(avail) : null,
      gtin: String(p.gtin13 ?? p.gtin ?? p.gtin14 ?? p.gtin12 ?? p.gtin8 ?? "").replace(/\D/g, "") || null,
      sku: p.sku ? String(p.sku) : null, brand: typeof p.brand === "string" ? p.brand : p.brand?.name ?? null,
      category: p.category ? String(p.category) : null, image: [p.image].flat().filter(Boolean).map((i) => (typeof i === "string" ? i : i.url))[0] ?? null,
      description: p.description ? decode(String(p.description)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 600) : null,
    };
  }
  const price = meta(html, "product:price:amount") ?? meta(html, "og:price:amount") ?? meta(html, "price");
  const type = meta(html, "og:type");
  if (!price && !/product/i.test(type ?? "")) return null;
  return {
    url, name: meta(html, "og:title"), price: price ? Number(price.replace(",", ".")) : null,
    available: meta(html, "product:availability") ? /in ?stock|instock/i.test(meta(html, "product:availability")) : null,
    gtin: null, sku: null, brand: meta(html, "product:brand"), category: null, image: meta(html, "og:image"), description: meta(html, "og:description"),
  };
}

/** Breadcrumb (para saber a categoria) a partir do JSON-LD BreadcrumbList. */
function breadcrumb(html) {
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data; try { data = JSON.parse(m[1].trim()); } catch { continue; }
    const list = [data].flat().flatMap((d) => (d && d["@graph"] ? d["@graph"] : [d]));
    const b = list.find((d) => d && [d["@type"]].flat().includes("BreadcrumbList"));
    if (b?.itemListElement) return [b.itemListElement].flat().map((i) => decode(String(i.name ?? i.item?.name ?? ""))).filter(Boolean);
  }
  return null;
}

async function sitemapUrls(base, robotsTxt) {
  const roots = [...robotsTxt.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  if (!roots.length) roots.push(`${base}/sitemap.xml`);
  const seen = new Set(); const pages = new Set(); const queue = [...roots];
  while (queue.length && seen.size < 200) {
    const u = queue.shift(); if (seen.has(u)) continue; seen.add(u);
    const r = await get(u); await sleep(PAUSE_MS);
    if (!r.text) continue;
    const locs = [...r.text.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((m) => decode(m[1]));
    if (/<sitemapindex/i.test(r.text)) queue.push(...locs); else locs.forEach((l) => pages.add(l));
  }
  return [...pages];
}

/** Sem sitemap: percorre os links internos (categorias e paginação) e guarda o que tiver cara de produto. */
async function crawl(base, allowed) {
  const host = new URL(base).host; const seen = new Set(); const queue = [base + "/"]; const found = [];
  const skip = /\.(jpg|jpeg|png|gif|webp|svg|pdf|css|js|ico|xml)(\?|$)|\/(carrinho|cart|checkout|login|conta|minha-conta|account|busca|search)\b|[?&](sort|order|ordem|filtro|filter)=/i;
  while (queue.length && seen.size < MAX_PAGES) {
    const u = queue.shift(); if (seen.has(u)) continue; seen.add(u);
    const url = new URL(u); if (!allowed(url.pathname + url.search)) continue;
    const r = await get(u); await sleep(PAUSE_MS);
    if (!r.text) continue;
    const p = parseProduct(r.text, u);
    if (p?.name) { found.push({ ...p, breadcrumb: breadcrumb(r.text) }); }
    for (const m of r.text.matchAll(/href=["']([^"'#]+)["']/gi)) {
      let n; try { n = new URL(decode(m[1]), u); } catch { continue; }
      if (n.host !== host || skip.test(n.href)) continue;
      n.hash = ""; if (!seen.has(n.href)) queue.push(n.href);
    }
    if (seen.size % 100 === 0) console.log(`  ${seen.size} páginas, ${found.length} produtos`);
  }
  return found;
}

async function run(key) {
  const base = SITES[key];
  console.log(`== ${key}: ${base}`);
  const robots = await get(`${base}/robots.txt`);
  const allowed = robotsRules(robots.text || "");
  if (!allowed("/")) { console.log("robots.txt não permite ler esta loja; pulando."); return { key, base, blocked: true, products: [] }; }
  let products = [];
  const urls = (await sitemapUrls(base, robots.text || "")).filter((u) => { try { const x = new URL(u); return x.host === new URL(base).host && allowed(x.pathname + x.search); } catch { return false; } });
  console.log(`sitemap: ${urls.length} endereços`);
  if (urls.length > 20) {
    let i = 0;
    for (const u of urls.slice(0, MAX_PAGES)) {
      i++;
      const r = await get(u); await sleep(PAUSE_MS);
      const p = r.text ? parseProduct(r.text, u) : null;
      if (p?.name && p.price != null) products.push({ ...p, breadcrumb: breadcrumb(r.text) });
      if (i % 100 === 0) console.log(`  ${i}/${urls.length}, ${products.length} produtos`);
    }
  }
  if (products.length < 20) { console.log("sitemap sem produtos suficientes; percorrendo os links"); products = await crawl(base, allowed); }
  const uniq = [...new Map(products.map((p) => [p.url.replace(/[?#].*$/, ""), p])).values()];
  console.log(`${key}: ${uniq.length} produtos`);
  return { key, base, read_at: new Date().toISOString(), products: uniq };
}

mkdirSync("data/fornecedores", { recursive: true });
for (const key of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SITES)) {
  const out = await run(key);
  writeFileSync(`data/fornecedores/${key}.json`, JSON.stringify(out, null, 1));
}
