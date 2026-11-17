/**
 * Treinos: modalidades, kit grátis do Vicks e a estrela verde.
 * Cada dia com check-in vale uma estrela verde (GREEN_COINS Vicoins; espelha public.workout_coins,
 * migration 20261117000100). Ao escolher a modalidade pela primeira vez, a pessoa ganha o kit dela.
 */

export const GREEN_COINS = 2;
export const GREEN_STAR = { label: "Estrela verde de treino", fill: "#4ccb7c", stroke: "#1f8a4c" };

export type Sport = { slug: string; nome: string; kit: string; emoji: string };

export const SPORTS: Sport[] = [
  { slug: "futebol", nome: "Futebol", kit: "kit-futebol", emoji: "⚽" },
  { slug: "academia", nome: "Academia e musculação", kit: "kit-academia", emoji: "🏋️" },
  { slug: "crossfit", nome: "Crossfit e funcional", kit: "kit-academia", emoji: "💪" },
  { slug: "luta", nome: "Luta e artes marciais", kit: "kit-luta", emoji: "🥋" },
  { slug: "natacao", nome: "Natação", kit: "kit-natacao", emoji: "🏊" },
  { slug: "volei", nome: "Vôlei", kit: "kit-volei", emoji: "🏐" },
  { slug: "beach-tennis", nome: "Beach tennis", kit: "kit-beach-tennis", emoji: "🎾" },
  { slug: "tenis", nome: "Tênis", kit: "kit-beach-tennis", emoji: "🎾" },
  { slug: "corrida", nome: "Corrida", kit: "kit-corrida", emoji: "🏃" },
  { slug: "caminhada", nome: "Caminhada", kit: "kit-corrida", emoji: "🚶" },
  { slug: "ciclismo", nome: "Ciclismo", kit: "kit-ciclismo", emoji: "🚴" },
  { slug: "basquete", nome: "Basquete", kit: "kit-basquete", emoji: "🏀" },
  { slug: "yoga", nome: "Yoga e pilates", kit: "kit-yoga", emoji: "🧘" },
  { slug: "danca", nome: "Dança", kit: "kit-treino", emoji: "💃" },
  { slug: "outra", nome: "Outra modalidade", kit: "kit-treino", emoji: "⭐" },
];

export const sportBySlug = (slug: string | null | undefined) => SPORTS.find((s) => s.slug === slug);
