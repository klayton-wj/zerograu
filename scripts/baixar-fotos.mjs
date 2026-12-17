// Baixa a foto de cada produto listada em data/fotos.json (gerado por juntar-fornecedores.py a partir das lojas dos
// sócios Mega Adega e Adega Zaidan), reduz para no máximo 600 px, fundo branco, e salva em public/produtos/<slug>.webp.
// Roda no GitHub Actions (workflow importar-fornecedores, job fotos): daqui as lojas não são acessíveis.
import { readFile, mkdir, access } from "node:fs/promises";
import sharp from "sharp";

const fotos = JSON.parse(await readFile("data/fotos.json", "utf8"));
const list = Object.entries(fotos);
await mkdir("public/produtos", { recursive: true });
const UA = "ZeroGrauCatalogBot/1.0 (+https://github.com/klayton-wj/zerograu; fotos de socio)";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ok = 0, skip = 0; const fail = []; let firstError = "";

async function one([slug, src]) {
  const out = `public/produtos/${slug}.webp`;
  try { await access(out); skip++; return; } catch {}
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(src.replace(/^http:/, "https:"), { headers: { "user-agent": UA, accept: "image/avif,image/webp,image/png,image/*,*/*" } });
      if (!r.ok) throw new Error(String(r.status));
      const buf = Buffer.from(await r.arrayBuffer());
      await sharp(buf).rotate().resize({ width: 600, height: 600, fit: "inside", withoutEnlargement: true })
        .flatten({ background: "#ffffff" }).webp({ quality: 78 }).toFile(out);
      ok++; return;
    } catch (e) { firstError ||= `${src} -> ${e?.message ?? e}`; await sleep(1500 * (i + 1)); }
  }
  fail.push(slug);
}

for (let i = 0; i < list.length; i += 6) {
  await Promise.all(list.slice(i, i + 6).map(one));
  await sleep(150);
  if (i % 120 === 0) console.log(`${Math.min(i + 6, list.length)}/${list.length}`);
}
console.log(`Fotos: ${ok} novas, ${skip} já existiam, ${fail.length} com erro`, fail.slice(0, 30));
if (firstError) console.log("Primeiro erro:", firstError);
