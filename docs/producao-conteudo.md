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
| 02.5 – 14.6 | (matriz do Projeto Pedagógico) | A produzir, em ordem, com visão de CFO (docs/objetivo-e-metodo.md) | — |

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
| 77 | 20/11/2026 | Tecnologia e Futuro | Pix (anunciado na edição 76) | — |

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

Desde 15/11/2026 cada estudo tem: capítulo completo (Bíblia Livre, CC BY 4.0, content/biblia/blivre.json) → estudo → reflexão → oração final (seção 07).

## Aviks Idiomas — do básico/intermediário ao avançado (método em docs/objetivo-e-metodo.md)

PENDENTE: reescrever as aulas 1–5 no método novo (nível A2+/B1, trilhas Viagem e Entrevista, diálogo em áudio no campo "dialogo" do bloco pratica, shadowing e missão de conversa).

- Uma aula de ~5 min de leitura + prática interativa (montar, ouvir, escolher, falar) + conversa com IA (ChatGPT, modo voz).
- Revisão espaçada: D+1, D+3, D+7, D+14, D+30.

| Ed. | Tema | Expressões novas | Revisar em |
|---|---|---|---|
| 1 | What Have You Been Up To? | What have you been up to? · I've been + -ing · lately · things have been hectic · not much, just... · keep me posted | ed. 2 ✓, 4 ✓, 8, 15, 31 |
| 2 | Asking Follow-Up Questions | What made you (decide to)...? · How come...? · How so? · Tell me more about... · That makes sense | ed. 3 ✓, 5 ✓, 9, 16, 32 |
| 3 | The Thing Is... | The thing is... · To be honest · Actually · It depends on... · That's why... | ed. 4 ✓, 6, 10, 17, 33 |
| 4 | Talking About Plans | I'm planning to... · I'm + -ing (combinado) · I'm thinking about + -ing · I'm hoping to... · It's still up in the air · We'll see | ed. 5 ✓, 7, 11, 18, 34 |
| 5 | That Sounds Great! | That sounds + adj. · That sounds like + subst. · No way! · Good for you! · I bet... · That must be... | ed. 6, 8, 12, 19, 35 |
