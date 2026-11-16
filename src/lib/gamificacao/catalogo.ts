/**
 * Gamificação: estrelas do calendário, moedas e catálogo da lojinha de avatares.
 * Os valores das estrelas espelham public.star_coins (migration 20261116000300).
 * Itens novos chegam em LOTES temáticos: basta acrescentar um lote e os itens dele.
 */

export type Tier = "ouro" | "prata" | "bronze" | "azul";

export const STARS: Record<Tier, { label: string; sections: number; coins: number; fill: string; stroke: string; text: string }> = {
  ouro: { label: "Estrela de ouro", sections: 4, coins: 10, fill: "#f2c94c", stroke: "#b8860b", text: "4 seções" },
  prata: { label: "Estrela de prata", sections: 3, coins: 6, fill: "#d9dee5", stroke: "#8a96a3", text: "3 seções" },
  bronze: { label: "Estrela de bronze", sections: 2, coins: 3, fill: "#d9925b", stroke: "#8c5228", text: "2 seções" },
  azul: { label: "Estrela azul de consideração", sections: 1, coins: 1, fill: "#7fb3ea", stroke: "#2f6aa8", text: "1 seção" },
};

export const TIERS: Tier[] = ["ouro", "prata", "bronze", "azul"];

export function tierFor(done: number): Tier | null {
  if (done >= 4) return "ouro";
  if (done === 3) return "prata";
  if (done === 2) return "bronze";
  if (done === 1) return "azul";
  return null;
}

export type Slot = "fundo" | "roupa" | "cabeca" | "acessorio" | "sapatos";
export const SLOTS: { id: Slot; label: string }[] = [
  { id: "cabeca", label: "Cabeça" },
  { id: "roupa", label: "Roupa" },
  { id: "acessorio", label: "Acessórios" },
  { id: "sapatos", label: "Sapatos" },
  { id: "fundo", label: "Cenário" },
];

export type Item = { slug: string; lote: string; slot: Slot; nome: string; preco: number; descricao: string };
export type Lote = { slug: string; titulo: string; descricao: string; destaque: string };

export const LOTES: Lote[] = [
  { slug: "basico", titulo: "Guarda-roupa básico", descricao: "Peças do dia a dia, grátis para começar.", destaque: "#1d3f63" },
  { slug: "natal-2026", titulo: "Lote de Natal 2026", descricao: "Edição especial de fim de ano: troque suas estrelas por peças natalinas.", destaque: "#b42318" },
];

export const ITEMS: Item[] = [
  // Básico (grátis)
  { slug: "fundo-escritorio", lote: "basico", slot: "fundo", nome: "Escritório", preco: 0, descricao: "Um dia comum de trabalho." },

  // Natal 2026
  { slug: "gorro-noel", lote: "natal-2026", slot: "cabeca", nome: "Gorro de Papai Noel", preco: 15, descricao: "O clássico vermelho com pompom." },
  { slug: "tiara-rena", lote: "natal-2026", slot: "cabeca", nome: "Tiara de rena", preco: 12, descricao: "Chifres de rena para entrar no clima." },
  { slug: "gorro-elfo", lote: "natal-2026", slot: "cabeca", nome: "Gorro de elfo", preco: 18, descricao: "Verde, comprido e com guizo dourado." },
  { slug: "coroa-estrela", lote: "natal-2026", slot: "cabeca", nome: "Coroa de estrela", preco: 40, descricao: "Para quem acumula estrelas de ouro." },
  { slug: "sueter-natalino", lote: "natal-2026", slot: "roupa", nome: "Suéter natalino", preco: 20, descricao: "Tricô vermelho com faixa de flocos de neve." },
  { slug: "traje-noel", lote: "natal-2026", slot: "roupa", nome: "Traje de Papai Noel", preco: 35, descricao: "Casaco vermelho com gola branca e cinto." },
  { slug: "colete-elfo", lote: "natal-2026", slot: "roupa", nome: "Colete de elfo", preco: 25, descricao: "Verde com botões dourados." },
  { slug: "cachecol-listrado", lote: "natal-2026", slot: "acessorio", nome: "Cachecol listrado", preco: 10, descricao: "Vermelho e branco, quentinho." },
  { slug: "oculos-estrela", lote: "natal-2026", slot: "acessorio", nome: "Óculos de estrela", preco: 14, descricao: "Armação dourada em forma de estrela." },
  { slug: "gravata-azevinho", lote: "natal-2026", slot: "acessorio", nome: "Gravata-borboleta de azevinho", preco: 8, descricao: "Verde com frutinhas vermelhas." },
  { slug: "touca-mamae-noel", lote: "natal-2026", slot: "cabeca", nome: "Touca da Mamãe Noel", preco: 15, descricao: "Vermelha, com babado branco e azevinho." },
  { slug: "cartola", lote: "natal-2026", slot: "cabeca", nome: "Cartola de boneco de neve", preco: 18, descricao: "Preta, com faixa vermelha e azevinho." },
  { slug: "vestido-mamae-noel", lote: "natal-2026", slot: "roupa", nome: "Vestido da Mamãe Noel", preco: 30, descricao: "Vermelho, com avental e barra branca." },
  { slug: "macacao-rena", lote: "natal-2026", slot: "roupa", nome: "Macacão de rena", preco: 30, descricao: "Marrom, com barriguinha clara." },
  { slug: "corpo-neve", lote: "natal-2026", slot: "roupa", nome: "Fantasia de boneco de neve", preco: 28, descricao: "Branquinha, com botões de carvão." },
  { slug: "barba-noel", lote: "natal-2026", slot: "acessorio", nome: "Barba do Papai Noel", preco: 14, descricao: "Branca e fofinha, com bigode." },
  { slug: "oculos-redondos", lote: "natal-2026", slot: "acessorio", nome: "Óculos redondinhos", preco: 10, descricao: "Armação dourada, estilo Mamãe Noel." },
  { slug: "orelhas-elfo", lote: "natal-2026", slot: "acessorio", nome: "Orelhas de elfo", preco: 10, descricao: "Pontudinhas, da cor do seu Vicks." },
  { slug: "nariz-vermelho", lote: "natal-2026", slot: "acessorio", nome: "Nariz vermelho de rena", preco: 8, descricao: "Brilha no escuro (quase)." },
  { slug: "botas-noel", lote: "natal-2026", slot: "sapatos", nome: "Botas do Papai Noel", preco: 12, descricao: "Pretas, com punho de pelúcia." },
  { slug: "sapatilhas-vermelhas", lote: "natal-2026", slot: "sapatos", nome: "Sapatilhas vermelhas", preco: 10, descricao: "Com lacinho branco." },
  { slug: "sapatos-elfo", lote: "natal-2026", slot: "sapatos", nome: "Sapatos de elfo", preco: 12, descricao: "Bico enrolado com guizo." },
  { slug: "cascos-rena", lote: "natal-2026", slot: "sapatos", nome: "Cascos de rena", preco: 10, descricao: "Para galopar pelo céu." },
  { slug: "botinhas-neve", lote: "natal-2026", slot: "sapatos", nome: "Botinhas de neve", preco: 10, descricao: "Azuis, com pelinho branco." },
  { slug: "fundo-neve", lote: "natal-2026", slot: "fundo", nome: "Noite de neve", preco: 22, descricao: "Céu estrelado e flocos caindo." },
  { slug: "fundo-arvore", lote: "natal-2026", slot: "fundo", nome: "Árvore de Natal", preco: 30, descricao: "Pinheiro enfeitado com estrela no topo." },
];

/** Kits completos: compram e vestem todas as peças de uma vez (mais em conta que comprar separado). */
export type Kit = { slug: string; lote: string; nome: string; preco: number; descricao: string; itens: string[] };
export const KITS: Kit[] = [
  { slug: "kit-papai-noel", lote: "natal-2026", nome: "Kit Papai Noel", preco: 60, descricao: "Gorro, traje, botas e barba.", itens: ["gorro-noel", "traje-noel", "botas-noel", "barba-noel"] },
  { slug: "kit-mamae-noel", lote: "natal-2026", nome: "Kit Mamãe Noel", preco: 60, descricao: "Touca, vestido, sapatilhas e óculos.", itens: ["touca-mamae-noel", "vestido-mamae-noel", "sapatilhas-vermelhas", "oculos-redondos"] },
  { slug: "kit-duende", lote: "natal-2026", nome: "Kit Duende", preco: 50, descricao: "Gorro, colete, sapatos e orelhas de elfo.", itens: ["gorro-elfo", "colete-elfo", "sapatos-elfo", "orelhas-elfo"] },
  { slug: "kit-rena", lote: "natal-2026", nome: "Kit Rena", preco: 50, descricao: "Tiara, macacão, cascos e nariz vermelho.", itens: ["tiara-rena", "macacao-rena", "cascos-rena", "nariz-vermelho"] },
  { slug: "kit-boneco-neve", lote: "natal-2026", nome: "Kit Boneco de Neve", preco: 55, descricao: "Cartola, fantasia, botinhas e cachecol.", itens: ["cartola", "corpo-neve", "botinhas-neve", "cachecol-listrado"] },
];
export const kitBySlug = (slug: string | undefined | null) => KITS.find((k) => k.slug === slug);

/** Preço do kit para a pessoa: desconta, na proporção, as peças que ela já tem. */
export function kitPriceFor(kit: Kit, owned: Set<string>) {
  const value = (s: string) => ITEMS.find((i) => i.slug === s)?.preco ?? 0;
  const total = kit.itens.reduce((t, s) => t + value(s), 0);
  const missing = kit.itens.filter((s) => !owned.has(s)).reduce((t, s) => t + value(s), 0);
  return total ? Math.round((kit.preco * missing) / total) : kit.preco;
}

export const itemBySlug = (slug: string | undefined | null) => ITEMS.find((i) => i.slug === slug);

export type Base = "homem" | "mulher";
export const BASES: Record<Base, string> = { homem: "Menino", mulher: "Menina" };

/** Penteados do Vicks (qualquer Vicks pode usar qualquer um). */
export type Hair = "mechas" | "repartido" | "cachos" | "cachos-longos" | "chanel" | "ondas" | "rabo" | "coque";
export const HAIRS: Record<Hair, string> = {
  mechas: "Franja de lado",
  repartido: "Repartido",
  cachos: "Cachinhos",
  "cachos-longos": "Cacheado longo",
  chanel: "Chanel",
  ondas: "Ondulado",
  rabo: "Rabo de cavalo",
  coque: "Meio preso",
};

/** Cores do corpo do Vicks. */
export type BodyColor = "azul" | "rosa" | "amarelo" | "vermelho" | "verde" | "roxo" | "laranja" | "agua";
export const BODY_COLORS: Record<BodyColor, { nome: string; fill: string }> = {
  azul: { nome: "Azul", fill: "#3a7ca5" },
  rosa: { nome: "Rosa", fill: "#f08bb4" },
  amarelo: { nome: "Amarelo", fill: "#f6c445" },
  vermelho: { nome: "Vermelho", fill: "#e5534b" },
  verde: { nome: "Verde", fill: "#3fb489" },
  roxo: { nome: "Roxo", fill: "#8e6fd8" },
  laranja: { nome: "Laranja", fill: "#f4934a" },
  agua: { nome: "Verde-água", fill: "#4fd1c5" },
};

/** Cores do cabelo. */
export type HairColor = "castanho" | "preto" | "loiro" | "ruivo" | "rosa" | "azul";
export const HAIR_COLORS: Record<HairColor, { nome: string; fill: string }> = {
  castanho: { nome: "Castanho", fill: "#4a3326" },
  preto: { nome: "Preto", fill: "#2d2a3e" },
  loiro: { nome: "Loiro", fill: "#e8c26a" },
  ruivo: { nome: "Ruivo", fill: "#c75c2c" },
  rosa: { nome: "Rosa", fill: "#f27fb8" },
  azul: { nome: "Azul", fill: "#4f7fe0" },
};

export type AvatarLook = { base: Base; hair: Hair; color: BodyColor; hairColor: HairColor; equipped: Partial<Record<Slot, string>> };
export const DEFAULT_LOOK: AvatarLook = { base: "homem", hair: "mechas", color: "azul", hairColor: "preto", equipped: { fundo: "fundo-escritorio" } };
