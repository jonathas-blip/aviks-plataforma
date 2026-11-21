/**
 * Cursos livres planejados (planos em docs/cursos/<slug>.md), ainda sem aulas: aparecem em Meus Cursos e em
 * /cursos/<slug> como "em breve" e não podem ser escolhidos na rotina (`ativo: false` em COURSES).
 * Quando o curso ganhar aulas, ele passa a ter página própria (como Vendas para Estética) e sai desta lista.
 */
export type CursoPlanejado = {
  slug: "financas-pessoais" | "lideranca-gestao" | "comunicacao-oratoria";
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
  {
    slug: "lideranca-gestao",
    nome: "Liderança e gestão",
    emoji: "🧭",
    descricao: "Liderar pessoas com clareza e respeito: feedback, reuniões que resolvem, delegar e montar equipes que entregam.",
    cor: { capa: "from-[#1e1b4b] via-[#4338ca] to-[#a5b4fc]", selo: "text-[#4338ca]", destaque: "bg-[#4338ca]" },
    modulos: [
      {
        titulo: "O que é liderar",
        aulas: [
          "De colega a líder: a virada de chave",
          "Liderança é serviço: caráter, exemplo e confiança",
          "Estilos de liderança e quando usar cada um",
          "Propósito: explicar o porquê antes do como",
          "Autoconhecimento: forças, pontos cegos e inteligência emocional",
        ],
      },
      {
        titulo: "Feedback que faz crescer",
        aulas: [
          "Por que o feedback falha (e como fazer dar certo)",
          "O modelo SCI: situação, comportamento e impacto",
          "Franqueza com cuidado: ser direto sem ser duro",
          "Reconhecer e elogiar: o feedback que motiva",
          "Receber feedback (inclusive da equipe)",
        ],
      },
      {
        titulo: "Reuniões e conversas que resolvem",
        aulas: [
          "Reunião precisa existir? Objetivo, pauta e convidados",
          "Conduzir a reunião: tempo, foco e participação",
          "Decisões e próximos passos: a ata que funciona",
          "A conversa 1:1: o encontro mais importante do líder",
          "Conversas difíceis: desempenho, atrasos e comportamento",
        ],
      },
      {
        titulo: "Montar e desenvolver equipes",
        aulas: [
          "Contratar bem: perfil, entrevista e decisão",
          "Os primeiros 90 dias de quem chega",
          "Delegar: o quê, para quem e como acompanhar",
          "Desenvolver pessoas e preparar sucessores",
          "Segurança psicológica: a equipe que fala e aprende",
        ],
      },
      {
        titulo: "Gestão do dia a dia e resultados",
        aulas: [
          "Metas que todos entendem (SMART e OKR)",
          "Indicadores: o painel da equipe",
          "Prioridades e o tempo do líder",
          "Melhorar processos: PDCA e o erro como aprendizado",
          "Motivação e engajamento",
        ],
      },
      {
        titulo: "Conflitos, mudanças e o líder que você quer ser",
        aulas: [
          "Conflitos na equipe: mediar sem tomar partido",
          "Liderar mudanças: comunicar, ouvir e sustentar",
          "Cultura e ética: o que você tolera é o que você ensina",
          "Liderar em tempos difíceis sem se esgotar",
          "Seu plano de liderança para 90 dias",
        ],
      },
    ],
  },
  {
    slug: "comunicacao-oratoria",
    nome: "Comunicação e oratória",
    emoji: "🎤",
    descricao: "Falar em público sem travar, apresentar ideias, escrever com clareza e negociar acordos em que os dois lados ganham.",
    cor: { capa: "from-[#083344] via-[#0e7490] to-[#67e8f9]", selo: "text-[#0e7490]", destaque: "bg-[#0e7490]" },
    modulos: [
      {
        titulo: "Fundamentos da boa comunicação",
        aulas: [
          "Comunicar é ser entendido",
          "Escuta ativa: ouvir para entender",
          "Voz, ritmo e pausas",
          "Linguagem corporal: postura, olhar e gestos",
          "Clareza: falar simples sem ser simplista",
        ],
      },
      {
        titulo: "Vencer o medo de falar em público",
        aulas: [
          "Por que dá frio na barriga (e por que é normal)",
          "Técnicas para acalmar o corpo",
          "Preparação e ensaio",
          "Falar de improviso",
          "Lidar com branco, erro e pergunta difícil",
        ],
      },
      {
        titulo: "Estruturar e apresentar ideias",
        aulas: [
          "Abertura, mensagem central e fecho",
          "Contar histórias que prendem a atenção",
          "Slides que ajudam (e os que atrapalham)",
          "Apresentar números e resultados",
          "Reuniões, vídeo-chamadas e pequenos grupos",
        ],
      },
      {
        titulo: "Escrever com clareza",
        aulas: [
          "O leitor primeiro",
          "E-mails profissionais que são respondidos",
          "WhatsApp no trabalho: tom, áudio ou texto",
          "Relatórios e resumos executivos",
          "Revisar: cortar, simplificar e corrigir",
        ],
      },
      {
        titulo: "Persuadir e negociar",
        aulas: [
          "Persuasão ética: argumentos, credibilidade e emoção",
          "Negociação: interesses, não posições",
          "Preparar uma negociação",
          "Negociar salário, prazo e preço",
          "Dizer \"não\" sem romper a relação",
        ],
      },
      {
        titulo: "Comunicação em situações especiais",
        aulas: [
          "Entrevista de emprego: contar a sua história",
          "Conversas difíceis com empatia",
          "Falar em homenagens, cultos, casamentos e despedidas",
          "Comunicação em crise: admitir e reconstruir confiança",
          "Sua apresentação final gravada",
        ],
      },
    ],
  },
];

export const cursoPlanejado = (slug: CursoPlanejado["slug"]) => CURSOS_PLANEJADOS.find((c) => c.slug === slug)!;
