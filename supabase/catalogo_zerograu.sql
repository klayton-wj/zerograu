-- GERADO por scripts/montar-demo.py. Catálogo de DEMONSTRAÇÃO: troque pelo catálogo real da Casa da Bebida.
-- Rode DEPOIS das migrations e do seed.sql. Atacado (CNPJ aprovado) = 92% do preço de varejo.
insert into public.categories (name, slug, sort_order) values
  ('Cervejas', 'cervejas', 0),
  ('Whisky', 'whisky', 1),
  ('Vodka', 'vodka', 2),
  ('Gin', 'gin', 3),
  ('Cachaça', 'cachaca', 4),
  ('Rum, tequila e conhaque', 'destilados', 5),
  ('Licores e aperitivos', 'licores', 6),
  ('Vinhos e espumantes', 'vinhos', 7),
  ('Energéticos e sem álcool', 'energeticos', 8),
  ('Gelo e carvão', 'gelo-carvao', 9),
  ('Combos', 'combos', 10)
on conflict (slug) do update set name = excluded.name, sort_order = excluded.sort_order, active = true;

drop table if exists _p;
create temp table _p (slug text, name text, vol text, cat text, unit int, box int, box_price int, featured boolean);
insert into _p values
  ('heineken-lata-350', 'Cerveja Heineken Lata', '350 ml', 'cervejas', 599, 12, 6690, true),
  ('heineken-long-neck-330', 'Cerveja Heineken Long Neck', '330 ml', 'cervejas', 749, 24, 16590, true),
  ('heineken-zero-lata-350', 'Cerveja Heineken 0.0 Lata', '350 ml', 'cervejas', 599, 12, 6690, false),
  ('amstel-lata-350', 'Cerveja Amstel Lata', '350 ml', 'cervejas', 429, 12, 4790, false),
  ('brahma-duplo-malte-lata-350', 'Cerveja Brahma Duplo Malte Lata', '350 ml', 'cervejas', 419, 12, 4690, true),
  ('brahma-chopp-lata-350', 'Cerveja Brahma Chopp Lata', '350 ml', 'cervejas', 389, 12, 4390, false),
  ('skol-lata-350', 'Cerveja Skol Pilsen Lata', '350 ml', 'cervejas', 379, 12, 4190, false),
  ('original-lata-350', 'Cerveja Original Lata', '350 ml', 'cervejas', 499, 12, 5590, false),
  ('budweiser-lata-350', 'Cerveja Budweiser Lata', '350 ml', 'cervejas', 479, 12, 5290, false),
  ('stella-artois-long-neck-330', 'Cerveja Stella Artois Long Neck', '330 ml', 'cervejas', 699, 24, 15490, false),
  ('corona-long-neck-330', 'Cerveja Corona Extra Long Neck', '330 ml', 'cervejas', 749, 24, 16590, true),
  ('spaten-long-neck-355', 'Cerveja Spaten Long Neck', '355 ml', 'cervejas', 649, 24, 14390, false),
  ('original-garrafa-600', 'Cerveja Original Garrafa', '600 ml', 'cervejas', 1099, 24, 24290, false),
  ('heineken-garrafa-600', 'Cerveja Heineken Garrafa', '600 ml', 'cervejas', 1399, 24, 30890, false),
  ('eisenbahn-pilsen-lata-350', 'Cerveja Eisenbahn Pilsen Lata', '350 ml', 'cervejas', 449, 12, 4990, false),
  ('itaipava-lata-350', 'Cerveja Itaipava Lata', '350 ml', 'cervejas', 329, 12, 3690, false),
  ('johnnie-walker-red-label-1l', 'Whisky Johnnie Walker Red Label', '1 L', 'whisky', 10790, 0, 0, true),
  ('johnnie-walker-black-label-1l', 'Whisky Johnnie Walker Black Label 12 anos', '1 L', 'whisky', 20090, 0, 0, true),
  ('johnnie-walker-double-black-1l', 'Whisky Johnnie Walker Double Black', '1 L', 'whisky', 28290, 0, 0, false),
  ('johnnie-walker-gold-label-750', 'Whisky Johnnie Walker Gold Label Reserve', '750 ml', 'whisky', 34090, 0, 0, false),
  ('jack-daniels-1l', 'Whiskey Jack Daniel''s Old No. 7', '1 L', 'whisky', 16790, 0, 0, true),
  ('chivas-regal-12-1l', 'Whisky Chivas Regal 12 anos', '1 L', 'whisky', 15290, 0, 0, false),
  ('ballantines-finest-1l', 'Whisky Ballantine''s Finest', '1 L', 'whisky', 9990, 0, 0, false),
  ('white-horse-1l', 'Whisky White Horse', '1 L', 'whisky', 8490, 0, 0, false),
  ('old-parr-12-1l', 'Whisky Old Parr 12 anos', '1 L', 'whisky', 18590, 0, 0, false),
  ('buchanans-12-1l', 'Whisky Buchanan''s Deluxe 12 anos', '1 L', 'whisky', 22690, 0, 0, false),
  ('jameson-1l', 'Whiskey Jameson', '1 L', 'whisky', 14390, 0, 0, false),
  ('jim-beam-1l', 'Bourbon Jim Beam White', '1 L', 'whisky', 10590, 0, 0, false),
  ('passport-1l', 'Whisky Passport Scotch', '1 L', 'whisky', 6090, 0, 0, false),
  ('natu-nobilis-1l', 'Whisky Natu Nobilis', '1 L', 'whisky', 5490, 0, 0, false),
  ('smirnoff-998', 'Vodka Smirnoff', '998 ml', 'vodka', 4690, 12, 51790, true),
  ('absolut-1l', 'Vodka Absolut', '1 L', 'vodka', 11590, 0, 0, false),
  ('ketel-one-1l', 'Vodka Ketel One', '1 L', 'vodka', 11390, 0, 0, false),
  ('grey-goose-750', 'Vodka Grey Goose', '750 ml', 'vodka', 19990, 0, 0, false),
  ('belvedere-700', 'Vodka Belvedere', '700 ml', 'vodka', 21390, 0, 0, false),
  ('ciroc-750', 'Vodka Cîroc', '750 ml', 'vodka', 19690, 0, 0, false),
  ('skyy-980', 'Vodka Skyy', '980 ml', 'vodka', 4990, 12, 55090, false),
  ('orloff-1l', 'Vodka Orloff', '1 L', 'vodka', 3890, 12, 42990, false),
  ('askov-900', 'Vodka Askov', '900 ml', 'vodka', 2290, 12, 25290, false),
  ('vodka-eternity-900', 'Vodka Eternity', '900 ml', 'vodka', 2190, 12, 24190, false),
  ('tanqueray-750', 'Gin Tanqueray London Dry', '750 ml', 'gin', 13890, 0, 0, true),
  ('beefeater-750', 'Gin Beefeater London Dry', '750 ml', 'gin', 12990, 0, 0, false),
  ('gordons-750', 'Gin Gordon''s', '750 ml', 'gin', 7690, 0, 0, false),
  ('bombay-sapphire-750', 'Gin Bombay Sapphire', '750 ml', 'gin', 11390, 0, 0, false),
  ('seagers-1l', 'Gin Seagers', '1 L', 'gin', 5290, 12, 58490, false),
  ('gin-eternity-900', 'Gin Eternity', '900 ml', 'gin', 2690, 12, 29790, true),
  ('gin-rocks-1l', 'Gin Rocks', '1 L', 'gin', 3990, 12, 44090, false),
  ('cachaca-51-965', 'Cachaça 51', '965 ml', 'cachaca', 1736, 12, 19190, true),
  ('cachaca-51-ouro-965', 'Cachaça 51 Ouro', '965 ml', 'cachaca', 2690, 12, 29790, false),
  ('pitu-965', 'Cachaça Pitú', '965 ml', 'cachaca', 2190, 12, 24190, false),
  ('velho-barreiro-910', 'Cachaça Velho Barreiro', '910 ml', 'cachaca', 2190, 12, 24190, false),
  ('sagatiba-cristalina-700', 'Cachaça Sagatiba Cristalina', '700 ml', 'cachaca', 3190, 0, 0, false),
  ('salinas-tradicional-350', 'Cachaça Salinas Tradicional', '350 ml', 'cachaca', 2490, 0, 0, false),
  ('ypioca-150-anos-700', 'Cachaça Ypióca 150 Anos', '700 ml', 'cachaca', 9890, 0, 0, false),
  ('bacardi-carta-blanca-980', 'Rum Bacardí Carta Blanca', '980 ml', 'destilados', 6390, 12, 70590, false),
  ('bacardi-carta-oro-980', 'Rum Bacardí Carta Oro', '980 ml', 'destilados', 6490, 0, 0, false),
  ('montilla-carta-branca-1l', 'Rum Montilla Carta Branca', '1 L', 'destilados', 4090, 12, 45190, false),
  ('havana-club-3-700', 'Rum Havana Club 3 Anos', '700 ml', 'destilados', 11190, 0, 0, false),
  ('jose-cuervo-especial-750', 'Tequila José Cuervo Especial', '750 ml', 'destilados', 16190, 0, 0, false),
  ('conhaque-dreher-900', 'Conhaque Dreher', '900 ml', 'destilados', 2790, 12, 30890, false),
  ('conhaque-sao-joao-da-barra-900', 'Conhaque de Alcatrão São João da Barra', '900 ml', 'destilados', 3290, 12, 36390, false),
  ('campari-998', 'Aperitivo Campari', '998 ml', 'licores', 7690, 0, 0, true),
  ('aperol-750', 'Aperitivo Aperol', '750 ml', 'licores', 6890, 0, 0, false),
  ('martini-bianco-750', 'Vermute Martini Bianco', '750 ml', 'licores', 5390, 0, 0, false),
  ('cinzano-bianco-1l', 'Vermute Cinzano Bianco', '1 L', 'licores', 4690, 0, 0, false),
  ('jagermeister-700', 'Licor Jägermeister', '700 ml', 'licores', 21690, 0, 0, false),
  ('baileys-750', 'Licor Baileys', '750 ml', 'licores', 16890, 0, 0, false),
  ('cointreau-700', 'Licor Cointreau', '700 ml', 'licores', 16490, 0, 0, false),
  ('malibu-750', 'Licor Malibu', '750 ml', 'licores', 7990, 0, 0, false),
  ('smirnoff-ice-275', 'Smirnoff Ice Long Neck', '275 ml', 'licores', 948, 24, 20990, false),
  ('contini-branco-900', 'Contini Bitter Branco', '900 ml', 'vinhos', 3790, 12, 41890, false),
  ('vinho-tinto-suave-750', 'Vinho Tinto Suave Nacional', '750 ml', 'vinhos', 2490, 12, 27490, false),
  ('vinho-tinto-seco-cabernet-750', 'Vinho Tinto Seco Cabernet Sauvignon Chileno', '750 ml', 'vinhos', 4990, 6, 27590, false),
  ('espumante-brut-750', 'Espumante Brut Nacional', '750 ml', 'vinhos', 5490, 6, 30390, false),
  ('espumante-moscatel-750', 'Espumante Moscatel Nacional', '750 ml', 'vinhos', 4990, 6, 27590, false),
  ('red-bull-250', 'Energético Red Bull', '250 ml', 'energeticos', 949, 24, 20990, true),
  ('monster-473', 'Energético Monster Energy', '473 ml', 'energeticos', 999, 6, 5590, false),
  ('baly-2l', 'Energético Baly', '2 L', 'energeticos', 1499, 6, 8290, true),
  ('tnt-lata-269', 'Energético TNT', '269 ml', 'energeticos', 599, 12, 6690, false),
  ('coca-cola-2l', 'Refrigerante Coca-Cola', '2 L', 'energeticos', 1199, 6, 6690, false),
  ('guarana-antarctica-2l', 'Refrigerante Guaraná Antarctica', '2 L', 'energeticos', 949, 6, 5290, false),
  ('agua-tonica-lata-350', 'Água Tônica Lata', '350 ml', 'energeticos', 449, 12, 4990, false),
  ('agua-mineral-500', 'Água Mineral sem Gás', '500 ml', 'energeticos', 249, 12, 2790, false),
  ('gelo-cubo-5kg', 'Gelo em Cubo', 'saco 5 kg', 'gelo-carvao', 1199, 0, 0, true),
  ('gelo-cubo-2kg', 'Gelo em Cubo', 'saco 2 kg', 'gelo-carvao', 699, 0, 0, false),
  ('gelo-de-coco', 'Gelo de Coco', 'unidade', 'gelo-carvao', 299, 10, 2790, false),
  ('gelo-saborizado-maracuja', 'Gelo Saborizado Maracujá', 'unidade', 'gelo-carvao', 299, 10, 2790, false),
  ('carvao-vegetal-3kg', 'Carvão Vegetal', 'saco 3 kg', 'gelo-carvao', 1990, 0, 0, false),
  ('combo-red-label-energetico', 'Combo Red Label + Energético', '1 Red Label 1 L, 4 Red Bull 250 ml e 4 gelos de coco', 'combos', 14990, 0, 0, true),
  ('combo-gin-tropical', 'Combo Gin Tropical', '1 Gin Eternity 900 ml, 1 Baly 2 L e 1 gelo 5 kg', 'combos', 4990, 0, 0, true),
  ('combo-churrasco', 'Combo Churrasco', '12 Brahma Duplo Malte lata, gelo 5 kg e carvão 3 kg', 'combos', 7990, 0, 0, true),
  ('combo-esquenta-vodka', 'Combo Esquenta', '1 Vodka Smirnoff 998 ml, 2 Baly 2 L e gelo 5 kg', 'combos', 8490, 0, 0, true),
  ('combo-heineken-24', 'Combo Heineken 24 latas', '24 Heineken lata 350 ml e 2 sacos de gelo 5 kg', 'combos', 14990, 0, 0, true);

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
