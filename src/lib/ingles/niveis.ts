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

export const levelOf = (sequence: number) => LEVELS.find((l) => l.n === Math.floor(sequence / 1000)) ?? null;
export const levelStart = (n: number) => n * 1000 + 1;
export const LESSONS_PER_LEVEL = 91;
