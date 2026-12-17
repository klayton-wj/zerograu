import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AuthProvider } from "@/components/auth/auth-provider";
import { ConfigWarning } from "@/components/layout/config-warning";
import { Consent } from "@/components/layout/consent";
import { AgeGate } from "@/components/layout/age-gate";
import { SITE_URL } from "@/lib/catalog-build";

const description = "Adega e distribuidora em São Paulo: cervejas, whiskies, vodkas, gins, cachaças, licores, vinhos, energéticos, gelo e carvão. Varejo por unidade e atacado em caixa fechada, com entrega e retirada. Venda proibida para menores de 18 anos.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL + "/"),
  title: { default: "Zero Grau Bebidas | Adega e Distribuidora em São Paulo", template: "%s | Zero Grau Bebidas" },
  description,
  keywords: ["adega em são paulo", "distribuidora de bebidas", "bebidas atacado", "cerveja gelada delivery", "whisky", "vodka", "gin", "cachaça", "energético", "gelo", "combo de bebidas"],
  alternates: { canonical: "./" },
  openGraph: { type: "website", locale: "pt_BR", siteName: "Zero Grau Bebidas", title: "Zero Grau Bebidas | Adega e Distribuidora em São Paulo", description, images: [{ url: "share.jpg", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0e1d2c" };

const organization = {
  "@context": "https://schema.org",
  "@type": "LiquorStore",
  name: "Zero Grau Bebidas",
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  description,
  address: { "@type": "PostalAddress", addressLocality: "São Paulo", addressRegion: "SP", addressCountry: "BR" },
  areaServed: "BR",
  priceRange: "R$",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
        <AuthProvider>
          <ConfigWarning />
          {children}
          <Consent />
          <AgeGate />
        </AuthProvider>
      </body>
    </html>
  );
}
