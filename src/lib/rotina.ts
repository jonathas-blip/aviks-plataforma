/**
 * Catálogo das seções da rotina diária (usado no servidor e no formulário do plano).
 * `min` é o tempo mínimo para a seção funcionar bem; a pessoa pode dar mais tempo, nunca menos.
 */
export type RoutineKey = "financeiro" | "idiomas" | "news" | "espiritualidade" | "leitura" | "esporte";

export const ROUTINE_KEYS: RoutineKey[] = ["financeiro", "idiomas", "news", "espiritualidade", "leitura", "esporte"];

export const ROUTINE: Record<RoutineKey, { label: string; short: string; description: string; min: number; emoji: string }> = {
  financeiro: {
    label: "Conhecimento específico",
    short: "Cursos",
    description: "Um curso por vez, escolhido na lista de cursos disponíveis.",
    min: 30,
    emoji: "🎓",
  },
  idiomas: {
    label: "Aviks Idiomas",
    short: "Idiomas",
    description: "Um idioma por vez, do básico ao avançado. Começa com um teste rápido de nível.",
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

/** Cursos da seção Cursos (a pessoa faz um por vez). Novos cursos entram aqui; `ativo: false` aparece como "em breve". */
export const COURSES = [
  { slug: "formacao-cfo", nome: "Curso de Formação de CFO", emoji: "🎓", ativo: true, track: "formacao-executiva" },
  { slug: "vendas-estetica", nome: "Vendas para Estética", emoji: "💆", ativo: true, track: "vendas-estetica" },
  { slug: "claude", nome: "Claude do básico ao avançado", emoji: "✨", ativo: true, track: "claude" },
  { slug: "financas-pessoais", nome: "Finanças pessoais", emoji: "💰", ativo: false, track: "financas-pessoais" },
  { slug: "lideranca-gestao", nome: "Liderança e gestão", emoji: "🧭", ativo: false, track: "lideranca-gestao" },
  { slug: "comunicacao-oratoria", nome: "Comunicação e oratória", emoji: "🎤", ativo: false, track: "comunicacao-oratoria" },
] as const;

/** Trocar o curso em andamento por outro custa Vicoins (incentivo a concluir o que começou). */
export const COURSE_SWITCH_PRICE = 20;

/** Trilha (tracks.slug) do curso escolhido; padrão: Formação de CFO. */
export const trackOf = (course: string | null | undefined) => COURSES.find((c) => c.slug === course)?.track ?? "formacao-executiva";
export const courseName = (course: string | null | undefined) => COURSES.find((c) => c.slug === course)?.nome ?? COURSES[0].nome;

/** Idiomas da seção Aviks Idiomas (um por vez). */
export const LANGUAGES = [
  { slug: "ingles", nome: "Inglês", emoji: "🇺🇸", ativo: true },
  { slug: "espanhol", nome: "Espanhol", emoji: "🇪🇸", ativo: false },
  { slug: "frances", nome: "Francês", emoji: "🇫🇷", ativo: false },
] as const;

export type CourseSlug = (typeof COURSES)[number]["slug"];
export type LanguageSlug = (typeof LANGUAGES)[number]["slug"];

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
