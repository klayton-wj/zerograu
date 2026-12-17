"use client";
import { useEffect, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { PRICE_RANGES, SIZE_RANGES, SORTS, activeCount, type Filters, type Range } from "@/lib/filters";
import { BRANDS, MANUFACTURERS, type Brand, type Manufacturer } from "@/lib/brands";
import { cn } from "@/lib/utils";

/** Fabricantes e marcas que podem ser escolhidos (só os que têm produto na lista). */
export type BrandChoices = { makers: Manufacturer[]; brands: Brand[]; hide?: boolean };
type Props = { value: Filters; onChange: (f: Filters) => void; total: number | null; choices: BrandChoices };

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

function Group({ title, ranges, selected, onToggle }: { title: string; ranges: Range[]; selected: string[]; onToggle: (id: string) => void }) {
  return (
    <fieldset>
      <legend className="mb-3 font-display text-lg">{title}</legend>
      <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
        {ranges.map((r) => {
          const on = selected.includes(r.id);
          return (
            <button key={r.id} type="button" aria-pressed={on} onClick={() => onToggle(r.id)}
              className={cn("min-h-11 rounded-full border-2 px-4 text-[0.95rem] font-bold transition-colors",
                on ? "border-tinta bg-tinta text-white" : "border-tinta/12 bg-white hover:border-tinta/40")}>
              {r.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

function Panel({ value, onChange, choices }: Omit<Props, "total">) {
  // Com fabricante escolhido, a lista de marcas mostra só as dele
  const brands = value.makers.length ? choices.brands.filter((b) => value.makers.includes(b.manufacturer.slug)) : choices.brands;
  const pickMaker = (id: string) => {
    const makers = toggle(value.makers, id);
    // Tira marcas que deixaram de caber nos fabricantes escolhidos
    const keep = value.brands.filter((b) => !makers.length || makers.includes(BRANDS.find((x) => x.slug === b)?.manufacturer.slug ?? ""));
    onChange({ ...value, makers, brands: keep });
  };
  return (
    <div className="flex flex-col gap-7">
      {!choices.hide && choices.makers.length > 1 && (
        <Group title="Fabricante" ranges={choices.makers.map((m) => ({ id: m.slug, label: m.name, min: 0, max: 0 }))} selected={value.makers} onToggle={pickMaker} />
      )}
      {!choices.hide && brands.length > 1 && (
        <Group title="Marca" ranges={brands.map((b) => ({ id: b.slug, label: b.name, min: 0, max: 0 }))} selected={value.brands}
          onToggle={(id) => onChange({ ...value, brands: toggle(value.brands, id) })} />
      )}
      <Group title="Volume" ranges={SIZE_RANGES} selected={value.sizes} onToggle={(id) => onChange({ ...value, sizes: toggle(value.sizes, id) })} />
      <Group title="Preço da unidade" ranges={PRICE_RANGES} selected={value.prices} onToggle={(id) => onChange({ ...value, prices: toggle(value.prices, id) })} />
      <fieldset>
        <legend className="mb-3 font-display text-lg">Atacado</legend>
        <button type="button" aria-pressed={value.box} onClick={() => onChange({ ...value, box: !value.box })}
          className={cn("min-h-11 rounded-full border-2 px-4 text-[0.95rem] font-bold transition-colors",
            value.box ? "border-sol bg-sol text-tinta" : "border-tinta/12 bg-white hover:border-tinta/40")}>
          Vende em caixa fechada
        </button>
      </fieldset>
    </div>
  );
}

/** Filtros da lista: devolve a lateral (computador) e a barra com a gaveta (celular) para a página encaixar. */
export function useProductFilters({ value, onChange, total, choices }: Props) {
  const [open, setOpen] = useState(false);
  const count = activeCount(value);
  const clear = () => onChange({ ...value, makers: [], brands: [], sizes: [], prices: [], box: false });
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [open]);

  const chips = [
    ...value.makers.map((id) => ({ key: `f-${id}`, label: MANUFACTURERS.find((m) => m.slug === id)?.name ?? id, remove: () => onChange({ ...value, makers: toggle(value.makers, id) }) })),
    ...value.brands.map((id) => ({ key: `m-${id}`, label: BRANDS.find((b) => b.slug === id)?.name ?? id, remove: () => onChange({ ...value, brands: toggle(value.brands, id) }) })),
    ...value.sizes.map((id) => ({ key: `t-${id}`, label: SIZE_RANGES.find((r) => r.id === id)!.label, remove: () => onChange({ ...value, sizes: toggle(value.sizes, id) }) })),
    ...value.prices.map((id) => ({ key: `p-${id}`, label: PRICE_RANGES.find((r) => r.id === id)!.label, remove: () => onChange({ ...value, prices: toggle(value.prices, id) }) })),
    ...(value.box ? [{ key: "caixa", label: "Vende em caixa fechada", remove: () => onChange({ ...value, box: false }) }] : []),
  ];

  return {
    sidebar: (
      <aside className="hidden lg:block" aria-label="Filtros">
        <div className="rounded-3xl bg-white p-6">
          <div className="mb-5 flex items-center justify-between">
            <p className="font-display text-xl">Filtrar</p>
            {count > 0 && <button onClick={clear} className="text-sm font-bold text-rosa hover:underline">Limpar</button>}
          </div>
          <Panel value={value} onChange={onChange} choices={choices} />
        </div>
      </aside>
    ),
    toolbar: (
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => setOpen(true)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-tinta/15 bg-white px-5 font-extrabold hover:border-tinta lg:hidden">
            <SlidersHorizontal className="size-5" aria-hidden /> Filtros{count > 0 && <span className="grid size-6 place-items-center rounded-full bg-rosa text-xs text-white">{count}</span>}
          </button>
          <p className="text-tinta-soft" aria-live="polite">{total === null ? "Carregando produtos..." : `${total} ${total === 1 ? "produto" : "produtos"}`}</p>
          <label className="ml-auto flex items-center gap-2 text-[0.95rem] font-bold">
            <span className="hidden sm:inline">Ordenar por</span>
            <select value={value.sort} onChange={(e) => onChange({ ...value, sort: e.target.value })} aria-label="Ordenar por"
              className="min-h-12 rounded-full border-2 border-tinta/15 bg-white px-4 font-bold">
              {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </label>
        </div>
        {chips.length > 0 && (
          <ul className="flex flex-wrap gap-2" aria-label="Filtros ativos">
            {chips.map((c) => (
              <li key={c.key}>
                <button onClick={c.remove} className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-sol-100 px-3.5 text-sm font-bold hover:bg-sol" aria-label={`Tirar filtro ${c.label}`}>
                  {c.label} <X className="size-4" aria-hidden />
                </button>
              </li>
            ))}
            <li><button onClick={clear} className="min-h-10 px-2 text-sm font-bold text-rosa hover:underline">Limpar tudo</button></li>
          </ul>
        )}
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
            <div className="absolute inset-0 bg-tinta/40" onClick={() => setOpen(false)} />
            <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-[2rem] bg-leite p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
              <div className="mb-6 flex items-center justify-between">
                <p className="font-display text-2xl">Filtrar</p>
                <button onClick={() => setOpen(false)} className="grid size-11 place-items-center rounded-full bg-white" aria-label="Fechar filtros"><X className="size-5" /></button>
              </div>
              <Panel value={value} onChange={onChange} choices={choices} />
              <div className="sticky bottom-0 mt-8 flex gap-3 bg-leite pt-3">
                {count > 0 && <button onClick={clear} className="min-h-13 flex-1 rounded-full border-2 border-tinta/15 font-extrabold">Limpar</button>}
                <button onClick={() => setOpen(false)} className="min-h-13 flex-[2] rounded-full bg-tinta font-extrabold text-white">
                  {total === null ? "Ver produtos" : `Ver ${total} ${total === 1 ? "produto" : "produtos"}`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    ),
  };
}
