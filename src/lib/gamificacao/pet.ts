/**
 * Vicks bichinho virtual: quatro barras de 0 a 100 que mudam com o tempo e com os cuidados.
 * Ritmo (revisto em 02/12, "não dou conta de cuidar do Vicks"): UMA visita por dia basta para ele ficar bem; duas
 * deixam ele ótimo. Nada exige olhar o Vicks o tempo todo:
 * - Fome (100 = de barriga cheia): cai 2,5/h acordado e 1/h dormindo (~1 refeição boa por dia). Comida repõe.
 * - Energia: cai 2/h acordado e sobe 40/h dormindo. Brincar gasta 10 e dá de 10 a 25 de alegria. DORME SOZINHO quando a energia fica abaixo
 *   de AUTO_SLEEP_AT e acorda sozinho quando chega a 100% (a pessoa também pode pôr para dormir ou acordar).
 * - Alegria: cai 1,2/h acordado e 0,3/h dormindo (~1 brincadeira por dia). Brincar e algumas comidas repõem.
 * - Saúde: cai com descuido (fome, sem dormir, sem brincar) e volta sozinha quando ele está bem cuidado.
 *   Dormir também recupera saúde, num ritmo menor que o da energia (10/h contra 40/h: um sono completo, de
 *   vazio a cheio, devolve ~25 de saúde). Com fome forte, o sono não recupera.
 * Condições (a farmácia não dá vida, só cura): saúde < SICK_AT = doente (remédio); azar ao brincar = machucado (curativo).
 * Doente ou machucado, o Vicks não brinca e a alegria cai mais rápido até ser tratado.
 * Economia: itens de 1 a 3 Vicoins; manter o Vicks bem custa ~4 Vicoins por dia (o dia rende até ~14),
 * para sobrar para roupas e cenários.
 */

export type Bars = { fome: number; energia: number; alegria: number; saude: number };
/** Condições especiais: machucado (azar ao brincar) e doente (mal cuidado). Só a farmácia cura. */
export type Condition = "machucado" | "doente";
export type PetState = Bars & { sleeping: boolean; hurt: boolean; sick: boolean; updatedAt: string };

export const BAR_INFO: Record<keyof Bars, { label: string; emoji: string; color: string }> = {
  fome: { label: "Fome", emoji: "🍎", color: "#f59e0b" },
  energia: { label: "Energia", emoji: "⚡", color: "#3b82f6" },
  alegria: { label: "Alegria", emoji: "😄", color: "#ec4899" },
  saude: { label: "Saúde", emoji: "❤️", color: "#10b981" },
};

export type Consumable = {
  slug: string;
  tipo: "mercado" | "farmacia" | "pocao";
  nome: string;
  emoji: string;
  preco: number;
  efeito: Partial<Bars>;
  descricao: string;
  /** Farmácia: a condição que o item cura (só pode ser usado quando o Vicks está assim). */
  cura?: Condition;
  /** Poção: a barra que ela trata (só faz sentido quando essa barra está baixa). */
  trata?: keyof Bars;
};

/** Poções: mais caras que a comida, resolvem um problema específico de uma vez. Cada uma, no máximo 1 por dia. */
export const POTION_DAILY_LIMIT = 1;

export const CONSUMABLES: Consumable[] = [
  { slug: "maca", tipo: "mercado", nome: "Maçã", emoji: "🍎", preco: 1, efeito: { fome: 25, saude: 2 }, descricao: "Docinha e crocante." },
  { slug: "banana", tipo: "mercado", nome: "Banana", emoji: "🍌", preco: 1, efeito: { fome: 20, energia: 10 }, descricao: "Energia rápida." },
  { slug: "sanduiche", tipo: "mercado", nome: "Sanduíche", emoji: "🥪", preco: 2, efeito: { fome: 55 }, descricao: "Uma refeição de verdade." },
  { slug: "sopa", tipo: "mercado", nome: "Sopinha", emoji: "🍲", preco: 2, efeito: { fome: 45, saude: 10 }, descricao: "Quentinha, faz bem." },
  { slug: "bolo", tipo: "mercado", nome: "Bolo", emoji: "🍰", preco: 3, efeito: { fome: 35, alegria: 25 }, descricao: "Para os dias especiais." },
  { slug: "curativo", tipo: "farmacia", nome: "Curativo", emoji: "🩹", preco: 1, efeito: { alegria: 5 }, descricao: "Para quando o Vicks se machuca brincando.", cura: "machucado" },
  { slug: "xarope", tipo: "farmacia", nome: "Remédio", emoji: "🧴", preco: 2, efeito: {}, descricao: "Para quando o Vicks fica doente por falta de cuidado.", cura: "doente" },
  { slug: "pocao-energia", tipo: "pocao", nome: "Poção de energia", emoji: "⚡", preco: 4, efeito: { energia: 70 }, descricao: "Recarrega o Vicks na hora, sem precisar dormir.", trata: "energia" },
  { slug: "pocao-vida", tipo: "pocao", nome: "Poção de vida", emoji: "❤️‍🩹", preco: 6, efeito: { saude: 60 }, descricao: "Devolve a saúde (e cura se ele estiver doente).", trata: "saude" },
  { slug: "suco-alegria", tipo: "pocao", nome: "Suco de alegria", emoji: "🧃", preco: 4, efeito: { alegria: 70 }, descricao: "Um golinho e a tristeza vai embora.", trata: "alegria" },
];

export const consumableBySlug = (slug: string) => CONSUMABLES.find((c) => c.slug === slug);

export const START: Bars = { fome: 80, energia: 80, alegria: 80, saude: 100 };
/** Saúde abaixo disto = doente. Ao tomar o remédio, a saúde volta a pelo menos CURED_HEALTH (para não recair na hora). */
export const SICK_AT = 30;
/** Abaixo disto (acordado), o Vicks cai no sono sozinho: a pessoa não precisa lembrar de pôr para dormir. */
export const AUTO_SLEEP_AT = 15;
/** Sono: 40 pontos de energia por hora (barra vazia enche em 2h30). Acorda sozinho com a energia em 100%. */
export const SLEEP_PER_HOUR = 40;
/** Sono também recupera saúde, em proporção menor que a energia (1/4): 10 pontos por hora. */
export const SLEEP_HEALTH_PER_HOUR = 10;
/** Minutos de sono que faltam para a energia encher. */
export const minutesToFull = (energia: number) => Math.ceil(((100 - energia) / SLEEP_PER_HOUR) * 60);
export const CURED_HEALTH = 45;
/** Azar ao brincar: 1 em 30 partidas; cansado (energia < 25) o risco sobe para 1 em 10. */
export const hurtChance = (energia: number) => (energia < 25 ? 0.1 : 1 / 30);
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n * 10) / 10));

/** Estado atual a partir do último registro (as barras mudam com as horas que passaram). */
export function advance(s: PetState, now = new Date(), onHour?: (at: Date, hours: number, wellbeing: number) => void): PetState {
  let h = Math.max(0, (now.getTime() - new Date(s.updatedAt).getTime()) / 3_600_000);
  let at = new Date(s.updatedAt).getTime();
  const b: Bars = { fome: s.fome, energia: s.energia, alegria: s.alegria, saude: s.saude };
  let sick = s.sick;
  let sleeping = s.sleeping;
  // Avança de hora em hora. A saúde cai com descuido (fome, sem dormir, sem brincar) e volta sozinha quando ele
  // está bem cuidado. Saúde abaixo de SICK_AT = fica doente, e só o remédio cura.
  while (h > 0) {
    let step = Math.min(1, h);
    const energiaAntes = b.energia;
    // Dormindo gasta menos e recupera energia; acorda sozinho no minuto em que a energia chega a 100%
    // (o resto do tempo já conta no ritmo de acordado).
    const asleep = sleeping;
    if (asleep && b.energia + SLEEP_PER_HOUR * step >= 100) step = Math.max((100 - b.energia) / SLEEP_PER_HOUR, 1 / 60);
    step = Math.min(step, h);
    b.fome -= (asleep ? 1 : 2.5) * step;
    b.alegria -= ((asleep ? 0.3 : 1.2) + (s.hurt ? 1.5 : 0) + (sick ? 1.5 : 0)) * step;
    b.energia += (asleep ? SLEEP_PER_HOUR : -2) * step;
    if (asleep) {
      // Dormindo: o sono recupera saúde (exceto com fome forte, que continua fazendo mal). Pouca energia não pesa:
      // ele já está descansando.
      b.saude += b.fome < 20 ? -1.5 * step : SLEEP_HEALTH_PER_HOUR * step;
    } else {
      const bad = (b.fome < 20 ? 1.5 : 0) + (b.energia < 10 ? 1 : 0) + (b.alegria < 15 ? 1 : 0) + (sick ? 0.5 : 0);
      b.saude += bad ? -bad * step : b.fome > 50 && b.energia > 40 && b.alegria > 40 ? 1.5 * step : 0;
    }
    for (const k of Object.keys(b) as (keyof Bars)[]) b[k] = clamp(b[k]);
    if (b.saude < SICK_AT) sick = true;
    if (asleep && b.energia >= 100) sleeping = false;
    // Cansado demais: dorme sozinho no momento em que a energia CAI abaixo do limite (doente ou machucado também
    // dorme; o sono ajuda). Só na descida: se a pessoa acordar o Vicks cansado, ele continua acordado.
    // Exausto (energia abaixo de 5) dorme de qualquer jeito, mesmo que tenha sido acordado cansado.
    if (!asleep && ((energiaAntes >= AUTO_SLEEP_AT && b.energia < AUTO_SLEEP_AT) || b.energia < 5)) sleeping = true;
    onHour?.(new Date(at), step, wellbeing(b, sick, s.hurt));
    at += step * 3_600_000;
    h -= step;
  }
  return { ...b, sleeping, hurt: s.hurt, sick, updatedAt: now.toISOString() };
}

/** Bem-estar de 0 a 100 numa hora: média das barras, com desconto se doente ou machucado. Base da nota semanal. */
export function wellbeing(b: Bars, sick: boolean, hurt: boolean) {
  const avg = (b.fome + b.energia + b.alegria + b.saude) / 4;
  return Math.max(0, Math.min(100, avg - (sick ? 25 : 0) - (hurt ? 10 : 0)));
}

/** Prêmio semanal do cuidado (pago às segundas): até 10 Vicoins para um cuidado perfeito. */
export const CARE_MAX_COINS = 10;
export const careCoins = (score: number) => Math.max(0, Math.min(CARE_MAX_COINS, Math.round(score / 10)));

/** Recado ao tutor conforme a nota da semana. */
export function careMessage(score: number): { emoji: string; title: string; text: string } {
  if (score >= 90) return { emoji: "🏆", title: "Cuidado perfeito!", text: "O Vicks passou a semana feliz, alimentado e descansado. Você é o melhor tutor que ele poderia ter!" };
  if (score >= 75) return { emoji: "🥰", title: "Muito bem cuidado!", text: "Foi uma ótima semana para o Vicks. Mais um pouquinho de atenção e chega na nota máxima." };
  if (score >= 55) return { emoji: "🙂", title: "Bom cuidado", text: "O Vicks ficou bem na maior parte do tempo, mas sentiu fome ou sono em alguns momentos. Dá para melhorar!" };
  if (score >= 35) return { emoji: "🥺", title: "O Vicks sentiu sua falta", text: "Ele passou alguns dias com fome, cansado ou entediado. Uma visitinha por dia já faz muita diferença." };
  return { emoji: "😢", title: "Semana difícil para o Vicks", text: "Ele ficou muito tempo sozinho e sem cuidados. Que tal recomeçar? Comida, sono e uma brincadeira por dia." };
}

export function apply(b: Bars, delta: Partial<Bars>): Bars {
  return {
    fome: clamp(b.fome + (delta.fome ?? 0)),
    energia: clamp(b.energia + (delta.energia ?? 0)),
    alegria: clamp(b.alegria + (delta.alegria ?? 0)),
    saude: clamp(b.saude + (delta.saude ?? 0)),
  };
}

/** Como o Vicks está, em uma frase (para a tela e para o balão da tela inicial). */
export function mood(s: PetState): { emoji: string; text: string; alert: boolean } {
  if (s.sleeping) return { emoji: "😴", text: "Zzz… o Vicks está dormindo e recuperando energia e saúde.", alert: false };
  if (s.sick) return { emoji: "🤒", text: "Fiquei doente… acho que faltou cuidado. Um remédio da farmácia me cura!", alert: true };
  if (s.hurt) return { emoji: "🤕", text: "Ai, me machuquei brincando! Um curativo da farmácia ajuda.", alert: true };
  if (s.fome < 25) return { emoji: "😋", text: "Estou com fome! Passa no mercado para mim?", alert: true };
  if (s.energia < 20) return { emoji: "🥱", text: "Que soninho… me coloca para dormir?", alert: true };
  if (s.alegria < 15) return { emoji: "🥺", text: "Estou meio tristinho. Bora brincar comigo?", alert: true };
  if (s.alegria < 35) return { emoji: "😑", text: "Que tédio… vamos jogar o jogo da memória?", alert: true };
  if (s.fome > 70 && s.energia > 70 && s.alegria > 70 && s.saude > 70) return { emoji: "🤩", text: "Estou ótimo! Obrigado por cuidar de mim.", alert: false };
  return { emoji: "🙂", text: "Tudo bem por aqui. Que tal um carinho?", alert: false };
}

/** Expressão animada do Vicks (rosto, efeitos e jeito de se mexer). "comendo" e "remedio" são reações rápidas. */
export type Expression = "normal" | "feliz" | "fome" | "sono" | "dormindo" | "entediado" | "triste" | "doente" | "machucado" | "comendo" | "remedio";

/** Mesma prioridade da frase de humor: dormir > doente > machucado > fome > sono > triste > entediado > feliz. */
export function expressionOf(s: PetState): Expression {
  if (s.sleeping) return "dormindo";
  if (s.sick) return "doente";
  if (s.hurt) return "machucado";
  if (s.fome < 25) return "fome";
  if (s.energia < 20) return "sono";
  if (s.alegria < 15) return "triste";
  if (s.alegria < 35) return "entediado";
  if (s.fome > 70 && s.energia > 70 && s.alegria > 70 && s.saude > 70) return "feliz";
  return "normal";
}

/** Brincar: toda partida gasta energia; o resultado vira alegria. */
export const PLAY_ENERGY = 10;

/** Jogo da memória: 6 pares. Menos jogadas = mais alegria (perfeito = 6 jogadas). */
export const MEMORY_PAIRS = 6;
export const memoryReward = (moves: number) => ({
  energia: -PLAY_ENERGY,
  alegria: Math.max(12, Math.min(25, 25 - 2 * Math.max(0, moves - MEMORY_PAIRS - 2))),
});

/**
 * Ache o diferente (sem fim): cada acerto aumenta a grade (9 → 20 Vicks), deixa a peça trocada mais discreta e
 * encurta o tempo da rodada. Acaba quando o tempo esgota ou no ODD_LIVES-ésimo erro. Vale a rodada alcançada.
 */
export const ODD_LIVES = 3;
export const ODD_MAX = 500;
export const oddReward = (level: number) => ({ energia: -PLAY_ENERGY, alegria: Math.min(25, 10 + Math.round(level * 2.5)) });

/**
 * Toque rápido: frutas, estrelas e Vicoins caem cada vez mais rápido e é preciso tocar em todas. Tocar numa bomba
 * acaba na hora; deixar 3 coisas boas caírem também. Vale o placar (recorde e ranking).
 */
export const TAP_LIVES = 3;
export const TAP_MAX = 2000;
export const tapReward = (score: number) => ({
  energia: -PLAY_ENERGY,
  alegria: Math.min(25, 10 + Math.floor(score / 2)),
  fome: -Math.min(5, Math.floor(score / 20)),
});

/** Duelo com o Vicks: bolinha quicando, cada um defende o seu gol; ganha quem fizer DUEL_POINTS primeiro. */
export const DUEL_POINTS = 5;
export const duelReward = (me: number, won: boolean) => ({ energia: -PLAY_ENERGY, alegria: Math.min(25, 10 + me * 2 + (won ? 5 : 0)) });

/**
 * Vicoins dos jogos: cada partida paga de 0 a 3 conforme o resultado, até GAME_COINS_DAILY por dia (somando todos
 * os jogos, dia de São Paulo). As faixas ficam aqui para a tela mostrar exatamente a regra que o servidor usa.
 */
export const GAME_COINS_DAILY = 8;
export type GameId = "toque" | "duelo" | "memoria" | "diferente";
/** [mínimo, Vicoins] em ordem crescente; no Duelo o "resultado" é 1 (2+ pontos), 2 (vitória) ou 3 (vitória por 5×0 ou 5×1). */
export const COIN_TIERS: Record<GameId, { tiers: [number, number][]; hint: string }> = {
  toque: { tiers: [[10, 1], [25, 2], [45, 3]], hint: "10 pts = 1 🪙 · 25 = 2 · 45 = 3" },
  diferente: { tiers: [[3, 1], [7, 2], [12, 3]], hint: "rodada 3 = 1 🪙 · 7 = 2 · 12 = 3" },
  duelo: { tiers: [[1, 1], [2, 2], [3, 3]], hint: "2 pontos = 1 🪙 · vitória = 2 · vitória por 5×0 ou 5×1 = 3" },
  memoria: { tiers: [[1, 1], [2, 2], [3, 3]], hint: "até 16 jogadas = 1 🪙 · 12 = 2 · 9 = 3" },
};
const tier = (game: GameId, v: number) => COIN_TIERS[game].tiers.reduce((c, [min, coins]) => (v >= min ? coins : c), 0);
export const gameCoins = {
  toque: (score: number) => tier("toque", score),
  diferente: (level: number) => tier("diferente", level),
  duelo: (me: number, vicks: number) => tier("duelo", me === DUEL_POINTS && vicks <= 1 ? 3 : me === DUEL_POINTS ? 2 : me >= 2 ? 1 : 0),
  memoria: (moves: number) => tier("memoria", moves <= 9 ? 3 : moves <= 12 ? 2 : moves <= 16 ? 1 : 0),
};
