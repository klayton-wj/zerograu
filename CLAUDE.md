# Zero Grau Bebidas — Site + Plataforma de Gestão (single-tenant)

Loja própria (varejo CPF + atacado CNPJ em caixa fechada) e painel da **Zero Grau Bebidas**, adega e distribuidora
em São Paulo, **filial da Casa da Bebida** (Goiânia, casadabebida.com.br): as bebidas vêm do estoque da Casa da Bebida.
Código derivado do projeto Molde & Cor (mesma arquitetura, que veio do Art Bebê). Venda proibida para menores de 18 anos.
Sistema **exclusivo desta empresa**: não existe `tenant_id`, plano de assinatura nem subdomínio por cliente.

## Arquitetura em uma frase
Next.js exportado como **site estático** (sem servidor) + **Supabase** fazendo tudo que é sensível:
Postgres com RLS, funções SQL (`rpc`) para preço/estoque/pedido, Edge Functions para pagamento, frete e marketplaces.

```
Navegador (Next.js estático)
  ├─ supabase-js (chave anon pública) ──► PostgREST + RLS ──► Postgres
  │                                         └─ RPC: quote_cart, place_order, check_document...
  └─ Edge Functions (Deno) ◄── webhooks Mercado Pago / Mercado Livre / Shopee
         └─ service_role: confirm_order_payment, import_marketplace_order, shipping_quotes
```

- **Hospedagem**: GitHub (código + Actions). GitHub Pages = homologação/demo (os termos do Pages
  proíbem e-commerce). Produção = Cloudflare Pages ligado ao mesmo repositório (grátis, uso comercial ok).
- **Banco**: Supabase, projeto `rnlftabwudmpnlnehspc` (endereço e chave anon no `deploy-pages.yml`; públicos, protegidos por RLS).
  Supabase. Free para desenvolver; Pro quando houver venda real (backups diários, sem pausa).
- Sem instalar nada no PC: o site sobe pelo workflow `.github/workflows/deploy-pages.yml`; as migrations são
  aplicadas no SQL Editor do Supabase, uma por vez, na ordem dos arquivos (ver README).

## Stack
Next.js 16 (App Router, `output: "export"`) · TypeScript · Tailwind CSS 4 · componentes próprios em
`src/components/ui` (estilo shadcn, sem CLI) · zod · lucide-react · Supabase (Postgres/Auth/Storage/Edge Functions/pg_cron)
· Mercado Pago (Pix/cartão) · Melhor Envio (frete) · APIs Mercado Livre e Shopee Open Platform.

## Regras que NÃO podem ser quebradas
1. **Preço, estoque, cupom e frete são calculados no banco.** O navegador manda só `variant_id`,
   quantidade e personalização. Nunca aceite preço vindo do cliente.
2. **Tudo com RLS ligado.** Tabela nova = `enable row level security` + policies na mesma migration.
3. **Funções internas** (`confirm_order_payment`, `import_marketplace_order`, `deduct_order_stock`...)
   têm `revoke execute ... from public, anon, authenticated` e só são chamadas por Edge Function com service_role.
   O Supabase dá EXECUTE para anon/authenticated por padrão: sempre revogue explicitamente.
4. **Preço de atacado** fica em `wholesale_prices` (RLS: só revendedor aprovado e equipe). Custos em
   `variant_costs`/`inventory_items` (só equipe). Não coloque custo ou preço de atacado em tabela pública.
5. **Dinheiro em centavos (int).** Documentos só com dígitos (CNPJ pode ter letras A-Z desde jul/2026).
6. **Migrations são imutáveis** depois de aplicadas em produção: mudança = nova migration.
7. Static export: **sem** Server Actions, route handlers dinâmicos, middleware/proxy, `cookies()`, ISR, `next/image` otimizado.
   Exceção: arquivos gerados no build com `export const dynamic = "force-static"` (`sitemap.ts`, `feeds/google.xml/route.ts`).
   Rotas dinâmicas precisam de `generateStaticParams` (build) ou query string (`/produto/?slug=`).

## Papéis e áreas
- `ADMIN` = dono: tudo. `ATENDIMENTO`: pedidos e clientes. `PRODUCAO`: pedidos, produção, estoque e entradas.
  O menu (`components/erp/shell.tsx`, `NAV_GROUPS.roles`) esconde o resto; o banco confere de novo em cada RPC/RLS.
- A proteção real é o RLS/RPC: `admin_save_product`, `set_role_by_email` exigem ADMIN; `create_manual_order` ADMIN/ATENDIMENTO.
- IA (Gemini, plano grátis): só recebe dados de PRODUTO, nunca de clientes/pedidos.

## SEO
- Seções têm página própria gerada no build: `/categoria/<slug>/` (H1, texto de abertura e "Sobre", TODOS os produtos
  no HTML via `StaticGrid` como fallback do `Suspense`, filtros por cima com `CatalogView`, JSON-LD CollectionPage +
  ItemList + Breadcrumb). Textos em `lib/seo.ts` (`SECTION_SEO`, `productTitle` = nome + volume, `productAlt`, com testes).
  `/produtos/?categoria=` redireciona para `/categoria/`. Nunca linke seção por query string.
- `/produto/[slug]/` é gerado no build (`src/lib/catalog-build.ts` lê o Supabase na hora do build) com metadata,
  Open Graph, JSON-LD Product e "Mais <seção>". Produto criado depois do build abre pela `not-found.tsx` até o próximo build.

## Convenções
- Interface e mensagens de erro em **pt-BR**; código (tabelas, colunas, funções, variáveis) em **inglês**.
- Valores de status/enums em pt-BR MAIÚSCULO: `AGUARDANDO_PAGAMENTO`, `NA_FILA_BORDADO`, `ATACADO`...
- Listas que podem passar de 1000 linhas (produtos, variações) usam `fetchAll` (`lib/supabase/fetch-all.ts`):
  o Supabase devolve no máximo 1000 por consulta. Filtros `in` com muitos ids vão em pedaços (`chunk`).
- Erros do banco já saem em pt-BR (`raise exception 'Estoque insuficiente para: %'`): mostre direto ao usuário.
- Links internos com barra final (`/entrar/`) por causa do `trailingSlash: true`.
- Visual Zero Grau (tokens com nomes herdados em `globals.css`): geada `#eef6f9` (leite), azul-noite `#0e1d2c` (tinta,
  também botão de compra = rosa), azul-gelo `#1fa9dc` (menta), âmbar de cerveja `#f2a516` (sol), espuma `#f7efe0` (linho),
  vinho `#7a2e3b` (lilás). Títulos Bagel Fat One 400, texto Manrope. Logo = arte da marca (floco de gelo com ZERO GRAU) em
  `public/logo-zerograu.png` e `-160.png`, usada por `BrandMark`; roxo `#6b3fd4` (lilás) e magenta `#d61f7f` das artes;
  fundo escuro `noite` `#0b1236`; faixa gelo/roxo/magenta (`Wave`) entre seções.
- Bebida alcoólica: aviso +18 na primeira visita (`components/layout/age-gate.tsx`, guardado no aparelho), cadastro exige
  18 anos (data de nascimento), rodapé e páginas com "Venda proibida para menores de 18 anos. Beba com moderação."
- Mobile primeiro: botões com no mínimo 48px de altura, inputs com `inputMode` certo, máscaras BR.

## Mapa do repositório
```
supabase/migrations/   0001 core · 0002 marketplaces · 0003 lucro/recompra · 0004 grants · 0005 vitrine · 0006 painel/central/envios
                       · 0008 canal Magalu · 0009 loja+SaaS completo (prioridade, avisos, lista de chá, avaliações, financeiro,
                       clientes, NF-e, histórico) · 0010 segredos no Vault + cron de avisos · 0011 custo do item só para equipe
                       · 0012/0013 estoque profissional (EAN interno, fornecedores, documentos, NF de compra, lookup_code)
                       · 0014 financeiro (contas, DRE, fluxo, recorrência), buscas/visitas, product_performance, ai_reports
                       · 0015 lucro por função protegida · 0016 Produção sem dados pessoais de clientes
                       · 0017-0020 dados de demonstração (admin_seed_demo / admin_remove_demo_data, contas @demo.zerograu.invalid)
                       · 0021 marcas: manufacturers (grupos, canal de compra) + brands + products.brand_id (leitura pública, escrita ADMIN)
supabase/seed.sql      configurações iniciais (nome da loja, atacado mínimo, feriados)
supabase/catalogo_zerograu.sql  GERADO por scripts/montar-demo.py: seções, fabricantes, 63 marcas, 210 produtos + os dos sócios
scripts/               catalogo_marcas.py = fabricantes, marcas, seções e produtos (com preço de referência);
                       montar-demo.py gera dele as ilustrações SVG em public/produtos/, src/lib/catalogo-demo.json,
                       src/lib/secoes.json, src/lib/marcas.json e o SQL. Produto novo: edite catalogo_marcas.py e rode o script.
                       importar-fornecedores.mjs = robô do GitHub Actions (branch importar-fornecedores) que lê o catálogo
                       público dos sócios Mega Adega (Tray) e Adega Zaidan (Nuvemshop), respeitando o robots.txt, e grava
                       data/fornecedores/<loja>.json; juntar-fornecedores.py cruza com o catálogo e gera catalogo_socios.py
                       (só o que a loja não tem, sem esgotados; preço = do sócio) e data/fotos.json (foto do sócio para cada
                       produto, inclusive os próprios quando é a mesma garrafa vendida por unidade; nunca foto de pack para
                       unidade; versão zero/sem açúcar separada; exceções em SEM_FOTO). baixar-fotos.mjs (Actions, workflow
                       baixar-fotos no mesmo branch) grava public/produtos/<slug>.webp (600 px). Decisão do dono: produto SEM
                       foto real NÃO vai para o site (montar-demo.py pula e lista em data/sem-foto.json); quando o próprio
                       fica fora, o anúncio do sócio (ex.: pack de 12 latas) entra no lugar (2ª passada do juntar). Seções vazias não são publicadas. O catálogo real virá
                       da exportação do painel da Casa da Bebida (plataforma MKX): o site deles bloqueia robôs (Cloudflare
                       + robots.txt contra IA), então NÃO raspe o site; use o arquivo exportado.
supabase/functions/    Edge Functions (Deno, arquivo único cada): ai-assistente (Gemini), frete e etiqueta (Melhor Envio),
                       pagamento + mp-webhook (Mercado Pago), notificar (Resend/WhatsApp), nfe (Focus NFe),
                       pedido-externo (Bling/Tiny/Make, segredo x-integration-secret), integracoes (status das chaves),
                       ia-analise (Gemini → Groq → OpenRouter; só números agregados, nunca dados de cliente),
                       apresentacao (contas de demonstração e sessões de uso único para os prints)
src/app/               loja (/, produtos, produto/[slug], carrinho = checkout, pedido/?n=, lista/?l=, listas/, trocas, privacidade),
                       conta (entrar, cadastro, minha-conta), feeds/google.xml,
                       painel/ (só ADMIN) e pedidos/ (Central de Pedidos: ADMIN, ATENDIMENTO, PRODUCAO)
src/components/        ui/, auth/, layout/ (consent = aviso de cookies), home/, store/ (vitrine, address-form, reviews, my-orders),
                       erp/ (shell = menu do sistema por papel, kit = tabela/KPI/abas, scanner = câmera/leitor, codes = EAN/QR,
                       chart, route = rota no "#"), painel/ (visao, estoque, compras, financeiro, inteligencia, catalogo,
                       gestao: produção/clientes/avaliações/avisos/histórico/ficha técnica, secoes, produtos)
src/lib/               supabase/client.ts, validators/documents.ts (CPF/CNPJ/CEP/telefone), brasil-api.ts
docs/ARQUITETURA.md    fluxos, modelo de dados e plano de sprints
```

## Loja
- `src/app/page.tsx`: faixa de avisos, cabeçalho com busca e menu de seções, abertura escura com a cena 3D
  (`components/home/hero-3d.tsx`, three.js carregado só no navegador: lata com o rótulo `public/lata-rotulo.jpg`,
  gotas, cubos de gelo, floco do logo ao fundo, geada e névoa; segue mouse e rolagem; parada com "reduzir movimento";
  pausa fora da tela), selos, grade de seções (`lib/editorial.ts`), "Mais pedidos" (destaques),
  abas por seção (`CategoryShelf`), "Para festa, bar e revenda" (produtos com caixa), como funciona, conta e atacado.
- Só vendemos os grupos combinados com o dono: Ambev, Heineken, Petrópolis, Coca-Cola FEMSA, Diageo, Pernod Ricard,
  Bacardi, Brown-Forman, Campari (+ Red Bull e Finlandia/Coca-Cola HBC). Lista em `scripts/catalogo_marcas.py`.
  Fabricante/marca: `lib/brands.ts` (de `marcas.json`), `Product.brands` (join `brands(manufacturers)`), página
  `/marca/<slug>/` gerada no build (`brandSeo` em `lib/seo.ts`), seção "Nossas marcas" (#marcas) na home.
- Fornecedores/sócios: Casa da Bebida (Goiânia), Bebida Online, Imigrantes Bebidas, Mega Adega e Adega Zaidan.
  Casa da Bebida, Bebida Online e Imigrantes bloqueiam robôs: NÃO raspe; use exportação/planilha ou XML de NF-e.
- Seções: Cervejas, Drinks prontos, Whisky, Vodka, Gin, Cachaça, Rum, Licores e aperitivos, Tequila/conhaque/saquê
  (`outros-destilados`), Vinhos, Espumantes, Energéticos, Refrigerantes/águas/sucos (`sem-alcool`), Gelo e carvão,
  Petiscos (`gourmet`), Acessórios, Combos e kits. Atalhos curtos em `CATEGORY_ALIASES`.
- Produto: variação "Unidade" (`attributes.embalagem = "Unidade"`) e, quando houver, "Caixa com N"
  (`embalagem = "Caixa"`, `quantidade = N`). `dimensions` guarda o VOLUME ("350 ml", "1 L"); em combos, o que vem.
  Atacado (CNPJ aprovado) em `wholesale_prices`. `hasBox` em `lib/catalog.ts`.
- Filtros (`lib/filters.ts`, com testes): fabricante (`fab`), marca (`marca`), volume (`vol`), preço da unidade (`preco`),
  vende em caixa (`caixa`), ordem. O filtro só mostra fabricantes/marcas que existem na lista (`brandOptions`).
- Fotos: reais, dos sites dos sócios (autorizado pelo dono, que é sócio deles). Sem foto = fora do site. Não use foto
  achada no Google (direitos de terceiros); fonte boa para as que faltam: BEES/HEI Shop ou fotos tiradas na loja. Preços: dos sócios (balcão) ou referência de mercado (dez/2026) nos 210 próprios. Há aviso de
  demonstração no site. Trocar pelos preços reais (com margem) antes de vender.
- Entrega em São Paulo em **1 a 3 dias úteis** (distribuidora): nunca prometa entrega no mesmo dia, "em minutos",
  "na hora" ou bebida entregue gelada. Frete combinado no WhatsApp (a função `frete`/Melhor Envio é herança e não se aplica).
  Não prometa frete grátis nem parcelamento sem o banco dizer.
## Comandos
`npm run dev` · `npm run build` (gera `out/`) · `npm test` (vitest) · `npm run typecheck`.
Banco: crie uma migration nova em `supabase/migrations/` e rode o conteúdo no SQL Editor do Supabase.

## Antes de entregar qualquer mudança
- `npm run typecheck && npm test && npm run build` sem erro.
- Migration nova: testada (local com `supabase db reset` ou num branch do Supabase) e com RLS + grants.
- Carrinho, checkout e atacado seguem as regras do banco (preço sempre calculado no banco).

## Integrações "prontas, só falta a chave"
- Cada função responde `{configured:false}` ou 503 com a mensagem do segredo que falta; o site cai no WhatsApp.
- Não mostre na loja nada que dependa de chave desligada (parcelamento só com `payments_online_enabled`).
- Avisos: triggers enfileiram em `notification_queue`; o cron `enviar-avisos` chama `notificar` a cada 2 min.
- Ainda não implementados (não ofereça na interface): desconto no Pix e NF-e automática ao pagar
  (colunas `pix_discount_percent` e `nfe_auto_on_paid` existem, sem uso).

## Sistema de gestão (ERP)
- Visual do sistema: classe `.erp` (fundo névoa, bordas `linha`, menu `marinho`), componentes de `components/erp/kit.tsx`.
  Números com `.num` (algarismos alinhados). Todo indicador novo leva `help` explicando em português simples.
- Estoque: saldo só muda por `stock_movements` (trigger). Entrada/saída/inventário = `stock_documents` em RASCUNHO →
  `confirm_stock_document` (custo médio, vínculo fornecedor×item, parcelas) → `cancel_stock_document` estorna.
- Códigos: `product_variants.barcode` (EAN-13 interno prefixo 20, gerado por trigger; `barcode_kind` GS1 quando houver),
  matérias-primas em `inventory_items.barcode`. Leitura sempre por `lookup_code` (aceita EAN, SKU ou link do QR).
- Compras de mercadoria (categoria "Compras de mercadoria") não contam como despesa no resultado: entram no CMV.

## Confirmação de cadastro por código
- Supabase Auth com SMTP do Gmail (senha de app) e modelo "Confirm sign up" = `supabase/templates/confirmacao.html` ({{ .Token }}).
- `components/auth/email-code.tsx` (`EmailCodeVerify`): verifyOtp type "email" (fallback "signup"), reenviar com espera de 60 s.
  Usado no fim do cadastro e no login quando a conta ainda não foi confirmada.
- Esqueci a senha (`/recuperar-senha/`): e-mail → código (kind "recovery", modelo "Reset password" =
  `supabase/templates/recuperar-senha.html`) → updateUser. `/redefinir-senha/` fica só para links antigos.
