/**
 * Catálogo das seções da rotina diária (usado no servidor e no formulário do plano).
 * `min` é o tempo mínimo para a seção funcionar bem; a pessoa pode dar mais tempo, nunca menos.
 */
export type RoutineKey = "financeiro" | "idiomas" | "news" | "espiritualidade" | "leitura" | "esporte";

export const ROUTINE_KEYS: RoutineKey[] = ["financeiro", "idiomas", "news", "espiritualidade", "leitura", "esporte"];

export const ROUTINE: Record<RoutineKey, { label: string; short: string; description: string; min: number; emoji: string }> = {
  financeiro: {
    label: "Conhecimento específico",
    short: "Financeiro",
    description: "Curso de Formação de CFO, distribuído pelo seu tempo diário.",
    min: 30,
    emoji: "🎓",
  },
  idiomas: {
    label: "Aviks Idiomas",
    short: "Inglês",
    description: "Inglês do básico ao avançado. Começa com um teste rápido de nível.",
    min: 30,
    emoji: "🇺🇸",
  },
  news: {
    label: "Atualização diária",
    short: "Aviks News",
    description: "Uma edição por dia do jornal de conhecimento.",
    min: 10,
    emoji: "📰",
  },
  espiritualidade: {
    label: "Espiritualidade",
    short: "Caderno Bíblico",
    description: "Caderno de Formação Bíblica: um capítulo por dia.",
    min: 10,
    emoji: "📖",
  },
  leitura: {
    label: "Leitura diária",
    short: "Leitura",
    description: "O livro que você está lendo, com meta de páginas por dia.",
    min: 15,
    emoji: "📚",
  },
  esporte: {
    label: "Esporte",
    short: "Treino",
    description: "Seu treino do dia, com check-in e estrela verde.",
    min: 30,
    emoji: "🏃",
  },
};

/** Tempo da rotina completa: todas as seções no mínimo. */
export const IDEAL_MINUTES = ROUTINE_KEYS.reduce((s, k) => s + ROUTINE[k].min, 0);

export const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${String(m % 60).padStart(2, "0")}min` : ""}` : `${m} min`);

/** Sugestão inicial: seções na ordem do catálogo, no mínimo, enquanto couberem no tempo disponível. */
export function suggestRoutine(available: number): Record<RoutineKey, number> {
  let left = available;
  return Object.fromEntries(
    ROUTINE_KEYS.map((k) => {
      const fits = ROUTINE[k].min <= left;
      if (fits) left -= ROUTINE[k].min;
      return [k, fits ? ROUTINE[k].min : 0];
    }),
  ) as Record<RoutineKey, number>;
}
