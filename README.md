# Zero Grau Bebidas — loja, conta do cliente e painel

Site da **Zero Grau Bebidas**, adega e distribuidora em São Paulo (filial da Casa da Bebida): loja com abas por tipo
de bebida, compra por unidade ou caixa fechada, cadastro e login de cliente (CPF) e de empresa (CNPJ, com preço de
atacado depois de aprovado), carrinho com pedido pelo WhatsApp, aviso +18, painel do dono e Central de Pedidos.

Código no GitHub, banco no Supabase, site publicado pelo GitHub Actions. Nada para instalar no computador.

> Visão técnica e regras para a IA: [`CLAUDE.md`](CLAUDE.md).

## Situação atual

- **Modo demonstração.** Sem as chaves do Supabase o site funciona com o catálogo de exemplo
  (`scripts/catalogo_marcas.py`): 210 produtos de 63 marcas dos grupos Ambev, Heineken, Petrópolis, Coca-Cola FEMSA,
  Diageo, Pernod Ricard, Bacardi, Brown-Forman e Campari, com **ilustrações** no lugar de fotos e **preços de referência**
  de mercado (lojas online, dez/2026).
  Há aviso disso no site. Cadastro e login só funcionam depois de ligar o banco.
- **Catálogo real:** virá da exportação de produtos do painel da Casa da Bebida (plataforma MKX), em planilha.

## Quem acessa o quê

| Quem | Onde entra | O que vê |
|---|---|---|
| Cliente (CPF, 18+) | `/minha-conta/` | Dados, endereços, pedidos |
| Empresa (CNPJ) | `/minha-conta/` | Igual ao cliente + preço de atacado depois de aprovado |
| **Dono** (ADMIN) | `/painel/` | Tudo: produtos, banners, cupons, revendedores, equipe, integrações, configurações |
| **Atendimento** | `/pedidos/` | Central de Pedidos, pedido manual, cancelar |

## 1. Publicar o site (GitHub Pages)

1. **Settings → Pages → Source = GitHub Actions.** O workflow `.github/workflows/deploy-pages.yml` publica a cada push
   na `main` e a cada 6 horas.
2. **Settings → Secrets and variables → Actions → Variables** (opcionais até ligar o banco):
   `NEXT_PUBLIC_WHATSAPP` (só dígitos com DDI, ex.: 5511999999999), `NEXT_PUBLIC_INSTAGRAM` (sem @),
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

> O GitHub Pages serve para homologação: os termos dele proíbem loja virtual. Para vender de verdade, ligue o mesmo
> repositório no **Cloudflare Pages** (grátis, uso comercial liberado) com um domínio próprio.

## 2. Banco de dados (Supabase → SQL Editor)

Crie um projeto no Supabase e rode, **uma vez cada e nesta ordem**, todos os arquivos de `supabase/migrations/`
(ordem do nome do arquivo). Depois:

1. `supabase/seed.sql` — nome da loja, atacado mínimo, feriados
2. `supabase/catalogo_zerograu.sql` — seções, fabricantes, marcas, produtos (unidade e caixa), preço de atacado e banners

**Virar dono do painel** (troque pelo e-mail da sua conta no site):
```sql
update public.profiles set role = 'ADMIN' where email = 'seu@email.com';
```

Supabase → **Authentication → URL Configuration**: Site URL e Redirect URL do endereço do site
(ex.: `https://klayton-wj.github.io/zerograu/**`). Modelos de e-mail com código em `supabase/templates/`.

## 3. Trocar o catálogo de demonstração

Mude a lista em `scripts/catalogo_marcas.py` (fabricantes, marcas, produtos e preços; ou, quando chegar a planilha da Casa da Bebida, um script de importação)
e rode `python3 scripts/montar-demo.py`: ele refaz `src/lib/catalogo-demo.json`, `src/lib/secoes.json`, `src/lib/marcas.json`, as imagens em
`public/produtos/` e `supabase/catalogo_zerograu.sql`. Fotos reais: coloque em `public/produtos/<slug>.webp` ou envie
pelo painel.

## Comandos

`npm run dev` · `npm run build` (gera `out/`) · `npm test` · `npm run typecheck`
