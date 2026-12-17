import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { SignupForm } from "@/components/auth/signup-form";

export const metadata: Metadata = { title: "Criar cadastro" };

export default function CadastroPage() {
  return (
    <AuthShell aside={
      <>
        <h2 className="text-4xl">Sua adega de confiança, gelada e sem fila.</h2>
        <ul className="mt-6 flex flex-col gap-3 text-lg text-tinta/85">
          <li>Guarde endereços e repita o pedido da semana em dois toques.</li>
          <li>Acompanhe cada pedido pela sua conta.</li>
          <li>Bares, adegas e revendas com CNPJ compram com preço de atacado.</li>
          <li>Cadastro só para maiores de 18 anos.</li>
        </ul>
      </>
    }>
      <h1 className="text-3xl sm:text-4xl">Criar cadastro</h1>
      <p className="mb-8 mt-2 text-tinta-soft">Escolha como você vai comprar com a Zero Grau.</p>
      <SignupForm />
    </AuthShell>
  );
}
