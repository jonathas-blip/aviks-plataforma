# Curso: Claude do básico ao avançado

Slug na plataforma: `claude` (trilha `claude`, opção em `COURSES` de `src/lib/rotina.ts`).
Aulas em `content/cursos/claude/MM-AA.md` (MM = módulo, AA = aula no módulo), sincronizadas por `syncFormacao`
(`scripts/conteudo.mjs`), igual a Vendas para Estética.
(O arquivo não se chama `claude.md` porque, no Windows, o nome se confunde com `CLAUDE.md`, que o Claude Code lê
como instruções.)

## Público e objetivo

- **Público:** qualquer pessoa, mesmo quem nunca usou inteligência artificial — estudantes, profissionais de qualquer
  área, donos de pequenos negócios, pais e mães. Não precisa saber programar nem falar inglês.
- **Objetivo:** usar o Claude com segurança e no dia a dia, do primeiro "oi" aos recursos avançados: conversar e fazer
  bons pedidos, trabalhar com arquivos e imagens, organizar Projetos, criar artefatos, pesquisar com fontes, usar no
  trabalho e em casa e, no fim, conectar o Claude a outras ferramentas e deixá-lo executar tarefas.
- **Regras de conteúdo:**
  - Tudo com exemplos práticos e pedidos prontos para copiar (em português).
  - Sempre lembrar: o Claude pode errar — conferir o que importa; não colar senhas, documentos pessoais nem dados de
    terceiros; decisões de saúde, dinheiro e direito são de quem tem a responsabilidade (e do profissional habilitado).
  - Os recursos e nomes de planos mudam com frequência: a aula descreve a ideia e o caminho na tela, e diz para conferir
    no próprio app quando algo for exclusivo de plano pago. Conferido em 21/11/2026.

## Duração: cerca de 30 dias (decisão de 21/11/2026)

Cursos livres (que não são de nível pós-graduação, como o de CFO) ficam com **cerca de 30 dias**. Aqui: **30 aulas de
~30 minutos**, uma por dia no tempo mínimo da seção Cursos da rotina (30 min). Orçamento de cada aula, como o
sincronizador conta (leitura a 170 palavras/min):

| Parte | Minutos | Medida |
|---|---|---|
| Teoria | ~8 | ≈ 1.300 palavras |
| Vídeo (trecho) | até 8 | trecho do vídeo de apoio |
| Prática + caso | ~10 | `minutos_aplicacao: 6` + caso curto (≈ 300 palavras) + 2 |
| Síntese | 3 | `minutos_sintese: 3` |

Quem dá mais tempo à rotina termina antes; quem dá o mínimo termina em ~30 dias.

## Formato das aulas (igual a Vendas para Estética)

- Frontmatter: `curso: claude`, `modulo`, `objetivo_modulo`, `aula`, `titulo`, `objetivos` (separados por `|`),
  `competencias`, `prerequisitos`, `capa` (`img:<chave de content/imagens.json>`), `complexidade`,
  `minutos_aplicacao`, `minutos_sintese`.
- Seções: `# Teoria` (`## 1.`, `## 2.`…), `# Aplicação prática` (um exercício para fazer no Claude, com o pedido
  pronto), `# Estudo de caso` (personagem fictício), `# Síntese executiva`, `# Referências`; no fim, o bloco
  ` ```json videos ``` ` com UM vídeo de apoio e o trecho (`inicio`/`fim` em segundos).

## Critério dos vídeos

1. **Primeiro, a própria Anthropic** (criadora do Claude): canais oficiais do YouTube **Anthropic** e **Claude**.
   São em inglês (EN): a aula avisa para ligar a legenda automática em português.
2. Se não houver vídeo oficial sobre o tema, instituições reconhecidas que falam de IA em português: Sebrae, FGV,
   USP, Senac, Fundação Bradesco/Escola Virtual.
3. Cada vídeo é conferido no YouTube (título, canal, duração e capítulos, se houver) antes de entrar na aula, com a
   data. **"a confirmar"** = ainda sem vídeo conferido; nunca inventar link.

## Módulos e aulas (6 módulos × 5 aulas = 30 aulas)

### Módulo 01 — Primeiros passos com o Claude
Objetivo: entender o que é o Claude, criar a conta, ter as primeiras conversas e conhecer os cuidados básicos.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 01-01 | O que é o Claude e o que ele faz por você | [Getting started with Claude.ai](https://www.youtube.com/watch?v=0vZ_UVLhSQQ) (Anthropic, 5:19, EN) | 0:00–5:19 |
| 01-02 | Criar a conta e conhecer a tela (celular, computador e navegador) | [Claude's new mobile app updates are here](https://www.youtube.com/watch?v=SkpwzfR4A1E) (Claude, 2:32, EN, legenda pt) | 0:00–2:32 |
| 01-03 | Sua primeira conversa: perguntar, continuar e organizar | [Turning Claude into your thinking partner](https://www.youtube.com/watch?v=VHsp6Hp7Stw) (Anthropic, 1:26, EN) | 0:00–1:26 |
| 01-04 | O Claude pode errar: como conferir as respostas | [AI Fluency — Lesson 3B: Capabilities & limitations](https://www.youtube.com/watch?v=W5cga7xipRI) (Anthropic, 7:20, EN) | 1:58–5:40 (capítulo "AI limitations") |
| 01-05 | Privacidade e responsabilidade: o que nunca enviar ao Claude | [AI Fluency — Lesson 10: A closer look at Diligence](https://www.youtube.com/watch?v=QbLf2zb3oPc) (Anthropic, 6:51, EN) | 2:54–6:51 (capítulos "Creation and transparency" ao fim) |

### Módulo 02 — Como fazer bons pedidos
Objetivo: escrever pedidos claros, com contexto, exemplos e formato, e refinar a resposta conversando.

| Aula | Título | Vídeo de apoio (canal) | Trecho |
|---|---|---|---|
| 02-01 | A receita do bom pedido: contexto, tarefa e formato | [AI Fluency L6: Description](https://www.youtube.com/watch?v=DmgujoZ1mmk) (Anthropic, 4:21, EN) | inteiro |
| 02-02 | Mostrar exemplos e definir o tom | [AI Fluency L7: Effective prompting techniques](https://www.youtube.com/watch?v=2YCaBqP8muw) (Anthropic, 11:54, EN) | 2:01–5:36 |
| 02-03 | Pedir para pensar passo a passo | [AI Fluency L7](https://www.youtube.com/watch?v=2YCaBqP8muw) | 5:36–8:45 |
| 02-04 | Conversar para melhorar: pedir ajustes até ficar bom | [AI Fluency L7](https://www.youtube.com/watch?v=2YCaBqP8muw) | 8:45–11:54 |
| 02-05 | Biblioteca de pedidos prontos para o dia a dia | [AI Fluency L4: Delegation](https://www.youtube.com/watch?v=EljzyfdYkrc) (Anthropic, 5:49, EN) | inteiro |

Reservas conferidas em 21/11 (não usadas): Prompting 101 `ysPbXH0LpIE` (24:52, capítulos "Output formatting" 20:04, "Extended thinking" 23:23) e Behind the prompt `OfUn6HjwXhI` (3:36, 2023).

### Módulo 03 — Arquivos, imagens, Projetos e memória
Objetivo: trabalhar com PDFs, fotos e planilhas, pedir arquivos prontos e organizar assuntos em Projetos.

| Aula | Título | Vídeo | Trecho |
|---|---|---|---|
| 03-01 | PDFs e documentos: resumir e tirar dúvidas | [Quick tips: Long context file uploads](https://www.youtube.com/watch?v=-pa9MHGrZSQ) (Anthropic, 0:35, EN) | inteiro |
| 03-02 | Fotos e imagens: explicar, ler texto e comparar | [Prompting 101](https://www.youtube.com/watch?v=ysPbXH0LpIE) (Anthropic, 24:52, EN) | 0:57–3:40 (análise de formulário e desenho) |
| 03-03 | Planilhas e arquivos prontos (Word, Excel, PowerPoint) | [Claude can create and edit files](https://www.youtube.com/watch?v=EV89Ws8Ui9Y) (Anthropic, 1:00, sem fala) | inteiro |
| 03-04 | Projetos: um lugar para cada assunto | [Getting started with projects in Claude.ai](https://www.youtube.com/watch?v=GJ5jTgcbRHA) (Anthropic, 7:08, EN) | 0:00–7:08 |
| 03-05 | Memória e preferências: o Claude lembrando de você | [Claude now has memory](https://www.youtube.com/watch?v=PupmfSttxlc) (Anthropic, 0:59, sem fala) | inteiro |

### Módulo 04 — Artefatos e pesquisa
Objetivo: criar documentos, ferramentas e gráficos com o Claude e pesquisar na internet conferindo as fontes.

| Aula | Título | Vídeo | Trecho |
|---|---|---|---|
| 04-01 | O que são artefatos: documentos e páginas | [How we built Artifacts with Claude](https://www.youtube.com/watch?v=vUdNaAAc4FY) (Anthropic, 3:11, EN, legenda pt-BR) | inteiro |
| 04-02 | Ferramentas interativas e gráficos | [Turn ideas into interactive artifacts](https://www.youtube.com/watch?v=iSn77jvjojA) (Anthropic, 0:45, EN) | inteiro |
| 04-03 | Compartilhar e melhorar um artefato | [Collaborate on artifacts in Claude](https://www.youtube.com/watch?v=kJA3fQnntpY) (Claude, 2:40, EN, legenda pt) | inteiro |
| 04-04 | Busca na web: respostas com fontes (e como conferi-las) | [Can you trust what AI tells you?](https://www.youtube.com/watch?v=cIMlBw2nqfA) (Claude Academy, 5:03, EN, legenda pt-BR) | 3:04–5:03 |
| 04-05 | Pesquisa aprofundada: relatórios completos | [Getting started with research in Claude.ai](https://www.youtube.com/watch?v=R-KJgjIrh24) (Anthropic, 2:50, EN) | inteiro |

### Módulo 05 — O Claude no trabalho e no dia a dia
Objetivo: ganhar tempo no trabalho e em casa, com qualidade, revisão humana e bom senso.

| Aula | Título | Vídeo | Trecho |
|---|---|---|---|
| 05-01 | E-mails e mensagens profissionais | [AI Fluency L8: Discernment](https://www.youtube.com/watch?v=Y0KidGr9Z2Y) (Anthropic, 5:23, EN) | inteiro |
| 05-02 | Reuniões, relatórios e números | [Five brand new ways to use Claude at work](https://www.youtube.com/watch?v=t2Zo3YAJdj4) (Claude, 4:03, EN, 18/11/2026) | inteiro |
| 05-03 | O Claude como professor: aprender um assunto novo (e idiomas por voz) | [Claude 3 Sonnet as a language learning partner](https://www.youtube.com/watch?v=JTLLe6_6opk) (Anthropic, 2:23, EN, 2024) | inteiro |
| 05-04 | Rotina, metas e finanças da casa | [Introducing Personal Finance in Claude](https://www.youtube.com/watch?v=UTubvRLX2j4) (Claude, 1:32, EN, 05/11/2026; recurso só nos EUA) | inteiro |
| 05-05 | Viagens, receitas, saúde e família — com cuidado | [All your everyday apps, in one conversation](https://www.youtube.com/watch?v=U9jGOz_Lcbo) (Claude, 1:11, EN, 23/04/2026) | inteiro |

### Módulo 06 — Recursos avançados
Objetivo: escolher o modelo certo e conhecer o Claude que age por você: conectores, habilidades, navegador e tarefas.

| Aula | Título | Vídeo | Trecho |
|---|---|---|---|
| 06-01 | Escolher o modelo, raciocínio estendido e estilos | [Which Claude model should you use?](https://www.youtube.com/watch?v=71-8fJIGi34) (Claude, 3:45, EN, 18/09/2026) | inteiro |
| 06-02 | Conectores: e-mail, agenda e arquivos | [Getting started with connectors in Claude.ai](https://www.youtube.com/watch?v=_jjSS0qGFbI) (Anthropic, 3:44, EN) | inteiro |
| 06-03 | Habilidades (skills): ensinar seu jeito de trabalhar | [Claude Agent Skills Explained](https://www.youtube.com/watch?v=fOxC44g8vig) (Anthropic, 3:15, EN) | 0:00–1:08 (capítulos "Introducing" e "How Agent Skills work") |
| 06-04 | O Claude que age por você: navegador, computador e Claude Code | [Let Claude handle work in your browser](https://www.youtube.com/watch?v=rBJnWMD0Pho) (Anthropic, 1:36, EN) | inteiro |
| 06-05 | Ética, segurança e o futuro do trabalho com IA | [The Societal Impacts of AI](https://www.youtube.com/watch?v=02nFRuEo0bc) (Anthropic, 8:07, EN) | inteiro |

**Candidatos já encontrados nos canais oficiais (conferir título, duração e capítulos ao produzir; 21/11/2026):**
02-02 `2YCaBqP8muw` AI Fluency Lição 7: técnicas eficazes de prompting (11:55) · 02-04 `DmgujoZ1mmk` AI Fluency
Lição 6: descrição (4:22) · 03-03 `EV89Ws8Ui9Y` Claude can create and edit files (1:00) · 03-05 `PupmfSttxlc` Claude
now has memory (0:59) · 04-01 `vUdNaAAc4FY` Como construímos os Artifacts (3:12) ou `iSn77jvjojA` (0:45) · 04-03
`kJA3fQnntpY` Collaborate on artifacts in Claude (2:40) · 04-04/04-05 `R-KJgjIrh24` Primeiros passos na pesquisa
(2:51) · 05-01 `t2Zo3YAJdj4` Cinco maneiras novas de usar o Claude no trabalho (4:03) · 05-03 `JTLLe6_6opk` Claude
como parceiro de idiomas (2:23) · 05-04 `UTubvRLX2j4` Personal Finance in Claude (1:32) · 06-01 `rKV5JcALQoQ` Os
diferentes níveis de como o Claude pensa (5:27) · 06-02 `_jjSS0qGFbI` Primeiros passos com conectores (3:44) · 06-03
`fOxC44g8vig` Habilidades explicadas (3:15) · 06-04 `rBJnWMD0Pho` Claude no navegador (1:36) e `UAmKyyZ-b9E`
Cowork (1:09) · 06-05 `02nFRuEo0bc` Os impactos sociais da IA (8:07) · alternativa para 01-04: `nvbq39yVYRk` O
que é bajulação em modelos de IA (6:09). Lista completa: canais youtube.com/@anthropic-ai e Claude.
## Produção

Cada aula ≈ 20–30 min (ver orçamento acima; o Módulo 01 ficou com ~20–23 min, o que dá uma aula por dia na rotina de 30 min, porque o dia não junta duas aulas se a segunda não couber inteira). Produzir por módulo; registrar aqui o ponto de parada.

| Aula | Status |
|---|---|
| 01-01 a 01-05 | prontas e publicadas em 21/11/2026 (vídeos conferidos; ~20–23 min cada pelo sincronizador) |
| 02-01 a 02-05 | prontas e publicadas em 21/11/2026 (vídeos AI Fluency conferidos; 19–22 min cada) |
| 03-01 a 03-05 | prontas e publicadas em 21/11/2026 (vídeos oficiais conferidos; 16–23 min cada) |
| 04-01 a 04-05 | prontas e publicadas em 30/11/2026 (vídeos oficiais conferidos; 16–19 min cada) |
| 05-01 a 05-03 | prontas e publicadas em 01/12/2026 (vídeos oficiais conferidos pela YouTube Data API; 19–23 min cada) |
| 05-04 a 06-01 | prontas e publicadas em 01/12/2026, 2ª rodada (vídeos oficiais conferidos pela YouTube Data API; 18–20 min cada) |
| 06-02 a 06-04 | prontas e publicadas em 02/12/2026 (vídeos oficiais conferidos pela YouTube Data API; 18–20 min cada) |
| 06-05 | pronta e publicada em 02/12/2026 (vídeo oficial conferido pela YouTube Data API) |

**Ponto de parada (02/12/2026, 2ª rodada): CURSO COMPLETO** — 30 aulas no ar (6 módulos × 5). A vaga do Claude na rodada passa para o próximo curso da fila do item 10 do backlog: **Liderança e gestão** (ligar o curso como o backlog descreve antes de publicar a 01-01).
