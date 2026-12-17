// Textos de SEO: título e "alt" de cada produto e a página de cada seção.
// Termos que as pessoas buscam: "adega", "delivery de bebidas", "atacado", nome da bebida + volume, "São Paulo".
import type { Product } from "./catalog";

/** Ex.: "Whisky Johnnie Walker Red Label 1 L" (o layout acrescenta "| Zero Grau Bebidas"). */
export function productTitle(p: Pick<Product, "name" | "dimensions">): string {
  const vol = p.dimensions && /\d\s*(ml|l)\b/i.test(p.dimensions) && !p.name.includes(p.dimensions) ? ` ${p.dimensions}` : "";
  return `${p.name}${vol}`.slice(0, 60);
}

/** Texto alternativo da imagem: o produto e o volume. */
export function productAlt(p: Pick<Product, "name" | "dimensions">): string {
  return `${p.name}${p.dimensions ? `, ${p.dimensions}` : ""}`;
}

export type SectionSeo = { title: string; description: string; intro: string; about: string[] };

const ENTREGA = "Entregamos em São Paulo em 1 a 3 dias úteis, ou você retira na loja. Com CNPJ, compre em caixa fechada com preço de atacado.";

/** Título, descrição e textos de cada seção (página /categoria/<slug>/). */
export const SECTION_SEO: Record<string, SectionSeo> = {
  cervejas: {
    title: "Cerveja Gelada em Lata, Long Neck e Garrafa",
    description: "Cervejas geladas em lata, long neck e garrafa: Heineken, Brahma, Skol, Corona, Stella e mais. Por unidade ou caixa fechada, com entrega em São Paulo.",
    intro: "Cervejas geladas em lata, long neck e garrafa, por unidade ou caixa fechada.",
    about: ["Das pilsen do dia a dia às puro malte e premium, com opção zero álcool. Para festa e churrasco, a caixa fechada sai mais barata por unidade.", ENTREGA],
  },
  whisky: {
    title: "Whisky: Johnnie Walker, Jack Daniel's, Chivas e Mais",
    description: "Whiskies escoceses, americanos e irlandeses: Johnnie Walker, Jack Daniel's, Chivas Regal, Old Parr, Buchanan's e Jameson. Entrega em São Paulo.",
    intro: "Whiskies escoceses, bourbons e irlandeses, originais e lacrados.",
    about: ["Do blend para o dia a dia aos rótulos 12 e 18 anos para presentear. Monte também um combo com energético e gelo de coco.", ENTREGA],
  },
  vodka: {
    title: "Vodka: Smirnoff, Absolut, Grey Goose e Mais",
    description: "Vodkas nacionais e importadas: Smirnoff, Absolut, Ketel One, Grey Goose, Belvedere e Cîroc. Por unidade ou caixa, com entrega em São Paulo.",
    intro: "Vodkas nacionais e importadas para drink, caipiroska e balada.",
    about: ["Das mais vendidas para o esquenta às premium para presentear. Combine com energético e gelo no mesmo pedido.", ENTREGA],
  },
  gin: {
    title: "Gin: Tanqueray, Beefeater, Bombay e Mais",
    description: "Gins London Dry e saborizados: Tanqueray, Beefeater, Gordon's, Bombay Sapphire, Seagers, Eternity e Rocks. Entrega em São Paulo.",
    intro: "Gins London Dry e saborizados para gin tônica e drinks.",
    about: ["Leve também a água tônica, o energético e o gelo para a gin tônica sair completa.", ENTREGA],
  },
  cachaca: {
    title: "Cachaça: 51, Pitú, Velho Barreiro, Ypióca e Mais",
    description: "Cachaças populares e artesanais: 51, Pitú, Velho Barreiro, Sagatiba, Salinas e Ypióca. Por unidade ou caixa, com entrega em São Paulo.",
    intro: "Cachaças populares, envelhecidas e artesanais para caipirinha e dose.",
    about: ["Da caipirinha do churrasco às envelhecidas para apreciar pura.", ENTREGA],
  },
  destilados: {
    title: "Rum, Tequila e Conhaque",
    description: "Rum Bacardí, Montilla e Havana Club, tequila José Cuervo e conhaques Dreher e São João da Barra. Entrega em São Paulo.",
    intro: "Rum, tequila e conhaque para drinks e doses.",
    about: ["Base para mojito, cuba libre, margarita e o conhaque de sempre.", ENTREGA],
  },
  licores: {
    title: "Licores, Aperitivos e Vermutes",
    description: "Campari, Aperol, Martini, Cinzano, Jägermeister, Baileys, Cointreau e mais. Aperitivos e licores com entrega em São Paulo.",
    intro: "Aperitivos, vermutes, licores e bebidas prontas.",
    about: ["Para o Aperol spritz, o negroni, a dose gelada e a sobremesa.", ENTREGA],
  },
  vinhos: {
    title: "Vinhos e Espumantes",
    description: "Vinhos tintos, brancos e espumantes nacionais e importados, por garrafa ou caixa. Entrega em São Paulo.",
    intro: "Vinhos tintos, brancos e espumantes para o jantar e a comemoração.",
    about: ["Do vinho suave do dia a dia ao espumante do brinde.", ENTREGA],
  },
  energeticos: {
    title: "Energéticos, Refrigerantes e Água",
    description: "Energéticos Red Bull, Monster, Baly e TNT, refrigerantes, água tônica e água mineral. Com entrega em São Paulo.",
    intro: "Energéticos, refrigerantes, água tônica e água mineral, para acompanhar o pedido.",
    about: ["O par certo para whisky, vodka e gin, e opções sem álcool para quem não bebe.", ENTREGA],
  },
  "gelo-carvao": {
    title: "Gelo, Gelo de Coco e Carvão",
    description: "Gelo em cubo, gelo de coco, gelo saborizado e carvão vegetal para churrasco. Entrega em São Paulo.",
    intro: "Gelo em cubo, gelo de coco, gelo saborizado e carvão.",
    about: ["Para a festa e o churrasco: o gelo e o carvão vão no mesmo pedido.", ENTREGA],
  },
  combos: {
    title: "Combos de Bebida para Churrasco e Esquenta",
    description: "Combos de whisky com energético, gin tropical, cerveja com gelo e carvão. Preço fechado, entrega em São Paulo.",
    intro: "Combos prontos com bebida, energético, gelo e carvão, com preço fechado.",
    about: ["É só escolher o combo e pedir. Quer montar o seu? Chame no WhatsApp.", ENTREGA],
  },
};

export const sectionHref = (slug: string) => `/categoria/${slug}/`;
