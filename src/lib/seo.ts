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
    title: "Cerveja em Lata, Long Neck, Garrafa e Litrão",
    description: "Cervejas Skol, Brahma, Heineken, Amstel, Itaipava, Corona, Stella, Budweiser, Eisenbahn e mais, por unidade ou caixa fechada. Entrega em São Paulo.",
    intro: "Cervejas em lata, long neck, garrafa e litrão, por unidade ou caixa fechada.",
    about: ["Das pilsen do dia a dia às puro malte, premium e zero álcool, dos grupos Ambev, Heineken, Petrópolis e Coca-Cola FEMSA. Para festa, bar e revenda, a caixa fechada sai mais barata por unidade.", ENTREGA],
  },
  "drinks-prontos": {
    title: "Drinks Prontos: Beats e Smirnoff Ice",
    description: "Beats Senses, GT, Red Mix e Tropical, Smirnoff Ice long neck e lata. Por unidade ou pack, com entrega em São Paulo.",
    intro: "Bebidas mistas prontas para beber: Beats e Smirnoff Ice.",
    about: ["Para o esquenta e a festa, sem precisar montar o drink.", ENTREGA],
  },
  whisky: {
    title: "Whisky: Johnnie Walker, Jack Daniel's, Chivas e Mais",
    description: "Johnnie Walker, Jack Daniel's, Chivas Regal, Buchanan's, Old Parr, Ballantine's, Jameson, Dewar's e bourbons. Entrega em São Paulo.",
    intro: "Whiskies escoceses, americanos e irlandeses, originais e lacrados.",
    about: ["Do blend para o dia a dia aos rótulos 12, 18 e 21 anos para presentear. Monte também um combo com energético.", ENTREGA],
  },
  vodka: {
    title: "Vodka: Smirnoff, Absolut, Cîroc, Grey Goose e Mais",
    description: "Vodkas Smirnoff, Absolut, Orloff, Skyy, Finlandia, Cîroc e Grey Goose, com sabores. Por unidade ou caixa, com entrega em São Paulo.",
    intro: "Vodkas tradicionais, saborizadas e premium para drink e caipiroska.",
    about: ["Das mais vendidas para o esquenta às premium para presentear. Combine com energético no mesmo pedido.", ENTREGA],
  },
  gin: {
    title: "Gin: Tanqueray, Beefeater, Bombay Sapphire e Gordon's",
    description: "Gins Tanqueray, Beefeater, Bombay Sapphire e Gordon's, London Dry e saborizados. Entrega em São Paulo.",
    intro: "Gins London Dry e saborizados para gin tônica e drinks.",
    about: ["Leve também a água tônica Schweppes para a gin tônica sair completa.", ENTREGA],
  },
  cachaca: {
    title: "Cachaça Sagatiba",
    description: "Cachaça Sagatiba Pura para caipirinha e drinks, por unidade ou caixa fechada. Entrega em São Paulo.",
    intro: "Cachaça para caipirinha e drinks.",
    about: ["A base da caipirinha do churrasco.", ENTREGA],
  },
  rum: {
    title: "Rum Bacardí: Carta Blanca, Carta Oro e Sabores",
    description: "Rum Bacardí Carta Blanca, Carta Oro, Big Apple, Mojito e Limón, por unidade ou caixa fechada. Entrega em São Paulo.",
    intro: "Rum branco, dourado e saborizado para drinks.",
    about: ["Base para mojito, cuba libre e daiquiri.", ENTREGA],
  },
  licores: {
    title: "Aperitivos e Licores: Campari, Aperol e Malibu",
    description: "Campari, Aperol, Malibu e Wild Turkey American Honey, por unidade ou caixa fechada. Entrega em São Paulo.",
    intro: "Aperitivos e licores para spritz, negroni e drinks.",
    about: ["Para o Aperol spritz, o negroni e o drink tropical.", ENTREGA],
  },
  energeticos: {
    title: "Energéticos: Red Bull, Monster e TNT",
    description: "Energéticos Red Bull, Monster Energy e TNT em lata, tradicionais, zero açúcar e sabores. Por unidade ou caixa, com entrega em São Paulo.",
    intro: "Energéticos em lata, tradicionais, zero açúcar e sabores.",
    about: ["O par certo para whisky, vodka e gin.", ENTREGA],
  },
  "sem-alcool": {
    title: "Refrigerantes, Água Tônica, Água e Sucos",
    description: "Coca-Cola, Guaraná Antarctica, Fanta, Sprite, Kuat, Schweppes, Água Crystal e Del Valle, em lata e garrafa. Entrega em São Paulo.",
    intro: "Refrigerantes, água tônica, água mineral e sucos.",
    about: ["Para acompanhar o pedido e para quem não bebe álcool.", ENTREGA],
  },
  "outros-destilados": {
    title: "Tequila, Conhaque, Saquê e Outros Destilados",
    description: "Tequilas, conhaques, saquês, vermutes e outros destilados, por unidade. Entrega em São Paulo.",
    intro: "Tequila, conhaque, saquê, vermute e outros destilados.",
    about: ["Para a dose, o drink e o presente.", ENTREGA],
  },
  vinhos: {
    title: "Vinhos Tintos, Brancos e Rosés",
    description: "Vinhos nacionais e importados, tintos, brancos e rosés, por unidade. Entrega em São Paulo.",
    intro: "Vinhos nacionais e importados: tintos, brancos e rosés.",
    about: ["Do vinho do dia a dia ao rótulo para presentear.", ENTREGA],
  },
  espumantes: {
    title: "Espumantes, Prosecco e Champagne",
    description: "Espumantes nacionais, prosecco e champagne para brindar, por unidade. Entrega em São Paulo.",
    intro: "Espumantes, prosecco e champagne.",
    about: ["Para o brinde da festa e da comemoração.", ENTREGA],
  },
  "gelo-carvao": {
    title: "Gelo e Carvão",
    description: "Gelo e carvão para o churrasco e a festa. Combine a entrega ou a retirada no WhatsApp.",
    intro: "Gelo e carvão para o churrasco e a festa.",
    about: ["Gelo derrete: combine no WhatsApp a retirada na loja ou o melhor horário de entrega.", ENTREGA],
  },
  gourmet: {
    title: "Petiscos e Produtos Gourmet",
    description: "Petiscos, azeites, geleias e produtos gourmet para acompanhar a bebida. Entrega em São Paulo.",
    intro: "Petiscos e produtos gourmet para acompanhar a bebida.",
    about: ["Para montar a mesa de petiscos junto com o pedido.", ENTREGA],
  },
  acessorios: {
    title: "Acessórios para Bar e Vinho",
    description: "Taças, copos, saca-rolhas, baldes e acessórios de bar. Entrega em São Paulo.",
    intro: "Taças, copos, saca-rolhas, baldes e acessórios de bar.",
    about: ["Tudo para servir bem em casa ou no bar.", ENTREGA],
  },
  combos: {
    title: "Combos e Kits de Bebida",
    description: "Combos de bebida com energético e refrigerante e kits para presentear, com preço fechado. Entrega em São Paulo.",
    intro: "Combos prontos e kits para presentear, com preço fechado.",
    about: ["É só escolher o combo ou o kit e pedir. Quer montar o seu? Chame no WhatsApp.", ENTREGA],
  },
};

/** Textos da página de uma marca (/marca/<slug>/). */
export function brandSeo(brand: { name: string; manufacturer: { name: string } }, sections: string[]): SectionSeo {
  const what = sections.length ? sections.map((s) => s.toLowerCase()).join(", ").replace(/, ([^,]*)$/, " e $1") : "bebidas";
  const description = `${brand.name} na Zero Grau Bebidas, adega e distribuidora em São Paulo: ${what}, por unidade ou caixa fechada com preço de atacado para CNPJ.`;
  return {
    title: `${brand.name}: Varejo e Atacado em São Paulo`,
    description: description.length > 160 ? `${description.slice(0, 157).replace(/\s+\S*$/, "")}...` : description,
    intro: `Todos os produtos ${brand.name} que vendemos, da ${brand.manufacturer.name}.`,
    about: [`Produtos ${brand.name} originais, do estoque da Casa da Bebida. Por unidade no varejo ou em caixa fechada no atacado.`, ENTREGA],
  };
}

export const sectionHref = (slug: string) => `/categoria/${slug}/`;
