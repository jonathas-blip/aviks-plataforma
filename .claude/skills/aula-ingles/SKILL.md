---
name: aula-ingles
description: Produzir aulas do curso Aviks English (content/idiomas) com qualidade e economia de tokens — formato enxuto, partes fixas geradas pelo sincronizador, fluxo de lotes e publicação. Use sempre que for escrever, revisar ou publicar aulas de inglês.
---

# Aulas do Aviks English — formato enxuto

Plano do curso: `docs/curso-ingles.md` (só consulte se precisar decidir temas). Progresso por nível: `docs/ingles/nivel-N.md`.
**Não leia aulas inteiras como exemplo** — este arquivo já traz o formato. No máximo, leia o frontmatter e o `lembrete` das 3 aulas anteriores (`grep -h "^lembrete\|^titulo" content/idiomas/1040-*.md …`).

## O que o sincronizador gera sozinho (NÃO escreva)
- O bloco `:::destaque Como estudar…` (pelo campo `tipo`).
- A seção `## Revisão espaçada` das aulas `tipo: aula` (pelos `lembrete` das aulas D-1, D-3, D-7, D-14, D-30 do mesmo nível).

## Arquivo `content/idiomas/NNNN-slug.md`

```
---
sequencia: 1043            # nível × 1000 + aula
slug: a1-at-the-cafe       # prefixo do nível: a1- a2- b1- b1p- b2- b2p- c1-
rotulo: Nível 1 (A1) · Unidade 7 · Aula 43
tipo: aula                 # aula | revisao | desafio | prova
titulo: At the Café
subtitulo: Uma linha que vende a aula (o que a pessoa vai conseguir fazer)
lembrete: *Can I have a coffee, please? · How much is it?*   # 1 linha, frases-chave em itálico
capa: img:cafe-viena       # chave existente em content/imagens.json
leitura: 25                # A1–A2: 25 · B1+: 30
---
## Por que aprender isto
(2–3 frases: situação real e por que importa)

## Foco da aula
(explicação objetiva + exemplos com tradução; tabela quando ajudar)

## Blocos prontos
- **Frase pronta em inglês.** — tradução   (6 itens)

## Pronúncia
- **palavra** — "pronúncia aproximada" (+ dica curta)   (3–4 itens)

## Fluência: <título>
**Desafio do dia:** (tempo do nível; roteiro em passos)

## Resumo para fixação

:::resumo O essencial de hoje
- 4 linhas
:::

```json pratica
{ "trilha": "Nível 1",
  "dialogo": [ { "quem": "Nome", "en": "…", "pt": "…" } ],
  "exercicios": [
    { "tipo": "escolher", "pergunta": "…", "opcoes": ["…","…","…"], "correta": 0, "explicacao": "opcional" },
    { "tipo": "montar", "pt": "…", "en": "frase SEM pontuação", "extras": ["2 distratores"] },
    { "tipo": "ouvir", "en": "…", "pt": "…" },
    { "tipo": "falar", "en": "…", "pt": "…" } ],
  "conversa": "Roteiro em inglês para a IA: papel, nível, o que me fazer usar, 'Tip: you could say ...', feedback final em português." }
```
````

### Tamanhos (qualidade sem sobra)
| Nível | Diálogo | Exercícios | Fluência | Explicações |
|---|---|---|---|---|
| A1–A2 | 7–8 falas | 6–7 | 30 s–2 min | em português |
| B1–B1+ | 8–10 falas | 7 | 2–4 min | português + inglês |
| B2–C1 | 10–14 falas | 7–8 | 3–6 min | majoritariamente inglês |

- `revisao`: sem "Foco/Blocos/Pronúncia"; use "Revisão rápida" (1 linha por aula da unidade), "Autoavaliação" (5 itens), "Fluência", "Resumo"; 8 exercícios (1 por aula + ouvir/montar/falar).
- `desafio`: "Leitura" (texto curto em inglês + 3–4 perguntas com respostas), "Desafio de N minutos" (roteiro), "Resumo"; 6 exercícios.
- `prova` (aula 91): leitura + escuta + uso da língua nos exercícios (10–12); na `conversa`, tarefas de escrita e fala com rubrica e nota 0–100, aprovação 70.

### Qualidade (não negociável)
Inglês 100% correto e natural (americano, nota britânica quando útil); toda frase em inglês com tradução; contextos de adultos brasileiros (trabalho, viagem, família, fé quando natural); progressão do nível; `montar` sem pontuação; uma `correta` válida; nada de fatos inventados.

## Limite de uso: no máximo 50% de cada janela (regra do usuário)

Vale para **toda produção de conteúdo**, não só inglês: continuação do Curso de Formação de CFO (subtarefa exclusiva,
profundidade de pós-graduação), Provérbios desde o cap. 1, curso de vendas para estética (com vídeos de apoio curados), novos cursos iniciais e vídeos de impulso são submódulos desta mesma tarefa. As produções rodam **juntas** (até 5 sessões: CFO, inglês, vendas para estética, Provérbios, vídeos de impulso), dividindo a mesma cota; a fila e o ponto de parada de cada conteúdo ficam em `docs/backlog-melhorias.md` (seção Produção de conteúdo).
**Economia de tokens é obrigatória em toda sessão de produção**: siga também as seções 3 e 4 da skill
`.claude/skills/melhoria-plataforma/SKILL.md` (busca sempre com `path`, nunca na raiz; não reler; PowerShell; chamadas
em paralelo) e publique com `powershell -File scripts/publicar.ps1`. Para conteúdos que não são inglês, use o mesmo
fluxo de lotes deste arquivo: formato enxuto, não ler peças inteiras como exemplo (só frontmatter das anteriores),
produzir por unidade/lote, publicar a cada lote e registrar o ponto de parada.
O plano é **Pro**. A produção de aulas usa no máximo **50% da janela de 5 horas**; os outros 50% ficam para o resto do app.
- **Antes de cada unidade**, consulte `mcp__ccd_session_mgmt__get_usage` (carregue com ToolSearch se preciso). Se o "5-hour limit" estiver em **50% ou mais** (ou o semanal em 85% ou mais), **pare**: publique o que estiver pronto, registre em `docs/ingles/nivel-N.md` onde parou e encerre o turno com uma linha dizendo "Pausado em 50% — retomar na próxima janela".
- As produções rodam **simultâneas** (no máximo 5 sessões, uma por conteúdo) e dividem a cota: o teto de 50% é do
  total da conta, então todas param juntas quando ele chega. Por isso cada sessão faz **lotes pequenos** (unidade de
  inglês = 7 aulas; CFO/vendas/Provérbios = 2 aulas por lote) e consulta o uso antes de cada lote, para nenhuma ficar
  com o lote pela metade quando a cota acabar.
- Na próxima janela de uso (quando o usuário abrir uma nova conversa), retome do ponto registrado.

## Fluxo econômico (por sessão)
1. Escreva **uma unidade (7 aulas) por vez**, com um `Write` por arquivo, todos na mesma mensagem. Não releia o que escreveu.
2. Valide com `node scripts/cli.mjs sync-content 2>&1 | tail -1` (só a última linha).
3. **A cada 2 unidades**: atualize `docs/ingles/nivel-N.md` (1 linha por unidade), faça commit e publique:
   - `git add content/idiomas docs/ingles && git commit -q -m "…" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`
   - `GIT_SSH_COMMAND="ssh -i ~/.ssh/aviks_ed25519 -o BatchMode=yes" git fetch -q servidor && git rebase -q servidor/main && git push -q servidor HEAD:main`
   - `ssh -i ~/.ssh/aviks_ed25519 -o BatchMode=yes root@187.77.58.31 "flock /tmp/aviks-deploy.lock sh -c 'cd /opt/educacao && git pull -q --ff-only && docker compose -f deploy/docker-compose.yml -f deploy/docker-compose.local.yml --env-file deploy/.env up -d --build app >/dev/null 2>&1; sleep 30; docker logs educacao-app 2>&1 | grep sincronizado | tail -1'"`
4. Comandos sempre silenciosos (`-q`, `tail -1`); nada de imprimir arquivos inteiros.
5. Capas: reutilize chaves existentes (`node -e 'console.log(Object.keys(require("./content/imagens.json")).join(" "))'`); só busque imagem nova se nenhuma servir.
