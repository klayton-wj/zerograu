import Link from "next/link";
import { Building2, MapPin, MessageCircle, ShieldCheck, Snowflake, Truck, UserRound, Package } from "lucide-react";
import { StoreHeader } from "@/components/store/store-header";
import { StoreFooter, WhatsAppFloat } from "@/components/store/store-footer";
import { BoxShelf, CategoryShelf, FeaturedShelf } from "@/components/home/shelf";
import { Hero3D } from "@/components/home/hero-3d";
import { SectionTitle, Wave } from "@/components/home/wave";
import { DEMO_CATEGORIES, hasBox } from "@/lib/catalog";
import { buildProducts } from "@/lib/catalog-build";
import { lookFor } from "@/lib/editorial";
import { brandHref, BRANDS, MANUFACTURERS } from "@/lib/brands";
import { cn, whatsappLink } from "@/lib/utils";

const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

const TRUST = [
  { icon: Package, title: "Unidade ou caixa", text: "Varejo e atacado (CNPJ)", tint: "bg-elefante-100 text-elefante-600" },
  { icon: Truck, title: "Entrega em 1 a 3 dias", text: "Dias úteis, em São Paulo", tint: "bg-sol-100 text-[#8a5a00]" },
  { icon: MapPin, title: "Retire na loja", text: "Pede pelo site e busca pronto", tint: "bg-menta-100 text-elefante-600" },
  { icon: ShieldCheck, title: "Produto original", text: "Do estoque da Casa da Bebida", tint: "bg-lilas-100 text-lilas" },
];

const STEPS = [
  { title: "Escolha", text: "Monte o pedido no site: unidade ou caixa fechada." },
  { title: "Envie", text: "Finalize e o pedido chega pronto no nosso WhatsApp, com itens e endereço." },
  { title: "Receba", text: "Combinamos o frete no WhatsApp e entregamos em 1 a 3 dias úteis. Se preferir, retire na loja." },
];

export default async function Home() {
  const all = (await buildProducts()).map((p) => ({ ...p, description: null, seo_description: null }));
  const featured = all.filter((p) => p.featured).slice(0, 16);
  // Só fabricantes e marcas que têm produto no catálogo
  const withProducts = new Set(all.map((p) => p.brands?.slug).filter(Boolean));
  const makers = MANUFACTURERS.map((maker) => ({ maker, brands: BRANDS.filter((b) => b.manufacturer.slug === maker.slug && withProducts.has(b.slug)) }))
    .filter((m) => m.brands.length);
  const boxes = all.filter(hasBox).slice(0, 16);
  return (
    <>
      <StoreHeader />
      <main>
        {/* Abertura: cena 3D com a lata e o gelo */}
        <section className="relative overflow-hidden bg-noite text-white" aria-labelledby="h1">
          <div aria-hidden className="absolute inset-0 [background:radial-gradient(ellipse_at_75%_40%,rgba(47,214,255,.28)_0%,transparent_50%),radial-gradient(ellipse_at_95%_90%,rgba(214,31,127,.30)_0%,transparent_45%),radial-gradient(ellipse_at_10%_100%,rgba(107,63,212,.35)_0%,transparent_50%)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-2 px-5 lg:grid-cols-[1fr_1.1fr]">
            <Hero3D className="order-1 h-[360px] [mask-image:radial-gradient(closest-side,#000_72%,transparent)] sm:h-[440px] lg:order-2 lg:h-[600px]" />
            <div className="order-2 pb-12 lg:order-1 lg:py-16">
              <p className="text-lg font-bold text-elefante">Adega e distribuidora · São Paulo</p>
              <h1 id="h1" className="mt-3 bg-[linear-gradient(180deg,#ffffff_0%,#dff6ff_45%,#7fd6f7_62%,#eafaff_100%)] bg-clip-text text-5xl leading-[0.95] text-transparent drop-shadow-[0_0_24px_rgba(47,214,255,.35)] sm:text-6xl lg:text-7xl">
                Sua adega e distribuidora em São Paulo
              </h1>
              <p className="mt-5 max-w-xl text-lg text-white/80">
                Cervejas, whiskies, vodkas, gins, aperitivos, energéticos e refrigerantes das maiores marcas. Varejo por unidade e atacado em caixa fechada, com entrega em 1 a 3 dias úteis.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link href="/produtos/" className="inline-flex min-h-14 items-center rounded-full bg-sol px-8 text-lg font-extrabold text-tinta shadow-[0_0_30px_rgba(242,165,22,.35)] hover:bg-white">Ver cardápio</Link>
                <a href={whatsappLink("Oi! Vim pelo site da Zero Grau e quero fazer um pedido.")} target="_blank" rel="noreferrer"
                  className="inline-flex min-h-14 items-center gap-2 rounded-full border-2 border-[#3ee07a]/70 px-7 text-lg font-extrabold shadow-[0_0_24px_rgba(62,224,122,.25)] hover:border-white">
                  <MessageCircle className="size-5" aria-hidden /> Pedir no WhatsApp
                </a>
              </div>
            </div>
          </div>
        </section>
        <Wave />

        <section aria-label="Por que comprar na Zero Grau" className="mx-auto max-w-7xl px-5 pt-8">
          <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
            {TRUST.map((t) => (
              <li key={t.title} className="flex flex-col items-start gap-2 rounded-2xl bg-white p-3 sm:flex-row sm:items-center sm:gap-3 sm:rounded-3xl sm:p-4">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl sm:size-12 sm:rounded-2xl", t.tint)}><t.icon className="size-5 sm:size-6" aria-hidden /></span>
                <span className="leading-tight"><strong className="block text-[0.95rem] sm:text-base">{t.title}</strong><span className="text-[0.8rem] text-tinta-soft sm:text-sm">{t.text}</span></span>
              </li>
            ))}
          </ul>
        </section>

        {/* Categorias */}
        <section className="mx-auto max-w-7xl px-5 pt-14" aria-labelledby="cat-h">
          <SectionTitle kicker="cardápio"><span id="cat-h">O que você vai beber hoje?</span></SectionTitle>
          <ul className="mt-7 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
            {DEMO_CATEGORIES.map((c, i) => {
              const look = lookFor(c.slug, i);
              return (
                <li key={c.slug}>
                  <Link href={`/categoria/${c.slug}/`} className={cn("flex h-full min-h-28 flex-col items-center justify-center gap-2 rounded-3xl p-3 text-center font-extrabold leading-tight transition-transform hover:-translate-y-1", look.tint)}>
                    <look.icon className={cn("size-8", look.ink)} aria-hidden />
                    <span className="text-[0.9rem]">{c.name}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <FeaturedShelf initial={featured} />
        <CategoryShelf />
        <BoxShelf initial={boxes} />

        {/* Marcas por fabricante: cada marca tem página própria (/marca/<slug>/) */}
        <section id="marcas" className="mx-auto max-w-7xl scroll-mt-28 px-5 pt-16" aria-labelledby="marcas-h">
          <SectionTitle kicker="dos maiores fabricantes"><span id="marcas-h">Nossas marcas</span></SectionTitle>
          <ul className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {makers.map(({ maker, brands }) => (
              <li key={maker.slug} className="rounded-3xl bg-white p-5">
                <h3 className="font-sans text-lg font-extrabold">{maker.name}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {brands.map((b) => (
                    <li key={b.slug}>
                      <Link href={brandHref(b.slug)} className="inline-flex min-h-11 items-center rounded-full bg-leite px-4 text-[0.95rem] font-bold hover:bg-elefante-100">{b.name}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>

        {/* Como funciona */}
        <section className="mt-16 bg-nuvem" aria-labelledby="como-h">
          <div className="mx-auto max-w-7xl px-5 py-14">
            <SectionTitle kicker="simples assim"><span id="como-h">Como funciona</span></SectionTitle>
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4 rounded-3xl bg-white p-6">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tinta font-display text-2xl text-white">{i + 1}</span>
                  <span><strong className="block text-xl">{s.title}</strong><span className="text-tinta-soft">{s.text}</span></span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Conta e atacado */}
        <section className="mx-auto grid max-w-7xl gap-4 px-5 py-16 lg:grid-cols-2" aria-label="Sua conta">
          <div className="flex flex-col justify-between gap-6 rounded-[2rem] bg-white p-8">
            <div>
              <UserRound className="size-10 text-elefante-600" aria-hidden />
              <h2 className="mt-4 text-4xl">Crie sua conta</h2>
              <p className="mt-3 text-lg text-tinta-soft">Guarde seus endereços, acompanhe os pedidos e repita a compra da semana em dois toques. Só para maiores de 18 anos.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/cadastro/" className="inline-flex min-h-13 items-center rounded-full bg-tinta px-7 font-extrabold text-white hover:bg-rosa-escuro">Criar conta</Link>
              <Link href="/entrar/" className="inline-flex min-h-13 items-center rounded-full border-2 border-tinta/15 px-7 font-extrabold hover:border-tinta">Já tenho conta</Link>
            </div>
          </div>
          <div className="flex flex-col justify-between gap-6 rounded-[2rem] bg-tinta p-8 text-white">
            <div>
              <Building2 className="size-10 text-sol" aria-hidden />
              <h2 className="mt-4 text-4xl text-white">Atacado para bares e revenda</h2>
              <p className="mt-3 text-lg text-white/80">Tem CNPJ? Cadastre sua empresa: depois da aprovação, o preço de atacado aparece direto no site, em caixa fechada.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/cadastro/?tipo=empresa" className="inline-flex min-h-13 items-center rounded-full bg-sol px-7 font-extrabold text-tinta hover:bg-white">Cadastrar CNPJ</Link>
              <Link href="/revenda/" className="inline-flex min-h-13 items-center rounded-full border-2 border-white/30 px-7 font-extrabold hover:border-white">Como funciona</Link>
            </div>
          </div>
        </section>
      </main>
      <StoreFooter />
      <WhatsAppFloat />
    </>
  );
}
