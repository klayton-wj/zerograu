#!/usr/bin/env python3
"""Catálogo de DEMONSTRAÇÃO da Zero Grau Bebidas.

Serve só para o site não abrir vazio enquanto o catálogo real (exportado do painel da Casa da Bebida)
não chega. Gera:
  - src/lib/secoes.json         categorias da loja (slug, nome, ordem)
  - src/lib/catalogo-demo.json  linhas compactas dos produtos
  - public/produtos/<slug>.svg  ilustração de cada produto (desenho, NÃO é foto)

Preços: destilados com base no PMPF (preço médio ao consumidor) de SC, ago/2026 (Ato DIAT 71/2026),
arredondados para cima no ,90 (acima de R$ 20); cervejas, energéticos e gelo com preços de mercado aproximados.
São valores de referência: a loja troca pelos reais antes de vender.
"""
import json, math, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

SECOES = [
    ("cervejas", "Cervejas"), ("whisky", "Whisky"), ("vodka", "Vodka"), ("gin", "Gin"),
    ("cachaca", "Cachaça"), ("destilados", "Rum, tequila e conhaque"), ("licores", "Licores e aperitivos"),
    ("vinhos", "Vinhos e espumantes"), ("energeticos", "Energéticos e sem álcool"),
    ("gelo-carvao", "Gelo e carvão"), ("combos", "Combos"),
]

def r90(v):
    """Arredonda para cima terminando em ,90 (em centavos)."""
    c = math.ceil(v * 100)
    base = (c // 100) * 100 + 90
    return base if base >= c else base + 100

# slug, nome, volume, seção, preço unidade (R$), caixa (qtd) ou 0, destaque, forma, cor
P = [
    # Cervejas (lata e long neck vendem em caixa/fardo)
    ("heineken-lata-350", "Cerveja Heineken Lata", "350 ml", "cervejas", 5.99, 12, 1, "can", "#1e8f3e"),
    ("heineken-long-neck-330", "Cerveja Heineken Long Neck", "330 ml", "cervejas", 7.49, 24, 1, "neck", "#1e8f3e"),
    ("heineken-zero-lata-350", "Cerveja Heineken 0.0 Lata", "350 ml", "cervejas", 5.99, 12, 0, "can", "#1565c0"),
    ("amstel-lata-350", "Cerveja Amstel Lata", "350 ml", "cervejas", 4.29, 12, 0, "can", "#b4122b"),
    ("brahma-duplo-malte-lata-350", "Cerveja Brahma Duplo Malte Lata", "350 ml", "cervejas", 4.19, 12, 1, "can", "#c8102e"),
    ("brahma-chopp-lata-350", "Cerveja Brahma Chopp Lata", "350 ml", "cervejas", 3.89, 12, 0, "can", "#c8102e"),
    ("skol-lata-350", "Cerveja Skol Pilsen Lata", "350 ml", "cervejas", 3.79, 12, 0, "can", "#f2c200"),
    ("original-lata-350", "Cerveja Original Lata", "350 ml", "cervejas", 4.99, 12, 0, "can", "#8a5a2b"),
    ("budweiser-lata-350", "Cerveja Budweiser Lata", "350 ml", "cervejas", 4.79, 12, 0, "can", "#b00020"),
    ("stella-artois-long-neck-330", "Cerveja Stella Artois Long Neck", "330 ml", "cervejas", 6.99, 24, 0, "neck", "#c9a227"),
    ("corona-long-neck-330", "Cerveja Corona Extra Long Neck", "330 ml", "cervejas", 7.49, 24, 1, "neck", "#e8c35a"),
    ("spaten-long-neck-355", "Cerveja Spaten Long Neck", "355 ml", "cervejas", 6.49, 24, 0, "neck", "#1f6b3a"),
    ("original-garrafa-600", "Cerveja Original Garrafa", "600 ml", "cervejas", 10.99, 24, 0, "beer", "#8a5a2b"),
    ("heineken-garrafa-600", "Cerveja Heineken Garrafa", "600 ml", "cervejas", 13.99, 24, 0, "beer", "#1e8f3e"),
    ("eisenbahn-pilsen-lata-350", "Cerveja Eisenbahn Pilsen Lata", "350 ml", "cervejas", 4.49, 12, 0, "can", "#6b2d2d"),
    ("itaipava-lata-350", "Cerveja Itaipava Lata", "350 ml", "cervejas", 3.29, 12, 0, "can", "#d4171e"),
    # Whisky
    ("johnnie-walker-red-label-1l", "Whisky Johnnie Walker Red Label", "1 L", "whisky", 107.28, 0, 1, "square", "#b0322b"),
    ("johnnie-walker-black-label-1l", "Whisky Johnnie Walker Black Label 12 anos", "1 L", "whisky", 200.71, 0, 1, "square", "#222222"),
    ("johnnie-walker-double-black-1l", "Whisky Johnnie Walker Double Black", "1 L", "whisky", 282.13, 0, 0, "square", "#111111"),
    ("johnnie-walker-gold-label-750", "Whisky Johnnie Walker Gold Label Reserve", "750 ml", "whisky", 340.37, 0, 0, "square", "#c9a227"),
    ("jack-daniels-1l", "Whiskey Jack Daniel's Old No. 7", "1 L", "whisky", 167.29, 0, 1, "square", "#333333"),
    ("chivas-regal-12-1l", "Whisky Chivas Regal 12 anos", "1 L", "whisky", 152.15, 0, 0, "square", "#7a1f2b"),
    ("ballantines-finest-1l", "Whisky Ballantine's Finest", "1 L", "whisky", 98.99, 0, 0, "square", "#9b2335"),
    ("white-horse-1l", "Whisky White Horse", "1 L", "whisky", 84.43, 0, 0, "square", "#c9a227"),
    ("old-parr-12-1l", "Whisky Old Parr 12 anos", "1 L", "whisky", 185.50, 0, 0, "square", "#5a3a1a"),
    ("buchanans-12-1l", "Whisky Buchanan's Deluxe 12 anos", "1 L", "whisky", 226.67, 0, 0, "square", "#1b1b1b"),
    ("jameson-1l", "Whiskey Jameson", "1 L", "whisky", 143.13, 0, 0, "square", "#2e7d4f"),
    ("jim-beam-1l", "Bourbon Jim Beam White", "1 L", "whisky", 104.91, 0, 0, "square", "#e9e4d8"),
    ("passport-1l", "Whisky Passport Scotch", "1 L", "whisky", 60.84, 0, 0, "square", "#2e6b3a"),
    ("natu-nobilis-1l", "Whisky Natu Nobilis", "1 L", "whisky", 54.25, 0, 0, "square", "#8a1f1f"),
    # Vodka
    ("smirnoff-998", "Vodka Smirnoff", "998 ml", "vodka", 46.46, 12, 1, "vodka", "#c62828"),
    ("absolut-1l", "Vodka Absolut", "1 L", "vodka", 115.33, 0, 0, "vodka", "#1565c0"),
    ("ketel-one-1l", "Vodka Ketel One", "1 L", "vodka", 113.04, 0, 0, "vodka", "#2b2b2b"),
    ("grey-goose-750", "Vodka Grey Goose", "750 ml", "vodka", 199.11, 0, 0, "vodka", "#6a8caf"),
    ("belvedere-700", "Vodka Belvedere", "700 ml", "vodka", 213.53, 0, 0, "vodka", "#c9a227"),
    ("ciroc-750", "Vodka Cîroc", "750 ml", "vodka", 196.50, 0, 0, "vodka", "#4a148c"),
    ("skyy-980", "Vodka Skyy", "980 ml", "vodka", 49.59, 12, 0, "vodka", "#1e5aa8"),
    ("orloff-1l", "Vodka Orloff", "1 L", "vodka", 38.65, 12, 0, "vodka", "#b71c1c"),
    ("askov-900", "Vodka Askov", "900 ml", "vodka", 22.00, 12, 0, "vodka", "#7b1fa2"),
    ("vodka-eternity-900", "Vodka Eternity", "900 ml", "vodka", 21.35, 12, 0, "vodka", "#5e35b1"),
    # Gin
    ("tanqueray-750", "Gin Tanqueray London Dry", "750 ml", "gin", 138.55, 0, 1, "gin", "#2e7d4f"),
    ("beefeater-750", "Gin Beefeater London Dry", "750 ml", "gin", 129.75, 0, 0, "gin", "#c62828"),
    ("gordons-750", "Gin Gordon's", "750 ml", "gin", 76.52, 0, 0, "gin", "#c9a227"),
    ("bombay-sapphire-750", "Gin Bombay Sapphire", "750 ml", "gin", 113.51, 0, 0, "gin", "#1e88e5"),
    ("seagers-1l", "Gin Seagers", "1 L", "gin", 52.58, 12, 0, "gin", "#2e7d4f"),
    ("gin-eternity-900", "Gin Eternity", "900 ml", "gin", 25.94, 12, 1, "gin", "#5e35b1"),
    ("gin-rocks-1l", "Gin Rocks", "1 L", "gin", 39.48, 12, 0, "gin", "#00897b"),
    # Cachaça
    ("cachaca-51-965", "Cachaça 51", "965 ml", "cachaca", 17.36, 12, 1, "vodka", "#f2c200"),
    ("cachaca-51-ouro-965", "Cachaça 51 Ouro", "965 ml", "cachaca", 26.31, 12, 0, "vodka", "#c9a227"),
    ("pitu-965", "Cachaça Pitú", "965 ml", "cachaca", 21.16, 12, 0, "vodka", "#c62828"),
    ("velho-barreiro-910", "Cachaça Velho Barreiro", "910 ml", "cachaca", 21.78, 12, 0, "vodka", "#2e7d4f"),
    ("sagatiba-cristalina-700", "Cachaça Sagatiba Cristalina", "700 ml", "cachaca", 31.31, 0, 0, "vodka", "#1e88e5"),
    ("salinas-tradicional-350", "Cachaça Salinas Tradicional", "350 ml", "cachaca", 24.46, 0, 0, "vodka", "#8d6e63"),
    ("ypioca-150-anos-700", "Cachaça Ypióca 150 Anos", "700 ml", "cachaca", 98.70, 0, 0, "vodka", "#a1662f"),
    # Rum, tequila e conhaque
    ("bacardi-carta-blanca-980", "Rum Bacardí Carta Blanca", "980 ml", "destilados", 62.94, 12, 0, "vodka", "#b71c1c"),
    ("bacardi-carta-oro-980", "Rum Bacardí Carta Oro", "980 ml", "destilados", 64.81, 0, 0, "vodka", "#c9a227"),
    ("montilla-carta-branca-1l", "Rum Montilla Carta Branca", "1 L", "destilados", 40.29, 12, 0, "vodka", "#1565c0"),
    ("havana-club-3-700", "Rum Havana Club 3 Anos", "700 ml", "destilados", 111.65, 0, 0, "vodka", "#8d1c1c"),
    ("jose-cuervo-especial-750", "Tequila José Cuervo Especial", "750 ml", "destilados", 161.40, 0, 0, "square", "#c9a227"),
    ("conhaque-dreher-900", "Conhaque Dreher", "900 ml", "destilados", 27.79, 12, 0, "square", "#8a5a2b"),
    ("conhaque-sao-joao-da-barra-900", "Conhaque de Alcatrão São João da Barra", "900 ml", "destilados", 32.69, 12, 0, "square", "#3e2723"),
    # Licores e aperitivos
    ("campari-998", "Aperitivo Campari", "998 ml", "licores", 76.68, 0, 1, "gin", "#c62828"),
    ("aperol-750", "Aperitivo Aperol", "750 ml", "licores", 67.96, 0, 0, "gin", "#f57c00"),
    ("martini-bianco-750", "Vermute Martini Bianco", "750 ml", "licores", 53.76, 0, 0, "gin", "#e0e0e0"),
    ("cinzano-bianco-1l", "Vermute Cinzano Bianco", "1 L", "licores", 46.43, 0, 0, "gin", "#1565c0"),
    ("jagermeister-700", "Licor Jägermeister", "700 ml", "licores", 216.50, 0, 0, "square", "#1b5e20"),
    ("baileys-750", "Licor Baileys", "750 ml", "licores", 167.95, 0, 0, "square", "#5d4037"),
    ("cointreau-700", "Licor Cointreau", "700 ml", "licores", 164.38, 0, 0, "square", "#e65100"),
    ("malibu-750", "Licor Malibu", "750 ml", "licores", 79.03, 0, 0, "vodka", "#fafafa"),
    ("smirnoff-ice-275", "Smirnoff Ice Long Neck", "275 ml", "licores", 9.48, 24, 0, "neck", "#90a4ae"),
    # Vinhos e espumantes (preço de mercado aproximado)
    ("contini-branco-900", "Contini Bitter Branco", "900 ml", "vinhos", 37.68, 12, 0, "wine", "#e0d6b5"),
    ("vinho-tinto-suave-750", "Vinho Tinto Suave Nacional", "750 ml", "vinhos", 24.90, 12, 0, "wine", "#7a2e3b"),
    ("vinho-tinto-seco-cabernet-750", "Vinho Tinto Seco Cabernet Sauvignon Chileno", "750 ml", "vinhos", 49.90, 6, 0, "wine", "#4a1420"),
    ("espumante-brut-750", "Espumante Brut Nacional", "750 ml", "vinhos", 54.90, 6, 0, "wine", "#c9a227"),
    ("espumante-moscatel-750", "Espumante Moscatel Nacional", "750 ml", "vinhos", 49.90, 6, 0, "wine", "#e8c35a"),
    # Energéticos e sem álcool
    ("red-bull-250", "Energético Red Bull", "250 ml", "energeticos", 9.49, 24, 1, "slim", "#1d4fa0"),
    ("monster-473", "Energético Monster Energy", "473 ml", "energeticos", 9.99, 6, 0, "can", "#2b2b2b"),
    ("baly-2l", "Energético Baly", "2 L", "energeticos", 14.99, 6, 1, "pet", "#e53935"),
    ("tnt-lata-269", "Energético TNT", "269 ml", "energeticos", 5.99, 12, 0, "slim", "#111111"),
    ("coca-cola-2l", "Refrigerante Coca-Cola", "2 L", "energeticos", 11.99, 6, 0, "pet", "#c62828"),
    ("guarana-antarctica-2l", "Refrigerante Guaraná Antarctica", "2 L", "energeticos", 9.49, 6, 0, "pet", "#2e7d32"),
    ("agua-tonica-lata-350", "Água Tônica Lata", "350 ml", "energeticos", 4.49, 12, 0, "can", "#fbc02d"),
    ("agua-mineral-500", "Água Mineral sem Gás", "500 ml", "energeticos", 2.49, 12, 0, "pet", "#4fc3f7"),
    # Gelo e carvão
    ("gelo-cubo-5kg", "Gelo em Cubo", "saco 5 kg", "gelo-carvao", 11.99, 0, 1, "ice", "#9fe6ff"),
    ("gelo-cubo-2kg", "Gelo em Cubo", "saco 2 kg", "gelo-carvao", 6.99, 0, 0, "ice", "#9fe6ff"),
    ("gelo-de-coco", "Gelo de Coco", "unidade", "gelo-carvao", 2.99, 10, 0, "cup", "#e8f6ff"),
    ("gelo-saborizado-maracuja", "Gelo Saborizado Maracujá", "unidade", "gelo-carvao", 2.99, 10, 0, "cup", "#f2c200"),
    ("carvao-vegetal-3kg", "Carvão Vegetal", "saco 3 kg", "gelo-carvao", 19.90, 0, 0, "coal", "#444444"),
]
# Combos: nome, descrição curta no volume, preço
C = [
    ("combo-red-label-energetico", "Combo Red Label + Energético", "1 Red Label 1 L, 4 Red Bull 250 ml e 4 gelos de coco", 149.90, "square", "#b0322b"),
    ("combo-gin-tropical", "Combo Gin Tropical", "1 Gin Eternity 900 ml, 1 Baly 2 L e 1 gelo 5 kg", 49.90, "gin", "#5e35b1"),
    ("combo-churrasco", "Combo Churrasco", "12 Brahma Duplo Malte lata, gelo 5 kg e carvão 3 kg", 79.90, "can", "#c8102e"),
    ("combo-esquenta-vodka", "Combo Esquenta", "1 Vodka Smirnoff 998 ml, 2 Baly 2 L e gelo 5 kg", 84.90, "vodka", "#c62828"),
    ("combo-heineken-24", "Combo Heineken 24 latas", "24 Heineken lata 350 ml e 2 sacos de gelo 5 kg", 149.90, "can", "#1e8f3e"),
]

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
    os.makedirs(os.path.join(ROOT, "public/produtos"), exist_ok=True)
    rows = []
    for slug, name, vol, cat, price, box, feat, kind, color in P:
        unit = r90(price) if price >= 20 else round(price * 100)
        box_price = r90(unit / 100 * box * 0.92) if box else 0  # caixa ~8% mais barata por unidade
        rows.append([slug, name, vol, cat, unit, box, box_price, feat])
        open(os.path.join(ROOT, f"public/produtos/{slug}.svg"), "w").write(svg(kind, color))
    for slug, name, desc, price, kind, color in C:
        rows.append([slug, name, desc, "combos", round(price * 100), 0, 0, 1])
        open(os.path.join(ROOT, f"public/produtos/{slug}.svg"), "w").write(svg(kind, color))
    json.dump([[s, n, i] for i, (s, n) in enumerate(SECOES)], open(os.path.join(ROOT, "src/lib/secoes.json"), "w"), ensure_ascii=False)
    json.dump(rows, open(os.path.join(ROOT, "src/lib/catalogo-demo.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    write_sql(rows)
    print(len(rows), "produtos de demonstração")

def q(v):
    return "null" if v is None else "'" + str(v).replace("'", "''") + "'"

def write_sql(rows):
    """supabase/catalogo_zerograu.sql: categorias, produtos, unidade/caixa e preço de atacado (CNPJ)."""
    out = ["-- GERADO por scripts/montar-demo.py. Catálogo de DEMONSTRAÇÃO: troque pelo catálogo real da Casa da Bebida.",
           "-- Rode DEPOIS das migrations e do seed.sql. Atacado (CNPJ aprovado) = 92% do preço de varejo.",
           "insert into public.categories (name, slug, sort_order) values"]
    out.append(",\n".join(f"  ({q(n)}, {q(sl)}, {i})" for i, (sl, n) in enumerate(SECOES)))
    out.append("on conflict (slug) do update set name = excluded.name, sort_order = excluded.sort_order, active = true;\n")
    out.append("drop table if exists _p;\ncreate temp table _p (slug text, name text, vol text, cat text, unit int, box int, box_price int, featured boolean);\ninsert into _p values")
    out.append(",\n".join(f"  ({q(r[0])}, {q(r[1])}, {q(r[2])}, {q(r[3])}, {r[4]}, {r[5]}, {r[6]}, {'true' if r[7] else 'false'})" for r in rows) + ";")
    out.append("""
insert into public.products (category_id, name, slug, images, featured, dimensions)
select c.id, t.name, t.slug, array['/produtos/' || t.slug || '.svg'], t.featured, t.vol
from _p t join public.categories c on c.slug = t.cat
on conflict (slug) do update set category_id = excluded.category_id, name = excluded.name, images = excluded.images,
  featured = excluded.featured, dimensions = excluded.dimensions, active = true;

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
  ('Bebida trincando, do jeito que você gosta', 'Cervejas, destilados, energéticos, gelo e carvão. Entrega em São Paulo ou retirada na loja.', 'Ver cardápio', '/produtos/', '/produtos/heineken-lata-350.svg', 'azul', 1),
  ('Caixa fechada sai mais barato', 'Para festa, bar e revenda: escolha a caixa na página do produto. CNPJ tem preço de atacado.', 'Comprar no atacado', '/revenda/', '/produtos/corona-long-neck-330.svg', 'linho', 2),
  ('Combos para o churrasco e o esquenta', 'Bebida, energético, gelo e carvão no mesmo pedido, com preço fechado.', 'Ver combos', '/categoria/combos/', '/produtos/combo-churrasco.svg', 'rosa', 3);
drop table if exists _p;
""")
    open(os.path.join(ROOT, "supabase/catalogo_zerograu.sql"), "w").write("\n".join(out))

if __name__ == "__main__":
    main()
