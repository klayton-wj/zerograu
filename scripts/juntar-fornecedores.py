"""Junta os catálogos dos sócios/fornecedores (data/fornecedores/*.json, lidos pelo robô importar-fornecedores)
com o catálogo da loja (scripts/catalogo_marcas.py) e gera scripts/catalogo_socios.py só com os produtos que a
Zero Grau ainda NÃO tem. Depois rode: python3 scripts/montar-demo.py

Regras:
- Mesmo produto = mesmo código de barras, ou mesmo volume + nomes quase iguais (sem as palavras de categoria).
- Entre fornecedores, fica o anúncio com preço (o menor) e se guarda de quem veio (ORIGEM).
- Seção pela palavra-chave do nome (ou da categoria no site do fornecedor). Marca só quando é uma marca da lista.
- Preço = preço de venda no site do sócio (referência). Sem preço = fica de fora.
- Tabacaria (seda, piteira, filtro) fica de fora de propósito: não tem seção e não é bebida.
"""
import json, os, re, sys, unicodedata
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from catalogo_marcas import MARCAS, P  # noqa: E402

LOJA = {"megaadega": "Mega Adega", "zaidan": "Adega Zaidan"}


def fold(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9,.' ]+", " ", s)


def volume(name):
    """'350ml', '1L', '1,5 lt', '998 ML', '3LT' -> texto padrão e mililitros."""
    m = re.search(r"(\d+(?:[.,]\d+)?)\s*(ml|l|lt|lts|litros?|litro)\b", fold(name))
    if not m:
        return None, None
    n = float(m.group(1).replace(",", "."))
    ml = n if m.group(2) == "ml" else n * 1000
    if ml < 30 or ml > 30000:
        return None, None
    ml = round(ml)
    txt = f"{ml} ml" if ml < 1000 else (f"{ml // 1000} L" if ml % 1000 == 0 else f"{str(ml / 1000).replace('.', ',')} L")
    return txt, ml


STOP = set("""cerveja cervejas whisky whiskey bourbon vodka gin cachaca rum tequila conhaque licor aperitivo vermouth vermute vinho
vinhos espumante champagne energetico energetica refrigerante agua suco cha lata latao long neck garrafa garrafinha ml l lt lts litro
litros un und unid unidade unidades pack sixpack fardo cx caixa com de do da e the s anos ano
std standard tradicional natural classic classico nova novo pilsen""".split())


SINONIMO = {"ouro": "oro", "gordons": "gordon", "daniels": "daniel", "no7": "7", "n7": "7"}


def tokens(name):
    t = re.sub(r"\d+(?:[.,]\d+)?\s*(ml|l|lt|lts|litros?)\b", " ", fold(name))
    t = re.sub(r"\b\d+\s*(unidades|unidade|unid|und|un|latas|garrafas)\b|\b(pack|caixa|fardo|sixpack)( com)? \d+\b", " ", t)  # tamanho do pack
    t = re.sub(r"\b0[.,]0\s*%?", " ", t.replace("'", ""))  # gordon's = gordons; "0,0%" = sem álcool
    words = (SINONIMO.get(w, w) for w in re.findall(r"[a-z0-9]+", t))
    return {w for w in words if w not in STOP and (len(w) > 1 or w.isdigit())}


def similar(a, b):
    if not a or not b:
        return 0.0
    if {w for w in a if w.isdigit()} != {w for w in b if w.isdigit()}:
        return 0.0  # 12 anos x 18 anos, Wild Turkey 81 x 101: produtos diferentes
    return len(a & b) / len(a | b)


# Seção pela palavra-chave (ordem importa: o primeiro que bater vence)
SECAO = [
    ("combos", r"\bkit\b|\bcombo\b|presente|\+ ?(taca|copo|balde|tabua)"),
    ("drinks-prontos", r"xeque mate|mascate drinks|salicaipi|\bbeats\b|smirnoff ice|\bice\b.*(lata|long)|drink pronto|coquetel|\bskol beats\b|gin tonica|spritz pronto|hard seltzer|\bmix\b.*lata"),
    ("energeticos", r"energetic|red bull|monster|\btnt\b|\bburn\b|baly|\bfusion\b"),
    ("outros-destilados", r"\bbrandy\b|conhaque|cognac|tequila|mezcal|grappa|\bpisco\b"),  # antes de vinho ("Brandy de Jerez")
    ("espumantes", r"espuma de prata|chuva de prata|\bsidra\b|cidra|espumante|champagne|champanhe|prosecco|\bcava\b|frisante|lambrusco|moscatel espum|chandon|brut"),
    ("vinhos", r"\bvinho|\bvin\b|cabernet|merlot|malbec|carmenere|chardonnay|sauvignon|pinot|tannat|syrah|moscato|\bporto\b|jerez|\bxerez"),
    ("cervejas", r"sixpack|\bcerpa\b|coronita|long neck|cerveja|\bchopp\b|\bipa\b|\blager\b|\bpilsen\b|\bweiss\b|\bstout\b|\bale\b"),
    ("whisky", r"whisk|bourbon|scotch"),
    ("vodka", r"\bvodka"),
    ("gin", r"\bgin\b"),
    ("cachaca", r"cachaca|\bpinga\b|aguardente|caninha"),
    ("rum", r"\brum\b"),
    ("outros-destilados", r"\bdreher\b|\bdomecq\b|tequila|mezcal|conhaque|cognac|brandy|\bsaque\b|\bsake\b|grappa|\bpisco\b|steinhaeger|absinto|arak|soju|\bvermouth|\bvermute|fernet|\bbitter\b"),
    ("licores", r"batida|jurupinga|catuaba|\blicor|aperitivo|campari|aperol|amaretto|baileys|jagermeister|cointreau|\bcreme de\b|limoncello|sambuca"),
    ("gelo-carvao", r"\bgelo\b|carvao"),
    ("sem-alcool", r"refrigerante|\bagua\b|tonica|\bsuco\b|\bcha\b|isotonic|gatorade|powerade|coca.cola|guarana|\bsoda\b|xarope|kombucha|nectar"),
    ("gourmet", r"azeite|geleia|passata|molho|amendoim|castanha|\bqueijo|salame|chocolate|\bpetisco|snack|biscoito|batata|\bmel\b|conserva|azeitona|tempero|pasta de"),
    ("acessorios", r"saca.rolha|decantador|\btaca|\bcopo|balde|abridor|\bcooler|aerador|tampa|rolha|porta.garrafa|coqueteleira|dosador|\bbolsa\b|\bcaixa de som"),
]
FORMA = {"cervejas": "can", "drinks-prontos": "slim", "energeticos": "slim", "whisky": "square", "vodka": "vodka", "gin": "gin",
         "cachaca": "vodka", "rum": "vodka", "outros-destilados": "square", "licores": "gin", "vinhos": "wine", "espumantes": "wine",
         "sem-alcool": "pet", "combos": "square", "gelo-carvao": "pet", "gourmet": "pet", "acessorios": "pet"}
COR = {"cervejas": "#e0a526", "drinks-prontos": "#7b2ff7", "energeticos": "#1d4fa0", "whisky": "#8a5a2b", "vodka": "#6a8caf",
       "gin": "#2e7d4f", "cachaca": "#c9a227", "rum": "#b5651d", "outros-destilados": "#7a1f2b", "licores": "#c62828",
       "vinhos": "#7a2e3b", "espumantes": "#d8c27a", "sem-alcool": "#4fc3f7", "combos": "#6b3fd4", "gelo-carvao": "#90a4ae",
       "gourmet": "#8d6e63", "acessorios": "#455a64"}


def secao(name, crumbs):
    text = fold(name)
    for slug, rx in SECAO:
        if re.search(rx, text):
            return slug
    b = marca(name)  # "Pack Stella Artois Lata 269 ml": a seção da marca
    if b and volume(name)[1] and b in BRAND_SECS and len(BRAND_SECS[b]) == 1:
        return next(iter(BRAND_SECS[b]))
    ctx = fold(" ".join(crumbs or []))
    for slug, rx in SECAO:
        if re.search(rx, ctx):
            return slug
    return None


BRAND_RX = sorted(((b, re.compile(r"\b" + re.escape(fold(n)).replace(r"\ ", r"\s*").replace("'", "'?") + r"\b")) for b, n, _ in MARCAS),
                  key=lambda x: -len(x[1].pattern))
EXTRA = {"jack-daniels": r"jack\s*daniel|gentleman jack", "johnnie-walker": r"johnnie|johnny walker|red label|black label|blue label|gold label",
         "chivas-regal": r"\bchivas\b", "ballantines": r"ballantine", "buchanans": r"buchanan", "gordons": r"gordon", "dewars": r"dewar",
         "bombay-sapphire": r"\bbombay\b", "ciroc": r"\bciroc\b", "bacardi": r"bacardi", "guarana-antarctica": r"guarana antarctica",
         "stella-artois": r"\bstella\b", "red-bull": r"red\s*bull", "monster": r"\bmonster\b", "white-horse": r"white horse"}


def marca(name):
    t = fold(name)
    for b, rx in EXTRA.items():
        if re.search(rx, t):
            return b
    for b, rx in BRAND_RX:
        if rx.search(t):
            return b
    return ""


BRAND_SECS = {}
for _r in P:
    BRAND_SECS.setdefault(_r[9], set()).add(_r[3])


def marca_na_secao(name, sec):
    """Marca só se a loja já vende essa marca nessa seção (evita 'Pringles Original' virar a cerveja Original)."""
    b = marca(name)
    return b if b and sec in BRAND_SECS.get(b, set()) else ""


def slugify(s):
    s = re.sub(r"[^a-z0-9]+", "-", fold(s).replace(",", "-").replace(".", "-")).strip("-")
    return re.sub(r"-+", "-", s)[:80].strip("-")


def titulo(name):
    """Nome do fornecedor às vezes vem todo em MAIÚSCULAS: deixa legível, mantendo siglas curtas."""
    name = re.sub(r"\s+", " ", name).strip(" -|")
    if name.upper() == name:
        keep = {"IPA", "APA", "XO", "VS", "VSOP", "RTD", "TNT", "XXX", "II", "III"}
        name = " ".join(w if w in keep else w.capitalize() for w in name.split())
    name = re.sub(r"(\d)\s*(ml|ML|Ml)\b", r"\1 ml", name)
    return name


def main():
    feeds = []
    ddir = os.path.join(ROOT, "data/fornecedores")
    for f in sorted(os.listdir(ddir)) if os.path.isdir(ddir) else []:
        if f.endswith(".json"):
            d = json.load(open(os.path.join(ddir, f)))
            for p in d.get("products", []):
                p["_loja"] = d["key"]
                feeds.append(p)
    print(len(feeds), "anúncios lidos dos fornecedores")

    # catálogo atual: por volume -> lista de tokens
    have = {}
    for slug, name, vol, _s, _p, _b, _f, _k, _c, brand in P:
        _, ml = volume(vol)
        have.setdefault(ml, []).append((tokens(name), brand))

    novos, dup_loja, sem_preco, sem_secao, esgotado, ja_tem = {}, 0, 0, [], 0, []
    for p in feeds:
        name = titulo(p.get("name") or "")
        price = p.get("price")
        if not name or not price or price <= 0:
            sem_preco += 1
            continue
        if p.get("available") is False:  # esgotado no sócio: a Zero Grau também não tem como entregar
            esgotado += 1
            continue
        vol, ml = volume(name)
        tk = tokens(name)
        # mesmo volume e nome quase igual, ou o nome do sócio é uma versão mais curta do nosso ("Pack Skol Lata 350" x
        # "Cerveja Skol Pilsen Lata"; o pack de 12 já é a nossa caixa)
        if ml and any(similar(tk, t) >= 0.6 or (tk and tk <= t and similar(tk, t) > 0) for t, b in have.get(ml, [])):
            ja_tem.append(name)
            continue  # a loja já tem
        sec = secao(name, p.get("breadcrumb"))
        if not sec:
            sem_secao.append(name)
            continue
        key = p.get("gtin") or f"{ml}|{' '.join(sorted(tk))}"
        old = novos.get(key)
        if old is None:
            # mesmo produto com nome um pouco diferente em outro fornecedor
            for k, o in novos.items():
                if o["ml"] == ml and similar(o["tk"], tk) >= 0.75:
                    old, key = o, k
                    break
        if old:
            dup_loja += 1
            old["lojas"].add(p["_loja"])
            if price < old["price"]:
                old.update(price=price, url=p["url"])
            continue
        novos[key] = {"name": name, "vol": vol or "", "ml": ml, "tk": tk, "sec": sec, "price": price, "brand": marca_na_secao(name, sec),
                      "gtin": p.get("gtin"), "url": p["url"], "image": p.get("image"), "lojas": {p["_loja"]}}

    used = {s for s, *_ in P}
    out = []
    for n in sorted(novos.values(), key=lambda x: (x["sec"], fold(x["name"]))):
        base = slugify(n["name"] if n["vol"] and re.search(r"\d", n["name"]) else f"{n['name']} {n['vol']}") or "produto"
        slug, i = base, 2
        while slug in used:
            slug, i = f"{base}-{i}", i + 1
        used.add(slug)
        out.append((slug, n["name"], n["vol"], n["sec"], round(n["price"], 2), 0, 0, FORMA[n["sec"]], COR[n["sec"]], n["brand"],
                    sorted(LOJA.get(l, l) for l in n["lojas"]), n["gtin"], n["url"], n["image"]))

    with open(os.path.join(HERE, "catalogo_socios.py"), "w") as f:
        f.write('"""GERADO por scripts/juntar-fornecedores.py: produtos dos sócios (Mega Adega, Adega Zaidan) que o catálogo\n'
                'principal não tinha. Preço = preço de venda no site do sócio na data da leitura. Não edite à mão: rode o script.\n'
                'Campos: slug, nome, volume, seção, preço, caixa, destaque, forma, cor, marca, fornecedores, EAN, endereço, foto do sócio\n"""\n\n')
        f.write("P_SOCIOS = [\n")
        for r in out:
            f.write(f"    {r!r},\n")
        f.write("]\n")
    c = Counter(r[3] for r in out)
    print(f"{len(out)} produtos novos ({len(ja_tem)} a loja já tinha, {dup_loja} repetidos entre fornecedores, {esgotado} esgotados, {sem_preco} sem preço, {len(sem_secao)} sem seção)")
    print("já tinha (exemplos):", ja_tem[:12])
    print(dict(c))
    if sem_secao:
        print("sem seção (exemplos):", sem_secao[:25])


if __name__ == "__main__":
    main()
