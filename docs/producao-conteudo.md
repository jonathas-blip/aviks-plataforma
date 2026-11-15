# Produção de conteúdo — registro de continuidade

Especificações oficiais (definidas pelo usuário) em `docs/especificacoes/`. Este arquivo registra **o estado da produção**:
o que já foi feito, a próxima peça de cada seção e as decisões editoriais. Atualize a cada lote.

Fluxo: escrever em `content/` → `node scripts/cli.mjs sync-content` (o servidor executa ao subir) → conferir no navegador.
Ferramentas de curadoria: `scripts/videos.mjs` (YouTube: título, canal, duração, capítulos), `scripts/imagens.mjs`
(Wikimedia Commons: crédito e licença). Versículos citados são conferidos no texto da NVI antes de publicar.

## Plano diário (decidido em 15/11/2026)

- 4 seções: Conhecimento específico (Formação Executiva), AVIKs News, Espiritualidade, AVIKs Idiomas.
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
| 01.3 – 14.6 | (matriz do Projeto Pedagógico) | A produzir, em ordem | — |

Regras: teoria autoral completa; vídeo só com metadados conferidos; trecho sem minutagem confirmada (capítulos ou vídeo
inteiro ≤ 30 min) não é publicado; aula ≤ 45 min (o carregador recusa acima disso).

## AVIKs News

- Numeração continua a partir do histórico informado: última edição anterior **nº 71** (Machado de Assis).
- Sequência das 7 áreas: História → Ciência → Negócios → Psicologia → Geografia → Tecnologia → Personalidades → (volta).
- Pool complementar "Por Dentro das Estruturas": inserções ocasionais (tipo `estruturas`), sem mudar a posição da sequência.

| Nº | Data | Área | Tema | Personalidade |
|---|---|---|---|---|
| 72 | 15/11/2026 | História e Civilizações | A Rota da Seda | Zhang Qian |
| 73 | 16/11/2026 | Ciência e Descobertas | Os relógios biológicos | Ronald Konopka |
| 74 | 17/11/2026 | Negócios, Economia e Dinheiro | Inflação (anunciado na edição 73) | — |

Temas e personalidades bloqueados (já estudados): ver `docs/especificacoes/aviks-news.md`, seção 5, mais as linhas acima.

## Espiritualidade — Caderno de Formação Bíblica

- Um capítulo por estudo, na ordem. Provérbios 15 já estudado antes da plataforma.
- Sequência: Provérbios 16 → 31, depois Eclesiastes 1 → 12, depois Cânticos.
- Citações da NVI conferidas no texto da editora; poucos versículos por estudo (limites de citação da Biblica).

| Seq. | Capítulo | Título |
|---|---|---|
| 1 | Provérbios 16 | O coração planeja, o Senhor dirige |
| 2 | Provérbios 17 | A paz vale mais que a fartura |

## AVIKs Idiomas — inglês intermediário

- Uma aula de ~5 min de leitura + prática interativa (montar, ouvir, escolher, falar) + conversa com IA (ChatGPT, modo voz).
- Revisão espaçada: D+1, D+3, D+7, D+14, D+30.

| Ed. | Tema | Expressões novas | Revisar em |
|---|---|---|---|
| 1 | What Have You Been Up To? | What have you been up to? · I've been + -ing · lately · things have been hectic · not much, just... · keep me posted | ed. 2 ✓, 4, 8, 15, 31 |
| 2 | Asking Follow-Up Questions | What made you (decide to)...? · How come...? · How so? · Tell me more about... · That makes sense | ed. 3, 5, 9, 16, 32 |
