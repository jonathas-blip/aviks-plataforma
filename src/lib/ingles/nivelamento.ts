import "server-only";

/**
 * Teste rápido de nivelamento (docs/curso-ingles.md, seção 3).
 * 5 questões por faixa (A1, A2, B1, B1+, B2, C1). O gabarito fica só no servidor.
 * Regra: a pessoa entra no primeiro nível em que acertar menos de 4 de 5; acertando tudo, Nível 6.
 */

export type PlacementQuestion = {
  id: string;
  band: number; // 1 = A1 … 6 = C1
  kind: "gramatica" | "vocabulario" | "leitura" | "escuta";
  prompt: string;
  passage?: string; // texto curto (leitura)
  audio?: string; // frase lida pelo navegador (escuta)
  options: string[];
  answer: number;
};

export const PLACEMENT: PlacementQuestion[] = [
  // A1
  { id: "a1-1", band: 1, kind: "gramatica", prompt: "Complete: “My name ___ Ana.”", options: ["am", "is", "are", "be"], answer: 1 },
  { id: "a1-2", band: 1, kind: "vocabulario", prompt: "Qual é a tradução de “Where is the bathroom?”", options: ["Quando é o banheiro?", "Onde fica o banheiro?", "Quem está no banheiro?", "O banheiro é grande?"], answer: 1 },
  { id: "a1-3", band: 1, kind: "gramatica", prompt: "Complete: “They ___ from Brazil.”", options: ["is", "am", "are", "be"], answer: 2 },
  { id: "a1-4", band: 1, kind: "escuta", prompt: "Ouça e escolha o número que você escutou.", audio: "The total is forty-five dollars.", options: ["14", "40", "45", "54"], answer: 2 },
  { id: "a1-5", band: 1, kind: "gramatica", prompt: "Escolha a pergunta correta:", options: ["Do you like coffee?", "You like coffee do?", "Does you like coffee?", "Are you like coffee?"], answer: 0 },

  // A2
  { id: "a2-1", band: 2, kind: "gramatica", prompt: "Complete: “Yesterday I ___ to the supermarket.”", options: ["go", "goes", "went", "going"], answer: 2 },
  { id: "a2-2", band: 2, kind: "gramatica", prompt: "Complete: “This hotel is ___ than the other one.”", options: ["more cheap", "cheaper", "cheapest", "the cheaper"], answer: 1 },
  { id: "a2-3", band: 2, kind: "vocabulario", prompt: "“I’d like to book a room.” O que a pessoa quer?", options: ["Comprar um livro", "Reservar um quarto", "Limpar o quarto", "Ler no quarto"], answer: 1 },
  {
    id: "a2-4",
    band: 2,
    kind: "leitura",
    prompt: "Leia e responda: a que horas sai o ônibus?",
    passage: "Hi Paul! The museum opens at 9, but the bus leaves the hotel at 8:30. Please don’t be late. — Kate",
    options: ["8:00", "8:30", "9:00", "9:30"],
    answer: 1,
  },
  { id: "a2-5", band: 2, kind: "escuta", prompt: "Ouça. O que a pessoa vai fazer amanhã?", audio: "Tomorrow I'm going to visit my parents in the morning.", options: ["Visitar os pais", "Ir ao médico", "Trabalhar até tarde", "Viajar a trabalho"], answer: 0 },

  // B1
  { id: "b1-1", band: 3, kind: "gramatica", prompt: "Complete: “I ___ here since 2018.”", options: ["work", "am working", "have worked", "worked"], answer: 2 },
  { id: "b1-2", band: 3, kind: "gramatica", prompt: "Complete: “If it rains tomorrow, we ___ the meeting online.”", options: ["will have", "would have", "had", "have had"], answer: 0 },
  { id: "b1-3", band: 3, kind: "vocabulario", prompt: "“Could you put me through to the finance department?” Em uma ligação, isso significa:", options: ["Pode me transferir para o financeiro?", "Pode me colocar na equipe do financeiro?", "Pode passar pelo financeiro?", "Pode pagar o financeiro?"], answer: 0 },
  { id: "b1-4", band: 3, kind: "gramatica", prompt: "Complete: “I was driving to work when my phone ___.”", options: ["rings", "was ringing", "rang", "has rung"], answer: 2 },
  { id: "b1-5", band: 3, kind: "escuta", prompt: "Ouça. Por que o voo atrasou?", audio: "Our flight was delayed for two hours because of a technical problem with the plane.", options: ["Mau tempo", "Problema técnico no avião", "Greve da tripulação", "Excesso de passageiros"], answer: 1 },

  // B1+
  { id: "bp-1", band: 4, kind: "gramatica", prompt: "Complete: “If I ___ more time, I would learn Spanish.”", options: ["have", "had", "would have", "will have"], answer: 1 },
  { id: "bp-2", band: 4, kind: "gramatica", prompt: "Complete: “The report ___ by the CFO last week.”", options: ["approved", "was approved", "has approved", "is approving"], answer: 1 },
  { id: "bp-3", band: 4, kind: "vocabulario", prompt: "“We need to come up with a new plan.” “Come up with” significa:", options: ["desistir de", "criar / pensar em", "subir com", "adiar"], answer: 1 },
  {
    id: "bp-4",
    band: 4,
    kind: "leitura",
    prompt: "Leia: qual é o principal motivo da queda da margem?",
    passage: "Revenue grew 6% this quarter, but our gross margin fell by two points, mainly due to higher freight costs. Prices remained stable.",
    options: ["Queda de preços", "Aumento do custo de frete", "Queda da receita", "Aumento de salários"],
    answer: 1,
  },
  { id: "bp-5", band: 4, kind: "escuta", prompt: "Ouça. O que a pessoa sugere?", audio: "Instead of cutting the marketing budget, why don't we postpone the new office until next year?", options: ["Cortar o marketing", "Adiar o novo escritório", "Contratar mais pessoas", "Abrir um escritório agora"], answer: 1 },

  // B2
  { id: "b2-1", band: 5, kind: "gramatica", prompt: "Complete: “If we had hedged the currency, we ___ so much money.”", options: ["won't lose", "wouldn't lose", "wouldn't have lost", "didn't lose"], answer: 2 },
  { id: "b2-2", band: 5, kind: "gramatica", prompt: "Complete: “By the end of next year, we ___ the new system.”", options: ["will implement", "will have implemented", "are implementing", "have implemented"], answer: 1 },
  { id: "b2-3", band: 5, kind: "vocabulario", prompt: "“Sales have levelled off.” Isso quer dizer que as vendas:", options: ["dispararam", "despencaram", "se estabilizaram", "foram canceladas"], answer: 2 },
  { id: "b2-4", band: 5, kind: "gramatica", prompt: "Escolha a frase mais natural e correta:", options: ["Despite of the crisis, we grew.", "Despite the crisis, we grew.", "Although the crisis, we grew.", "In spite the crisis, we grew."], answer: 1 },
  { id: "b2-5", band: 5, kind: "escuta", prompt: "Ouça. Qual é a posição de quem fala?", audio: "I see where you're coming from, but I'm not entirely convinced the numbers support that decision.", options: ["Concorda totalmente", "Discorda com educação e tem dúvidas", "Não entendeu a proposta", "Quer adiar a reunião"], answer: 1 },

  // C1
  { id: "c1-1", band: 6, kind: "gramatica", prompt: "Complete: “Not only ___ the target, but we also reduced costs.”", options: ["we met", "did we meet", "we did meet", "met we"], answer: 1 },
  { id: "c1-2", band: 6, kind: "vocabulario", prompt: "“The proposal was met with a lukewarm response.” A reação foi:", options: ["entusiasmada", "morna, sem entusiasmo", "hostil", "imediata"], answer: 1 },
  { id: "c1-3", band: 6, kind: "gramatica", prompt: "Complete: “Had I known about the risk, I ___ the contract.”", options: ["wouldn't sign", "won't have signed", "wouldn't have signed", "didn't sign"], answer: 2 },
  {
    id: "c1-4",
    band: 6,
    kind: "leitura",
    prompt: "Leia: o que o autor sugere sobre a nova política?",
    passage: "While the new policy is hardly a silver bullet, it is a step in the right direction, provided it is implemented consistently across all business units.",
    options: ["Resolve todos os problemas", "Ajuda, desde que aplicada de forma consistente", "É um erro e deve ser cancelada", "Só vale para uma unidade"],
    answer: 1,
  },
  { id: "c1-5", band: 6, kind: "escuta", prompt: "Ouça. O que quem fala admite?", audio: "Admittedly, we underestimated how long the integration would take, and that's on us.", options: ["Que a culpa foi do fornecedor", "Que subestimaram o prazo e assumem a responsabilidade", "Que a integração foi rápida", "Que vão cancelar o projeto"], answer: 1 },
];

/** Francês: 5 questões por faixa (A1, A2, B1, B1+). Mesma regra; acertando tudo, Nível 4. */
export const FRENCH_PLACEMENT: PlacementQuestion[] = [
  // A1
  { id: "fr-a1-1", band: 1, kind: "gramatica", prompt: "Complete: « Je ___ brésilien. »", options: ["suis", "es", "est", "sommes"], answer: 0 },
  { id: "fr-a1-2", band: 1, kind: "vocabulario", prompt: "O que quer dizer « Où sont les toilettes ? »", options: ["Quando abre o banheiro?", "Onde fica o banheiro?", "O banheiro está limpo?", "Quem está no banheiro?"], answer: 1 },
  { id: "fr-a1-3", band: 1, kind: "gramatica", prompt: "Complete: « Nous ___ deux enfants. »", options: ["a", "avons", "avez", "ont"], answer: 1 },
  { id: "fr-a1-4", band: 1, kind: "escuta", prompt: "Ouça e escolha o valor que você escutou.", audio: "Ça fait vingt-cinq euros, s'il vous plaît.", options: ["15 €", "20 €", "25 €", "35 €"], answer: 2 },
  { id: "fr-a1-5", band: 1, kind: "gramatica", prompt: "Escolha o jeito educado de pedir:", options: ["Je voudrais un café, s'il vous plaît.", "Je veux café.", "Donne café moi.", "Un café je voudrais pas."], answer: 0 },

  // A2
  { id: "fr-a2-1", band: 2, kind: "gramatica", prompt: "Complete: « Hier, j'___ un film au cinéma. »", options: ["vois", "ai vu", "vais voir", "verrai"], answer: 1 },
  { id: "fr-a2-2", band: 2, kind: "gramatica", prompt: "Complete: « Hier soir, nous ___ au restaurant. »", options: ["sommes allés", "avons allé", "allons", "irons"], answer: 0 },
  { id: "fr-a2-3", band: 2, kind: "vocabulario", prompt: "« Je voudrais réserver une chambre. » O que a pessoa quer?", options: ["Reservar um quarto", "Limpar o quarto", "Comprar uma cama", "Fechar a conta"], answer: 0 },
  {
    id: "fr-a2-4",
    band: 2,
    kind: "leitura",
    prompt: "Leia e responda: a que horas sai o trem?",
    passage: "Salut Marie ! Le musée ouvre à 10 heures, mais le train part à 9 h 15. Ne sois pas en retard ! — Paul",
    options: ["9h", "9h15", "10h", "10h15"],
    answer: 1,
  },
  { id: "fr-a2-5", band: 2, kind: "escuta", prompt: "Ouça. De qual plataforma sai o trem?", audio: "Le prochain train pour Lyon part du quai numéro trois.", options: ["1", "2", "3", "13"], answer: 2 },

  // B1
  { id: "fr-b1-1", band: 3, kind: "gramatica", prompt: "Complete: « Quand j'étais petit, je ___ au foot tous les samedis. »", options: ["ai joué", "jouais", "jouerai", "joue"], answer: 1 },
  { id: "fr-b1-2", band: 3, kind: "gramatica", prompt: "Complete: « C'est le livre ___ je t'ai parlé. »", options: ["que", "qui", "dont", "où"], answer: 2 },
  { id: "fr-b1-3", band: 3, kind: "vocabulario", prompt: "« Je n'en peux plus. » A pessoa está:", options: ["esgotada, sem aguentar mais", "com fome", "muito feliz", "atrasada"], answer: 0 },
  {
    id: "fr-b1-4",
    band: 3,
    kind: "leitura",
    prompt: "Leia: por que o voo foi cancelado?",
    passage: "Notre vol a été annulé à cause de la grève. La compagnie nous a proposé un hôtel pour la nuit et un nouveau vol demain matin.",
    options: ["Mau tempo", "Uma greve", "Problema no avião", "Falta de passageiros"],
    answer: 1,
  },
  { id: "fr-b1-5", band: 3, kind: "escuta", prompt: "Ouça. O que a pessoa sugere?", audio: "Je pense qu'on devrait partir plus tôt pour éviter les bouchons.", options: ["Sair mais cedo para fugir do trânsito", "Ficar em casa", "Ir de trem", "Chegar atrasado"], answer: 0 },

  // B1+
  { id: "fr-bp-1", band: 4, kind: "gramatica", prompt: "Complete: « Si j'avais plus de temps, j'___ le français tous les jours. »", options: ["étudie", "étudierai", "étudierais", "ai étudié"], answer: 2 },
  { id: "fr-bp-2", band: 4, kind: "gramatica", prompt: "Complete: « Il faut que tu ___ avant midi. »", options: ["viens", "viennes", "viendras", "venir"], answer: 1 },
  { id: "fr-bp-3", band: 4, kind: "vocabulario", prompt: "« Ça vaut le coup. » Quer dizer:", options: ["Vale a pena", "Custa caro", "É perigoso", "Deu errado"], answer: 0 },
  {
    id: "fr-bp-4",
    band: 4,
    kind: "leitura",
    prompt: "Leia: por que escolheram o apartamento?",
    passage: "Même si le centre-ville est plus cher, nous avons choisi cet appartement parce qu'il est près du travail et que nous n'aurons plus besoin de voiture.",
    options: ["É mais barato", "Fica perto do trabalho e dispensa o carro", "Tem garagem", "Fica longe do centro"],
    answer: 1,
  },
  { id: "fr-bp-5", band: 4, kind: "escuta", prompt: "Ouça. Qual é a posição de quem fala?", audio: "Je comprends ton point de vue, mais je ne suis pas tout à fait d'accord avec toi.", options: ["Concorda totalmente", "Discorda com educação", "Não entendeu a ideia", "Quer mudar de assunto"], answer: 1 },
];

const BANK = { ingles: PLACEMENT, frances: FRENCH_PLACEMENT } as const;

/** Perguntas sem o gabarito, para o navegador. */
export const publicQuestions = (lang: keyof typeof BANK = "ingles") => BANK[lang].map(({ answer: _answer, ...q }) => q);

/** Nível de entrada: o primeiro em que a pessoa acertou menos de 4 de 5 (acertando tudo, o último nível do teste). */
export function placementResult(answers: Record<string, number>, lang: keyof typeof BANK = "ingles") {
  const bank = BANK[lang];
  const bands = [...new Set(bank.map((q) => q.band))].sort((a, b) => a - b);
  const byBand = bands.map((band) => bank.filter((q) => q.band === band).filter((q) => answers[q.id] === q.answer).length);
  const total = byBand.reduce((s, n) => s + n, 0);
  const firstWeak = byBand.findIndex((n) => n < 4);
  const level = firstWeak === -1 ? bands.length : firstWeak + 1;
  return { level, byBand, score: Math.round((total / bank.length) * 100) };
}