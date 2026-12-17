"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { BrandMark, Wordmark } from "./brand-mark";

const KEY = "zerograu:maior-de-18";

/** Aviso de maioridade na primeira visita (loja de bebida alcoólica). A resposta fica guardada no aparelho. */
export function AgeGate() {
  const path = usePathname() ?? "";
  const [state, setState] = useState<"checking" | "ask" | "ok" | "no">("checking");
  const yes = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let ok = false;
    try { ok = localStorage.getItem(KEY) === "1"; } catch { /* sem storage: pergunta de novo */ }
    setState(ok ? "ok" : "ask");
  }, []);
  useEffect(() => {
    if (state !== "ask" && state !== "no") return;
    document.body.style.overflow = "hidden";
    yes.current?.focus();
    return () => { document.body.style.overflow = ""; };
  }, [state]);

  // Equipe trabalhando no sistema não precisa ver o aviso
  if (state === "ok" || state === "checking" || /^\/(painel|pedidos)\b/.test(path)) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="idade-h" className="fixed inset-0 z-[100] grid place-items-center bg-tinta/95 p-5 backdrop-blur">
      <div className="w-full max-w-md rounded-[2rem] bg-white p-8 text-center shadow-2xl">
        <div className="flex items-center justify-center gap-2"><BrandMark size={52} /><Wordmark className="text-3xl" /></div>
        {state === "ask" ? (
          <>
            <h2 id="idade-h" className="mt-6 text-4xl">Você tem 18 anos ou mais?</h2>
            <p className="mt-3 text-tinta-soft">Este site vende bebidas alcoólicas. A venda é proibida para menores de 18 anos.</p>
            <div className="mt-7 flex flex-col gap-3">
              <button ref={yes} type="button" onClick={() => { try { localStorage.setItem(KEY, "1"); } catch { /* ignora */ } setState("ok"); }}
                className="min-h-14 rounded-full bg-tinta text-lg font-extrabold text-white hover:bg-rosa-escuro">Sim, tenho 18 anos ou mais</button>
              <button type="button" onClick={() => setState("no")} className="min-h-12 rounded-full border-2 border-tinta/15 font-extrabold hover:border-tinta">Não</button>
            </div>
          </>
        ) : (
          <>
            <h2 id="idade-h" className="mt-6 text-4xl">Volte quando fizer 18</h2>
            <p className="mt-3 text-tinta-soft">Este site é só para maiores de 18 anos.</p>
          </>
        )}
        <p className="mt-6 text-sm text-tinta-soft">Beba com moderação. Se beber, não dirija.</p>
      </div>
    </div>
  );
}
