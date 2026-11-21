/**
 * Aviks English: níveis do curso completo (docs/curso-ingles.md).
 * Cada aula tem sequencia = nível × 1000 + número da aula no nível.
 */

export type Level = { n: number; cefr: string; nome: string; foco: string; meses: number; canDo: string[] };

export const LEVELS: Level[] = [
  {
    n: 1,
    cefr: "A1",
    nome: "Starter",
    foco: "Sons do inglês, frases de sobrevivência, presente simples e perguntas básicas.",
    meses: 3,
    canDo: ["Se apresentar e falar de si de forma simples", "Pedir comida, preço e direção", "Entender frases curtas e lentas"],
  },
  {
    n: 2,
    cefr: "A2",
    nome: "Elementary",
    foco: "Passado, futuro, comparações, rotina, compras, viagem e e-mails simples.",
    meses: 3,
    canDo: ["Contar o que fez no fim de semana", "Resolver o básico de uma viagem", "Escrever mensagens curtas"],
  },
  {
    n: 3,
    cefr: "B1",
    nome: "Pre-Intermediate",
    foco: "Entrevistas de emprego, viagens de trabalho e vida social.",
    meses: 3,
    canDo: ["Responder perguntas clássicas de entrevista", "Resolver problemas em viagem", "Manter uma conversa social"],
  },
  {
    n: 4,
    cefr: "B1+",
    nome: "Intermediate",
    foco: "Present perfect, condicionais, reuniões, experiências e opiniões.",
    meses: 3,
    canDo: ["Participar de reuniões simples", "Narrar experiências com detalhes", "Dar e defender opiniões"],
  },
  {
    n: 5,
    cefr: "B2",
    nome: "Upper-Intermediate",
    foco: "Argumentar, negociar, apresentar números e entender nativos.",
    meses: 3,
    canDo: ["Negociar e discordar com educação", "Apresentar resultados", "Entender conversas em velocidade natural"],
  },
  {
    n: 6,
    cefr: "B2+",
    nome: "Advanced",
    foco: "Nuance, registro formal e informal, entrevistas completas e preparação para exames.",
    meses: 3,
    canDo: ["Fazer uma entrevista inteira em inglês", "Escrever e-mails formais com segurança", "Preparar-se para exames oficiais"],
  },
  {
    n: 7,
    cefr: "C1",
    nome: "Executive Fluency",
    foco: "Liderança, conselho, mídia, escrita executiva e debates (opcional).",
    meses: 6,
    canDo: ["Conduzir reuniões e apresentações", "Debater temas complexos", "Escrever como executivo"],
  },
];

export const LESSONS_PER_LEVEL = 91;

/**
 * Aviks Français: do zero ao B1 em 1 ano (4 níveis de ~3 meses). Sequência = 20000 + nível × 1000 + aula.
 * O inglês fica abaixo de 10000; cada idioma tem a sua faixa de 10000.
 */
export const FRENCH_LEVELS: Level[] = [
  {
    n: 1,
    cefr: "A1",
    nome: "Débutant",
    foco: "Sons do francês, cumprimentos, apresentações, números, café e perguntas básicas.",
    meses: 3,
    canDo: ["Se apresentar e falar de si de forma simples", "Pedir comida, preço e caminho", "Entender frases curtas e lentas"],
  },
  {
    n: 2,
    cefr: "A2",
    nome: "Élémentaire",
    foco: "Passé composé, futuro próximo, hotel, transporte, compras e mensagens curtas.",
    meses: 3,
    canDo: ["Contar o que fez no fim de semana", "Resolver hotel, trem e compras", "Escrever mensagens curtas"],
  },
  {
    n: 3,
    cefr: "B1",
    nome: "Intermédiaire",
    foco: "Imperfeito, conversa social, problemas de viagem, opiniões e cultura.",
    meses: 3,
    canDo: ["Manter uma conversa social", "Resolver imprevistos em viagem", "Dar e justificar opiniões"],
  },
  {
    n: 4,
    cefr: "B1+",
    nome: "Intermédiaire avancé",
    foco: "Futuro, condicional, histórias com detalhes, planos e conversa natural.",
    meses: 3,
    canDo: ["Conversar com naturalidade sobre o dia a dia", "Contar histórias e planos com detalhes", "Discordar e negociar com educação"],
  },
];

export type LanguageCode = "ingles" | "frances";

/** Dados de cada idioma: faixa de sequência, níveis, voz do navegador e nomes. */
export const LANGS: Record<LanguageCode, { base: number; levels: Level[]; tts: string; name: string; brand: string; journey: string }> = {
  ingles: {
    base: 0,
    levels: LEVELS,
    tts: "en-US",
    name: "inglês",
    brand: "Aviks English",
    journey: "Curso de 18 meses do A1 ao B2, em 6 níveis de cerca de 3 meses, com uma prova no fim de cada nível — e um Nível 7 (C1) opcional. Uma aula por dia, dentro da sua rotina.",
  },
  frances: {
    base: 20000,
    levels: FRENCH_LEVELS,
    tts: "fr-FR",
    name: "francês",
    brand: "Aviks Français",
    journey: "Curso de 1 ano do zero ao intermediário (B1), em 4 níveis de cerca de 3 meses, com uma prova no fim de cada nível. Uma aula por dia, para viajar e conversar com naturalidade.",
  },
};

export const langCode = (language: string | null | undefined): LanguageCode => (language === "frances" ? "frances" : "ingles");
/** Idioma de uma aula pela sequência (inglês < 10000; francês 20000–29999). */
export const langOfSeq = (sequence: number): LanguageCode => (sequence >= 20000 && sequence < 30000 ? "frances" : "ingles");
/** Faixa de sequências de um idioma [de, até). */
export const langRange = (lang: LanguageCode) => [LANGS[lang].base, LANGS[lang].base + 10000] as const;
/** Número do nível dentro do idioma. */
export const levelNum = (sequence: number) => Math.floor((sequence % 10000) / 1000);
export const levelOf = (sequence: number) => LANGS[langOfSeq(sequence)].levels.find((l) => l.n === levelNum(sequence)) ?? null;
export const levelStart = (n: number, lang: LanguageCode = "ingles") => LANGS[lang].base + n * 1000 + 1;
