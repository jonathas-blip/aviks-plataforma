# Produção de conteúdo — registro de continuidade

Especificações oficiais (definidas pelo usuário) em `docs/especificacoes/`. Este arquivo registra **o estado da produção**:
o que já foi feito, a próxima peça de cada seção e as decisões editoriais. Atualize a cada lote.

Fluxo: escrever em `content/` → `node scripts/cli.mjs sync-content` (o servidor executa ao subir) → conferir no navegador.
Ferramentas de curadoria: `scripts/videos.mjs` (YouTube: título, canal, duração, capítulos), `scripts/imagens.mjs`
(Wikimedia Commons: crédito e licença). Versículos citados são conferidos no texto da NVI antes de publicar.

## Plano diário (decidido em 15/11/2026)

- 4 seções: Conhecimento específico (Formação Executiva), Aviks News, Espiritualidade, Aviks Idiomas.
- Tempo por seção definido no primeiro acesso (Jonathas: 30 / 10 / 10 / 10 min).
- Concluiu → amanhã vem o próximo conteúdo. Não concluiu → o mesmo conteúdo se repete. Vale todos os dias.
- Formação Executiva: cada aula vira etapas (teoria em partes de até 12 min, vídeos, aplicação, caso, síntese);
  o dia junta as etapas que cabem no tempo da pessoa (`src/lib/data/formacao-dia.ts`).
- Conteúdo pronto é publicado direto (o usuário é o responsável editorial e aprovou essa regra).
- Meta: material até 31/12/2026 (47 dias a partir de 15/11).

## Formação Executiva — 14 cursos, 98 aulas

| Aula | Título | Situação | Vídeo |
|---|---|---|---|
| 01.1 | A evolução da área financeira nas empresas | Publicada | CFO Insights #02, 9:40–24:30 (capítulos oficiais) |
| 01.2 | O papel do CFO moderno | Publicada | Damodaran (NYU), *Corporate Finance: What is it?*, vídeo inteiro (17:41) |
| 01.3 | Visão de negócio para profissionais financeiros | Publicada | Sebrae, Business Model Canvas (6:45) |
| 01.4 | Maturidade da gestão financeira | Publicada | CFI, Internal Controls and Fraud Prevention (20:46). Vídeo de 5:48 descartado (nota 78) |
| 01.5 | Indicadores de desempenho da área financeira | Publicada | CFI, How Companies Set Financial Targets (17:57) |
| 01.6 | Construindo uma agenda estratégica | Publicada | IMD/Watkins (2:18) + Watkins com D. Lancefield, 13:18–27:00 (capítulos) |
| 01.7 | O perfil profissional do futuro executivo financeiro | Publicada | Fórum Econômico Mundial, What is the Future of Work? (7:59) |
| 02.1 | Fundamentos da contabilidade para gestores | Publicada | Damodaran, Financial Statements: Overview (12:39) |
| 02.2 | Balanço Patrimonial | Publicada | Damodaran, The Balance Sheet (14:05) |
| 02.3 | Demonstração do Resultado do Exercício | Publicada | Damodaran, The Income Statement (16:28) |
| 02.4 | Demonstração dos Fluxos de Caixa | Publicada | Damodaran, The Statement of Cash Flows (13:23) |
| 02.5 | Demonstrações complementares e integração contábil | Publicada | Damodaran, Accounting Inconsistencies (16:26) |
| 02.6 | Análise vertical e horizontal | Publicada | Damodaran, Financial Ratios (18:12) |
| 02.7 – 14.6 | (matriz do Projeto Pedagógico) | A produzir, em ordem, com visão de CFO (docs/objetivo-e-metodo.md) | — |

Pendências do Módulo 01: avaliação final do módulo com gabarito comentado (item 24 do Projeto Pedagógico).

Regras: teoria autoral completa; vídeo só com metadados conferidos; trecho sem minutagem confirmada (capítulos ou vídeo
inteiro ≤ 30 min) não é publicado; aula ≤ 45 min (o carregador recusa acima disso).

## Aviks News

- Numeração continua a partir do histórico informado: última edição anterior **nº 71** (Machado de Assis).
- Sequência das 7 áreas: História → Ciência → Negócios → Psicologia → Geografia → Tecnologia → Personalidades → (volta).
- Pool complementar "Por Dentro das Estruturas": inserções ocasionais (tipo `estruturas`), sem mudar a posição da sequência.

| Nº | Data | Área | Tema | Personalidade |
|---|---|---|---|---|
| 72 | 15/11/2026 | História e Civilizações | A Rota da Seda | Zhang Qian |
| 73 | 16/11/2026 | Ciência e Descobertas | Os relógios biológicos | Ronald Konopka |
| 74 | 17/11/2026 | Negócios, Economia e Dinheiro | Inflação | Milton Friedman |
| 75 | 18/11/2026 | Psicologia e Comportamento Humano | A aversão à perda | Daniel Kahneman |
| 76 | 19/11/2026 | Geografia, Natureza e Mundo | O Aquífero Guarani | Aziz Ab'Sáber |
| 77 | 20/11/2026 | Tecnologia e Futuro | Pix | Carlos Eduardo Brandt |
| 78 | 21/11/2026 | Grandes Personalidades e Cultura | Visconde de Mauá | Visconde de Mauá |
| 79 | 22/11/2026 | História e Civilizações | Revolução Industrial (anunciado na edição 78) | — |

Temas e personalidades bloqueados (já estudados): ver `docs/especificacoes/aviks-news.md`, seção 5, mais as linhas acima.

## Espiritualidade — Caderno de Formação Bíblica

- Um capítulo por estudo, na ordem. Provérbios 15 já estudado antes da plataforma.
- Sequência: Provérbios 16 → 31, depois Eclesiastes 1 → 12, depois Cânticos.
- Citações da NVI conferidas no texto da editora; poucos versículos por estudo (limites de citação da Biblica).

| Seq. | Capítulo | Título |
|---|---|---|
| 1 | Provérbios 16 | O coração planeja, o Senhor dirige |
| 2 | Provérbios 17 | A paz vale mais que a fartura |
| 3 | Provérbios 18 | A língua tem poder de vida e morte |
| 4 | Provérbios 19 | Muitos são os planos, mas prevalece o propósito do Senhor |
| 5 | Provérbios 20 | A lâmpada do Senhor sonda o coração |
| 6 | Provérbios 21 | A vitória vem do Senhor |
| 7 | Provérbios 22 | O bom nome vale mais que grandes riquezas |
| 8 | Provérbios 23 | As riquezas criam asas |
| 9 | Provérbios 24 | Com sabedoria se constrói uma casa |
| 10 | Provérbios 25 | A palavra certa no tempo certo |
| 11 | Provérbios 26 | Sem lenha, a fogueira se apaga |

Desde 15/11/2026 cada estudo tem: capítulo completo (Bíblia Livre, CC BY 4.0, content/biblia/blivre.json) → estudo → reflexão → oração final (seção 07).

## Aviks Idiomas — do básico/intermediário ao avançado (método em docs/objetivo-e-metodo.md)

Aulas reescritas no método novo em 15/11/2026 (substituem as 5 antigas):

- Aula de 30 min: escuta (diálogo em áudio + shadowing) → foco → blocos prontos → pronúncia → prática → missão de conversa por voz com IA (ChatGPT).
- Revisão espaçada: D+1, D+3, D+7, D+14, D+30.

| Ed. | Trilha | Tema | Foco | Revisar em |
|---|---|---|---|---|
| 1 | Entrevista | Tell Me About Yourself | presente simples; I work as / I'm responsible for / years of experience | 2, 4, 8, 15, 31 |
| 2 | Viagem | At the Airport | Can I / Could I / I'd like; perguntas do check-in | 3, 5, 9, 16, 32 |
| 3 | Entrevista | What Are You Working On? | presente simples × contínuo | 4, 6, 10, 17, 33 |
| 4 | Viagem | At the Hotel | Is there / Are there; reserva e problemas | 5, 7, 11, 18, 34 |
| 5 | Entrevista | Past Achievements | passado simples, irregulares, -ed | 6, 8, 12, 19, 35 |
| 6 | Viagem | At the Restaurant | I'll have / Could I get / check | 7, 9, 13, 20, 36 |
| 7 | Entrevista | Numbers and Results | milhões, %, increase by/to, from…to | 8, 10, 14, 21, 37 |
| 8 | Viagem | Asking for Directions | how do I get to; imperativo; pedir repetição | 9, 11, 15, 22, 38 |
