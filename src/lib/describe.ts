// Descrição do produto no catálogo de reserva (sem banco). Só afirma o que vale para qualquer bebida da loja.
import { hasBox, type Product } from "./catalog";

export function fullDescription(p: Product): string {
  const vol = p.dimensions ? ` (${p.dimensions})` : "";
  const box = hasBox(p);
  return [
    p.categories?.slug === "combos"
      ? `${p.name}: ${p.dimensions}. Original, do estoque da Casa da Bebida.`
      : `${p.name}${vol}, original e lacrado, direto do estoque da Zero Grau Bebidas em São Paulo.`,
    box ? "Comprando a caixa fechada, cada unidade sai mais barata. Bom para festa, bar e revenda." : "",
    "Entregamos em São Paulo em 1 a 3 dias úteis, ou você retira na loja. O frete é combinado no WhatsApp depois do pedido.",
    "Venda proibida para menores de 18 anos. Beba com moderação. Se beber, não dirija.",
  ].filter(Boolean).join("\n\n");
}

export function seoDescription(p: Product): string {
  return `${p.name}${p.dimensions ? ` ${p.dimensions}` : ""} na Zero Grau Bebidas, adega em São Paulo. Entrega em 1 a 3 dias úteis ou retirada. Varejo e atacado.`.slice(0, 158);
}

/** Junta a descrição completa a um produto do catálogo de reserva. */
export async function withDescription(p: Product): Promise<Product> {
  return { ...p, description: fullDescription(p), seo_description: seoDescription(p) };
}
