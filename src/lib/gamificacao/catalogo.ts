/**
 * Gamificação: estrelas do calendário, Vicoins e catálogo da lojinha de avatares.
 * Os valores das estrelas espelham public.star_coins (migration 20261116000300).
 * Itens novos chegam em LOTES temáticos: basta acrescentar um lote e os itens dele.
 */

export type Tier = "ouro" | "prata" | "bronze" | "azul";

export const STARS: Record<Tier, { label: string; sections: number; coins: number; fill: string; stroke: string; text: string }> = {
  ouro: { label: "Estrela de ouro", sections: 4, coins: 10, fill: "#f2c94c", stroke: "#b8860b", text: "4 seções" },
  prata: { label: "Estrela de prata", sections: 3, coins: 6, fill: "#d9dee5", stroke: "#8a96a3", text: "3 seções" },
  bronze: { label: "Estrela de bronze", sections: 2, coins: 3, fill: "#d9925b", stroke: "#8c5228", text: "2 seções" },
  azul: { label: "Estrela azul de consideração", sections: 1, coins: 1, fill: "#7fb3ea", stroke: "#2f6aa8", text: "1 seção" },
};

export const TIERS: Tier[] = ["ouro", "prata", "bronze", "azul"];

export function tierFor(done: number): Tier | null {
  if (done >= 4) return "ouro";
  if (done === 3) return "prata";
  if (done === 2) return "bronze";
  if (done === 1) return "azul";
  return null;
}

export type Slot = "fundo" | "roupa" | "calca" | "cabeca" | "laco" | "acessorio" | "sapatos" | "equipamento";
export const SLOTS: { id: Slot; label: string }[] = [
  { id: "cabeca", label: "Cabeça" },
  { id: "roupa", label: "Roupa" },
  { id: "calca", label: "Calças, bermudas e saias" },
  { id: "laco", label: "Laços" },
  { id: "acessorio", label: "Acessórios" },
  { id: "sapatos", label: "Sapatos" },
  { id: "equipamento", label: "Equipamento" },
  { id: "fundo", label: "Cenário" },
];

/** `menina`: só aparece na loja quando o Vicks é menina. `cat`: aba da loja quando foge da regra do slot. */
export type Item = { slug: string; lote: string; slot: Slot; nome: string; preco: number; descricao: string; menina?: boolean; cat?: ShopCategory };

/** Roupas que vestem o Vicks inteiro (vão para "Conjuntos completos" na loja; as demais são camisetas e blusas). */
export const FULL_OUTFITS = new Set(["traje-noel", "vestido-mamae-noel", "macacao-rena", "corpo-neve", "kimono", "maio-natacao", "top-yoga", "vestido-floral", "vestido-festa", "vestido-xadrez", "vestido-princesa"]);

/** Categorias da loja (abas). */
export type ShopCategory = "conjuntos" | "camisetas" | "calcas" | "vestidos" | "lacos" | "chapeus" | "acessorios" | "sapatos" | "equipamentos" | "cenarios" | "visual";
export const SHOP_CATEGORIES: { id: ShopCategory; label: string; emoji: string; menina?: boolean }[] = [
  { id: "conjuntos", label: "Conjuntos completos", emoji: "🧥" },
  { id: "camisetas", label: "Camisetas e blusas", emoji: "👕" },
  { id: "calcas", label: "Calças e bermudas", emoji: "👖" },
  { id: "vestidos", label: "Vestidos e saias", emoji: "👗", menina: true },
  { id: "lacos", label: "Laços", emoji: "🎀", menina: true },
  { id: "chapeus", label: "Bonés e chapéus", emoji: "🧢" },
  { id: "acessorios", label: "Acessórios", emoji: "🕶️" },
  { id: "sapatos", label: "Sapatos", emoji: "👟" },
  { id: "equipamentos", label: "Equipamentos", emoji: "⚽" },
  { id: "cenarios", label: "Cenários", emoji: "🏞️" },
  { id: "visual", label: "Cabelo e cor", emoji: "💇" },
];

export function categoryOf(item: Item): ShopCategory {
  if (item.cat) return item.cat;
  if (item.slot === "roupa") return FULL_OUTFITS.has(item.slug) ? "conjuntos" : "camisetas";
  return ({ calca: "calcas", laco: "lacos", cabeca: "chapeus", acessorio: "acessorios", sapatos: "sapatos", equipamento: "equipamentos", fundo: "cenarios" } as const)[item.slot];
}
export type Lote = { slug: string; titulo: string; descricao: string; destaque: string };

export const LOTES: Lote[] = [
  { slug: "basico", titulo: "Guarda-roupa básico", descricao: "Peças do dia a dia, grátis para começar.", destaque: "#1d3f63" },
  { slug: "natal-2026", titulo: "Lote de Natal 2026", descricao: "Edição especial de fim de ano: troque suas estrelas por peças natalinas.", destaque: "#b42318" },
  { slug: "chapeus", titulo: "Chapéus e bonés", descricao: "Um toque de estilo para o Vicks, do boné ao panamá.", destaque: "#8a6a2f" },
  { slug: "guarda-roupa", titulo: "Guarda-roupa", descricao: "Calças, bermudas e shorts para combinar com as blusas.", destaque: "#3b5f8f" },
  { slug: "meninas", titulo: "Coleção das meninas", descricao: "Vestidos, saias e laços para a Vicks.", destaque: "#c2477e" },
  { slug: "futebol", titulo: "Paixão pelo futebol", descricao: "Camisas nas cores clássicas do futebol paulista para torcer com o Vicks.", destaque: "#17803d" },
  { slug: "esportes", titulo: "Lote Esportes", descricao: "Uniformes e equipamentos para o Vicks treinar com você. O kit da sua modalidade sai de graça.", destaque: "#1f8a4c" },
];

export const ITEMS: Item[] = [
  // Básico (grátis)
  { slug: "fundo-escritorio", lote: "basico", slot: "fundo", nome: "Escritório", preco: 0, descricao: "Um dia comum de trabalho." },
  { slug: "camiseta-basica", lote: "basico", slot: "roupa", nome: "Camiseta básica", preco: 0, descricao: "Branca, gola redonda. Combina com tudo." },
  { slug: "calca-basica", lote: "basico", slot: "calca", nome: "Calça jeans básica", preco: 0, descricao: "Azul, com costura dourada." },

  // Natal 2026
  { slug: "gorro-noel", lote: "natal-2026", slot: "cabeca", nome: "Gorro de Papai Noel", preco: 15, descricao: "O clássico vermelho com pompom." },
  { slug: "tiara-rena", lote: "natal-2026", slot: "cabeca", nome: "Tiara de rena", preco: 12, descricao: "Chifres de rena para entrar no clima." },
  { slug: "gorro-elfo", lote: "natal-2026", slot: "cabeca", nome: "Gorro de elfo", preco: 18, descricao: "Verde, comprido e com guizo dourado." },
  { slug: "coroa-estrela", lote: "natal-2026", slot: "cabeca", nome: "Coroa de estrela", preco: 40, descricao: "Para quem acumula estrelas de ouro." },
  { slug: "sueter-natalino", lote: "natal-2026", slot: "roupa", nome: "Suéter natalino", preco: 20, descricao: "Tricô vermelho com faixa de flocos de neve." },
  { slug: "traje-noel", lote: "natal-2026", slot: "roupa", nome: "Traje de Papai Noel", preco: 35, descricao: "Casaco vermelho com gola branca e cinto." },
  { slug: "colete-elfo", lote: "natal-2026", slot: "roupa", nome: "Colete de elfo", preco: 25, descricao: "Verde com botões dourados." },
  { slug: "cachecol-listrado", lote: "natal-2026", slot: "acessorio", nome: "Cachecol listrado", preco: 10, descricao: "Vermelho e branco, quentinho." },
  { slug: "oculos-estrela", lote: "natal-2026", slot: "acessorio", nome: "Óculos de estrela", preco: 14, descricao: "Armação dourada em forma de estrela." },
  { slug: "gravata-azevinho", lote: "natal-2026", slot: "acessorio", nome: "Gravata-borboleta de azevinho", preco: 8, descricao: "Verde com frutinhas vermelhas." },
  { slug: "touca-mamae-noel", lote: "natal-2026", slot: "cabeca", nome: "Touca da Mamãe Noel", preco: 15, descricao: "Vermelha, com babado branco e azevinho." },
  { slug: "cartola", lote: "natal-2026", slot: "cabeca", nome: "Cartola de boneco de neve", preco: 18, descricao: "Preta, com faixa vermelha e azevinho." },
  { slug: "vestido-mamae-noel", lote: "natal-2026", slot: "roupa", nome: "Vestido da Mamãe Noel", preco: 30, descricao: "Vermelho, com avental e barra branca." },
  { slug: "macacao-rena", lote: "natal-2026", slot: "roupa", nome: "Macacão de rena", preco: 30, descricao: "Marrom, com barriguinha clara." },
  { slug: "corpo-neve", lote: "natal-2026", slot: "roupa", nome: "Fantasia de boneco de neve", preco: 28, descricao: "Branquinha, com botões de carvão." },
  { slug: "barba-noel", lote: "natal-2026", slot: "acessorio", nome: "Barba do Papai Noel", preco: 14, descricao: "Branca e fofinha, com bigode." },
  { slug: "oculos-redondos", lote: "natal-2026", slot: "acessorio", nome: "Óculos redondinhos", preco: 10, descricao: "Armação dourada, estilo Mamãe Noel." },
  { slug: "orelhas-elfo", lote: "natal-2026", slot: "acessorio", nome: "Orelhas de elfo", preco: 10, descricao: "Pontudinhas, da cor do seu Vicks." },
  { slug: "nariz-vermelho", lote: "natal-2026", slot: "acessorio", nome: "Nariz vermelho de rena", preco: 8, descricao: "Brilha no escuro (quase)." },
  { slug: "botas-noel", lote: "natal-2026", slot: "sapatos", nome: "Botas do Papai Noel", preco: 12, descricao: "Pretas, com punho de pelúcia." },
  { slug: "sapatilhas-vermelhas", lote: "natal-2026", slot: "sapatos", nome: "Sapatilhas vermelhas", preco: 10, descricao: "Com lacinho branco." },
  { slug: "sapatos-elfo", lote: "natal-2026", slot: "sapatos", nome: "Sapatos de elfo", preco: 12, descricao: "Bico enrolado com guizo." },
  { slug: "cascos-rena", lote: "natal-2026", slot: "sapatos", nome: "Cascos de rena", preco: 10, descricao: "Para galopar pelo céu." },
  { slug: "botinhas-neve", lote: "natal-2026", slot: "sapatos", nome: "Botinhas de neve", preco: 10, descricao: "Azuis, com pelinho branco." },
  { slug: "fundo-neve", lote: "natal-2026", slot: "fundo", nome: "Noite de neve", preco: 22, descricao: "Céu estrelado e flocos caindo." },
  { slug: "fundo-arvore", lote: "natal-2026", slot: "fundo", nome: "Árvore de Natal", preco: 30, descricao: "Pinheiro enfeitado com estrela no topo." },

  // Esportes
  { slug: "camisa-futebol", lote: "esportes", slot: "roupa", nome: "Camisa de futebol", preco: 12, descricao: "Amarela com gola verde e o número 10." },
  { slug: "chuteiras", lote: "esportes", slot: "sapatos", nome: "Chuteiras", preco: 8, descricao: "Pretas, com travas e listras brancas." },
  { slug: "bola-futebol", lote: "esportes", slot: "equipamento", nome: "Bola de futebol", preco: 8, descricao: "A clássica de gomos pretos e brancos." },
  { slug: "regata-academia", lote: "esportes", slot: "roupa", nome: "Regata de academia", preco: 12, descricao: "Grafite, com faixa dourada." },
  { slug: "tenis-treino", lote: "esportes", slot: "sapatos", nome: "Tênis de treino", preco: 8, descricao: "Brancos, com detalhe azul." },
  { slug: "haltere", lote: "esportes", slot: "equipamento", nome: "Halter", preco: 8, descricao: "Para o Vicks não pular o treino de braço." },
  { slug: "kimono", lote: "esportes", slot: "roupa", nome: "Kimono", preco: 14, descricao: "Branco, com faixa preta." },
  { slug: "faixa-luta", lote: "esportes", slot: "cabeca", nome: "Faixa de luta", preco: 6, descricao: "Vermelha, amarrada na testa." },
  { slug: "luvas-boxe", lote: "esportes", slot: "equipamento", nome: "Luvas de boxe", preco: 10, descricao: "Vermelhas e acolchoadas." },
  { slug: "maio-natacao", lote: "esportes", slot: "roupa", nome: "Traje de natação", preco: 12, descricao: "Azul, com listras de água." },
  { slug: "touca-natacao", lote: "esportes", slot: "cabeca", nome: "Touca de natação", preco: 6, descricao: "Azul-piscina, bem justinha." },
  { slug: "oculos-natacao", lote: "esportes", slot: "acessorio", nome: "Óculos de natação", preco: 6, descricao: "Lentes espelhadas." },
  { slug: "camisa-volei", lote: "esportes", slot: "roupa", nome: "Camisa de vôlei", preco: 12, descricao: "Laranja, com o número 7." },
  { slug: "tenis-quadra", lote: "esportes", slot: "sapatos", nome: "Tênis de quadra", preco: 8, descricao: "Brancos, com sola amarela." },
  { slug: "bola-volei", lote: "esportes", slot: "equipamento", nome: "Bola de vôlei", preco: 8, descricao: "Azul, amarela e branca." },
  { slug: "regata-beach", lote: "esportes", slot: "roupa", nome: "Regata de beach tennis", preco: 12, descricao: "Branca, com faixa turquesa." },
  { slug: "viseira", lote: "esportes", slot: "cabeca", nome: "Viseira", preco: 6, descricao: "Turquesa, para o sol da praia." },
  { slug: "raquete-beach", lote: "esportes", slot: "equipamento", nome: "Raquete de beach tennis", preco: 10, descricao: "Com bolinha laranja." },
  { slug: "camiseta-corrida", lote: "esportes", slot: "roupa", nome: "Camiseta de corrida", preco: 12, descricao: "Verde-limão, com número de peito." },
  { slug: "tenis-corrida", lote: "esportes", slot: "sapatos", nome: "Tênis de corrida", preco: 8, descricao: "Laranja neon." },
  { slug: "testeira", lote: "esportes", slot: "cabeca", nome: "Testeira", preco: 6, descricao: "Faixa de suor verde-limão." },
  { slug: "camisa-ciclismo", lote: "esportes", slot: "roupa", nome: "Camisa de ciclismo", preco: 12, descricao: "Azul, com faixas amarelas." },
  { slug: "capacete-ciclismo", lote: "esportes", slot: "cabeca", nome: "Capacete de ciclismo", preco: 10, descricao: "Aerodinâmico, com entradas de ar." },
  { slug: "sapatilha-ciclismo", lote: "esportes", slot: "sapatos", nome: "Sapatilhas de ciclismo", preco: 8, descricao: "Pretas, com fivela." },
  { slug: "regata-basquete", lote: "esportes", slot: "roupa", nome: "Regata de basquete", preco: 12, descricao: "Vermelha, com o número 23." },
  { slug: "tenis-cano-alto", lote: "esportes", slot: "sapatos", nome: "Tênis de cano alto", preco: 8, descricao: "Vermelhos e brancos." },
  { slug: "bola-basquete", lote: "esportes", slot: "equipamento", nome: "Bola de basquete", preco: 8, descricao: "Laranja, com gomos pretos." },
  { slug: "top-yoga", lote: "esportes", slot: "roupa", nome: "Conjunto de yoga", preco: 12, descricao: "Lilás, confortável para alongar." },
  { slug: "faixa-cabelo", lote: "esportes", slot: "cabeca", nome: "Faixa de cabelo", preco: 6, descricao: "Lilás, para segurar a franja." },
  { slug: "tapete-yoga", lote: "esportes", slot: "equipamento", nome: "Tapete de yoga", preco: 8, descricao: "Enroladinho, verde-água." },
  { slug: "agasalho", lote: "esportes", slot: "roupa", nome: "Agasalho esportivo", preco: 12, descricao: "Azul-marinho, com zíper e listras." },
  { slug: "garrafinha", lote: "esportes", slot: "equipamento", nome: "Garrafinha de água", preco: 6, descricao: "Hidratação em primeiro lugar." },

  // Chapéus e bonés
  { slug: "bone-aviks", lote: "chapeus", slot: "cabeca", nome: "Boné Aviks", preco: 10, descricao: "Azul-marinho, com o A dourado na frente." },
  { slug: "bone-aba-reta", lote: "chapeus", slot: "cabeca", nome: "Boné de aba reta", preco: 12, descricao: "Vermelho, estilo street." },
  { slug: "chapeu-panama", lote: "chapeus", slot: "cabeca", nome: "Chapéu panamá", preco: 16, descricao: "Palha clara com faixa preta. Elegância de verão." },
  { slug: "chapeu-cowboy", lote: "chapeus", slot: "cabeca", nome: "Chapéu de cowboy", preco: 18, descricao: "Couro marrom, aba curvada." },
  { slug: "boina", lote: "chapeus", slot: "cabeca", nome: "Boina", preco: 12, descricao: "Vinho, com um charme parisiense." },
  { slug: "bone-preto", lote: "chapeus", slot: "cabeca", nome: "Boné preto aba reta", preco: 12, descricao: "Todo preto, copa alta e aba reta, estilo street." },
  { slug: "bone-branco", lote: "chapeus", slot: "cabeca", nome: "Boné branco", preco: 12, descricao: "Clássico, com faixa e botão pretos." },

  // Paixão pelo futebol (só as cores; sem escudo, nome ou patrocínio de clube)
  { slug: "camisa-tricolor", lote: "futebol", slot: "roupa", nome: "Camisa tricolor", preco: 14, descricao: "Branca, com faixa vermelha, branca e preta no peito." },
  { slug: "camisa-verde", lote: "futebol", slot: "roupa", nome: "Camisa verde e branca", preco: 14, descricao: "Verde, com gola e detalhes brancos." },
  { slug: "camisa-alvinegra", lote: "futebol", slot: "roupa", nome: "Camisa alvinegra", preco: 14, descricao: "Branca, com gola e detalhes pretos." },
  { slug: "camisa-listrada-pb", lote: "futebol", slot: "roupa", nome: "Camisa listrada preta e branca", preco: 14, descricao: "Listras verticais em preto e branco." },
  { slug: "calcao-pb", lote: "futebol", slot: "calca", nome: "Calção de jogador", preco: 8, descricao: "Preto, com cós e faixas laterais brancas." },
  // Bonés nas cores dos times (só cores, sem escudo)
  { slug: "bone-tricolor", lote: "futebol", slot: "cabeca", nome: "Boné tricolor", preco: 12, descricao: "Branco, com faixa vermelha, branca e preta." },
  { slug: "bone-verde", lote: "futebol", slot: "cabeca", nome: "Boné verde e branco", preco: 12, descricao: "Verde, com aba e botão brancos." },
  { slug: "bone-alvinegro", lote: "futebol", slot: "cabeca", nome: "Boné alvinegro", preco: 12, descricao: "Branco, com aba e detalhes pretos." },
  { slug: "bone-listrado-pb", lote: "futebol", slot: "cabeca", nome: "Boné listrado preto e branco", preco: 12, descricao: "Listras verticais em preto e branco." },

  // Calças e bermudas
  { slug: "calca-moletom", lote: "guarda-roupa", slot: "calca", nome: "Calça de moletom", preco: 6, descricao: "Cinza, com punho nos tornozelos." },
  { slug: "calca-social", lote: "guarda-roupa", slot: "calca", nome: "Calça social", preco: 8, descricao: "Azul-marinho, com vinco. Pronto para a reunião." },
  { slug: "calca-sarja", lote: "guarda-roupa", slot: "calca", nome: "Calça de sarja", preco: 7, descricao: "Bege, estilo casual." },
  { slug: "calca-preta", lote: "guarda-roupa", slot: "calca", nome: "Calça preta", preco: 6, descricao: "Básica e combina com tudo." },
  { slug: "legging", lote: "guarda-roupa", slot: "calca", nome: "Legging", preco: 6, descricao: "Preta, bem justinha, para treinar." },
  { slug: "bermuda-jeans", lote: "guarda-roupa", slot: "calca", nome: "Bermuda jeans", preco: 5, descricao: "Azul, com barra dobrada." },
  { slug: "bermuda-cargo", lote: "guarda-roupa", slot: "calca", nome: "Bermuda cargo", preco: 6, descricao: "Verde-oliva, com bolsos laterais." },
  { slug: "shorts-praia", lote: "guarda-roupa", slot: "calca", nome: "Shorts de praia", preco: 5, descricao: "Laranja, com faixa branca." },
  { slug: "shorts-academia", lote: "guarda-roupa", slot: "calca", nome: "Shorts de academia", preco: 5, descricao: "Azul-marinho, com faixa dourada." },
  { slug: "shorts-rosa", lote: "guarda-roupa", slot: "calca", nome: "Shortinho rosa", preco: 5, descricao: "Rosa, com cós branco.", menina: true },

  // Vestidos e saias (menina)
  { slug: "saia-rosa", lote: "meninas", slot: "calca", cat: "vestidos", menina: true, nome: "Saia plissada rosa", preco: 6, descricao: "Rodadinha, com pregas." },
  { slug: "saia-jeans", lote: "meninas", slot: "calca", cat: "vestidos", menina: true, nome: "Saia jeans", preco: 6, descricao: "Azul, com costura dourada." },
  { slug: "saia-xadrez", lote: "meninas", slot: "calca", cat: "vestidos", menina: true, nome: "Saia xadrez", preco: 8, descricao: "Vermelha, estilo colegial." },
  { slug: "saia-tutu", lote: "meninas", slot: "calca", cat: "vestidos", menina: true, nome: "Saia de tule", preco: 10, descricao: "Lilás, armadinha como de bailarina." },
  { slug: "vestido-floral", lote: "meninas", slot: "roupa", cat: "vestidos", menina: true, nome: "Vestido floral", preco: 12, descricao: "Amarelo, com florzinhas." },
  { slug: "vestido-xadrez", lote: "meninas", slot: "roupa", cat: "vestidos", menina: true, nome: "Vestido xadrez", preco: 12, descricao: "Vermelho e branco, com laço na cintura." },
  { slug: "vestido-festa", lote: "meninas", slot: "roupa", cat: "vestidos", menina: true, nome: "Vestido de festa", preco: 15, descricao: "Azul-marinho, com cinto dourado e brilhos." },
  { slug: "vestido-princesa", lote: "meninas", slot: "roupa", cat: "vestidos", menina: true, nome: "Vestido de princesa", preco: 18, descricao: "Rosa, com mangas bufantes e saia armada." },

  // Laços (menina)
  { slug: "laco-vermelho", lote: "meninas", slot: "laco", menina: true, nome: "Laço vermelho", preco: 4, descricao: "Clássico, no alto da cabeça." },
  { slug: "laco-rosa", lote: "meninas", slot: "laco", menina: true, nome: "Laço rosa", preco: 4, descricao: "Rosa-chiclete." },
  { slug: "laco-poa", lote: "meninas", slot: "laco", menina: true, nome: "Laço de poá", preco: 5, descricao: "Azul-marinho com bolinhas brancas." },
  { slug: "laco-dourado", lote: "meninas", slot: "laco", menina: true, nome: "Laço dourado", preco: 6, descricao: "Para dias de estrela de ouro." },
  { slug: "laco-lilas", lote: "meninas", slot: "laco", menina: true, nome: "Laço lilás", preco: 4, descricao: "Delicado, combina com a saia de tule." },
  { slug: "laco-xadrez", lote: "meninas", slot: "laco", menina: true, nome: "Laço xadrez", preco: 5, descricao: "Vermelho e branco, estilo junino." },
  { slug: "chapeu-pescador", lote: "chapeus", slot: "cabeca", nome: "Chapéu de pescador", preco: 10, descricao: "Bege, aba caída, perfeito para o sol." },
];

/** Kits completos: compram e vestem todas as peças de uma vez (mais em conta que comprar separado). */
export type Kit = { slug: string; lote: string; nome: string; preco: number; descricao: string; itens: string[] };
export const KITS: Kit[] = [
  { slug: "kit-papai-noel", lote: "natal-2026", nome: "Kit Papai Noel", preco: 60, descricao: "Gorro, traje, botas e barba.", itens: ["gorro-noel", "traje-noel", "botas-noel", "barba-noel"] },
  { slug: "kit-mamae-noel", lote: "natal-2026", nome: "Kit Mamãe Noel", preco: 60, descricao: "Touca, vestido, sapatilhas e óculos.", itens: ["touca-mamae-noel", "vestido-mamae-noel", "sapatilhas-vermelhas", "oculos-redondos"] },
  { slug: "kit-duende", lote: "natal-2026", nome: "Kit Duende", preco: 50, descricao: "Gorro, colete, sapatos e orelhas de elfo.", itens: ["gorro-elfo", "colete-elfo", "sapatos-elfo", "orelhas-elfo"] },
  { slug: "kit-rena", lote: "natal-2026", nome: "Kit Rena", preco: 50, descricao: "Tiara, macacão, cascos e nariz vermelho.", itens: ["tiara-rena", "macacao-rena", "cascos-rena", "nariz-vermelho"] },
  { slug: "kit-boneco-neve", lote: "natal-2026", nome: "Kit Boneco de Neve", preco: 55, descricao: "Cartola, fantasia, botinhas e cachecol.", itens: ["cartola", "corpo-neve", "botinhas-neve", "cachecol-listrado"] },
  { slug: "kit-futebol", lote: "esportes", nome: "Kit Futebol", preco: 24, descricao: "Camisa 10, chuteiras e bola.", itens: ["camisa-futebol", "chuteiras", "bola-futebol"] },
  { slug: "kit-academia", lote: "esportes", nome: "Kit Academia", preco: 24, descricao: "Regata, tênis de treino e halter.", itens: ["regata-academia", "tenis-treino", "haltere"] },
  { slug: "kit-luta", lote: "esportes", nome: "Kit Luta", preco: 25, descricao: "Kimono, faixa na testa e luvas de boxe.", itens: ["kimono", "faixa-luta", "luvas-boxe"] },
  { slug: "kit-natacao", lote: "esportes", nome: "Kit Natação", preco: 20, descricao: "Traje, touca e óculos de natação.", itens: ["maio-natacao", "touca-natacao", "oculos-natacao"] },
  { slug: "kit-volei", lote: "esportes", nome: "Kit Vôlei", preco: 24, descricao: "Camisa 7, tênis de quadra e bola.", itens: ["camisa-volei", "tenis-quadra", "bola-volei"] },
  { slug: "kit-beach-tennis", lote: "esportes", nome: "Kit Beach Tennis", preco: 23, descricao: "Regata, viseira e raquete com bolinha.", itens: ["regata-beach", "viseira", "raquete-beach"] },
  { slug: "kit-corrida", lote: "esportes", nome: "Kit Corrida", preco: 22, descricao: "Camiseta com número, tênis neon e testeira.", itens: ["camiseta-corrida", "tenis-corrida", "testeira"] },
  { slug: "kit-ciclismo", lote: "esportes", nome: "Kit Ciclismo", preco: 25, descricao: "Camisa, capacete e sapatilhas.", itens: ["camisa-ciclismo", "capacete-ciclismo", "sapatilha-ciclismo"] },
  { slug: "kit-basquete", lote: "esportes", nome: "Kit Basquete", preco: 24, descricao: "Regata 23, tênis de cano alto e bola.", itens: ["regata-basquete", "tenis-cano-alto", "bola-basquete"] },
  { slug: "kit-yoga", lote: "esportes", nome: "Kit Yoga e Pilates", preco: 22, descricao: "Conjunto, faixa de cabelo e tapete.", itens: ["top-yoga", "faixa-cabelo", "tapete-yoga"] },
  { slug: "kit-treino", lote: "esportes", nome: "Kit Treino", preco: 22, descricao: "Agasalho, tênis de treino e garrafinha.", itens: ["agasalho", "tenis-treino", "garrafinha"] },
];
export const kitBySlug = (slug: string | undefined | null) => KITS.find((k) => k.slug === slug);

/** Preço do kit para a pessoa: desconta, na proporção, as peças que ela já tem. */
export function kitPriceFor(kit: Kit, owned: Set<string>) {
  const value = (s: string) => ITEMS.find((i) => i.slug === s)?.preco ?? 0;
  const total = kit.itens.reduce((t, s) => t + value(s), 0);
  const missing = kit.itens.filter((s) => !owned.has(s)).reduce((t, s) => t + value(s), 0);
  return total ? Math.round((kit.preco * missing) / total) : kit.preco;
}

export const itemBySlug = (slug: string | undefined | null) => ITEMS.find((i) => i.slug === slug);

export type Base = "homem" | "mulher";
export const BASES: Record<Base, string> = { homem: "Menino", mulher: "Menina" };

/** Penteados do Vicks (qualquer Vicks pode usar qualquer um). */
/** Penteados do Vicks, em dois grupos (menino e menina), inspirados em desenhos e animes. */
export const HAIR_GROUPS = {
  menino: ["mechas", "repartido", "topete", "careca", "cachos", "espetado", "moicano", "undercut", "afro", "dreads", "samurai", "tigela", "emo"],
  menina: ["careca", "chanel","ondas", "rabo", "coque", "cachos-longos", "chiquinhas", "tranca", "liso-longo", "hime", "coque-duplo", "afro-puff", "pixie", "rabo-alto", "volumoso"],
} as const;

export type Hair = (typeof HAIR_GROUPS)["menino"][number] | (typeof HAIR_GROUPS)["menina"][number];

export const HAIRS: Record<Hair, string> = {
  mechas: "Franja de lado",
  repartido: "Repartido",
  topete: "Topete",
  careca: "Careca",
  cachos: "Cachinhos",
  espetado: "Espetado (anime)",
  moicano: "Moicano",
  undercut: "Undercut",
  afro: "Black power",
  dreads: "Dreads",
  samurai: "Coque samurai",
  tigela: "Tigelinha",
  emo: "Franjão emo",
  chanel: "Chanel",
  ondas: "Ondulado",
  rabo: "Rabo de cavalo",
  coque: "Meio preso",
  "cachos-longos": "Cacheado longo",
  chiquinhas: "Maria-chiquinha (anime)",
  tranca: "Trança lateral",
  "liso-longo": "Liso longo",
  hime: "Franja reta (hime)",
  "coque-duplo": "Coque duplo",
  "afro-puff": "Afro puff",
  pixie: "Pixie",
  "rabo-alto": "Rabo alto",
  volumoso: "Cacheado volumoso",
};

/** Preço de cada penteado em Vicoins (careca é grátis). Comprado uma vez, fica para sempre. */
export const HAIR_PRICES: Record<Hair, number> = {
  careca: 0,
  mechas: 2,
  repartido: 2,
  tigela: 2,
  topete: 3,
  cachos: 3,
  undercut: 3,
  emo: 3,
  espetado: 4,
  moicano: 4,
  samurai: 4,
  afro: 5,
  dreads: 5,
  chanel: 2,
  rabo: 2,
  pixie: 2,
  ondas: 3,
  coque: 3,
  "liso-longo": 3,
  hime: 3,
  "rabo-alto": 3,
  "cachos-longos": 4,
  chiquinhas: 4,
  tranca: 4,
  "coque-duplo": 4,
  "afro-puff": 5,
  volumoso: 5,
};
/** Compra de penteado fica em avatar_purchases com este slug. */
export const hairSlug = (h: Hair) => `cabelo-${h}`;
export const ownsHair = (owned: Set<string>, h: Hair) => HAIR_PRICES[h] === 0 || owned.has(hairSlug(h));
/** O primeiro penteado é presente: quem ainda não tem nenhum escolhe um de graça. */
export const firstHairFree = (owned: Set<string>) => ![...owned].some((s) => s.startsWith("cabelo-"));
export const hairPriceFor = (owned: Set<string>, h: Hair) => (ownsHair(owned, h) || firstHairFree(owned) ? 0 : HAIR_PRICES[h]);

/** Cores do corpo do Vicks. */
export type BodyColor = "azul" | "rosa" | "amarelo" | "vermelho" | "verde" | "roxo" | "laranja" | "agua";
export const BODY_COLORS: Record<BodyColor, { nome: string; fill: string }> = {
  azul: { nome: "Azul", fill: "#3a7ca5" },
  rosa: { nome: "Rosa", fill: "#f08bb4" },
  amarelo: { nome: "Amarelo", fill: "#f6c445" },
  vermelho: { nome: "Vermelho", fill: "#e5534b" },
  verde: { nome: "Verde", fill: "#3fb489" },
  roxo: { nome: "Roxo", fill: "#8e6fd8" },
  laranja: { nome: "Laranja", fill: "#f4934a" },
  agua: { nome: "Verde-água", fill: "#4fd1c5" },
};

/** Cores do cabelo. */
export type HairColor = "castanho" | "preto" | "loiro" | "ruivo" | "rosa" | "azul";
export const HAIR_COLORS: Record<HairColor, { nome: string; fill: string }> = {
  castanho: { nome: "Castanho", fill: "#4a3326" },
  preto: { nome: "Preto", fill: "#2d2a3e" },
  loiro: { nome: "Loiro", fill: "#e8c26a" },
  ruivo: { nome: "Ruivo", fill: "#c75c2c" },
  rosa: { nome: "Rosa", fill: "#f27fb8" },
  azul: { nome: "Azul", fill: "#4f7fe0" },
};

export type AvatarLook = { base: Base; hair: Hair; color: BodyColor; hairColor: HairColor; equipped: Partial<Record<Slot, string>> };
/** Vicks novo: careca, de camiseta e calça básicas (grátis). */
export const DEFAULT_LOOK: AvatarLook = {
  base: "homem",
  hair: "careca",
  color: "azul",
  hairColor: "preto",
  equipped: { fundo: "fundo-escritorio", roupa: "camiseta-basica", calca: "calca-basica" },
};
