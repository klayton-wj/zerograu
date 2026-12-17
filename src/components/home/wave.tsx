import { cn } from "@/lib/utils";

/** Faixa entre seções: gelo, âmbar e azul-noite (cores da marca).
 *  `className` e `flip` ficam por compatibilidade com o layout antigo. */
export function Wave({ className, flip }: { className?: string; flip?: boolean }) {
  return (
    <div aria-hidden className={cn("flex h-2 w-full", flip && "flex-row-reverse", className)}>
      <span className="flex-[3] bg-menta" /><span className="flex-[2] bg-lilas" /><span className="flex-[2] bg-magenta" />
    </div>
  );
}

/** Título de seção com o traço de três cores embaixo. */
export function SectionTitle({ children, kicker, className }: { children: React.ReactNode; kicker?: string; className?: string }) {
  return (
    <div className={className}>
      {kicker && <p className="mb-1 text-lg font-bold text-elefante-600">{kicker}</p>}
      <h2 className="text-4xl sm:text-5xl">{children}</h2>
      <span aria-hidden className="mt-3 flex h-1.5 w-24 overflow-hidden rounded-full"><span className="flex-[3] bg-menta" /><span className="flex-[2] bg-lilas" /><span className="flex-[2] bg-magenta" /></span>
    </div>
  );
}
