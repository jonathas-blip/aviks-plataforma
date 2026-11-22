/**
 * Conquistas: cada uma tem uma meta e paga Vicoins da loja quando é resgatada.
 * Vêm em níveis — quanto mais a pessoa avança, mais Vicoins cada nova conquista vale.
 * Economia: as estrelas de estudo são a fonte principal (até 10/dia); conquistas, treinos e o bônus
 * semanal são complementos (cerca de 30% a mais para quem é muito constante), para a loja ser um
 * desafio de meses, e não de semanas.
 */

export type Metric =
  | "sections" // seções de estudo concluídas
  | "fullDays" // dias com todas as seções
  | "studyStreak" // maior sequência de dias estudando
  | "lessons" // aulas do Curso de Formação de CFO
  | "assessments" // avaliações de módulo aprovadas
  | "news" // edições do Aviks News lidas
  | "bible" // capítulos do Caderno Bíblico
  | "english" // aulas de inglês
  | "workouts" // treinos com check-in
  | "workoutStreak" // maior sequência de dias treinando
  | "perfectWeeks" // semanas com presença nos 7 dias
  | "items" // peças no armário do Vicks
  | "books" // livros concluídos
  | "readingStreak" // maior sequência de dias com a meta de leitura
  | "level" // nível da pessoa (pontos de estudo)
  | "vicksPlays" // partidas jogadas com o Vicks (chute a gol e chuva de frutas)
  | "friends" // amizades aceitas
  | "partnership" // maior parceria com um amigo (dias seguidos os dois estudando)
  | "giftsSent"; // presentes mandados para amigos

export type Family = { id: string; nome: string; icone: string; cor: string };

export const FAMILIES: Family[] = [
  { id: "nivel", nome: "Subida de nível", icone: "⭐", cor: "#b8860b" },
  { id: "estudo", nome: "Constância nos estudos", icone: "📚", cor: "#1d3f63" },
  { id: "formacao", nome: "Curso de Formação de CFO", icone: "🎓", cor: "#183653" },
  { id: "news", nome: "Aviks News", icone: "📰", cor: "#8a6a2f" },
  { id: "fe", nome: "Espiritualidade", icone: "📖", cor: "#7a2232" },
  { id: "ingles", nome: "Inglês", icone: "🗣️", cor: "#2f6b4f" },
  { id: "treino", nome: "Treinos", icone: "🏅", cor: "#1f8a4c" },
  { id: "leitura", nome: "Leitura", icone: "📚", cor: "#6d28d9" },
  { id: "presenca", nome: "Presença", icone: "📅", cor: "#5b3fb0" },
  { id: "vicks", nome: "Vicks", icone: "👕", cor: "#b42318" },
  { id: "amigos", nome: "Amigos", icone: "🤝", cor: "#0e7490" },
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
    case "lessons": return `Concluir ${n("aula", "aulas")} do Curso de Formação de CFO`;
    case "assessments": return `Ser aprovado em ${n("avaliação de módulo", "avaliações de módulo")}`;
    case "news": return `Ler ${n("edição", "edições")} do Aviks News`;
    case "bible": return `Estudar ${n("capítulo", "capítulos")} da Bíblia`;
    case "english": return `Concluir ${n("aula", "aulas")} de inglês`;
    case "workouts": return `Fazer check-in de ${n("treino", "treinos")}`;
    case "workoutStreak": return `Treinar ${goal} dias seguidos`;
    case "perfectWeeks": return `Fazer check-in todos os dias por ${n("semana", "semanas")}`;
    case "items": return `Ter ${n("peça", "peças")} no armário do Vicks`;
    case "books": return `Concluir ${n("livro", "livros")}`;
    case "readingStreak": return `Cumprir a meta de leitura ${goal} dias seguidos`;
    case "level": return `Chegar ao nível ${goal}`;
    case "vicksPlays": return `Brincar ${goal === 1 ? "pela primeira vez" : `${goal} vezes`} com o Vicks`;
    case "friends": return goal === 1 ? "Fazer a primeira amizade no Aviks" : `Ter ${goal} amigos no Aviks`;
    case "partnership": return `Manter uma parceria de ${goal} dias seguidos com um amigo`;
    case "giftsSent": return goal === 1 ? "Mandar o primeiro presente para um amigo" : `Mandar ${goal} presentes para amigos`;
  }
}

export const ACHIEVEMENTS: Achievement[] = [
  // Subida de nível: um agrado a cada marco (um dia de ouro rende 10 Vicoins; o nível 2 sai em ~4 dias).
  ...A("nivel", "level", [
    ["nivel-2", "Nível 2", 2, 5],
    ["nivel-3", "Nível 3", 3, 6],
    ["nivel-5", "Nível 5", 5, 10],
    ["nivel-10", "Nível 10", 10, 20],
    ["nivel-15", "Nível 15", 15, 30],
    ["nivel-20", "Nível 20", 20, 45],
    ["nivel-30", "Nível 30", 30, 70],
  ]),
  ...A("estudo", "sections", [
    ["primeiro-passo", "Primeiro passo", 1, 2],
    ["secoes-25", "Pegando o ritmo", 25, 5],
    ["secoes-100", "Cem seções", 100, 15],
    ["secoes-300", "Estudante incansável", 300, 40],
    ["secoes-1000", "Lenda dos estudos", 1000, 100],
  ]),
  ...A("estudo", "fullDays", [
    ["dia-completo", "Dia completo", 1, 3],
    ["dias-completos-7", "Semana completa", 7, 8],
    ["dias-completos-30", "Mês completo", 30, 25],
    ["dias-completos-100", "Cem dias completos", 100, 60],
  ]),
  ...A("estudo", "studyStreak", [
    ["sequencia-3", "3 dias seguidos", 3, 3],
    ["sequencia-7", "Semana de ouro", 7, 8],
    ["sequencia-30", "30 dias seguidos", 30, 30],
    ["sequencia-100", "100 dias seguidos", 100, 80],
  ]),
  ...A("formacao", "lessons", [
    ["primeira-aula", "Primeira aula", 1, 2],
    ["modulo-1", "Módulo 1", 7, 10],
    ["aulas-25", "25 aulas", 25, 20],
    ["aulas-50", "Meio caminho", 50, 40],
  ]),
  ...A("formacao", "assessments", [
    ["aprovado-1", "Primeira aprovação", 1, 10],
    ["aprovado-3", "Três módulos aprovados", 3, 25],
    ["aprovado-7", "Metade da formação", 7, 50],
    ["aprovado-14", "Pronto para CFO", 14, 120],
  ]),
  ...A("news", "news", [
    ["leitor-10", "Leitor voraz", 10, 4],
    ["leitor-30", "Mês de notícias", 30, 10],
    ["leitor-100", "Cem edições", 100, 30],
  ]),
  ...A("fe", "bible", [
    ["biblia-7", "Uma semana na Palavra", 7, 3],
    ["biblia-30", "Trinta capítulos", 30, 10],
    ["biblia-100", "Cem capítulos", 100, 30],
  ]),
  ...A("ingles", "english", [
    ["ingles-10", "First steps", 10, 4],
    ["ingles-30", "Getting fluent", 30, 10],
    ["ingles-60", "Ready for the interview", 60, 20],
  ]),
  ...A("treino", "workouts", [
    ["treino-1", "Primeiro treino", 1, 2],
    ["treino-10", "Dez treinos", 10, 5],
    ["treino-30", "Trinta treinos", 30, 12],
    ["treino-100", "Atleta de verdade", 100, 35],
  ]),
  ...A("treino", "workoutStreak", [
    ["treino-seguido-7", "Semana de treinos", 7, 5],
    ["treino-seguido-21", "21 dias treinando", 21, 15],
  ]),
  ...A("presenca", "perfectWeeks", [
    ["semana-perfeita", "Semana perfeita", 1, 3],
    ["semanas-4", "Mês de presença", 4, 10],
    ["semanas-12", "Trimestre de presença", 12, 30],
  ]),
  ...A("leitura", "readingStreak", [
    ["leitura-7", "Semana de leitura", 7, 5],
    ["leitura-30", "Mês de leitura", 30, 25],
    ["leitura-100", "Cem dias lendo", 100, 80],
  ]),
  ...A("leitura", "books", [
    ["livro-1", "Primeiro livro", 1, 10],
    ["livros-5", "Estante crescendo", 5, 30],
    ["livros-12", "Um livro por mês", 12, 80],
  ]),
  ...A("vicks", "items", [
    ["armario-5", "Guarda-roupa começando", 5, 2],
    ["armario-20", "Armário cheio", 20, 8],
  ]),
  ...A("vicks", "vicksPlays", [
    ["brincar-1", "Primeira brincadeira", 1, 2],
    ["brincar-10", "Parceiro de jogo", 10, 4],
    ["brincar-30", "Melhores amigos", 30, 8],
    ["brincar-100", "Campeão das brincadeiras", 100, 20],
  ]),
  ...A("amigos", "friends", [
    ["amigo-1", "Primeira amizade", 1, 3],
    ["amigos-3", "Turma formada", 3, 6],
    ["amigos-5", "Galera do Vicks", 5, 10],
    ["amigos-10", "Popular no mundo Vicks", 10, 20],
  ]),
  ...A("amigos", "partnership", [
    ["parceria-3", "Parceria começando", 3, 4],
    ["parceria-7", "Semana em dupla", 7, 10],
    ["parceria-30", "Parceiros de verdade", 30, 35],
  ]),
  ...A("amigos", "giftsSent", [
    ["presente-1", "Primeiro presente", 1, 2],
    ["presentes-10", "Mão aberta", 10, 8],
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
export const weeklyBonusFor = (consecutive: number) => Math.min(5 + 2 * (consecutive - 1), 15);

/** Presente do mês: com MONTH_GIFT_CHECKINS check-ins de presença no mês, uma roupa ou um cenário da loja de graça. */
export const MONTH_GIFT_CHECKINS = 23;
