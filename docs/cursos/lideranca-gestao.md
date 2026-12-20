# Curso: Liderança e gestão

Slug na plataforma: `lideranca-gestao` (trilha `lideranca-gestao`, opção em `COURSES` de `src/lib/rotina.ts`, ativa
desde 02/12/2026). Aulas em `content/cursos/lideranca-gestao/MM-AA.md` (MM = módulo, AA = aula no módulo),
sincronizadas por `syncFormacao` (`scripts/conteudo.mjs`), igual a Vendas para Estética.

## Público e objetivo

- **Público:** quem lidera ou vai liderar pessoas — novos gestores, coordenadores, supervisores, donos de pequenos
  negócios, líderes de ministério e de voluntários. Serve para quem foi promovido "por ser bom tecnicamente" e agora
  precisa cuidar de gente.
- **Objetivo:** liderar com clareza e respeito — conhecer o próprio estilo, dar e receber feedback, conduzir reuniões
  produtivas, delegar, montar e desenvolver equipes, lidar com conflitos e entregar resultado sem perder as pessoas.
- **Regras de conteúdo:**
  - Prático: cada aula termina com uma ferramenta para usar na segunda-feira (roteiro, checklist, modelo de 1:1).
  - Liderança como serviço e exemplo (caráter, integridade, cuidado com as pessoas), sem frases de efeito vazias.
  - Temas de RH e lei (demissão, assédio, CLT) com o cuidado de mandar procurar o RH ou o jurídico da empresa.
  - Personagens fictícios nos estudos de caso (a supervisora Carla recém-promovida, o dono de padaria Seu Antônio,
    a líder de voluntários Renata).

## Duração: cerca de 30 dias

Curso livre (decisão de 21/11/2026): **30 aulas de ~30 min**, uma por dia no tempo mínimo da seção Cursos.
Orçamento por aula igual ao do curso do Claude: teoria ~8 min (≈ 1.300 palavras), vídeo até 8 min, prática + caso
~10 min (`minutos_aplicacao: 6`), síntese 3 min (`minutos_sintese: 3`).

## Formato das aulas (igual a Vendas para Estética)

- Frontmatter: `curso: lideranca-gestao`, `modulo`, `objetivo_modulo`, `aula`, `titulo`, `objetivos` (separados por
  `|`), `competencias`, `prerequisitos`, `capa` (`img:<chave de content/imagens.json>`), `complexidade`,
  `minutos_aplicacao`, `minutos_sintese`.
- Seções: `# Teoria` (`## 1.`, `## 2.`…), `# Aplicação prática` (ferramenta para aplicar na equipe real),
  `# Estudo de caso`, `# Síntese executiva`, `# Referências`; no fim, o bloco ` ```json videos ``` ` com UM vídeo de
  apoio e o trecho (`inicio`/`fim` em segundos).

## Critério dos vídeos

Só escolas e autoridades reconhecidas, de preferência em português: **FGV**, **Fundação Dom Cabral**, **Insper**,
**USP/FEA**, **Sebrae**, **Senac**; em inglês (marcar EN, legenda em pt-BR): **Harvard Business Review**, **Harvard
Business School**, **Stanford GSB**, **Knowledge at Wharton**, **INSEAD**, **MIT Sloan**, e palestras TED de autores
reconhecidos no tema (ex.: Simon Sinek, Amy Edmondson, Kim Scott). Cada vídeo é conferido no YouTube (título, canal,
duração e capítulos) **na produção da aula**, com a data. Abaixo vai a **fonte preferida** de cada aula;
"a confirmar" = link ainda não conferido; nunca inventar link.

## Módulos e aulas (6 módulos × 5 aulas = 30 aulas)

### Módulo 01 — O que é liderar
Objetivo: entender a diferença entre chefiar e liderar, conhecer o próprio estilo e o peso do exemplo.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 01-01 | De colega a líder: a virada de chave | [4 Traps to Avoid as You Transition into a Leadership Role](https://www.youtube.com/watch?v=0G6tC14UHWg) (HBR, 1:30, EN) | inteiro |
| 01-02 | Liderança é serviço: caráter, exemplo e confiança | [Why good leaders make you feel safe — Simon Sinek](https://www.youtube.com/watch?v=lmyZMtPVodo) (TED, 12:00, EN) | inteiro |
| 01-03 | Estilos de liderança e quando usar cada um | [7 Key Tensions Every Leader Must Balance — Jennifer Jordan/IMD](https://www.youtube.com/watch?v=pGSxI_2RnTY) (HBR, 10:03, EN) | 0:00–5:35 (capítulos dos estilos, do equilíbrio e da escolha) |
| 01-04 | Propósito: explicar o porquê antes do como | [How Great Leaders Inspire Action — Simon Sinek](https://www.youtube.com/watch?v=qp0HIF3SfI4) (TED, 18:35, EN) | 0:00–8:00 |
| 01-05 | Autoconhecimento: forças, pontos cegos e inteligência emocional | [Increase your self-awareness with one simple fix — Tasha Eurich](https://www.youtube.com/watch?v=ZA1Vl-2mzlY) (TEDx Talks, versão curta, 6:46, EN) | inteiro |

### Módulo 02 — Feedback que faz crescer
Objetivo: dar e receber feedback com franqueza e cuidado, elogiar bem e corrigir sem humilhar.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 02-01 | Por que o feedback falha (e como fazer dar certo) | [The secret to giving great feedback — LeeAnn Renninger](https://www.youtube.com/watch?v=wtl5UrrgU8c) (TED, The Way We Work, 5:02, EN) | inteiro |
| 02-02 | O modelo SCI: situação, comportamento e impacto | [How to Give Feedback—Especially When You're Dreading it](https://www.youtube.com/watch?v=jhtwqK3iOV8) (HBR, Christine vs. Work, 10:54, EN) | 4:02–8:03 (receita e discordância) |
| 02-03 | Franqueza com cuidado: ser direto sem ser duro | [Radical Candor In 6 Minutes With Kim Scott](https://www.youtube.com/watch?v=YLBDkz0TwLM) (canal oficial Radical Candor, 6:34, EN) | inteiro |
| 02-04 | Reconhecer e elogiar: o feedback positivo que motiva | [The power of appreciation — Mike Robbins](https://www.youtube.com/watch?v=a3wX8nmvlZ0) (TEDx Talks, 18:07, EN) | inteiro |
| 02-05 | Receber feedback (inclusive do seu chefe e da equipe) | [You Need Tough Feedback—Here's How to Get It](https://www.youtube.com/watch?v=SsaYA6biO6Q) (HBR, Christine vs. Work, 11:16, EN) | 2:00–6:22 (pedir e reagir) |

### Módulo 03 — Reuniões e conversas que resolvem
Objetivo: conduzir reuniões curtas e produtivas, fazer conversas individuais (1:1) e encaminhar decisões.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 03-01 | Reunião precisa existir? Objetivo, pauta e convidados certos | [The Real Meeting Happens Before the Meeting — Gorick Ng](https://www.youtube.com/watch?v=vOM3m26pNXM) (HBR, 2:47, EN) | inteiro |
| 03-02 | Conduzir a reunião: tempo, foco e participação de todos | [How to Have a Hybrid Meeting That Works for Everyone](https://www.youtube.com/watch?v=qRSrgLtok7I) (HBR, 6:30, EN) | inteiro |
| 03-03 | Decisões e próximos passos: a ata que funciona | [The Power of You to Truly Make Meetings Work — Steven Rogelberg](https://www.youtube.com/watch?v=Oeoy3zCgTHU) (TEDx Talks, 13:01, EN) | inteiro |
| 03-04 | A conversa 1:1: o encontro mais importante do líder | [How One on One Meetings Build Relationships and Boost Employee Motivation](https://www.youtube.com/watch?v=kT0FdXhbY04) (canal oficial Steven Rogelberg, 1:23, EN) | inteiro |
| 03-05 | Conversas difíceis: desempenho, atrasos e comportamento | [Try THIS the Next Time You Have an Uncomfortable Conversation](https://www.youtube.com/watch?v=RcGkHrPSzDc) (canal oficial Simon Sinek, 4:25, EN) | inteiro |

### Módulo 04 — Montar e desenvolver equipes
Objetivo: contratar bem, integrar quem chega, delegar com clareza e desenvolver as pessoas.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 04-01 | Contratar bem: perfil, entrevista e decisão | [Use the STAR Interview Method to Land Your Next Job](https://www.youtube.com/watch?v=XhLwK62-KZo) (HBR, 2:46, EN) | inteiro |
| 04-02 | Os primeiros 90 dias de quem chega (onboarding) | [The First 90 Days: Five questions for your new role — Michael Watkins](https://www.youtube.com/watch?v=7hkAFQvS1Vw) (IMD, 2:19, EN) | inteiro |
| 04-03 | Delegar: o quê, para quem e como acompanhar | [A Smarter Way to Delegate: What to Keep vs. What to Hand Off](https://www.youtube.com/watch?v=TI8DqoaSRiY) (HBR, 1:21, EN) | inteiro |
| 04-04 | Desenvolver pessoas: plano de desenvolvimento e sucessores | [The Five T's of Great Coaches — Part 1 (Ranjay Gulati)](https://www.youtube.com/watch?v=4uP736X8SMs) (HBR, 1:58, EN) | inteiro |
| 04-05 | Segurança psicológica: a equipe que fala e aprende | [Building a psychologically safe workplace — Amy Edmondson](https://www.youtube.com/watch?v=LhoLuui9gX8) (TEDx Talks, 11:27, EN) | inteiro |

### Módulo 05 — Gestão do dia a dia e resultados
Objetivo: transformar estratégia em metas claras, acompanhar indicadores e organizar o trabalho da equipe.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 05-01 | Metas que todos entendem (SMART e OKR sem complicação) | [OKRs Explained, with John Doerr](https://www.youtube.com/watch?v=MV4UViKjJ34) (What Matters, 4:01, EN) | inteiro |
| 05-02 | Indicadores: o painel da equipe | [Five Benefits of OKRs: Get the FACTS — John Doerr](https://www.youtube.com/watch?v=nOtiil3PHm8) (What Matters, 2:38, EN) | inteiro |
| 05-03 | Prioridades e tempo do líder: urgente, importante e o "não" | [How to Prioritize Your Work When Your Manager Doesn't](https://www.youtube.com/watch?v=kUurHa9i7oQ) (HBR, 4:10, EN) | inteiro |
| 05-04 | Melhorar processos: PDCA e o erro como aprendizado | [If Your Team Never Fails, It Isn't Learning — Ron Friedman](https://www.youtube.com/watch?v=KCCA22ngoPU) (HBR, 5:31, EN) | inteiro |
| 05-05 | Motivação e engajamento: o que realmente move as pessoas | [RSA ANIMATE: Drive — Daniel Pink](https://www.youtube.com/watch?v=u6XAPnuFjJc) (Royal Society of Arts, 10:48, EN) | inteiro |

### Módulo 06 — Conflitos, mudanças e o líder que você quer ser
Objetivo: mediar conflitos, conduzir mudanças, cuidar da cultura e de si mesmo, e montar o plano de liderança.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 06-01 | Conflitos na equipe: mediar sem tomar partido | [Conflict Resolution in the Workplace: 5 Strategies](https://www.youtube.com/watch?v=LIg8gQNuelU) (HBS Online, 2:26, EN) | inteiro |
| 06-02 | Liderar mudanças: comunicar, ouvir e sustentar | [Kotter's 8 Steps for Leading Change](https://www.youtube.com/watch?v=SGYmPMcgDPg) (Kotter, 4:21, EN) | inteiro |
| 06-03 | Cultura e ética: o que você tolera é o que você ensina | [Build a Culture by DESIGN, not DEFAULT — Simon Sinek](https://www.youtube.com/watch?v=aJj--35nAeE) (Simon Sinek, 3:31, EN) | inteiro |
| 06-04 | Liderar em tempos difíceis sem se esgotar | [Harvard's stress expert on how to be more resilient — Aditi Nerurkar](https://www.youtube.com/watch?v=CuCptHYw_-c) (Big Think, 9:04, EN) | inteiro |
| 06-05 | Seu plano de liderança para os próximos 90 dias | [What it takes to be a great leader — Roselinde Torres](https://www.youtube.com/watch?v=aUYSDEYdmzw) (TED, 9:20, EN) | inteiro |

## Produção

Cada aula ≈ 30 min (ver orçamento acima). Fila: **depois do curso do Claude** (item 9 do backlog). Produzir por
módulo; registrar aqui o ponto de parada.

| Aula | Status |
|---|---|
| 01-01 a 01-03 | prontas e publicadas em 02/12/2026; curso ligado (sincronizador, `ativo: true`, página e caixa com progresso via `src/lib/cursos-livres.ts`) |
| 01-04, 01-05 e 02-01 | prontas e publicadas em 13/12/2026 (vídeos TED/TEDx conferidos pela YouTube Data API) |
| 02-02 a 02-04 | prontas e publicadas em 13/12/2026, 2ª rodada (vídeos HBR, Radical Candor e TEDx conferidos pela YouTube Data API) |
| 02-05, 03-01 e 03-02 | prontas e publicadas em 14/12/2026 (vídeos HBR conferidos pela YouTube Data API) |
| 03-03 a 03-05 | prontas e publicadas em 14/12/2026, 2ª rodada (vídeos TEDx, Rogelberg e Sinek conferidos pela YouTube Data API) |
| 04-01 a 04-03 | prontas e publicadas em 14/12/2026, 3ª rodada (vídeos HBR e IMD conferidos pela YouTube Data API) |
| 04-04, 04-05 e 05-01 | prontas e publicadas em 14/12/2026, 4ª rodada (vídeos HBR, TEDx e What Matters conferidos pela YouTube Data API) |
| 05-02 a 05-04 | prontas e publicadas em 19/12/2026 (vídeos What Matters e HBR conferidos pela YouTube Data API) |
| 05-05, 06-01 e 06-02 | prontas e publicadas em 19/12/2026, 2ª rodada (vídeos RSA, HBS Online e Kotter conferidos pela YouTube Data API) |
| 06-03 a 06-05 | prontas e publicadas em 20/12/2026 (vídeos Simon Sinek, Big Think e TED conferidos pela YouTube Data API) |

✅ **CURSO COMPLETO em 20/12/2026: 30 aulas no ar (Módulos 01 a 06).**
