# Backlog de melhorias (pedidos do Jonathas, 17 a 20/11/2026)

Fonte única da lista. Toda sessão nova começa por aqui e atualiza o status ao terminar um item.
Legenda: ✅ feito e publicado · 🔨 em andamento · ⬜ a fazer · 🔎 conferir se já está pronto

## ▶ PLANO EM ANDAMENTO (20/11/2026, fim do dia) — fazer nesta ordem
Sistema (esta conversa, um bloco por vez, publicando a cada bloco):
1. ✅ **Bolinha do Vicks desconfigurada**: agora desenhada direto no body (portal), presa ao canto com a área segura do
   iPhone, um pouco maior; html/body/main com overflow-x: clip para a página não "afastar" no iPhone.
   Não resolveu no iPhone (app da Tela de Início deslocava o fixo, aparentemente pelo teclado "fantasma").
   Decisão do usuário: **bolinha flutuante removida**; o recado do Vicks virou um balão no topo da tela inicial
   (dentro da página, X esconde até amanhã).
2. ✅ **Vicks novo: corpo um pouco maior e roupa em duas peças (blusa + calça)**. Tronco mais cheio e perninhas mais
   longas à mostra; as roupas viraram blusas (até a cintura) e calças/bermudas cobrem a parte de baixo e as perninhas;
   conjuntos completos seguem cobrindo tudo. Vicks novo começa **careca** com camiseta branca e calça jeans grátis;
   quem estava sem blusa ou sem calça ganhou as básicas vestidas (migration 20261120001400).
3. ✅ **Cabelos pagos**: cada penteado custa 2 a 5 Vicoins (careca grátis, também para menina). Quem já usa um penteado
   fica com ele (migration 20261120001500). Na aba Cabelo e cor o penteado não comprado mostra o preço; tocar
   experimenta no Vicks e aparece "Comprar por N". Compra fica em avatar_purchases como `cabelo-<penteado>`.
   **O primeiro penteado é presente** (quem ainda não tem nenhum `cabelo-*` escolhe um de graça; `hairPriceFor`).
4. ✅ **Bonés nas cores dos 4 times** (tricolor, verde e branco, alvinegro, preto e branco listrado), sem escudo
   (TEAM_CAPS em avatar.tsx, lote futebol).
5. ✅ **Lote de calças e bermudas + coleção das meninas** (21/11): 10 calças/bermudas/shorts (lote guarda-roupa);
   aba **Vestidos e saias** (4 saias rodadas + 4 vestidos) e aba **Laços** (6 laços, slot novo `laco`, some com
   chapéu). As duas abas e as peças `menina: true` só aparecem quando o Vicks é menina.
5e. ✅ **Brincar rende 2 Vicoins, uma vez por dia** (21/11): a 1ª brincadeira do dia (chute ou frutas, dia de São
   Paulo) paga 2 Vicoins (tabela vicks_play_rewards, somada no star_balance); as outras só dão alegria.
5f. ✅ **Bolinha do Vicks flutuante na tela inicial** (21/11): sai o recado fixo no topo; volta a bolinha no canto
   (portal no body, respeita a área segura do iPhone) com balão de fala que abre sozinho 1x por dia. X do balão fecha
   o recado (tocar na bolinha reabre); X da bolinha esconde o Vicks até amanhã.
5g. ✅ **Dias seguidos contam treino e leitura** (21/11): a sequência do painel zerava quando o dia só tinha treino
   ou leitura. Agora dia ativo = aula/estudo concluído, treino feito ou meta de leitura batida (getStudyStats).
5c. ✅ **Lápis do Vicks abre o Armário** (21/11) com "Editar meu Vicks": menino/menina, penteados já comprados (+ link
   para mais na loja), cor do corpo e do cabelo. O armário passou a mostrar também as peças grátis.
5d. ✅ **Chuva de frutas com desafio** (21/11): o Vicks segura a cestinha com as mãos (não mais na cabeça); 3 vidas,
   cada pedra tira uma e na 3ª acaba; vale o tempo que aguentou. Recorde pessoal (vicks_catch_records) e ranking dos
   10 maiores tempos entre todos, só com o primeiro nome (função vicks_catch_ranking).
5b. ✅ **Vicks com desafio** (21/11, "baixou praticamente nada, zero desafio"): fome −6/h, alegria −4/h, energia −4/h
   acordado; dormindo gasta pouco (fome −2/h, alegria −1/h) e dorme até a pessoa acordar. Brincar gasta 15 de energia.
   Ritmo para 3 visitas por dia + sono à noite (~5 Vicoins/dia de comida); um dia sem visita deixa a saúde perto de
   doente, um dia e meio deixa doente.
5a. ✅ **Cadastro aberto + tela de entrada nova** (20/11): quem recebe o link cria a conta com o próprio e-mail
   (aba Criar conta em /login, link direto /cadastro). Tela de entrada azul com o Vicks acenando e cartão branco.
6. ✅ **Canal de sugestões dos amigos** (21/11): "Avaliar e sugerir" no menu (/avaliar: estrelas 1–5, sugestão de
   melhoria, ideia de curso; até 5 envios por dia; mostra o que a pessoa já mandou). Tabela `feedback` (RLS: próprio
   ou equipe). Lista para a equipe em /admin/sugestoes (média, distribuição, ideias de curso), com card no /admin.
7. ✅ **Inglês: aula de abertura** ("o que vamos aprender") orientando a baixar o **Duolingo** e o **ChatGPT**
   (para treinar conversação), com links. Conferido em 21/11: a aula 1001 (`content/idiomas/1001-hello.md`) já tem
   "Dois aplicativos para treinar fora da aula" com links, modo de voz do ChatGPT e alerta de apps falsos.
Conteúdo (sessões de produção juntas, teto de 50%, retomam a cada janela):
8. ⬜ CFO (13.1 a 13.4 publicadas; próxima: 13.5, depois 13.6 e avaliação 13; faixa da rodada: Módulos 12 e 13; Módulo 14 completo na segunda faixa em 21/12, aulas e avaliação) · Inglês (N4, N5, N6; N2 completo em 20/12; N6 Unidades 7 a 12 no ar até 22/12, próxima 6085 (Unidade 13 e prova)) · Vendas (05-01) · Impulso (01-08).
   Regras de 21/11:
   - **Impulso (regra de 13/12)**: não é curso, é coleção de boas palestras do YouTube, cada uma com um aprendizado
     específico. Formato: vídeo conferido + cartão curto (`# Teoria` com "## O aprendizado" em 1 frase e "## 3 ideias-chave",
     `# Aplicação prática` com "**Para fazer hoje:**" em 1 ação, `# Referências`; sem caso nem síntese). Frontmatter igual
     a `content/impulso/01-10.md` (modulo "Vídeos de Impulso", aula = próximo número). Produção: **1 vídeo a cada duas
     rodadas** da sessão de cursos livres (Claude/Comunicação). Temas variados (mentalidade, carreira, liderança, finanças,
     fé, saúde, comunicação), palestrantes reconhecidos (TED, TEDx, bons nomes em português). **Próximo Impulso: nesta
     rodada** (ao produzir, troque para "na próxima rodada"; a rodada seguinte não produz e troca de volta). Próximo número: 18
     (11 = Tim Urban, procrastinação, 13/12; 12 = Matt Walker, sono, 14/12; 13 = Brené Brown, vulnerabilidade, 14/12; 14 = Shawn Achor, felicidade e trabalho, 19/12; 15 = Robert Waldinger, relacionamentos e boa vida, 20/12; 16 = Kelly McGonigal, estresse, 20/12; 17 = Matt Cutts, 30 dias, 20/12).
   - **Inglês e francês se revezam por janela**: uma rodada de francês, a seguinte de inglês, e assim por diante. A
     próxima rodada é de **inglês** (as sessões de francês ficam paradas nessa janela). Inglês em 21/12: **N2 completo**
     (2001–2091, com a prova); N4 Unidades 5 a 9 (4029–4063) no ar; próxima de inglês: **N4, Unidade 10 (4064)**.
   - **Faixas a partir de 21/12 (pedido do Jon: "focar e terminar idiomas e CFO")**: a rodada de idiomas segue com
     inglês **N4** e todo o **francês**; a rodada que fazia os cursos livres (fila do item 10 vazia) passou a fazer
     inglês **N6** (Unidade 7, 6043, em diante) e depois **N5** (Unidade 7, 5043, em diante), mais o **Módulo 14 do CFO**
     (14.1 em diante e a avaliação 14). A rodada do CFO faz os Módulos **12 e 13** (e as avaliações) e para aí.
     Ninguém mexe na faixa do outro. Cursos livres novos: pausados por decisão do Jon; entram depois.
   - Bíblia (publicado até Lucas 22; próximo: Lucas 23, depois Atos 1–28; só uma sessão por dia). 78 estudos no ar
     em 21/12 — Provérbios 1–31, Eclesiastes 1–12, Cânticos 1–8, Isaías 9, Mateus 1–2, Lucas 1–22, João 1, Salmo 90.
     Texto bíblico de Lucas 23–24 e Atos 1–28 já está em `content/biblia/blivre.json`.
     Desde Lucas 11 (02/12) as citações vêm da **Bíblia Livre** (conferidas no blivre.json): o site da NVI não abre
     nas sessões, então não dá para conferir a NVI. Desde Lucas 13 no formato enxuto (docs/especificacoes/estudo-biblico.md). Próximo arquivo: `064-lucas-23.md`, sequencia 164.
9. ✅ **Curso "Claude do básico ao avançado"** (21/11): plano aprovado em `docs/cursos/claude-basico-avancado.md`
   — **6 módulos × 5 aulas de ~20–25 min (~30 dias)**, regra do usuário para cursos livres que não são de nível
   pós-graduação. Ligado à plataforma: trilha `claude` (migration `20261121000600_curso_claude.sql`), opção em
   `COURSES`, caixa em Meus Cursos, página `/cursos/claude`, `syncFormacao` de `content/cursos/claude`.
   ✅ **CURSO COMPLETO em 02/12: 30 aulas no ar (Módulos 01 a 06)**, vídeos oficiais da Anthropic/Claude conferidos. **A vaga do Claude na rodada passa para Liderança e gestão (item 10).**
   Candidatos já achados nos canais oficiais (IDs na tabela do plano) para quase todas as aulas.
10. 🔨 Mais cursos iniciais — **22/11: quando Vendas para Estética terminar (faltam 06-04 e 06-05), a vaga dela na
   rodada passa para Comunicação e oratória**, depois Liderança e gestão e por último Finanças pessoais (um curso novo por vez; o Claude segue
   junto até o fim). Planos aprovados em 21/11 e cursos no ar como **"em breve"**: **Finanças pessoais**
   (`docs/cursos/financas-pessoais.md`), **Liderança e gestão** (`lideranca-gestao.md`) e **Comunicação e oratória**
   (`comunicacao-oratoria.md`; ✅ **Comunicação COMPLETO em 14/12 (30 aulas)**; ✅ **Liderança e gestão COMPLETO em 20/12 (30 aulas); a fila do item 10 acabou, e a vaga do Claude fica livre (não há outro curso planejado; Finanças segue na vaga de Comunicação)**; ✅ **Finanças pessoais COMPLETO em 21/12 (30 aulas). Os três cursos livres planejados estão completos: não há curso na fila para as rodadas (só o Impulso segue), até o Jon decidir um curso novo**), cada um com 6 módulos × 5 aulas de ~30 min (~30 dias), mesmo formato de Vendas.
   Ligados: trilhas por migration (`20261121000700_cursos_livres_planejados.sql`), `COURSES` com `ativo: false`,
   caixas em Meus Cursos e páginas `/cursos/<slug>` com o plano (dados em `src/lib/cursos-planejados.ts`).
   Vídeos: fonte preferida por aula no plano; links a conferir na produção. **Fila de produção: depois do curso do
   Claude.** Ao produzir: adicionar `syncFormacao` da pasta `content/cursos/<slug>` em `scripts/conteudo.mjs`, tirar o
   curso de `cursos-planejados.ts` e pôr em `src/lib/cursos-livres.ts` (página `/cursos/<slug>` usa `CursoLivrePage` e a
   caixa de Meus Cursos sai sozinha de `CursosLivresBoxes`, em `cursos/curso-livre.tsx`) e ligar `ativo: true`.
   Feito para Comunicação e Liderança em 02/12 e para Finanças pessoais em 14/12: os três cursos planejados estão em produção (`CURSOS_PLANEJADOS` ficou vazia).
11. 🔨 **Curso de francês (pedido de 21/11)** — estrutura **aprovada** e plataforma pronta (21/11, plano em
   `docs/curso-frances.md`): 4 níveis × 91 aulas, sequência 21001–24091 em `content/frances/`, teste de nível próprio
   (20 questões A1–B1+), nível guardado por idioma, voz e reconhecimento em francês, troca de idioma em /plano pelo
   mesmo modelo do curso (20 Vicoins, `course_switches`). **Piloto no ar (21/11)**: Unidade 1 (21001–21007) publicada
   e francês ativo em Minha rotina. Produção segue por unidades (7 aulas) no teto de 50%; **Unidade 2 no ar; próxima: Unidade 3
   (21015)**. N3 (B1) Unidade 1 (23001–23007) no ar em 21/11 para quem foi indicado ao N3 (N3 COMPLETO em 21/12, 23001–23091 com a prova; N4 Unidades 1 e 2 no ar, 21–22/12; próxima do francês: N4 Unidade 3, 24015). **Regra permanente: produzir N3 e depois N4 antes de N1/N2** (sempre à frente da rotina
   da esposa do Jonathas; N1/N2 só com o que sobrar), ponto de parada em `docs/curso-frances.md`. Pedido original: mesmo formato do inglês (nivelamento/exame de proficiência, Duolingo e
   ChatGPT na aula de abertura, evolução por nível, prática, conversa com IA). Duração de **1 ano** (não 18 meses),
   do zero ao **intermediário (B1)**: viajar e conversar naturalmente. Curso aberto a todos (deixar legado), não só
   para quem pediu. **Idioma é um por vez**, como o curso livre: a pessoa escolhe inglês OU francês (troca, não
   soma). Proposta: 4 níveis de ~91 aulas (A1, A2, B1, B1+) ≈ 364 aulas; sequência própria; produzir por
   unidades junto com as outras sessões, dentro do teto de 50%. Inglês em 21/11: 322 de 546 aulas (faltam 224:
   N2 49, N4 77, N5 49, N6 49). N4 em 21/11: 4001–4028 publicadas; próxima 4029 (Unidade 5).
12. ✅ **Painel do administrador (pedido de 22/11; no ar em 22/11)** — menu "Painel do administrador" só para o papel
   admin (`requireAdmin`); abas `/admin/usuarios` (lista + adesão por seção, cursos, idiomas/níveis e tempo de rotina),
   ficha `/admin/usuarios/[id]` com o Vicks, `/admin/chamados`, `/admin/sugestoes`, `/admin/convidar`, `/admin` (conteúdo).
   Aluno abre chamado em `/ajuda`. Banco: `support_tickets` e funções `admin_users`, `admin_area_stats`, `admin_user_vicks`.
   Pedido original: — só o Jonathas (papel `admin`) vê o botão "Painel do
   administrador" no menu lateral; editores e alunos veem só o comum. Conteúdo:
   a) lista de **todos os usuários** com resumo do que cada um usa (curso, idioma e nível, seções da rotina, dias
      seguidos, último acesso);
   b) **dashboard de adesão por categoria**: quais cursos, idiomas e seções da rotina têm mais gente e mais conclusão
      (o que atrai e o que funciona);
   c) **ficha completa de cada usuário** com os dados dele e a fotinho do Vicks que ele montou;
   d) aba **Chamados**: o aluno abre um chamado (nova tela "Ajuda / abrir chamado"); o admin vê, responde e fecha;
   e) aba **Sugestões** (já existe `/admin/sugestoes`, entra no painel);
   f) botão **Enviar convite** (link de convite para novas pessoas).
13. 🔨 **Amigos e ofensiva (pedido de 22/11)** — ✅ no ar em 22/11: menu "Amigos" (`/amigos`), convite por e-mail
   ou link pessoal (`/amigos?de=<id>`), pedidos (aceitar/recusar/cancelar), card de cada amigo com o Vicks dele, o que
   está estudando, se já estudou hoje e a 🤝 parceria da dupla (antes "ofensiva"; renomeada em 22/11); Vicoins: +5 por amizade e +5/10/20/40 aos 3/7/14/30 dias
   (`friend_rewards`, somados em `star_balance`). ⏳ Falta: caixa surpresa (2 por mês) e aviso/cutucada ao amigo.
   Pedido original: — aba lateral **Amigos** com a fotinho do Vicks de cada amigo e o que ele
   está fazendo agora ("Juliana está aprendendo francês"). Adicionar amigo dá Vicoins e conta para premiações.
   **Ofensiva com amigos** (como o Duolingo): dupla que cumpre a rotina no mesmo dia mantém a chama; marcos dão
   Vicoins, escolhas e caixa surpresa.
   **Caixa surpresa**: até 2 por mês por usuário — 1 pelo check-in/progresso do mês e 1 pela ofensiva com amigos.
   Sorteia um item da loja conforme raridade e preço; com muita sorte vem uma roupa completa. As mais raras agora são
   as do Papai Noel e sua turma.
   **Pausa de produção (22/11):** no próximo ciclo de 5h só sai **Vendas 06-04 e 06-05** (fecha o curso); todas as
   outras produções (inglês, francês, CFO, Claude, cursos novos) ficam **pausadas nesse ciclo** para focar nos itens
   12–14, e voltam no ciclo seguinte.
15. 🔨 **Vicks (pedido de 22/11)**: a) ✅ o Vicks **acorda sozinho** quando a barra de energia chega a 100% (no servidor
   e com a tela aberta; `advance` em `src/lib/gamificacao/pet.ts`); b) ⏳ nova fala
   nos diálogos do Vicks: "Cuide bem de mim: isso rende XP e Vicoins por bons cuidados!" (ou parecida).
16. ✅ **Nome do app instalado** (22/11): agora "Aviks Rotina" no celular e no computador (manifest e layout). O ERP e o
   Empregos ficam nos repositórios deles ("Aviks ERP", "Aviks Empregos").
18. ✅ **Pedido de 01/12 (no ar em 01/12)**:
   a) ✅ **Jogos do Vicks**: o chute a gol "é péssimo" e saiu. Entraram dois jogos calmos (`vicks/calm-games.tsx`):
      **Jogo da memória** (6 pares do Vicks da pessoa com roupinhas da loja; menos jogadas = mais alegria) e
      **Ache o diferente** (6 rodadas, 9 Vicks, um com uma peça trocada: roupa → chapéu → calça → sapato → acessório).
      A Chuva de frutas continua (tem recorde e ranking). Ações `finishMemory`/`finishOdd`; 1ª brincadeira do dia segue pagando 2 Vicoins.
   b) ✅ **Poções** (aba "Poções" no Vicks, `tipo: "pocao"` em `CONSUMABLES`): poção de energia (4, +70 energia), poção
      de vida (6, +60 saúde e cura se doente) e suco de alegria (4, +70 alegria; preços baixados em 01/12). **Cada poção no máximo 1 vez por dia**
      (conferido no servidor por `vicks_uses` do dia de São Paulo; recusa se a barra já está acima de 90%).
   c) ✅ **Imagem do Instagram cortada**: o card ia certo, mas o Instagram recorta o 4:5 em quadrado e cobre topo/rodapé
      nos Stories. Agora há dois botões, **Stories** (1080×1920) e **Post no feed** (1080×1350), com tudo num bloco
      central (`?formato=story|post` em `/compartilhar/...`).
   d) ✅ **PDF do estudo** refeito só por CSS de impressão (`globals.css`): A4 com margens de 16 mm, fundo branco,
      letra menor (base 11,5 px), cabeçalho do caderno visível em versão clara (o bloco azul arredondado virava
      "cantos pretos"), caixas sem fundo nem cantos, imagens limitadas a 85 mm e sem quebrar caixas/títulos.
      Corrigido também: a regra antiga escondia todo `aside`/`header` e sumia com as caixas do estudo e o cabeçalho.
19. ✅ **Jogos de ação e Ache o diferente com ranking (pedidos de 01/12; no ar em 01/12)**:
   a) ✅ Sai a **Chuva de frutas** (a tabela `vicks_catch_records` fica guardada, sem uso). Entram em `vicks/action-games.tsx`:
      **Toque rápido** (coisas boas caem cada vez mais rápido; tocar na 💣 acaba na hora; 3 coisas boas no chão também;
      recorde e ranking em `vicks_tap_records`/`vicks_tap_ranking`) e **Duelo com o Vicks** (bolinha quicando, cada um
      defende o seu gol, primeiro a 5; o Vicks tem limite de velocidade e erra um pouco a mira).
   b) ✅ **Ache o diferente sem fim** ("foi bem legal"): relógio da partida, barra de tempo por rodada (15 s caindo até 5 s),
      grade 9 → 12 → 16 → 20 Vicks, peça trocada cada vez mais discreta (roupa → chapéu/calça → calça/sapato →
      sapato/acessório), 3 erros ou tempo esgotado = fim. Recorde = rodada mais alta (empate: menor tempo), ranking em
      `vicks_odd_records`/`vicks_odd_ranking`. Rankings dos dois jogos no componente `vicks/game-ranking.tsx`.
20. ✅ **Jogos pagam Vicoins pelo resultado (pedido de 01/12; no ar em 01/12)**: 0 a 3 Vicoins por partida, **limite de
   8 por dia** somando todos os jogos (dia de São Paulo). Substitui os 2 Vicoins fixos da 1ª brincadeira do dia. Faixas em
   `COIN_TIERS`/`gameCoins` (`gamificacao/pet.ts`): Toque rápido 10/25/45 pts; Ache o diferente rodada 3/7/12; Duelo 2 pontos/
   vitória/vitória por 5×0 ou 5×1; Memória até 16/12/9 jogadas. Soma na linha do dia de `vicks_play_rewards` (já entra no
   saldo; migration `20261201000300` dá `update`). Aba Brincar mostra "X de 8 hoje" com barrinha.
21. ✅ **Memória com relógio e recorde de velocidade (pedido de 01/12; no ar em 01/12)**: o relógio começa no primeiro toque e
   para no último par; recorde = menor tempo (empate: menos jogadas) em `vicks_memory_records`, ranking dos 10 mais rápidos
   (`vicks_memory_ranking`, migration `20261201000400`). Os Vicoins continuam pelas jogadas (`gameCoins.memoria`).
22. ✅ **PDF em bege envelhecido e sem o botão Concluído (pedido de 01/12)**: `@page` e o corpo em `#f3ead7` (a folha inteira,
   margens incluídas, no Chrome), caixas num bege mais claro; `CompleteButton` com `print:hidden`. Corrigido também: a caixa
   "Professor de vida" do News (fundo azul, letra branca) saía em branco no PDF; agora a letra fica escura e a caixa ganha borda.
   Ajuste de 02/12 (no iPhone "ficou péssimo"): o Safari não pinta o fundo da página na impressão, só o das caixas. Agora uma
   camada fixa bege (`body::before`, repetida em cada folha) cobre a página, com o conteúdo por cima (`body > *` z-index 1).
   A letra branca da caixa usava `!text-white` (utilitário importante vence o CSS de impressão): ganhou `print:!text-[#1b2430]`.
   O cabeçalho azul do News ganhou a classe `masthead` (fica claro no PDF, como o do caderno bíblico).
23. ✅ **Vicks mais tranquilo de cuidar (pedido de 02/12, "não dou conta, teria que olhar o tempo todo")**: UMA visita por dia
   basta. Fome 2,5/h acordado (1/h dormindo), alegria 1,2/h (0,3/h), energia 2/h; saúde só cai com descuido forte
   (fome < 20, energia < 10, alegria < 15) e mais devagar. **Dorme sozinho** quando a energia fica abaixo de 15 (`AUTO_SLEEP_AT`)
   e acorda sozinho em 100%. Simulação de 7 dias: 1 visita/dia (comida + 1 partida) → nunca adoece, saúde mínima 98;
   1 visita a cada 2 dias → adoece pouco; abandono → adoece no 2º/3º dia.
   Correção de 03/12: (a) com a energia abaixo de 15 o botão dormir/acordar "não fazia nada" (o servidor já o tinha posto
   para dormir e o botão invertia); agora o botão manda o que a pessoa quer (`toggleSleep(sleep)`) e o sono automático só
   age quando a energia CAI abaixo de 15 (ou abaixo de 5, exausto), além de logo após uma partida que o deixe cansado.
   (b) "5 brincadeiras e a alegria mal subiu": cada partida agora dá de 10 a 25 de alegria e gasta 10 de energia (antes 15).
20. ✅ **Dormir recupera saúde (pedido de 01/12, no ar em 01/12)**: dormindo, a saúde sobe 10/h (a energia, 40/h):
   um sono completo devolve ~25 de saúde. Com fome forte (< 25) o sono não recupera; pouca energia não pesa enquanto
   ele dorme; doença continua precisando de remédio (`SLEEP_HEALTH_PER_HOUR` em `src/lib/gamificacao/pet.ts`).
14. ✅ **Banner de campanha do Vicks (pedido de 22/11)** — ao entrar, aparece um banner da campanha do momento (troca a
   cada 1–2 meses). Agora: **Natal**, com fala engraçada ("O Papai Noel decidiu se juntar ao mundo Vicks!"), fotos de
   2 ou 3 kits de Natal da loja e convite para resgatar na loja. Tem a opção **"não mostrar de novo"** (a pessoa vê
   só uma vez).
17. ✅ **Nome do Vicks, busca de amigos, presentes e caixa de mensagens (pedido de 22/11; no ar em 22/11)** —
   `vicks_names` (único, tela obrigatória `NameVicksGate` no layout, troca em Cuidar do Vicks), `friend_search`,
   `gifts` + `gift_send`/`gift_claim` (Vicoins 5–50 ou roupinha paga da loja; entra no saldo/armário ao abrir),
   `inbox_messages` + `message_send` e gatilho de amizade; sino no topo e `/mensagens`. Pedido original:
   a) todo Vicks tem nome **único** na base; quem ainda não deu nome precisa criar no próximo acesso (o sistema não
      aceita nome repetido);
   b) em Amigos, busca pelo **nome do Vicks** (também por semelhança), mostrando o nome da pessoa ao lado, numa lista
      para escolher; o outro lado aceita o convite para concluir a amizade;
   c) mandar **presente** a um amigo: Vicoins ou um item da loja (caixinha de presente);
   d) **sino** no topo do app com a **caixa de mensagens** (como um e-mail): mensagens, presentes recebidos (abrir e
      resgatar) e pedidos de amizade; mesmo modelo de envio de presente e amizade dos jogos.

## Rotina e painel
- ✅ **Painel superior com 6 seções**: esporte e leitura contam como seção, além de Financeiro, News, Bíblia e Inglês.
- ✅ **Rotina personalizada no cadastro**: a pessoa informa o tempo disponível. O app mostra as seções do catálogo que
  cabem nesse tempo (sem baixar o mínimo de cada uma), a rotina ideal para o conteúdo completo, e explica que ela pode
  fazer cada etapa em um momento diferente do dia.
- ✅ **Inglês na trilha inicial**: quem escolhe inglês faz o exame de proficiência logo depois de montar a rotina.
- ✅ Seção "Cursos" (antes Financeiro): a pessoa escolhe um curso por vez na lista (COURSES em src/lib/rotina.ts; vendas para estética aparece como em breve). Idiomas segue a mesma lógica, um idioma por vez (espanhol e francês em breve). Falta: o painel e a trilha usarem o curso escolhido quando houver mais de um curso ativo.
- ✅ Curso livre amarra a rotina ao curso (troca custa 20 Vicoins, COURSE_SWITCH_PRICE). Trocar de curso salva o progresso, retoma o outro de onde parou e custa Vicoins.
- ✅ Lição não feita repete no dia seguinte com frase de incentivo do Vicks ("Poxa, vi que você não treinou ontem…").
- ✅ Lembrete do Vicks na página inicial: concluir as tarefas do dia libera as próximas edições.

## Aviks News
- ✅ Renumerar as edições: a primeira feita aqui vira a nº 1, e todo usuário novo começa por ela.
- ✅ Não mostrar edições futuras: só as já lidas (consulta) e a do dia. Sem concluir, a próxima não libera.
- ✅ News e Bíblia: card com frase curta impactante + logo Aviks + botão de compartilhar no Instagram.
- ✅ News e Bíblia: botão de compartilhar o estudo em PDF (WhatsApp).

## Cursos, trilha e avaliações
- ✅ Meus cursos: primeiro a caixa do curso; o clique abre os detalhes (/cursos/formacao-cfo).
- ✅ Meus cursos: contador não avançava (a aula só contava ao terminar a última etapa). Agora a barra avança por etapas
  dos dias concluídos (`getFinanceBlockProgress` em plano.ts).
- ✅ Renomear para "Curso de Formação de CFO" em todos os textos.
- ✅ Minha trilha: blocos com as seções escolhidas e o progresso pessoal de cada uma; o clique abre os detalhes.
- ✅ Avaliações sem aba própria: aparecem no módulo só depois de concluir as aulas dele.
- ✅ Progresso do curso escolhido: Minha Trilha e Meus Cursos acompanham o curso da rotina (CFO ou Vendas), por etapas
  (`getFinanceBlockProgress(userId, track)`); o bloco Cursos da trilha abre o curso escolhido.
- ✅ Página de detalhes de Vendas para Estética (/cursos/vendas-estetica): 7 módulos, aulas, etapas e progresso, como a do CFO.
- ⬜ Mais cursos na lista de cursos iniciais.
- 🔨 **Curso "Claude do básico ao avançado"** (pedido de 20/11/2026; Módulos 01 a 04 no ar em 30/11, ver item 9): prioridade; entra na produção assim que o Impulso
  parar em 10 aulas (decisão de 21/11; não espera Vendas). Ensinar os usuários a usar o Claude desde o básico (conversa, bons pedidos, arquivos e
  imagens, Projetos, artefatos, pesquisa, uso no trabalho, até recursos avançados), no formato das aulas de vendas,
  com vídeos de apoio verificados. Nova trilha + caixa em Meus Cursos + opção em COURSES (src/lib/rotina.ts).
- ✅ Curso de vendas para estética (esposa): COMPLETO em 30/11/2026 — 30 aulas (6 módulos × 5), um vídeo de apoio conferido por aula. 06-04 e 06-05 (e as anteriores ainda não publicadas) no branch claude/curso-vendas-estetica-b6ff88 (ver docs/cursos/vendas-estetica.md).
- 🔨 Curso Comunicação e oratória: Módulo 01 (5 aulas) pronto em 30/11/2026 no branch claude/curso-vendas-estetica-b6ff88; curso ativado em COURSES e pasta ligada ao sincronizador (`scripts/conteudo.mjs`); próxima aula 02-01 (ver docs/cursos/comunicacao-oratoria.md). em Conhecimento específico e nos cursos iniciais, um vídeo de apoio por aula
  (só autoridades e escolas renomadas) e um módulo de como usar o Claude para vender mais.
- ✅ Vídeos de impulso (20/11/2026): seção **/impulso** no menu (ícone foguete), trilha `impulso` (migration
  20261120001200), conteúdo em `content/impulso/MM-AA.md` no formato das aulas de vendas, tela própria por aula
  (vídeo primeiro, depois teoria, prática, caso e síntese) com botão "Marcar impulso como concluído". Módulo 01 "Mente
  que cresce" com **10 aulas** e vídeos conferidos no YouTube: 01 Carol Dweck (o poder do "ainda"), 02 Angela
  Duckworth (garra), 03 Simon Sinek (comece pelo porquê), 04 Simon Sinek (líderes e segurança), 05 Eduardo Briceño
  (zona de aprendizado), 06 Josh Kaufman (as primeiras 20 horas) — TED/TEDx com legenda pt-BR —, e em português:
  07 Joel Moraes (mini-hábitos), 08 Kau Mascarenhas (reiniciar a mente), 09 Milena Brentan (propósito), 10 Murilo Gun
  (aprender de verdade). **Retomado em 13/12 no formato vídeo + cartão curto (ver item 8); as 10 aulas foram convertidas. Antes: pausado com 10 aulas —
  próxima seria 01-11 (ou Módulo 02).** Ao retomar: a transcrição do YouTube não abre pela ferramenta; escrever a aula
  pelo tema e pedir ao aluno que anote as ideias do vídeo, sem atribuir falas ao palestrante.

## Produção de conteúdo (sessões simultâneas, até 5, com teto comum de 50% da janela de 5h)
Próxima janela (renova 20/11 às 17h30): retomar juntas CFO (06.4), inglês Nível 1 (Unidade 13, 1085–1091), Provérbios
(caps. 3–15) e vendas para estética (03-01). Vídeos de impulso: 1 a cada duas rodadas (regra de 13/12, ver item 8).
Os itens de conteúdo grande (curso de vendas para estética, mais cursos iniciais, vídeos de impulso e Provérbios)
são produzidos pelo mesmo sistema das aulas de inglês: skill `aula-ingles` + regras de economia da `melhoria-plataforma`,
parada automática em 50% e ponto de parada registrado aqui. Fila: inglês (níveis em andamento) → Curso de Formação de CFO → Provérbios → curso de
vendas para estética → (ao terminar vendas) curso Claude do básico ao avançado → vídeos de impulso → novos cursos iniciais.

- ⬜ **Curso de Formação de CFO (continuação)**: subtarefa exclusiva de produção, até 50% da janela. Curso longo, com profundidade de pós-graduação (14 módulos da matriz em docs/especificacoes/ e registro em docs/producao-conteudo.md; hoje 49 aulas publicadas; ponto de parada em 30/11/2026: aulas do Módulo 06 completas (06.10); próximo passo: avaliação final do Módulo 06 (content/avaliacoes/06.md) e depois 07.1, Módulo 07 Capital de giro e gestão de caixa). Mesmo formato de content/formacao/MM-AA.md (teoria, vídeo de apoio verificado, aplicação, caso, síntese, referências).

## Espiritualidade
- ✅ Curso de Provérbios desde o capítulo 1 (Provérbios 1–15 = sequência 1–15, arquivos content/espiritualidade/000-proverbios-NN.md; estudos antigos foram para 101+ com os mesmos ids, então quem já estudava seguiu de onde estava)
  não entrar pela metade. Os novos vêm primeiro na sequência; quem já estuda segue de onde está.

## Gamificação e Vicks
- ✅ Subida de nível bonificada: conquistas de nível 2, 3, 5, 10, 15, 20 e 30 (+5 a +70 Vicoins), coletadas no painel do topo.
- ✅ Atalhos no bloco azul do topo do painel: coletar recompensas de conquistas e fazer o check-in de presença (mini quadrados, sutis).
- ✅ Leitura (meta do dia) e esporte (check-in) também geram a estrela azul de participação do dia, com os Vicoins dela.
- ✅ Presença: 23 check-ins no mês = presente do mês (roupa ou cenário grátis, escolhido na loja); bônus semanal crescente já existia. Original: média mínima de acessos no mês, prêmios crescentes; 23 check-ins no mês = roupinha ou fundo da loja.
- ✅ (v1) Vicks como bichinho virtual (tela /vicks; regras em src/lib/gamificacao/pet.ts): barras de energia, alegria, saúde e fome; loja com mercado (comida), farmácia
  (remédios) e brincar (joguinho simples, ex.: chute a gol).
- ✅ Vicks com expressões animadas conforme as barras, como um bichinho virtual (estilo Pou): fome (baba e balão de comida),
  entediado (olhar de lado e "…"), sono (bocejo), dormindo (Zzz e respiração), triste (lágrima e nuvenzinha), doente
  (verde, termômetro, suor, tremendo), feliz (pulos e corações), comendo e tomando remédio. Tocar no Vicks do topo da
  tela inicial abre Cuidar do Vicks (o Vicks do topo mostra o humor dele).
- ✅ Preços do Vicks proporcionais ao ganho diário: itens de 1 a 3 Vicoins e barras caindo mais devagar (manter o Vicks
  custa ~1 a 2 Vicoins por dia; o dia rende até ~14), para sobrar para roupas.
- ✅ Loja: escolher menino mostra só penteados de menino (e menina só de menina); trocar de base troca o cabelo se não servir.
- ✅ Rosto da menina mais diferente: bochechas rosadas maiores com brilho, boca rosinha, sobrancelha fina (menino: mais grossa).
- ✅ Segunda brincadeira: Chuva de frutas (arrastar o Vicks para pegar frutas e fugir das pedras; 30 s).
- ✅ Faixa do topo com título "Cuide do seu Vicks"; a faixa inteira leva à tela de cuidados.
- ✅ Animação de dormir: a luz apaga, lua e estrelinhas piscando, caminha com cobertor subindo.
- ✅ Farmácia não dá vida: só cura condições. Curativo = machucado (azar ao brincar: 1 em 30 partidas, 1 em 10 se
  cansado). Remédio = doente (saúde abaixo de 30 por descuido: sem dormir, sem brincar, com fome). Doente ou machucado
  não brinca e a alegria cai mais rápido. Vitaminas saíram.
- ✅ Sono balanceado: 40 de energia por hora dormindo (barra vazia enche em 2h30, dentro do pedido de 2h30 a 3h), com o
  tempo restante na tela.
- ✅ Tela Cuidar do Vicks com botão para a loja (roupas, cabelos e cenários).
- ✅ Cabelos novos do Vicks: topete e careca.
- ✅ Loja organizada em abas de categoria (SHOP_CATEGORIES em catalogo.ts): Conjuntos completos (com os kits),
  Camisetas e blusas, Calças e bermudas (em breve), Bonés e chapéus, Acessórios, Sapatos, Equipamentos, Cenários e
  Cabelo e cor. O clique mostra só os itens da categoria; cada peça mostra o lote de origem.
- ✅ Bonés preto e branco (copa funda, cobrem mais a cabeça) e lote "Paixão pelo futebol" com 4 camisas nas cores
  do futebol paulista (tricolor, verde e branca, alvinegra, listrada preta e branca), sem escudo, nome ou patrocínio.
- ✅ Calção de jogador preto e branco (nova parte de baixo, slot `calca`, aba Calças e bermudas).
- ✅ Brincadeiras do Vicks numa aba só (Brincar → escolher Chute a gol ou Chuva de frutas); Vicks sem o quadro de fundo
  na Chuva de frutas (prop `bare` do Avatar).
- ✅ Conquistas de brincar com o Vicks (1, 10, 30 e 100 partidas; +2 a +20 Vicoins).
- ✅ Nota semanal do cuidado: bem-estar do Vicks somado hora a hora (vicks_care_days); às segundas sobe um pop-up com a
  nota de 0 a 100, estrelas, recado ao tutor e o botão de resgate (até 10 Vicoins, nota/10; vicks_care_rewards entra
  no star_balance).
- ✅ Lote de calças e bermudas (mais peças): feito com o corpo novo (blusa e calça separadas), 10 calças/bermudas,
  saias, vestidos e laços (21/11).
- ✅ Chapéus e bonés na loja (lote Chapéus e bonés: boné Aviks, aba reta, panamá, cowboy, boina, pescador).

## Já entregue
- ✅ Livro cadastrado aparece na rotina do painel, com botão "Leitura realizada" que gera os Vicoins do dia.
- ✅ Caminhada nos exercícios físicos.
- ✅ Leitura Diária (livro, capa, meta de páginas, sequência, bônus, lista de lidos).
- ✅ Duolingo abre o aplicativo no celular e o site no computador.
- ✅ Reconhecimento de voz em inglês mais tolerante.
- ✅ Gravador de voz em inglês: o usuário confirmou que melhorou no celular.

## Pedido de 08/12/2026 — Estudo bíblico enxuto
- 🔨 "Os estudos bíblicos estão longos demais": manter o **capítulo inteiro**, o **contexto histórico** e a **oração**; no
  meio, só o **sentido geral** e os **versículos principais**, sem aprofundar versículo a versículo. Nova estrutura na
  "REVISÃO DE 08/12/2026" no topo de `docs/especificacoes/estudo-biblico.md` (desde 13/12: **no máximo 450 palavras**, leitura 5–7 min).
  ✅ Piloto: Lucas 12 (de 1.517 para 441 palavras). ✅ Provérbios 1–31 enxutos (08/12, ~400–620 palavras cada; contexto,
  citações NVI já conferidas, frase para guardar e oração reaproveitados). ✅ 13/12: todos os demais (Eclesiastes,
  Cânticos, Isaías 9, Mateus 1–2, Lucas 1–11, João 1, Salmo 90) enxutos; os novos (Lucas 13+) já saem assim. A rodada diária da Bíblia foi religada em 08/12 (cursos seguem desligados).
- 🔨 **Aviks News também enxuto** ("o conteúdo é incrível, mas algumas edições são muito extensas"): mesmas 7 seções,
  400–600 palavras (antes ~1.500). Regra na "REVISÃO DE 08/12/2026" no topo de `docs/especificacoes/aviks-news.md`.
  ✅ Piloto: edição 9 (de 1.322 para 453 palavras). ✅ Todas as 47 edições enxutas (13/12, cerca de 380 a 470 palavras cada).
- ✅ **Frase do Stories/Post do News** ("tem que ser motivacional, com contexto, e não um fato solto"): campo `frase:` no
  frontmatter de cada edição (coluna `share_quote`, migration `20261208000100`); escrita para as 47 edições.

