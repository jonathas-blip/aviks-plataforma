# Aviks Français — plano do curso (aprovado em 21/11/2026)

Objetivo: em **1 ano**, do zero ao **intermediário (B1)**, para viajar e conversar com naturalidade. Curso aberto a todos.
Francês da França (padrão Paris), com nota sobre o Québec quando útil. Pronúncia aproximada para brasileiros.

## Estrutura
- 4 níveis × 91 aulas = 364 aulas, uma por dia (~3 meses por nível).
  | Nível | QECR | Nome |
  |---|---|---|
  | 1 | A1 | Débutant |
  | 2 | A2 | Élémentaire |
  | 3 | B1 | Intermédiaire |
  | 4 | B1+ | Intermédiaire avancé |
- 13 unidades de 7 aulas por nível. Unidades 1–12: aulas 1–5 novas, 6 = `revisao`, 7 = `desafio`.
  Unidade 13: 85–89 aulas, 90 = revisão geral, 91 = `prova` (nota 0–100, aprovação 70).
- **Sequência = 20000 + nível × 1000 + aula** (21001 … 24091). Inglês fica abaixo de 10000; espanhol, no futuro, 30000+.
- Arquivos em `content/frances/NNNNN-slug.md`, slug com prefixo `fr-a1-`, `fr-a2-`, `fr-b1-`, `fr-b1p-`.
  O sincronizador grava em `study_contents` (area `idiomas`) e recusa sequência fora da faixa.
- Formato igual ao do inglês (skill `aula-ingles`). No bloco `json pratica`, o texto em francês vai no campo `en`
  (mesmo nome de campo; a tela usa a voz e o reconhecimento em francês pela sequência). `trilha: "Nível 1"`.
  Na `conversa`, o roteiro em **português** para a IA (assim o aluno entende o que foi pedido): papel, nível A1,
  "fale SOMENTE em francês simples", o que me fazer usar, dica "Astuce : vous pouvez dire « … »" e retorno em português.
- Capas: obras francesas de `content/imagens.json` combinam bem (caillebotte-rua-chuva, renoir-*, monet-*, van-gogh-*).

## Plataforma (pronta em 21/11)
- Um idioma por vez (como o curso livre): escolha em /plano; trocar custa 20 Vicoins se o idioma atual já tem aula
  concluída (registro em `course_switches` como `idioma:ingles` → `idioma:frances`). Cada idioma guarda nível e ponto.
- Nível por idioma: `english_enrollment (user_id, language)`. Teste de nível do francês: 20 questões A1–B1+
  (`FRENCH_PLACEMENT` em `src/lib/ingles/nivelamento.ts`). Níveis em `FRENCH_LEVELS`/`LANGS` (`src/lib/ingles/niveis.ts`).
- Francês **ativo** em `LANGUAGES` (`src/lib/rotina.ts`) desde a publicação do piloto (21/11).

## Nível 1 (A1) — unidades
1. Bonjour ! — cumprimentos, *je m'appelle*, *tu/vous*, *ça va ?*, despedidas (21001 é a aula de abertura: Duolingo e ChatGPT modo de voz, com links e alerta de apps falsos).
2. Sons e letras — alfabeto, soletrar, letras mudas, números 0–20.
3. *Être* — nacionalidades, de onde você é, profissões.
4. *Avoir* — família, idade, números até 100.
5. No café — *je voudrais*, artigos *un/une/le/la*, *l'addition*.
6. Verbos em -er — rotina, dias da semana.
7. Horas e compromissos — *quelle heure est-il ?*, *rendez-vous*.
8. Pela cidade — *où est… ?*, *à gauche / à droite*, *il y a*, transporte.
9. Compras — *combien ?*, cores, roupas, tamanhos, euros.
10. Restaurante — cardápio, pedir, *j'aime / je préfère*, negação *ne… pas*.
11. Hotel e viagem — *réserver*, *aller/venir*, futuro próximo (*aller* + infinitivo).
12. Tempo e convites — clima, estações, *pouvoir/vouloir*.
13. Revisão geral do A1 + prova.

## Níveis 2–4 (temas)
- A2: passé composé (*avoir/être*), futuro próximo, reflexivos, comparações, hotel/trem/aeroporto, saúde, e-mails curtos.
- B1: imperfeito × passé composé, pronomes *y/en*, relativos *qui/que/dont/où*, conversa social, imprevistos, opinião.
- B1+: futuro simples, condicional, subjuntivo básico, hipóteses com *si*, narrar com detalhes, negociar, cultura.

## Prioridade de produção (regra permanente, 21/11)
- **N3 e depois N4 primeiro**: sempre à frente da rotina da aluna que começou no N3 (esposa do Jonathas), para ela
  nunca ficar sem aula. N1 e N2 só avançam com o que sobrar da cota.

## Progresso
- Unidade 1 (21001–21007) ✅ publicada em 21/11 (piloto): Bonjour · Tu ou vous · Je suis brésilien · Merci et les
  nombres 0–10 · Au revoir / Je ne comprends pas · Révision · Défi (bilhete do hotel).
- Unidade 2 (21008–21014) ✅ publicada em 21/11: Alfabeto e acentos · u/ou e nasais · Letras mudas e liaison ·
  Números 11–20 e preços · Telefone e e-mail · Révision · Défi (reserva em Arles).
- **Nível 3 (B1), Unidade 1 (23001–23007) ✅ publicada em 21/11** (pedido urgente: aluna indicada para o N3 pelo teste).
  Porta de entrada para quem chega pelo teste: boas-vindas + apps, revisão do presente · passé composé (revisão A2) ·
  imparfait · imparfait × passé composé (contar história) · dar opinião · Révision · Défi (blog de viagem).
  N3 Unidade 2 (23008–23014) ✅ publicada em 22/11: y/en · reclamar no hotel (condicional de cortesia) · farmácia ·
  pronomes le/la/lui/leur (mala extraviada) · futuro simples (roteiro na Provence) · Révision · Défi (e-mail formal).
  N3 Unidade 3 (23015–23021) ✅ publicada em 30/11: falar do trabalho · entrevista · e-mail profissional · reunião ·
  comparativo/superlativo (meilleur × mieux) · Révision · Défi (anúncio de vaga).
  N3 Unidade 4 (23022–23028) ✅ publicada em 02/12: convidar e combinar (ça te dit de, on pourrait) · relativos
  qui/que · relativos où/dont · contar o enredo de um filme (il s'agit de, conectores) · crítica (ce qui / ce que,
  ça vaut le coup) · Révision · Défi (programação cultural do fim de semana).
  N3 Unidade 5 (23029–23035) ✅ publicada em 02/12: contar um imprevisto (figure-toi que, du coup, reações) ·
  plus-que-parfait · discurso indireto no presente (dire que, demander si, ce que, dire de) · reclamação de compra
  (SAV, reembolso) · sentimentos e consolo · Révision · Défi (perrengue de viagem num fórum).
  N3 Unidade 6 (23036–23042) ✅ publicada em 13/12: marcar consulta (créneau, annuler, déplacer) · consulta médica
  (ça fait… que, instruções do médico, ordonnance) · conselhos (tu devrais, tu ferais mieux de, à ta place je…) ·
  imperativo com pronomes (prends-le, donne-le-moi, ne l'oublie pas) · mudar hábitos (se mettre à, arrêter de,
  avoir du mal à) · Révision · Défi (artigo sobre o sono).
  N3 Unidade 7 (23043–23049) ✅ publicada em 14/12: a cidade (ce qui me dérange, trop de / pas assez de) · causa e
  consequência (grâce à, à cause de, donc, c'est pourquoi) · concordar e discordar com nuance · gestos ecológicos e
  gérondif · propor soluções (et si on + imparfait, il faudrait, si + presente → futuro) · Révision · Défi (rua de pedestres).
  N3 Unidade 8 (23050–23056) ✅ publicada em 14/12: dar notícias (venir de, être en train de, aller + inf.) · pronominais
  no passé composé (se rencontrer, se marier, se réconcilier; concordância) · pronomes tônicos e possessivos (le mien,
  la tienne) · receber e ser recebido num jantar · pedir desculpas e perdoar (j'aurais dû, en vouloir à) · Révision · Défi
  (carta à coluna de conselhos).
  N3 Unidade 9 (23057–23063) ✅ publicada em 19/12: notícias (d'après, il paraît que, grau de certeza) · discurso
  indireto no passado (recuo dos tempos, le lendemain, la veille) · redes sociais · relativos compostos (avec lequel,
  pour laquelle, auquel) · problemas técnicos e faire + infinitivo · Révision · Défi (uma semana sem telas).
  N3 Unidade 10 (23064–23070) ✅ publicada em 20/12: banco (virement, RIB, carte bloquée, voz passiva) · compras
  on-line (frais de port, point relais, retour, avis) · negociar numa brocante · hipótese com si + imparfait →
  condicional · orçamento e en com quantidades · Révision · Défi (bons plans de uma brasileira em Lyon).
  N3 Unidade 11 (23071–23077) ✅ publicada em 20/12: subjuntivo com il faut que (formação e irregulares) · vouloir /
  souhaiter que (mesmo sujeito → infinitivo; espérer que + indicativo) · projetos de vida (avoir l'intention de, rêver
  de, d'ici…) · emoções + subjuntivo · conjunções (pour que, bien que, à condition que) · Révision · Défi (carta ao eu do futuro).
  N3 Unidade 12 (23078–23084) ✅ publicada em 21/12: regiões da França (se trouver, c'est connu pour, on y…) · francês
  do Québec (char, magasiner, courriel; déjeuner/dîner/souper; bienvenue) · Bélgica e Suíça (septante, nonante, huitante;
  línguas oficiais) · demonstrativos celui/celle/ceux/celles · expressões idiomáticas · Révision · Défi (blog de viagem).
  N3 Unidade 13 (23085–23091) ✅ publicada em 21/12: consolidação — contar a vida (três tempos do passado) · projetos e
  hipóteses (futuro, si + imparfait, subjuntivo de desejo) · debate com nuance (bien que × même si) · resolver problema
  por telefone (discurso indireto, cortesia, pronomes) · entrevista (relativos, comparativos) · Revisão geral · Prova do N3.
  **N3 COMPLETO (23001–23091).**
- **Nível 4 (B1+)** — slug `fr-b1p-`, `trilha: "Nível 4"`, rótulo "Nível 4 (B1+) · Unidade N · Aula X" (revisão:
  "· Unidade N · Revisão"; desafio: "· Unidade N · Desafio"). O N3 já cobriu o básico de futuro, condicional e subjuntivo; o N4 aprofunda.
  N4 Unidade 1 (24001–24007) ✅ publicada em 21/12: registros (familier/courant/soutenu, tutoyer) · francês falado (sem ne,
  on, contrações, bah/du coup/quoi) · argot e verlan (boulot, fric, chelou, ouf) · carta formal (Madame, Monsieur… salutations
  distinguées) · mudar de registro (je crains de, je me demandais si) · Révision · Défi (uma notícia, três mensagens).
  N4 Unidade 2 (24008–24014) ✅ publicada em 22/12: conditionnel passé (j'aurais aimé, je serais venu) · si + plus-que-parfait
  (si j'avais su) · reprovações (tu aurais dû, il aurait fallu, à ta place) · condicional jornalístico (aurait fait, selon) ·
  hipóteses mistas e sans/avec · Révision · Défi (carta ao eu de dez anos atrás).
  **Próxima do N4: Unidade 3 (24015)** — subjuntivo ampliado (dúvida, *je ne pense pas que*, *avant que, sans que*).
  Programa (sugestão ajustável): U1 retomada e registros ✅ ·
  U2 condicional passado ✅ · U3 subjuntivo ampliado (dúvida, *je ne pense pas que*,
  *avant que, sans que*) · U4 narrar com detalhes (particípio presente, *gérondif*, *après avoir*) · U5 negociar ·
  U6 mise en relief (*c'est… qui/que, ce dont j'ai besoin*) · U7 cinema e literatura · U8 argumentação escrita ·
  U9 trabalho avançado · U10 sociedade e atualidades · U11 humor e expressões · U12 viagem profunda · U13 consolidação
  e Prova do N4. A rotina sobe a pessoa para o nível indicado assim que a 1ª aula dele é publicada
  (`catchUpLevel` em `src/lib/data/plano.ts`).
- **Próxima do N1: Unidade 3 (21015–21021)** — *Être*: nacionalidades (revisão rápida), profissões, *il/elle/nous/ils*,
  *c'est / il est*, perguntas com *Qu'est-ce que vous faites ?*.
