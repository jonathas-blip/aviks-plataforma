/**
 * Cursos livres planejados (planos em docs/cursos/<slug>.md), ainda sem aulas: aparecem em Meus Cursos e em
 * /cursos/<slug> como "em breve" e não podem ser escolhidos na rotina (`ativo: false` em COURSES).
 * Quando o curso ganhar aulas, ele sai desta lista e entra em `src/lib/cursos-livres.ts` (página e caixa com progresso).
 */
export type CursoPlanejado = {
  slug: "financas-pessoais";
  nome: string;
  emoji: string;
  descricao: string;
  /** Classes completas (o Tailwind só gera classes escritas por inteiro no código). */
  cor: { capa: string; selo: string; destaque: string };
  modulos: { titulo: string; aulas: string[] }[];
};

export const CURSOS_PLANEJADOS: CursoPlanejado[] = [
  {
    slug: "financas-pessoais",
    nome: "Finanças pessoais",
    emoji: "💰",
    descricao: "Organizar o dinheiro, sair das dívidas, montar a reserva de emergência e começar a investir com segurança.",
    cor: { capa: "from-[#0f3d2e] via-[#1f7a55] to-[#7fd1a8]", selo: "text-[#1f7a55]", destaque: "bg-[#1f7a55]" },
    modulos: [
      {
        titulo: "Dinheiro e você: o ponto de partida",
        aulas: [
          "Por que o dinheiro some: comportamento e hábitos",
          "Raio-X financeiro: quanto entra, quanto sai, quanto deve",
          "Anotar os gastos por 30 dias",
          "Sonhos viram metas: curto, médio e longo prazo",
          "Dinheiro em família: conversar sem brigar",
        ],
      },
      {
        titulo: "Orçamento que funciona",
        aulas: [
          "O orçamento em três caixas: essencial, escolhas e futuro",
          "Contas fixas: aluguel, energia, internet, assinaturas",
          "Generosidade no orçamento: dízimo, ofertas e doações",
          "Compras por impulso, cartão e o \"só desta vez\"",
          "Renda extra: aumentar a entrada com o que você já sabe",
        ],
      },
      {
        titulo: "Sair das dívidas",
        aulas: [
          "Juros compostos contra você: rotativo, cheque especial e empréstimos",
          "Lista de dívidas e ordem de ataque",
          "Negociar com o banco: portabilidade, Registrato e Desenrola",
          "Nome sujo, cadastro positivo e score",
          "Golpes e pirâmides: Pix falso e \"investimento garantido\"",
        ],
      },
      {
        titulo: "Reserva de emergência e proteção",
        aulas: [
          "Quanto guardar: o tamanho da sua reserva",
          "Onde deixar a reserva: liquidez, segurança e o FGC",
          "Poupança, CDB de liquidez diária e Tesouro Selic",
          "Seguros e plano de saúde: quando valem a pena",
          "Previdência: INSS, aposentadoria e planos privados",
        ],
      },
      {
        titulo: "Começar a investir com segurança",
        aulas: [
          "Risco, retorno, prazo e liquidez",
          "Renda fixa: Tesouro Direto, CDB, LCI e LCA",
          "Fundos e previdência privada: taxas que comem o rendimento",
          "Ações, FIIs e ETFs: o básico da renda variável",
          "Abrir conta na corretora e fazer o primeiro investimento",
        ],
      },
      {
        titulo: "Plano financeiro para a vida",
        aulas: [
          "Imposto de Renda sem medo",
          "Casa, carro e grandes compras: financiar, consórcio ou juntar",
          "Aposentadoria: quanto juntar para a independência financeira",
          "Ensinar os filhos sobre dinheiro e deixar legado",
          "Seu plano financeiro de 12 meses",
        ],
      },
    ],
  },
];

export const cursoPlanejado = (slug: CursoPlanejado["slug"]) => CURSOS_PLANEJADOS.find((c) => c.slug === slug)!;
