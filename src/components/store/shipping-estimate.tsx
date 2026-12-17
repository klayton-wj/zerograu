"use client";
import { useState, type FormEvent } from "react";
import { Truck } from "lucide-react";
import { callFunction } from "@/lib/functions";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { maskCep } from "@/lib/validators/documents";
import { brl, whatsappLink } from "@/lib/utils";

type Option = { code: string; name: string; price_cents: number; days: number | null };

/** Simulação de frete pelos Correios na página da peça (não grava cotação; o valor final sai no carrinho). */
export function ShippingEstimate({ variantId, quantity, productName }: { variantId: string; quantity: number; productName: string }) {
  const [cep, setCep] = useState("");
  const [busy, setBusy] = useState(false);
  const [options, setOptions] = useState<Option[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isSupabaseConfigured) {
    return (
      <p className="mt-6 flex items-start gap-3 rounded-2xl bg-white p-4 text-[0.95rem]">
        <Truck className="mt-0.5 size-5 shrink-0 text-elefante-600" aria-hidden />
        <span>Enviamos pelos <strong>Correios</strong> (PAC e SEDEX) para todo o Brasil. Para saber o frete agora,{" "}
          <a className="font-bold text-elefante-600 underline" target="_blank" rel="noreferrer"
            href={whatsappLink(`Oi! Quanto fica o frete de ${quantity}x ${productName} para o CEP: `)}>fale com a gente no WhatsApp</a>.</span>
      </p>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) return setError("Digite o CEP com 8 números.");
    setBusy(true); setError(null); setOptions(null);
    try {
      const r = await callFunction<{ options: Option[] }>("frete", { cep: digits, items: [{ variant_id: variantId, quantity }], simulate: true });
      setOptions(r.options);
      if (!r.options.length) setError("Os Correios não atendem essa peça para esse CEP (pode ser maior que o limite de tamanho). Retire na fábrica ou combine a entrega pelo WhatsApp.");
    } catch (err) {
      setError(/Configuração pendente|MELHOR_ENVIO/i.test(String((err as Error)?.message))
        ? "O cálculo do frete ainda não está ligado. Combine a entrega pelo WhatsApp."
        : "Não conseguimos calcular o frete agora. Tente de novo em instantes.");
    } finally { setBusy(false); }
  };

  return (
    <div className="mt-6 rounded-2xl bg-white p-4">
      <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
        <label className="flex min-w-0 flex-1 flex-col gap-1.5 text-[0.95rem] font-bold">
          <span className="flex items-center gap-2"><Truck className="size-5 text-elefante-600" aria-hidden /> Calcular frete pelos Correios</span>
          <input value={cep} onChange={(e) => setCep(maskCep(e.target.value))} inputMode="numeric" autoComplete="postal-code" placeholder="00000-000"
            aria-label="CEP" className="min-h-12 rounded-full border-2 border-tinta/15 bg-leite px-4 font-normal" />
        </label>
        <button disabled={busy} className="min-h-12 rounded-full bg-tinta px-6 font-extrabold text-white hover:bg-rosa disabled:opacity-60">{busy ? "Calculando..." : "Calcular"}</button>
      </form>
      <a href="https://buscacepinter.correios.com.br/app/endereco/index.php" target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-tinta-soft underline">Não sei meu CEP</a>
      {error && <p className="mt-3 text-[0.95rem] text-erro" role="alert">{error}</p>}
      {options && options.length > 0 && (
        <ul className="mt-3 divide-y divide-tinta/8" aria-live="polite">
          {options.map((o) => (
            <li key={o.code} className="flex items-center justify-between gap-3 py-2.5 text-[0.95rem]">
              <span><strong>{o.name.replace(/^Correios\s*/i, "")}</strong>{o.days != null && <span className="text-tinta-soft"> · até {o.days} dias úteis</span>}</span>
              <strong className="num">{o.price_cents === 0 ? "Grátis" : brl(o.price_cents)}</strong>
            </li>
          ))}
        </ul>
      )}
      {options && options.length > 0 && <p className="mt-2 text-sm text-tinta-soft">Prazo contado depois da postagem. Peças pintadas têm o prazo de produção antes do envio.</p>}
    </div>
  );
}
