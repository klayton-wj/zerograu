import { ProductCard } from "./product-card";
import type { Product } from "@/lib/catalog";

/** Grade simples (sem filtros) usada no HTML gerado no build: é o que o Google lê antes do JavaScript.
 *  Seções grandes (centenas de vinhos) trazem só os primeiros no HTML; o resto carrega na página e cada
 *  produto tem a própria página no sitemap. */
export function StaticGrid({ products, total }: { products: Product[]; total?: number }) {
  const n = total ?? products.length;
  return (
    <div className="mt-8 lg:pl-[17rem]">
      <p className="mb-6 text-tinta-soft">{n} {n === 1 ? "produto" : "produtos"}</p>
      <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
        {products.map((p, i) => <ProductCard key={p.id} product={p} seed={i} />)}
      </div>
    </div>
  );
}
