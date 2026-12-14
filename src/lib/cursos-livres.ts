/**
 * Cursos livres já em produção (com aulas publicadas), mostrados pelo componente comum
 * `src/app/(app)/cursos/curso-livre.tsx`: caixa com progresso em Meus Cursos e página /cursos/<slug> com os módulos.
 * Plano de cada curso em docs/cursos/<slug>.md; aulas em content/cursos/<slug>/ (sincronizadas por scripts/conteudo.mjs).
 * Um curso "em breve" (src/lib/cursos-planejados.ts) vem para cá quando ganha aulas, com `ativo: true` em COURSES.
 * As classes de cor são escritas por extenso para o Tailwind encontrá-las.
 */
export type CursoLivre = {
  slug: "comunicacao-oratoria" | "lideranca-gestao" | "financas-pessoais";
  nome: string;
  emoji: string;
  descricao: string;
  /** Títulos dos 6 módulos do plano; os sem aulas aparecem como "em produção". */
  modulos: string[];
  cor: {
    capa: string;
    barra: string;
    selo: string;
    botao: string;
    acento: string;
    borda: string;
    icone: string;
  };
};

export const CURSOS_LIVRES: CursoLivre[] = [
  {
    slug: "comunicacao-oratoria",
    nome: "Comunicação e oratória",
    emoji: "🎤",
    descricao: "Falar em público sem travar, apresentar ideias, escrever com clareza e negociar acordos em que os dois lados ganham. Cerca de 30 dias, uma aula por dia.",
    modulos: [
      "Fundamentos da boa comunicação",
      "Vencer o medo de falar em público",
      "Estruturar e apresentar ideias",
      "Escrever com clareza",
      "Persuadir e negociar",
      "Comunicação em situações especiais",
    ],
    cor: {
      capa: "from-[#083344] via-[#0e7490] to-[#67e8f9]",
      barra: "from-[#0e7490] to-[#67e8f9]",
      selo: "text-[#0e7490]",
      botao: "bg-[#0e7490] group-hover:bg-[#083344]",
      acento: "bg-[#0e7490]",
      borda: "border-[#0e7490]",
      icone: "text-[#0e7490]",
    },
  },
  {
    slug: "lideranca-gestao",
    nome: "Liderança e gestão",
    emoji: "🧭",
    descricao: "Liderar pessoas com clareza e respeito: feedback, reuniões que resolvem, delegar e montar equipes que entregam. Cerca de 30 dias, uma aula por dia.",
    modulos: [
      "O que é liderar",
      "Feedback que faz crescer",
      "Reuniões e conversas que resolvem",
      "Montar e desenvolver equipes",
      "Gestão do dia a dia e resultados",
      "Conflitos, mudanças e o líder que você quer ser",
    ],
    cor: {
      capa: "from-[#1e1b4b] via-[#4338ca] to-[#a5b4fc]",
      barra: "from-[#4338ca] to-[#a5b4fc]",
      selo: "text-[#4338ca]",
      botao: "bg-[#4338ca] group-hover:bg-[#1e1b4b]",
      acento: "bg-[#4338ca]",
      borda: "border-[#4338ca]",
      icone: "text-[#4338ca]",
    },
  },
  {
    slug: "financas-pessoais",
    nome: "Finanças pessoais",
    emoji: "💰",
    descricao: "Organizar o dinheiro, sair das dívidas, montar a reserva de emergência e começar a investir com segurança. Cerca de 30 dias, uma aula por dia.",
    modulos: [
      "Dinheiro e você: o ponto de partida",
      "Orçamento que funciona",
      "Sair das dívidas",
      "Reserva de emergência e proteção",
      "Começar a investir com segurança",
      "Plano financeiro para a vida",
    ],
    cor: {
      capa: "from-[#0f3d2e] via-[#1f7a55] to-[#7fd1a8]",
      barra: "from-[#1f7a55] to-[#7fd1a8]",
      selo: "text-[#1f7a55]",
      botao: "bg-[#1f7a55] group-hover:bg-[#0f3d2e]",
      acento: "bg-[#1f7a55]",
      borda: "border-[#1f7a55]",
      icone: "text-[#1f7a55]",
    },
  },
];

export const cursoLivre = (slug: CursoLivre["slug"]) => CURSOS_LIVRES.find((c) => c.slug === slug)!;
