# Curso: Comunicação e oratória

Slug na plataforma: `comunicacao-oratoria` (trilha `comunicacao-oratoria`, opção em `COURSES` de
`src/lib/rotina.ts`, "em breve" até ter aulas). Aulas em `content/cursos/comunicacao-oratoria/MM-AA.md`
(MM = módulo, AA = aula no módulo), sincronizadas por `syncFormacao` (`scripts/conteudo.mjs`), igual a Vendas para
Estética.

## Público e objetivo

- **Público:** qualquer adulto que precisa se comunicar melhor — quem trava para falar em público, profissionais que
  apresentam em reuniões, líderes, vendedores, professores, quem fala na igreja ou em eventos, quem vai fazer
  entrevista de emprego.
- **Objetivo:** falar com segurança e clareza em qualquer situação — vencer o nervosismo, estruturar uma fala,
  apresentar ideias com slides e histórias, escrever e-mails e textos claros, ouvir de verdade e negociar ganhando
  junto com o outro.
- **Regras de conteúdo:**
  - Muito exercício: gravar a própria voz no celular, cronometrar, reescrever, ensaiar (cada aula tem um).
  - Comunicação honesta: persuadir com argumentos e respeito, nunca manipular.
  - Exemplos do dia a dia brasileiro (reunião de trabalho, apresentação na faculdade, palavra na igreja, entrevista,
    negociação de salário, conversa com o cliente).
  - Personagens fictícios nos estudos de caso (o analista Diego que trava em reunião, a professora Sandra, o
    microempreendedor Paulo).

## Duração: cerca de 30 dias

Curso livre (decisão de 21/11/2026): **30 aulas de ~30 min**, uma por dia no tempo mínimo da seção Cursos.
Orçamento por aula igual ao do curso do Claude: teoria ~8 min (≈ 1.300 palavras), vídeo até 8 min, prática + caso
~10 min (`minutos_aplicacao: 6`), síntese 3 min (`minutos_sintese: 3`).

## Formato das aulas (igual a Vendas para Estética)

- Frontmatter: `curso: comunicacao-oratoria`, `modulo`, `objetivo_modulo`, `aula`, `titulo`, `objetivos` (separados
  por `|`), `competencias`, `prerequisitos`, `capa` (`img:<chave de content/imagens.json>`), `complexidade`,
  `minutos_aplicacao`, `minutos_sintese`.
- Seções: `# Teoria` (`## 1.`, `## 2.`…), `# Aplicação prática` (exercício de fala ou escrita), `# Estudo de caso`,
  `# Síntese executiva`, `# Referências`; no fim, o bloco ` ```json videos ``` ` com UM vídeo de apoio e o trecho
  (`inicio`/`fim` em segundos).

## Critério dos vídeos

Só escolas e autoridades reconhecidas, de preferência em português: **FGV**, **Insper**, **USP**, **Senac**,
**Sebrae**, **Fundação Dom Cabral**; em inglês (marcar EN, legenda em pt-BR): **Stanford GSB** (Matt Abrahams, "Think
Fast, Talk Smart"), **Harvard Business Review**, **Harvard Program on Negotiation**, **Knowledge at Wharton**, e
palestras **TED** de autores reconhecidos no tema (ex.: Chris Anderson, Julian Treasure, William Ury). Cada vídeo é
conferido no YouTube (título, canal, duração e capítulos) **na produção da aula**, com a data. Abaixo vai a **fonte
preferida** de cada aula; "a confirmar" = link ainda não conferido; nunca inventar link.

## Módulos e aulas (6 módulos × 5 aulas = 30 aulas)

### Módulo 01 — Fundamentos da boa comunicação
Objetivo: entender o que faz uma mensagem chegar ao outro, conhecer o próprio jeito de falar e aprender a ouvir.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 01-01 | Comunicar é ser entendido: emissor, mensagem e ouvinte | [A importância da comunicação assertiva](https://www.youtube.com/watch?v=0r9SHwdMIn0) (Sebrae ES, 2:51) | 0:00–2:51 |
| 01-02 | Escuta ativa: ouvir para entender, não para responder | [5 ways to listen better — Julian Treasure](https://www.youtube.com/watch?v=cSohjlYQI2A) (TED, 7:51, EN) | 0:00–7:51 |
| 01-03 | Voz, ritmo e pausas: o instrumento que você já tem | [How to speak so that people want to listen — Julian Treasure](https://www.youtube.com/watch?v=eIho2S0ZahI) (TED, 9:59, EN) | 0:00–9:59 |
| 01-04 | Linguagem corporal: postura, olhar e gestos | [Effective Body Language for Public Speaking — Matt Abrahams](https://www.youtube.com/watch?v=m7SSj5Z5kTo) (Think Fast Talk Smart / Stanford GSB, 6:29, EN) | 0:00–6:29 |
| 01-05 | Clareza: falar simples sem ser simplista | [How to communicate clearly](https://www.youtube.com/watch?v=btWlBHE0pe4) (TED-Ed, 7:11, EN) | 0:00–7:11 |

Vídeos do Módulo 01 conferidos na busca do YouTube em 30/11/2026 (título, canal e duração; datas não conferidas).

### Módulo 02 — Vencer o medo de falar em público
Objetivo: entender o nervosismo, usá-lo a favor e ganhar confiança com preparo e prática.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 02-01 | Por que dá frio na barriga (e por que é normal) | [3 Techniques for Managing Speaking Anxiety — Matt Abrahams](https://www.youtube.com/watch?v=5naThX63pF0) (Think Fast Talk Smart, 10:40, EN) | inteiro |
| 02-02 | Técnicas para acalmar o corpo antes e durante a fala | [The Mind and Body of Anxiety Management](https://www.youtube.com/watch?v=xSCxcVGjInU) (Stanford GSB, 12:21, EN) | inteiro |
| 02-03 | Preparação e ensaio: o segredo de quem parece natural | [TED's secret to great public speaking — Chris Anderson](https://www.youtube.com/watch?v=-FOCpMAww28) (TED, 7:57, EN) | inteiro |
| 02-04 | Falar de improviso: responder bem sem ter preparado | [Think Fast. Talk Smart — Matt Abrahams](https://www.youtube.com/watch?v=o3K_HbpWNpg) (TEDx Talks, 16:19, EN) | inteiro |
| 02-05 | Lidar com branco, erro e pergunta difícil | [Answering Tough Questions](https://www.youtube.com/watch?v=hSeAGSPDG4w) (Stanford GSB, 11:02, EN) | inteiro |

### Módulo 03 — Estruturar e apresentar ideias
Objetivo: organizar uma fala com começo, meio e fim, contar histórias e usar slides que ajudam.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 03-01 | Estrutura de uma boa fala: abertura, mensagem central e fecho | [How to present your ideas effectively](https://www.youtube.com/watch?v=1uTRlM6MbMo) (TED-Ed, Public Speaking 101 ep. 10, 6:34, EN) | inteiro |
| 03-02 | Contar histórias que prendem a atenção | [The Secret to Telling a Great Story — in Less Than 60 Seconds — Jenny Hoyos](https://www.youtube.com/watch?v=ZmNpeXTj2c4) (TED, 4:00, EN) | inteiro |
| 03-03 | Slides que ajudam (e os que atrapalham) | [How to effectively use visuals in your presentation](https://www.youtube.com/watch?v=bw5tzcoEG88) (TED-Ed, Public Speaking 101 ep. 11, 4:59, EN) | inteiro |
| 03-04 | Apresentar números e resultados para a diretoria | [Telling Stories with Data in 3 Steps — Scott Berinato](https://www.youtube.com/watch?v=r5_34YnCmMY) (HBR, 4:47, EN) | inteiro |
| 03-05 | Falar em reuniões, vídeo-chamadas e para pequenos grupos | [How to Speak up in Meetings (and When to Hold Back)](https://www.youtube.com/watch?v=T6_XAqPiDg0) (HBR, 2:56, EN) | inteiro |

### Módulo 04 — Escrever com clareza
Objetivo: escrever e-mails, mensagens e textos profissionais claros, curtos e corretos.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 04-01 | A regra de ouro: o leitor primeiro (e o mais importante no começo) | [How to Write Email with Military Precision](https://www.youtube.com/watch?v=LBNF6l2n3YM) (HBR, 4:02, EN) | inteiro |
| 04-02 | E-mails profissionais que são lidos e respondidos | [8 Email Etiquette Tips](https://www.youtube.com/watch?v=1XctnF7C74s) (HBR e Jeff Su, 7:01, EN) | inteiro |
| 04-03 | WhatsApp e mensagens no trabalho: tom, áudio ou texto | [WhatsApp Business: passo a passo para pequenos negócios](https://www.youtube.com/watch?v=BfXsCAN9eyE) (Sebrae, 6:54, PT) | inteiro |
| 04-04 | Relatórios e resumos executivos | [3 Ways To Make Your Writing Clearer](https://www.youtube.com/watch?v=prUqCd2R3Zw) (HBR, 3:06, EN) | inteiro |
| 04-05 | Revisar: cortar, simplificar e corrigir (com ajuda da IA) | [Should You Use AI to Write Work Emails?](https://www.youtube.com/watch?v=PoBgNTg_m8o) (HBR, 1:28, EN) | inteiro |

### Módulo 05 — Persuadir e negociar
Objetivo: defender ideias com bons argumentos e negociar acordos em que os dois lados ganham.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 05-01 | Persuasão ética: argumentos, credibilidade e emoção | [6 ways to be more persuasive](https://www.youtube.com/watch?v=G3hXvByzLHs) (TED-Ed, Public Speaking 101 ep. 9, 6:03, EN) | inteiro |
| 05-02 | Negociação: interesses, não posições | [3 steps to getting what you want in a negotiation — Ruchi Sinha](https://www.youtube.com/watch?v=Z3HJCQJ2Lmo) (TED, The Way We Work, 5:01, EN) | inteiro |
| 05-03 | Preparar uma negociação: alternativas, limites e concessões | [How to Negotiate Your Starting Salary](https://www.youtube.com/watch?v=urpxkLZEklc) (HBR, 10:58, EN) | 3:51–7:12 (pesquisa, pacote completo, local e limite) |
| 05-04 | Negociar salário, prazo e preço no dia a dia | [How to Negotiate Your Starting Salary](https://www.youtube.com/watch?v=urpxkLZEklc) (HBR, 10:58, EN) | 7:12–10:58 (canal, oferta menor, linguagem, ir embora) |
| 05-05 | Dizer "não" e lidar com objeções sem romper a relação | [Power of a Positive No — William Ury](https://www.youtube.com/watch?v=OvrW-jTVCvE) (canal oficial William Ury, 50 Lessons, 4:04, EN) | inteiro |

### Módulo 06 — Comunicação em situações especiais
Objetivo: aplicar tudo em momentos que pesam — entrevistas, conversas difíceis, crises e falas especiais.

| Aula | Título | Vídeo de apoio (fonte preferida) | Trecho |
|---|---|---|---|
| 06-01 | Entrevista de emprego: contar a sua história | [Stand Out in a Job Interview](https://www.youtube.com/watch?v=ZU9x1vFx5lI) (HBR, 10:06, EN) | 0:42–6:22 (lição de casa, histórias, prática, conversa) |
| 06-02 | Conversas difíceis com empatia (comunicação não violenta) | [How to Control Your Emotions During a Difficult Conversation](https://www.youtube.com/watch?v=OntE3tCaUR0) (HBR, 6:40, EN) | inteiro |
| 06-03 | Falar em ocasiões especiais: homenagem, culto, casamento, despedida | [How to Give a Memorable Toast — Ramona Smith](https://www.youtube.com/watch?v=hZc2l3Pm2Sk) (Toastmasters International, 4:22, EN) | inteiro |
| 06-04 | Comunicação em crise: errar, admitir e reconstruir confiança | [How Do I Recover from a Big Mistake at Work? (New Here S1E4)](https://www.youtube.com/watch?v=I9Ko4Z0Plds) (HBR, 22:38, EN) | 19:40–22:38 (aprendizados) |
| 06-05 | Seu plano de prática: a apresentação final gravada | a confirmar (Stanford GSB / TED) | — |

## Produção

Cada aula ≈ 30 min (ver orçamento acima). Fila: **depois do curso do Claude** (item 9 do backlog). Produzir por
módulo; registrar aqui o ponto de parada.

| Aula | Status |
|---|---|
| 01-01 a 01-05 | prontas (30/11/2026); curso ativado em COURSES e pasta ligada ao sincronizador |
| 02-01 a 02-05 | prontas (01/12/2026, duas rodadas); vídeos conferidos pela YouTube Data API |
| 03-01 | pronta (01/12/2026); vídeo TED-Ed conferido |
| 03-02 a 03-04 | prontas (02/12/2026); vídeos TED, TED-Ed e HBR conferidos pela YouTube Data API |
| 03-05, 04-01 e 04-02 | prontas (02/12/2026, 2ª rodada); vídeos HBR conferidos pela YouTube Data API |
| 04-03 a 04-05 | prontas (02/12/2026, 3ª rodada); vídeos Sebrae e HBR conferidos pela YouTube Data API |
| 05-01 a 05-03 | prontas (13/12/2026); vídeos TED-Ed, TED e HBR conferidos pela YouTube Data API |
| 05-04, 05-05 e 06-01 | prontas (13/12/2026, 2ª rodada); vídeos HBR e William Ury conferidos pela YouTube Data API |
| 06-02 a 06-04 | prontas (14/12/2026); vídeos HBR e Toastmasters conferidos pela YouTube Data API |
| 06-05 | a escrever (última aula do curso) |

**Ponto de parada (14/12/2026):** 29 aulas no ar (Módulos 01 a 05 e 06-01 a 06-04). **Próxima: aula 06-05, a última** (apresentação final gravada; fonte preferida Stanford GSB / TED, a conferir). Depois dela o curso fica completo e a vaga passa para **Finanças pessoais** (item 10 do backlog; ligar o curso como Liderança foi ligado: `src/lib/cursos-livres.ts`, sincronizador e `ativo: true`).