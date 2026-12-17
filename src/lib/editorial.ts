import { Beer, CupSoda, Flame, GlassWater, Gift, Martini, Sparkles, Wine, Snowflake, Zap, Grape, PartyPopper, Utensils, Wrench, Droplets, type LucideIcon } from "lucide-react";

/** Cor e ícone de cada seção da loja (ver scripts/montar-demo.py). */
export const CATEGORY_LOOK: Record<string, { icon: LucideIcon; tint: string; ink: string }> = {
  cervejas: { icon: Beer, tint: "bg-sol-100", ink: "text-[#8a5a00]" },
  whisky: { icon: GlassWater, tint: "bg-algodao-100", ink: "text-[#8a5a00]" },
  vodka: { icon: Snowflake, tint: "bg-elefante-100", ink: "text-elefante-600" },
  gin: { icon: Martini, tint: "bg-menta-100", ink: "text-elefante-600" },
  cachaca: { icon: Wine, tint: "bg-sol-100", ink: "text-[#8a5a00]" },
  "drinks-prontos": { icon: Sparkles, tint: "bg-menta-100", ink: "text-elefante-600" },
  rum: { icon: Flame, tint: "bg-algodao-100", ink: "text-[#8a3a00]" },
  licores: { icon: Sparkles, tint: "bg-lilas-100", ink: "text-lilas" },
  energeticos: { icon: Zap, tint: "bg-elefante-100", ink: "text-elefante-600" },
  "sem-alcool": { icon: CupSoda, tint: "bg-nuvem", ink: "text-tinta" },
  combos: { icon: Gift, tint: "bg-sol-100", ink: "text-[#8a5a00]" },
  "outros-destilados": { icon: Flame, tint: "bg-lilas-100", ink: "text-lilas" },
  vinhos: { icon: Grape, tint: "bg-lilas-100", ink: "text-lilas" },
  espumantes: { icon: PartyPopper, tint: "bg-sol-100", ink: "text-[#8a5a00]" },
  "gelo-carvao": { icon: Droplets, tint: "bg-nuvem", ink: "text-tinta" },
  gourmet: { icon: Utensils, tint: "bg-algodao-100", ink: "text-[#8a3a00]" },
  acessorios: { icon: Wrench, tint: "bg-nuvem", ink: "text-tinta" },
};
const FALLBACK = Object.values(CATEGORY_LOOK);
export const lookFor = (slug: string, i = 0) => CATEGORY_LOOK[slug] ?? FALLBACK[i % FALLBACK.length] ?? { icon: Grape, tint: "bg-nuvem", ink: "text-tinta" };
