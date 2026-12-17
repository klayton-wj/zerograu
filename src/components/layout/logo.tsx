import Link from "next/link";
import { BrandMark } from "./brand-mark";

/** Logo do site (a arte já traz o nome ZERO GRAU). */
export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 text-tinta" aria-label="Zero Grau Bebidas, página inicial">
      <BrandMark size={Math.round(size * 1.35)} />
      <span className="hidden font-display text-[1.05rem] leading-none text-elefante-600 sm:block">BEBIDAS</span>
    </Link>
  );
}
