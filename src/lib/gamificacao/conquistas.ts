/**
 * Conquistas: cada uma tem uma meta e paga moedas da loja quando é resgatada.
 * Vêm em níveis — quanto mais a pessoa avança, mais moedas cada nova conquista vale.
 */

export type Metric =
  | "sections" // seções de estudo concluídas
  | "fullDays" // dias com todas as seções
  | "studyStreak" // maior sequência de dias estudando
  | "lessons" // aulas da Formação de CFO
  | "assessments" // avaliações de módulo aprovadas
  | "news" // edições do Aviks News lidas
  | "bible" // capítulos do Caderno Bíblico
  | "english" // aulas de inglês
  | "workouts" // treinos com check-in
  | "workoutStreak" // maior sequência de dias treinando
  | "perfectWeeks" // semanas com presença nos 7 dias
  | "items"; // peças no armário do Vicks

export type Family = { id: string; nome: string; icone: string; cor: string };

export const FAMILIES: Family[] = [
  { id: "estudo", nome: "Constância nos estudos", icone: "📚", cor: "#1d3f63" },
  { id: "formacao", nome: "Formação de CFO", icone: "🎓", cor: "#183653" },
  { id: "news", nome: "Aviks News", icone: "📰", cor: "#8a6a2f" },
  { id: "fe", nome: "Espiritualidade", icone: "📖", cor: "#7a2232" },
  { id: "ingles", nome: "Inglês", icone: "🗣️", cor: "#2f6b4f" },
  { id: "treino", nome: "Treinos", icone: "🏅", cor: "#1f8a4c" },
  { id: "presenca", nome: "Presença", icone: "📅", cor: "#5b3fb0" },
  { id: "vicks", nome: "Vicks", icone: "👕", cor: "#b42318" },
];

export type Achievement = { id: string; family: string; label: string; hint: string; metric: Metric; goal: number; coins: number };

const A = (family: string, metric: Metric, levels: [string, string, number, number][]): Achievement[] =>
  levels.map(([id, label, goal, coins]) => ({ id, family, label, metric, goal, coins, hint: hintFor(metric, goal) }));

function hintFor(metric: Metric, goal: number) {
  const n = (one: string, many: string) => `${goal} ${goal === 1 ? one : many}`;
  switch (metric) {
    case "sections": return `Concluir ${n("seção de estudo", "seções de estudo")}`;
    case "fullDays": return `Completar todas as seções em ${n("dia", "dias")}`;
    case "studyStreak": return `Estudar ${goal} dias seguidos`;
    case "lessons": return `Concluir ${n("aula", "aulas")} da Formação de CFO`;
    case "assessments": return `Ser aprovado em ${n("avaliação de módulo", "avaliações de módulo")}`;
    case "news": return `Ler ${n("edição", "edições")} do Aviks News`;
    case "bible": return `Estudar ${n("capítulo", "capítulos")} da Bíblia`;
    case "english": return `Concluir ${n("aula", "aulas")} de inglês`;
    case "workouts": return `Fazer check-in de ${n("treino", "treinos")}`;
    case "workoutStreak": return `Treinar ${goal} dias seguidos`;
    case "perfectWeeks": return `Fazer check-in todos os dias por ${n("semana", "semanas")}`;
    case "items": return `Ter ${n("peça", "peças")} no armário do Vicks`;
  }
}

export const ACHIEVEMENTS: Achievement[] = [
  ...A("estudo", "sections", [
    ["primeiro-passo", "Primeiro passo", 1, 5],
    ["secoes-25", "Pegando o ritmo", 25, 15],
    ["secoes-100", "Cem seções", 100, 40],
    ["secoes-300", "Estudante incansável", 300, 100],
    ["secoes-1000", "Lenda dos estudos", 1000, 250],
  ]),
  ...A("estudo", "fullDays", [
    ["dia-completo", "Dia completo", 1, 10],
    ["dias-completos-7", "Semana completa", 7, 25],
    ["dias-completos-30", "Mês completo", 30, 70],
    ["dias-completos-100", "Cem dias completos", 100, 200],
  ]),
  ...A("estudo", "studyStreak", [
    ["sequencia-3", "3 dias seguidos", 3, 10],
    ["sequencia-7", "Semana de ouro", 7, 25],
    ["sequencia-30", "30 dias seguidos", 30, 80],
    ["sequencia-100", "100 dias seguidos", 100, 250],
  ]),
  ...A("formacao", "lessons", [
    ["primeira-aula", "Primeira aula", 1, 5],
    ["modulo-1", "Módulo 1", 7, 30],
    ["aulas-25", "25 aulas", 25, 60],
    ["aulas-50", "Meio caminho", 50, 120],
  ]),
  ...A("formacao", "assessments", [
    ["aprovado-1", "Primeira aprovação", 1, 30],
    ["aprovado-3", "Três módulos aprovados", 3, 80],
    ["aprovado-7", "Metade da formação", 7, 200],
    ["aprovado-14", "Pronto para CFO", 14, 500],
  ]),
  ...A("news", "news", [
    ["leitor-10", "Leitor voraz", 10, 15],
    ["leitor-30", "Mês de notícias", 30, 40],
    ["leitor-100", "Cem edições", 100, 120],
  ]),
  ...A("fe", "bible", [
    ["biblia-7", "Uma semana na Palavra", 7, 15],
    ["biblia-30", "Trinta capítulos", 30, 40],
    ["biblia-100", "Cem capítulos", 100, 120],
  ]),
  ...A("ingles", "english", [
    ["ingles-10", "First steps", 10, 15],
    ["ingles-30", "Getting fluent", 30, 40],
    ["ingles-60", "Ready for the interview", 60, 100],
  ]),
  ...A("treino", "workouts", [
    ["treino-1", "Primeiro treino", 1, 5],
    ["treino-10", "Dez treinos", 10, 20],
    ["treino-30", "Trinta treinos", 30, 50],
    ["treino-100", "Atleta de verdade", 100, 150],
  ]),
  ...A("treino", "workoutStreak", [
    ["treino-seguido-3", "3 treinos seguidos", 3, 10],
    ["treino-seguido-7", "Semana de treinos", 7, 30],
  ]),
  ...A("presenca", "perfectWeeks", [
    ["semana-perfeita", "Semana perfeita", 1, 15],
    ["semanas-4", "Mês de presença", 4, 50],
    ["semanas-12", "Trimestre de presença", 12, 150],
  ]),
  ...A("vicks", "items", [
    ["armario-5", "Guarda-roupa começando", 5, 10],
    ["armario-20", "Armário cheio", 20, 40],
  ]),
];

export type Stats = Record<Metric, number>;

export function evaluate(stats: Stats, claimed: Set<string>) {
  return ACHIEVEMENTS.map((a) => {
    const value = stats[a.metric] ?? 0;
    const unlocked = value >= a.goal;
    return { ...a, value, progress: Math.min(1, value / a.goal), unlocked, claimed: claimed.has(a.id), claimable: unlocked && !claimed.has(a.id) };
  });
}
export type EvaluatedAchievement = ReturnType<typeof evaluate>[number];

/** Bônus semanal por presença: cresce a cada semana perfeita seguida e zera se uma semana falhar. */
export const weeklyBonusFor = (consecutive: number) => Math.min(10 + 5 * (consecutive - 1), 40);
