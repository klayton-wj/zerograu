import Link from "next/link";
import { BrandMark, Wordmark } from "./brand-mark";

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2 text-tinta" aria-label="Zero Grau Bebidas, página inicial">
      <BrandMark size={size} />
      <Wordmark className="text-[1.6rem] leading-none" />
    </Link>
  );
}
