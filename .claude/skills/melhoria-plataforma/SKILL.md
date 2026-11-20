---
name: melhoria-plataforma
description: Implementar melhorias e correções na plataforma Aviks (Next.js + PostgreSQL) gastando o mínimo de tokens sem perder qualidade — backlog, mapa do código, regras de busca, validação e publicação com um comando. Use sempre que for mexer em telas, regras, banco ou gamificação da plataforma (não para escrever aulas de inglês: use aula-ingles).
---

# Melhorias da plataforma — modo econômico

Objetivo: entregar o máximo de itens por janela de uso com a mesma qualidade. Cada token gasto em exploração,
re-leitura ou espera é um token a menos para entregar. Siga o roteiro abaixo; ele substitui a exploração do código.

## 1. Começo (sempre)
1. Leia **só** `docs/backlog-melhorias.md`. Ele é a fonte da lista e do status. Pedido novo do usuário → entra no
   arquivo **antes** de codar (o usuário já perdeu um plano que ficou só na conversa).
2. Escolha 1 a 3 itens relacionados (que mexem nos mesmos arquivos) e diga em uma linha qual vai fazer.
3. Pedido ambíguo com duas leituras que mudam o trabalho → pergunte uma vez, curto. Detalhe de UI → decida e siga.

## 2. Mapa do código (não explore: vá direto)
| Assunto | Arquivos |
|---|---|
| Painel do dia (6 seções, anel, cards) | `src/app/(app)/dashboard/page.tsx` |
| Rotina: catálogo, mínimos, sugestão | `src/lib/rotina.ts` · tela `src/app/(app)/plano/{page,plan-form,actions}.tsx` |
| Conteúdo do dia, sequência, conclusão, pontos/streak | `src/lib/data/plano.ts` (`getToday`, `resolveArea`, `ensureToday`, `getStudyStats`) · `completeToday` em `plano/actions.ts` |
| Aviks News (lista, edição, liberação) | `src/lib/data/news.ts` · `src/app/(app)/news/` · conteúdo `content/news/NNNN-slug.md` |
| Bíblia / Inglês (leitor e histórico) | `src/app/(app)/espiritualidade`, `idiomas` · `src/components/study-reader.tsx`, `study-history.tsx` · nivelamento `src/lib/ingles/` |
| Formação de CFO (trilha, aula, dia) | `src/lib/data/formacao.ts`, `formacao-dia.ts` · `src/app/(app)/formacao`, `cursos`, `trilha`, `aula` |
| Avaliações / certificados | `src/lib/data/avaliacoes.ts` · `src/app/(app)/avaliacoes`, `certificados` |
| Treinos / Leitura diária | `src/lib/data/treinos.ts`, `leitura.ts` · `src/lib/gamificacao/treinos.ts`, `leitura.ts` · telas `treinos`, `leitura` |
| Vicoins, estrelas, loja, Vicks | `src/lib/data/estrelas.ts` · `src/lib/gamificacao/catalogo.ts` (itens) · `src/components/avatar.tsx` (desenho SVG, ~1200 linhas: leia só o trecho) · `loja/`, `armario/`, `vicks-bubble.tsx` |
| Conquistas / presença | `src/lib/data/conquistas.ts`, `src/lib/gamificacao/conquistas.ts` · `conquistas/` |
| Menu e layout | `src/components/app-shell.tsx` · componentes base `src/components/ui.tsx` |
| Banco | `db/migrations/AAAAMMDDhhmmss_nome.sql` (aplicadas em ordem no deploy) · `src/lib/db.ts` (`withUser`) |
| Sincronizador de conteúdo | `scripts/conteudo.mjs` · CLI `scripts/cli.mjs` (`migrate`, `sync-content`, `create-user`…) |
| Decisões e especificações | `docs/DECISOES.md`, `docs/especificacoes/` (abra só se o item depender delas) |

## 3. Regras de leitura e busca (onde mais se desperdiça)
- **Nunca** use Grep/Glob na raiz do repositório: `content/` tem milhares de arquivos e a busca estoura o tempo (20 s).
  Sempre passe `path` (`src`, `src/lib/data`, um arquivo) e `head_limit`.
- Prefira Grep com `output_mode: "content"` para achar a linha e depois `Read` com `offset/limit` do trecho. Leia o
  arquivo inteiro só se for reescrevê-lo.
- Não releia arquivo depois de editar. Não abra arquivo "para conferir" o que já está na conversa.
- Chamadas independentes vão juntas na mesma mensagem (ler 3 arquivos = 1 rodada, não 3).
- Não use subagentes nem buscas de sessões antigas (`search_session_transcripts` estoura o tempo): o backlog e esta
  skill já dão o contexto.

## 4. Shell (Windows)
- Use **PowerShell**. O Bash deste ambiente falha com "fork: Permission denied".
- No PowerShell, `<` e aspas dentro de SQL quebram o comando: passe SQL por pipe/arquivo
  (`powershell -File scripts/sql-prod.ps1 "select …;"`).
- Filtre saídas longas: `| Select-Object -Last 5`, `Select-String`.
- Se os comandos falharem com `EPERM ... uv_spawn` ou argumentos trocados ("git.exe is not a git command"), chame pelo
  caminho completo: `& "C:\Program Files\Git\cmd\git.exe" …`, `node node_modules/typescript/bin/tsc`,
  `node node_modules/next/dist/bin/next build`, `& "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe" -File …`.
- Banco local: `DATABASE_URL` (com RLS, vê o que o aluno vê) e `MIGRATION_DATABASE_URL` (dono, vê tudo) em `.env.local`.

## 5. Convenções que evitam retrabalho
- Next.js 16: `params`/`searchParams` são `Promise` (`await`); tipos `PageProps<"/rota">`; ações em arquivo `"use server"`
  com `revalidatePath`. Dúvida de API → `node_modules/next/dist/docs/`, só o guia do assunto.
- Dados: sempre `withUser(userId, async (tx) => …)`; fragmentos SQL aninhados com `tx\`…\`` (postgres.js).
  Tabela nova = migration com RLS (`… using (user_id = auth.uid())`) e `grant` para `educacao_app` quando for função.
- Mudança de dados em produção = **migration**, nunca SQL manual. Migration idempotente quando der (`where not exists`).
- UI: mobile primeiro (toque `min-h-11`/`min-h-12`, 16 px de margem), tokens `navy-800`, `gold-500/600`, `ink-soft`,
  `line`, `surface`, `mist`, `wine`; ícones `lucide-react`. Visual rico e gamificado, com o Vicks (nunca avatar humano).
- Textos ao usuário em português claro, sem jargão técnico.

## 6. Validar (do mais barato ao mais caro; pare no que basta)
1. `npx tsc --noEmit -p .` + `npx eslint <arquivos alterados>` — sempre.
2. `npm run db:migrate` local — se criou migration. `node scripts/cli.mjs sync-content` — se mexeu em `content/` ou no sincronizador.
3. `npx next build 2>&1 | Select-String "rror|Failed"` — se mexeu em página/rota/layout.
4. Navegador interno — só se o usuário pedir ou se for ajuste visual fino; o painel costuma estar oculto e trava
   (perde minutos). Sem ele, diga com clareza que a tela não foi vista.

## 7. Publicar (um comando)
1. Atualize o status no `docs/backlog-melhorias.md` (✅) no mesmo commit.
2. `git add` só dos arquivos do item; commit em português, assunto curto + 2–4 linhas do que muda para o usuário,
   terminando com a linha `Co-Authored-By` indicada pelo sistema. **Escreva a mensagem num arquivo do scratchpad com a ferramenta
   Write (o `Out-File` do PowerShell 5.1 põe um caractere invisível no início do assunto) e use `git commit -F arquivo`**: no PowerShell 5.1, aspas duplas dentro de `-m` quebram o commit sem aviso claro.
3. `powershell -File scripts/publicar.ps1` → faz rebase no `servidor/main` (outras sessões publicam aulas lá), push,
   rebuild, e mostra migrations aplicadas, linha do sincronizador e `saude: 200`.
4. Conferência em produção, quando o item mexe em dados: `powershell -File scripts/sql-prod.ps1 "select …;"`.

## 8. Fechamento
Resposta final curta: o que mudou para o usuário (bullets), o que não foi visto/testado, e o próximo item do backlog
como pergunta. Sem repetir o plano nem listar arquivos além do essencial.
