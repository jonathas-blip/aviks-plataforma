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

export type Slot = "fundo" | "roupa" | "cabeca" | "acessorio";
export const SLOTS: { id: Slot; label: string }[] = [
  { id: "cabeca", label: "Cabeça" },
  { id: "roupa", label: "Roupa" },
  { id: "acessorio", label: "Acessórios" },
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
  { slug: "fundo-neve", lote: "natal-2026", slot: "fundo", nome: "Noite de neve", preco: 22, descricao: "Céu estrelado e flocos caindo." },
  { slug: "fundo-arvore", lote: "natal-2026", slot: "fundo", nome: "Árvore de Natal", preco: 30, descricao: "Pinheiro enfeitado com estrela no topo." },
];

export const itemBySlug = (slug: string | undefined | null) => ITEMS.find((i) => i.slug === slug);

export type Base = "homem" | "mulher";
export type Hair = "liso" | "afro";
export type Skin = "tom1" | "tom2" | "tom3" | "tom4" | "tom5";
/** Amostras dos tons de pele das ilustrações (para os botões de escolha). */
export const SKINS: Record<Skin, string> = { tom1: "#f9d7b0", tom2: "#f5b783", tom3: "#e3924f", tom4: "#c06a33", tom5: "#84461f" };
export const HAIRS: Record<Hair, string> = { liso: "Liso", afro: "Afro" };

export type AvatarLook = { base: Base; hair: Hair; skin: Skin; equipped: Partial<Record<Slot, string>> };
export const DEFAULT_LOOK: AvatarLook = { base: "homem", hair: "liso", skin: "tom2", equipped: { fundo: "fundo-escritorio" } };

/** Arquivo da ilustração em public/avatares (recortada da arte de referência do usuário). */
export const avatarImage = (look: Pick<AvatarLook, "base" | "hair" | "skin">) =>
  `/avatares/${look.base}-${look.hair}-${look.skin.replace("tom", "")}.png`;
