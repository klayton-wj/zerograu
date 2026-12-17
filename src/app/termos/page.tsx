import { SiteHeader } from "@/components/layout/site-header";

export const metadata = { title: "Termos de uso" };

// TODO: substituir pelo texto aprovado pela Zero Grau (LGPD: finalidade, bases legais, retenção, contato do encarregado).
export default function Page() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-12">
        <h1 className="text-4xl">Termos de uso</h1>
        <p className="mt-4 text-tinta-soft">Texto em elaboração. Dúvidas: fale com a Zero Grau pelo WhatsApp.</p>
      </main>
    </>
  );
}
