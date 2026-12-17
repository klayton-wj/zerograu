#!/usr/bin/env python3
"""Catálogo de DEMONSTRAÇÃO da Zero Grau Bebidas.

Serve só para o site não abrir vazio enquanto o catálogo real (exportado do painel da Casa da Bebida)
não chega. Gera:
  - src/lib/secoes.json         categorias da loja (slug, nome, ordem)
  - src/lib/catalogo-demo.json  linhas compactas dos produtos
  - src/lib/marcas.json         fabricantes e marcas
  - public/produtos/<slug>.svg  ilustração de cada produto (desenho, NÃO é foto)

Produtos, marcas e fabricantes em scripts/catalogo_marcas.py (só os grupos com que a loja trabalha).
Preços: referência de mercado (lojas online, dez/2026), arredondados para cima no ,90 acima de R$ 20.
São valores de referência: a loja troca pelos reais antes de vender.
"""
import json, math, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

from catalogo_marcas import C, FABRICANTES, MARCAS, P, SECOES  # noqa: E402

try:  # produtos dos sócios que o catálogo principal não tinha (gerado por juntar-fornecedores.py)
    from catalogo_socios import P_SOCIOS  # noqa: E402
except ImportError:
    P_SOCIOS = []

def r90(v):
    """Arredonda para cima terminando em ,90 (em centavos)."""
    c = math.ceil(v * 100)
    base = (c // 100) * 100 + 90
    return base if base >= c else base + 100

SH = '<defs><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".25" stop-color="#fff" stop-opacity=".08"/><stop offset=".8" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>'
DROPS = '<g fill="#e9fbff" opacity=".85"><circle cx="38" cy="70" r="2.2"/><circle cx="62" cy="88" r="1.6"/><circle cx="44" cy="104" r="2"/></g>'
def label(c): return f'<rect x="30" y="72" width="40" height="34" rx="3" fill="#fff" opacity=".92"/><rect x="34" y="80" width="32" height="5" rx="2" fill="{c}"/><rect x="38" y="91" width="24" height="3" rx="1.5" fill="{c}" opacity=".6"/>'
def shape(kind, color):
    g = "url(#sh)"
    B = {
        "can": f'<rect x="28" y="36" width="44" height="88" rx="7" fill="{color}"/><rect x="28" y="36" width="44" height="88" rx="7" fill="{g}"/><rect x="31" y="30" width="38" height="8" rx="3" fill="#cfd8df"/><rect x="34" y="64" width="32" height="30" rx="3" fill="#fff" opacity=".88"/><rect x="38" y="72" width="24" height="5" rx="2" fill="{color}"/>{DROPS}',
        "slim": f'<rect x="34" y="30" width="32" height="96" rx="6" fill="{color}"/><rect x="34" y="30" width="32" height="96" rx="6" fill="{g}"/><rect x="36" y="25" width="28" height="7" rx="3" fill="#cfd8df"/><path d="M42 60h16l-10 22h10l-18 24 6-18h-8z" fill="#f2c200"/>{DROPS}',
        "neck": f'<path d="M45 14h10v26c0 6 9 10 9 20v62a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V60c0-10 9-14 9-20z" fill="{color}" opacity=".9"/><path d="M45 14h10v26c0 6 9 10 9 20v62a4 4 0 0 1-4 4H40a4 4 0 0 1-4-4V60c0-10 9-14 9-20z" fill="{g}"/>{label("#1b3a57")}{DROPS}',
        "beer": f'<path d="M44 10h12v28c0 7 12 12 12 24v60a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V62c0-12 12-17 12-24z" fill="{color}"/><path d="M44 10h12v28c0 7 12 12 12 24v60a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V62c0-12 12-17 12-24z" fill="{g}"/>{label("#8a5a2b")}{DROPS}',
        "square": f'<rect x="44" y="12" width="12" height="20" rx="2" fill="#2a2a2a"/><path d="M40 32h20l8 12v76a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V44z" fill="#b8742a"/><path d="M40 32h20l8 12v76a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V44z" fill="{g}"/><rect x="34" y="70" width="32" height="34" rx="2" fill="#f3ead8"/><rect x="38" y="78" width="24" height="6" rx="1" fill="{color}"/><rect x="42" y="90" width="16" height="3" fill="{color}" opacity=".6"/>',
        "gin": f'<rect x="45" y="10" width="10" height="16" rx="2" fill="#555"/><path d="M42 26h16v12l10 10v72a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V48l10-10z" fill="{color}" opacity=".6"/><path d="M42 26h16v12l10 10v72a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V48l10-10z" fill="{g}" stroke="#9fb8c8" stroke-opacity=".6"/>{label(color)}',
        "vodka": f'<rect x="45" y="10" width="10" height="20" rx="2" fill="{color}"/><path d="M43 30h14v10c0 4 11 6 11 16v64a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V56c0-10 11-12 11-16z" fill="#cfe8f5" opacity=".7"/><path d="M43 30h14v10c0 4 11 6 11 16v64a4 4 0 0 1-4 4H36a4 4 0 0 1-4-4V56c0-10 11-12 11-16z" fill="{g}" stroke="#9fb8c8" stroke-opacity=".7"/>{label(color)}',
        "wine": f'<path d="M45 6h10v38c0 6 14 10 14 24v52a4 4 0 0 1-4 4H35a4 4 0 0 1-4-4V68c0-14 14-18 14-24z" fill="#1f2a1f"/><path d="M45 6h10v38c0 6 14 10 14 24v52a4 4 0 0 1-4 4H35a4 4 0 0 1-4-4V68c0-14 14-18 14-24z" fill="{g}"/><rect x="45" y="6" width="10" height="14" fill="{color}"/>{label(color)}',
        "pet": f'<rect x="44" y="8" width="12" height="10" rx="2" fill="#fff"/><path d="M44 18h12c0 8 14 12 14 26v74a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V44c0-14 14-18 14-26z" fill="{color}" opacity=".85"/><path d="M44 18h12c0 8 14 12 14 26v74a6 6 0 0 1-6 6H36a6 6 0 0 1-6-6V44c0-14 14-18 14-26z" fill="{g}"/>{label(color)}',
        "ice": '<path d="M24 40h52l-4 82a4 4 0 0 1-4 4H32a4 4 0 0 1-4-4z" fill="#bfefff" opacity=".55" stroke="#7fcde8"/><g fill="#f4fdff" stroke="#7fcde8"><rect x="34" y="64" width="16" height="16" rx="3" transform="rotate(-12 42 72)"/><rect x="52" y="70" width="16" height="16" rx="3" transform="rotate(10 60 78)"/><rect x="38" y="88" width="16" height="16" rx="3" transform="rotate(8 46 96)"/><rect x="56" y="94" width="14" height="14" rx="3"/><rect x="40" y="106" width="14" height="14" rx="3" transform="rotate(-6 47 113)"/></g><rect x="22" y="34" width="56" height="8" rx="3" fill="#1fa9dc"/>',
        "cup": f'<path d="M30 50h40l-5 66a4 4 0 0 1-4 4H39a4 4 0 0 1-4-4z" fill="{color}" stroke="#b8cfdc"/><path d="M30 50h40l-5 66a4 4 0 0 1-4 4H39a4 4 0 0 1-4-4z" fill="{g}"/><rect x="27" y="44" width="46" height="8" rx="3" fill="#1fa9dc"/>',
        "coal": f'<path d="M26 34h48v84a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="#3a2a1e"/><path d="M26 34h48v84a6 6 0 0 1-6 6H32a6 6 0 0 1-6-6z" fill="{g}"/><path d="M34 66h32l-4 26H38z" fill="#ff7a1a"/><path d="M44 86c-4-6 2-10 2-16 6 4 10 10 6 16z" fill="#ffd54f"/>',
    }
    return B.get(kind, B["can"])

def svg(kind, color):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 0 130 130">'
            f'<rect x="-15" y="0" width="130" height="130" fill="#e6f2f7"/>'
            f'<ellipse cx="50" cy="126" rx="34" ry="4" fill="#0e1d2c" opacity=".12"/>{SH}{shape(kind, color)}</svg>')

def main():
    pdir = os.path.join(ROOT, "public/produtos")
    os.makedirs(pdir, exist_ok=True)
    for f in os.listdir(pdir):  # tira ilustrações de produtos que saíram do catálogo
        if f.endswith(".svg"):
            os.remove(os.path.join(pdir, f))
    marcas = {m[0] for m in MARCAS}
    rows, slugs = [], set()
    socios = [tuple(r[:10]) for r in P_SOCIOS]
    for slug, name, vol, cat, price, box, feat, kind, color, brand in [*P, *socios]:
        assert not brand or brand in marcas, f"marca desconhecida: {brand}"
        assert slug not in slugs, f"slug repetido: {slug}"
        slugs.add(slug)
        unit = r90(price) if price >= 20 else round(price * 100)
        box_price = r90(unit / 100 * box * 0.92) if box else 0  # caixa ~8% mais barata por unidade
        foto = os.path.exists(os.path.join(pdir, f"{slug}.webp"))  # foto real (baixar-fotos.mjs) ou ilustração
        rows.append([slug, name, vol, cat, unit, box, box_price, feat, brand, "w" if foto else ""])
        if not foto:
            open(os.path.join(pdir, f"{slug}.svg"), "w").write(svg(kind, color))
    for slug, name, desc, price, kind, color in C:
        rows.append([slug, name, desc, "combos", round(price * 100), 0, 0, 1, "", ""])
        open(os.path.join(pdir, f"{slug}.svg"), "w").write(svg(kind, color))
    com_produto = {r[3] for r in rows}
    secoes = [(s, n) for s, n in SECOES if s in com_produto]
    json.dump([[s, n, i] for i, (s, n) in enumerate(secoes)], open(os.path.join(ROOT, "src/lib/secoes.json"), "w"), ensure_ascii=False)
    json.dump(rows, open(os.path.join(ROOT, "src/lib/catalogo-demo.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    json.dump({"fabricantes": [list(f) for f in FABRICANTES], "marcas": [list(m) for m in MARCAS]},
              open(os.path.join(ROOT, "src/lib/marcas.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    write_sql(rows)
    print(len(rows), "produtos,", len(P_SOCIOS), "deles vindos dos sócios,", len(secoes), "seções,", len(MARCAS), "marcas")

def q(v):
    return "null" if v is None else "'" + str(v).replace("'", "''") + "'"

def write_sql(rows):
    """supabase/catalogo_zerograu.sql: categorias, produtos, unidade/caixa e preço de atacado (CNPJ)."""
    out = ["-- GERADO por scripts/montar-demo.py. Catálogo de DEMONSTRAÇÃO: troque pelo catálogo real da Casa da Bebida.",
           "-- Rode DEPOIS das migrations e do seed.sql. Atacado (CNPJ aprovado) = 92% do preço de varejo.",
           "insert into public.categories (name, slug, sort_order) values"]
    out.append(",\n".join(f"  ({q(n)}, {q(sl)}, {i})" for i, (sl, n) in enumerate([x for x in SECOES if x[0] in {r[3] for r in rows}])))
    out.append("on conflict (slug) do update set name = excluded.name, sort_order = excluded.sort_order, active = true;\n")
    out.append("-- Fabricantes e marcas (migration 20261217002100_marcas)")
    out.append("insert into public.manufacturers (slug, name, supply_channel, sort_order) values")
    out.append(",\n".join(f"  ({q(sl)}, {q(n)}, {q(ch or None)}, {i})" for i, (sl, n, ch) in enumerate(FABRICANTES)))
    out.append("on conflict (slug) do update set name = excluded.name, supply_channel = excluded.supply_channel, sort_order = excluded.sort_order, active = true;\n")
    out.append("insert into public.brands (slug, name, manufacturer_id, sort_order)\nselect t.slug, t.name, m.id, t.ord from (values")
    out.append(",\n".join(f"  ({q(sl)}, {q(n)}, {q(f)}, {i})" for i, (sl, n, f) in enumerate(MARCAS)))
    out.append(") as t(slug, name, fab, ord) join public.manufacturers m on m.slug = t.fab")
    out.append("on conflict (slug) do update set name = excluded.name, manufacturer_id = excluded.manufacturer_id, sort_order = excluded.sort_order, active = true;\n")
    out.append("drop table if exists _p;\ncreate temp table _p (slug text, name text, vol text, cat text, unit int, box int, box_price int, featured boolean, brand text, ext text);\ninsert into _p values")
    out.append(",\n".join(f"  ({q(r[0])}, {q(r[1])}, {q(r[2])}, {q(r[3])}, {r[4]}, {r[5]}, {r[6]}, {'true' if r[7] else 'false'}, {q(r[8] or None)}, {q('webp' if r[9] else 'svg')})" for r in rows) + ";")
    out.append("""
insert into public.products (category_id, name, slug, images, featured, dimensions)
select c.id, t.name, t.slug, array['/produtos/' || t.slug || '.' || t.ext], t.featured, t.vol
from _p t join public.categories c on c.slug = t.cat
on conflict (slug) do update set category_id = excluded.category_id, name = excluded.name, images = excluded.images,
  featured = excluded.featured, dimensions = excluded.dimensions, active = true;

update public.products p set brand_id = b.id from _p t join public.brands b on b.slug = t.brand where p.slug = t.slug;

-- Produtos e seções de demonstração antigas que saíram do catálogo ficam inativos (pedidos antigos continuam apontando para eles)
update public.products set active = false where slug not in (select slug from _p);
update public.categories set active = false where slug not in (select distinct cat from _p);

insert into public.product_variants (product_id, sku, name, attributes, retail_price_cents)
select p.id, upper('ZG-' || t.slug), case when t.cat = 'combos' then 'Combo' else 'Unidade' end, '{"embalagem":"Unidade"}', t.unit
from _p t join public.products p on p.slug = t.slug
on conflict (sku) do update set retail_price_cents = excluded.retail_price_cents;

insert into public.product_variants (product_id, sku, name, attributes, retail_price_cents, sort_order)
select p.id, upper('ZG-' || t.slug) || '-CX' || t.box, 'Caixa com ' || t.box,
  jsonb_build_object('embalagem', 'Caixa', 'quantidade', t.box::text), t.box_price, 1
from _p t join public.products p on p.slug = t.slug
where t.box > 0
on conflict (sku) do update set retail_price_cents = excluded.retail_price_cents;

insert into public.wholesale_prices (variant_id, min_qty, unit_price_cents)
select v.id, 1, round(v.retail_price_cents * 0.92)
from public.product_variants v join public.products p on p.id = v.product_id join _p t on t.slug = p.slug
on conflict (variant_id, min_qty) do update set unit_price_cents = excluded.unit_price_cents;

delete from public.banners;
insert into public.banners (title, subtitle, cta_label, cta_href, side_image_url, theme, sort_order) values
  ('As marcas que você procura', 'Ambev, Heineken, Petrópolis, Diageo, Pernod Ricard, Bacardi, Brown-Forman, Campari e Coca-Cola. Entrega em São Paulo em 1 a 3 dias úteis.', 'Ver cardápio', '/produtos/', '/produtos/heineken-lata-350.' || (select ext from _p where slug = 'heineken-lata-350'), 'azul', 1),
  ('Caixa fechada sai mais barato', 'Para festa, bar e revenda: escolha a caixa na página do produto. CNPJ tem preço de atacado.', 'Comprar no atacado', '/revenda/', '/produtos/corona-long-neck-330.' || (select ext from _p where slug = 'corona-long-neck-330'), 'linho', 2),
  ('Combos para o churrasco e o esquenta', 'Destilado, energético, cerveja e refrigerante no mesmo pedido, com preço fechado.', 'Ver combos', '/categoria/combos/', '/produtos/combo-churrasco.' || (select ext from _p where slug = 'combo-churrasco'), 'rosa', 3);
drop table if exists _p;
""")
    open(os.path.join(ROOT, "supabase/catalogo_zerograu.sql"), "w").write("\n".join(out))

if __name__ == "__main__":
    main()
