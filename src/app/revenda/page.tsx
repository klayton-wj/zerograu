import Link from "next/link";
import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Atacado para bares, adegas e revenda", description: "Compre bebidas em caixa fechada com preço de atacado na Zero Grau Bebidas, em São Paulo. Cadastro com CNPJ." };

const STEPS = [
  { t: "Cadastre sua empresa", d: "Com CNPJ (MEI também vale). A gente confere e libera o atacado, normalmente em até 1 dia útil." },
  { t: "Compre em caixa fechada", d: "Com o cadastro aprovado, o preço de atacado aparece direto no site, em cada produto." },
  { t: "Reponha quando quiser", d: "Seus pedidos ficam salvos para repetir a compra da semana em poucos toques." },
];

export default function RevendaPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-14">
        <h1 className="text-4xl sm:text-5xl">Atacado para bar, adega e revenda</h1>
        <p className="mt-4 max-w-2xl text-lg text-tinta-soft">Cervejas, destilados, energéticos e refrigerantes em caixa fechada, com o estoque da Casa da Bebida. Entrega em São Paulo ou retirada na loja.</p>
        <ol className="mt-10 grid gap-6 sm:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rounded-3xl bg-white p-6">
              <span className="grid size-9 place-items-center rounded-full bg-sol font-extrabold">{i + 1}</span>
              <h2 className="mt-4 text-xl">{s.t}</h2>
              <p className="mt-1 text-tinta-soft">{s.d}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/cadastro/?tipo=empresa" className="inline-flex min-h-12 items-center rounded-full bg-tinta px-6 font-bold text-white">Cadastrar meu CNPJ</Link>
          <a href={whatsappLink("Oi! Quero comprar no atacado da Zero Grau.")} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center rounded-full border-2 border-tinta/15 px-6 font-bold">Tirar dúvidas no WhatsApp</a>
        </div>
      </main>
    </>
  );
}
