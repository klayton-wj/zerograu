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
      if (!r.ok) return { status: r.status, url: r.url, text: "" };
      // Algumas lojas ainda servem em ISO-8859-1: decodifica pelo charset do cabeçalho ou da <meta>
      const buf = new Uint8Array(await r.arrayBuffer());
      let cs = (r.headers.get("content-type") ?? "").match(/charset=([\w-]+)/i)?.[1];
      if (!cs) cs = new TextDecoder("latin1").decode(buf.slice(0, 4000)).match(/<meta[^>]+charset=["']?([\w-]+)/i)?.[1];
      let text;
      try { text = new TextDecoder((cs ?? "utf-8").toLowerCase()).decode(buf); } catch { text = new TextDecoder("utf-8").decode(buf); }
      return { status: r.status, url: r.url, text };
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

const fold = (x) => String(x ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const num = (v) => { if (v == null) return null; const t = String(v).trim(); const n = Number(/,\d{1,2}$/.test(t) ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "")); return n > 0 ? n : null; };

/** Nome que a PÁGINA diz ser o produto: <h1> ou og:title sem o nome da loja. */
function pageName(html) {
  const h1 = (html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1];
  const t = h1 ? decode(h1.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim() : "";
  const og = (meta(html, "og:title") ?? "").replace(/\s*[|–-]\s*[^|–-]*$/, "").trim();
  return t || og || null;
}

/** Produto da página. O nome vem do título da própria página; o preço só é aceito se for do mesmo produto
 *  (JSON-LD com o mesmo nome) ou das metatags de preço da página. Páginas com produtos "relacionados" no
 *  JSON-LD não confundem mais nome e preço. */
function parseProduct(html, url) {
  const name = pageName(html);
  const products = [];
  for (const m of html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    let data; try { data = JSON.parse(m[1].trim()); } catch { continue; }
    const list = [data].flat().flatMap((d) => (d && d["@graph"] ? d["@graph"] : [d]));
    products.push(...list.filter((d) => d && [d["@type"]].flat().includes("Product")));
  }
  const p = name ? products.find((d) => fold(d.name) === fold(name)) : products.length === 1 && !name ? products[0] : null;
  const metaPrice = num(meta(html, "product:price:amount") ?? meta(html, "og:price:amount") ?? meta(html, "nuvemshop:price") ?? meta(html, "tiendanube:price") ?? meta(html, "price"));
  const isProduct = !!p || /product/i.test(meta(html, "og:type") ?? "") || metaPrice != null;
  if (!name || !isProduct) return null;
  let price = metaPrice, available = null, gtin = null, sku = null, brand = meta(html, "product:brand"), category = null;
  let image = meta(html, "og:image"), description = meta(html, "og:description");
  if (p) {
    const offers = [p.offers].flat().filter(Boolean).flatMap((o) => (o.offers ? [o.offers].flat() : [o]));
    const prices = offers.map((o) => num(o.price ?? o.lowPrice)).filter(Boolean);
    if (prices.length) price = Math.min(...prices);
    const avail = offers.map((o) => String(o.availability ?? "")).join(" ");
    available = avail ? /InStock|PreOrder|LimitedAvailability/i.test(avail) : null;
    gtin = String(p.gtin13 ?? p.gtin ?? p.gtin14 ?? p.gtin12 ?? p.gtin8 ?? "").replace(/\D/g, "") || null;
    sku = p.sku ? String(p.sku) : null; brand = typeof p.brand === "string" ? p.brand : p.brand?.name ?? brand;
    category = p.category ? String(p.category) : null;
    image = [p.image].flat().filter(Boolean).map((i) => (typeof i === "string" ? i : i.url))[0] ?? image;
    if (p.description) description = decode(String(p.description)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  if (available == null) {
    const stock = meta(html, "nuvemshop:stock") ?? meta(html, "tiendanube:stock");
    if (stock != null && stock !== "") available = Number(stock) > 0;
    const av = available == null ? meta(html, "product:availability") ?? meta(html, "og:availability") : null;
    if (av) available = /in ?stock|instock|disponivel/i.test(fold(av));
  }
  return { url, name, price, price_from: p ? "jsonld" : metaPrice != null ? "meta" : null, available, gtin, sku, brand, category, image,
    description: description ? description.slice(0, 600) : null };
}

/** Amostra para conferência: título, metatags de preço e nomes dos Product no JSON-LD. */
function sample(html, url) {
  return { url, h1: pageName(html), og_title: meta(html, "og:title"), og_type: meta(html, "og:type"),
    metas: [...html.matchAll(/<meta[^>]+(?:property|name|itemprop)=["']([^"']*(?:price|amount|currency|availability)[^"']*)["'][^>]*content=["']([^"']*)["']/gi)].map((m) => `${m[1]}=${m[2]}`).slice(0, 10),
    jsonld_products: [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => { try { const d = JSON.parse(m[1]); return [d].flat().flatMap((x) => x["@graph"] ?? [x]).map((x) => `${[x["@type"]].flat()}: ${x.name ?? ""} ${JSON.stringify(x.offers ?? "").slice(0, 120)}`); } catch { return ["(json inválido)"]; } }).flat().slice(0, 12) };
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
  const home = await get(base + "/"); await sleep(PAUSE_MS);
  let products = [];
  const urls = (await sitemapUrls(base, robots.text || "")).filter((u) => { try { const x = new URL(u); return x.host === new URL(base).host && allowed(x.pathname + x.search); } catch { return false; } });
  console.log(`sitemap: ${urls.length} endereços`);
  const samples = [];
  if (urls.length > 20) {
    let i = 0;
    // Endereços de produto primeiro (o sitemap também traz categorias e páginas institucionais)
    const ordered = [...urls].sort((a, b) => Number(!/produto|product/i.test(a)) - Number(!/produto|product/i.test(b)));
    for (const u of ordered.slice(0, MAX_PAGES)) {
      i++;
      const r = await get(u); await sleep(PAUSE_MS);
      const p = r.text ? parseProduct(r.text, u) : null;
      if (r.text && samples.length < Number(process.env.SAMPLES ?? 4) && /produto|product|\/p\b|-\d+ml|-\d+l\b/i.test(u)) samples.push(sample(r.text, u));
      if (p?.name && p.price != null) products.push({ ...p, breadcrumb: breadcrumb(r.text) });
      if (i % 100 === 0) console.log(`  ${i}/${urls.length}, ${products.length} produtos`);
    }
  }
  if (products.length < 20 && urls.length <= 20) { console.log("sem sitemap; percorrendo os links"); products = await crawl(base, allowed); }
  const uniq = [...new Map(products.map((p) => [p.url.replace(/[?#].*$/, ""), p])).values()];
  console.log(`${key}: ${uniq.length} produtos`);
  return { key, base, read_at: new Date().toISOString(), samples, products: uniq };
}

mkdirSync("data/fornecedores", { recursive: true });
for (const key of process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SITES)) {
  const out = await run(key);
  writeFileSync(`data/fornecedores/${key}.json`, JSON.stringify(out, null, 1));
}
