/**
 * Vicks bichinho virtual: quatro barras de 0 a 100 que mudam com o tempo e com os cuidados.
 * - Fome (100 = de barriga cheia): cai 4/h. Comida do mercado repõe.
 * - Energia: cai 3/h acordado e sobe 12/h dormindo. Brincar gasta energia.
 * - Alegria: cai 3/h. Brincar e algumas comidas repõem.
 * - Saúde: cai quando fome, energia ou alegria ficam muito baixas; só remédio da farmácia repõe bem.
 * Economia: cuidar custa poucos Vicoins (2 a 8), para o Vicks ser um carinho diário, sem drenar a loja.
 */

export type Bars = { fome: number; energia: number; alegria: number; saude: number };
export type PetState = Bars & { sleeping: boolean; updatedAt: string };

export const BAR_INFO: Record<keyof Bars, { label: string; emoji: string; color: string }> = {
  fome: { label: "Fome", emoji: "🍎", color: "#f59e0b" },
  energia: { label: "Energia", emoji: "⚡", color: "#3b82f6" },
  alegria: { label: "Alegria", emoji: "😄", color: "#ec4899" },
  saude: { label: "Saúde", emoji: "❤️", color: "#10b981" },
};

export type Consumable = { slug: string; tipo: "mercado" | "farmacia"; nome: string; emoji: string; preco: number; efeito: Partial<Bars>; descricao: string };

export const CONSUMABLES: Consumable[] = [
  { slug: "maca", tipo: "mercado", nome: "Maçã", emoji: "🍎", preco: 2, efeito: { fome: 20, saude: 2 }, descricao: "Docinha e crocante." },
  { slug: "banana", tipo: "mercado", nome: "Banana", emoji: "🍌", preco: 2, efeito: { fome: 20, energia: 5 }, descricao: "Energia rápida." },
  { slug: "sanduiche", tipo: "mercado", nome: "Sanduíche", emoji: "🥪", preco: 4, efeito: { fome: 40 }, descricao: "Uma refeição de verdade." },
  { slug: "sopa", tipo: "mercado", nome: "Sopinha", emoji: "🍲", preco: 5, efeito: { fome: 45, saude: 5 }, descricao: "Quentinha, faz bem." },
  { slug: "bolo", tipo: "mercado", nome: "Bolo", emoji: "🍰", preco: 6, efeito: { fome: 30, alegria: 15 }, descricao: "Para os dias especiais." },
  { slug: "vitamina", tipo: "farmacia", nome: "Vitaminas", emoji: "💊", preco: 4, efeito: { saude: 15, energia: 10 }, descricao: "Reforço para o dia a dia." },
  { slug: "xarope", tipo: "farmacia", nome: "Xarope", emoji: "🧴", preco: 6, efeito: { saude: 35 }, descricao: "Para quando o Vicks fica dodói." },
  { slug: "curativo", tipo: "farmacia", nome: "Curativo", emoji: "🩹", preco: 3, efeito: { saude: 10, alegria: 5 }, descricao: "Com carinho, dói menos." },
];

export const consumableBySlug = (slug: string) => CONSUMABLES.find((c) => c.slug === slug);

export const START: Bars = { fome: 80, energia: 80, alegria: 80, saude: 100 };
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n * 10) / 10));

/** Estado atual a partir do último registro (as barras mudam com as horas que passaram). */
export function advance(s: PetState, now = new Date()): PetState {
  let h = Math.max(0, (now.getTime() - new Date(s.updatedAt).getTime()) / 3_600_000);
  const b: Bars = { fome: s.fome, energia: s.energia, alegria: s.alegria, saude: s.saude };
  // Avança de hora em hora (a saúde depende de como as outras barras estão).
  while (h > 0) {
    const step = Math.min(1, h);
    b.fome -= 4 * step;
    b.alegria -= 3 * step;
    b.energia += (s.sleeping ? 12 : -3) * step;
    const bad = (b.fome < 25 ? 2 : 0) + (b.energia < 15 ? 1.5 : 0) + (b.alegria < 20 ? 1 : 0);
    b.saude += bad ? -bad * step : b.fome > 50 && b.energia > 50 && b.alegria > 50 ? 0.5 * step : 0;
    for (const k of Object.keys(b) as (keyof Bars)[]) b[k] = clamp(b[k]);
    h -= step;
  }
  return { ...b, sleeping: s.sleeping && b.energia < 100, updatedAt: now.toISOString() };
}

export function apply(b: Bars, delta: Partial<Bars>): Bars {
  return {
    fome: clamp(b.fome + (delta.fome ?? 0)),
    energia: clamp(b.energia + (delta.energia ?? 0)),
    alegria: clamp(b.alegria + (delta.alegria ?? 0)),
    saude: clamp(b.saude + (delta.saude ?? 0)),
  };
}

/** Como o Vicks está, em uma frase (para a tela e para o balão da tela inicial). */
export function mood(s: PetState): { emoji: string; text: string; alert: boolean } {
  if (s.sleeping) return { emoji: "😴", text: "Zzz… o Vicks está dormindo e recuperando energia.", alert: false };
  if (s.saude < 35) return { emoji: "🤒", text: "Estou dodói… um remedinho da farmácia ajudaria muito.", alert: true };
  if (s.fome < 25) return { emoji: "😋", text: "Estou com fome! Passa no mercado para mim?", alert: true };
  if (s.energia < 20) return { emoji: "🥱", text: "Que soninho… me coloca para dormir?", alert: true };
  if (s.alegria < 25) return { emoji: "🥺", text: "Estou meio tristinho. Bora jogar uma bola?", alert: true };
  if (s.fome > 70 && s.energia > 70 && s.alegria > 70 && s.saude > 70) return { emoji: "🤩", text: "Estou ótimo! Obrigado por cuidar de mim.", alert: false };
  return { emoji: "🙂", text: "Tudo bem por aqui. Que tal um carinho?", alert: false };
}

/** Brincar: cada gol vale alegria; a partida gasta energia. */
export const PLAY_ENERGY = 10;
export const GOAL_JOY = 5;
export const KICKS = 5;
