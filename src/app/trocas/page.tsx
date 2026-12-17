import type { Metadata } from "next";
import { StoreHeader } from "@/components/store/store-header";
import { StoreFooter } from "@/components/store/store-footer";
import { whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Trocas e devoluções", description: "Como trocar ou devolver um produto da Zero Grau Bebidas: arrependimento, avaria na entrega, defeito e passo a passo.", alternates: { canonical: "./" } };

const BLOCKS: { t: string; p: string[] }[] = [
  { t: "Confira na entrega", p: ["Ao receber, confira os itens, o lacre e a validade na frente do entregador. Garrafa trincada, lata amassada com vazamento ou item faltando: recuse aquele item ou avise na hora pelo WhatsApp com uma foto. Trocamos ou devolvemos o valor."] },
  { t: "Arrependimento: 7 dias", p: ["Comprou pelo site e mudou de ideia? Você tem 7 dias corridos a partir do recebimento para desistir, como garante o Código de Defesa do Consumidor (art. 49).",
    "O produto precisa voltar lacrado, sem uso e em bom estado. Devolvemos o valor pago, incluindo o frete, pelo mesmo meio de pagamento. Bebida aberta, gelo e itens perecíveis não podem ser devolvidos por arrependimento, porque não podem mais ser vendidos."] },
  { t: "Produto com defeito", p: ["Bebida com sabor ou aspecto alterado, vazamento ou embalagem com defeito? Fale com a gente em até 30 dias (produtos não duráveis, CDC art. 26). Trocamos o produto ou devolvemos o valor."] },
  { t: "Atacado (CNPJ)", p: ["Pedidos de atacado têm a mesma garantia para avaria na entrega e defeito. Conferência de caixas e lacres é feita no recebimento."] },
  { t: "Como pedir", p: ["Mande no WhatsApp o número do pedido, fotos do produto e o motivo. Respondemos em até 1 dia útil e combinamos a retirada ou a troca na loja."] },
];

export default function TrocasPage() {
  return (
    <>
      <StoreHeader />
      <main className="mx-auto max-w-3xl px-5 py-10">
        <h1 className="text-4xl sm:text-5xl">Trocas e devoluções</h1>
        <p className="mt-3 text-lg text-tinta-soft">Se algum produto não chegou como você esperava, a gente resolve junto.</p>
        <div className="mt-8 flex flex-col gap-4">
          {BLOCKS.map((b) => (
            <section key={b.t} className="rounded-3xl bg-white p-5 sm:p-6">
              <h2 className="text-2xl">{b.t}</h2>
              {b.p.map((x) => <p key={x} className="mt-2">{x}</p>)}
            </section>
          ))}
        </div>
        <a href={whatsappLink("Oi! Quero trocar ou devolver um produto. Número do pedido: ")} target="_blank" rel="noreferrer"
          className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[#1f9d55] px-6 font-extrabold text-white">Pedir troca pelo WhatsApp</a>
      </main>
      <StoreFooter />
    </>
  );
}
