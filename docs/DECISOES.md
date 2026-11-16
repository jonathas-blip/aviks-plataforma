# Decisões técnicas — Aviks

## Confirmadas com o responsável do produto (14/11/2026)

- **Hierarquia**: trilha "Formação Executiva" → 14 cursos extensos → módulos → aulas. Os tópicos da matriz curricular estão em `courses.curriculum_topics` e servem de base para propor os módulos de cada curso, que dependem de aprovação.
- **Cores**: `#10243A` (navy-900) no menu lateral e superfícies escuras; `#183653` (navy-800) como cor de marca, botões e cabeçalho do News.
- **Tempo de aplicação prática**: aceitar 3–7 min; o limite rígido é o total da aula (≤ 45 min).
- **Sistema independente** (decisão de 15/11/2026): repositório, código, banco, backup, arquivos e nomes próprios, sem dependência nem menção a outros sistemas. Roda numa VPS compartilhada, com PostgreSQL e backup só seus (`deploy/docker-compose.yml`). Substituiu o plano inicial com Supabase e, depois, o de infraestrutura compartilhada.
- **Banco**: PostgreSQL 16 em contêiner próprio, banco `educacao`, papéis `educacao_owner` e `educacao_app`. Backup diário próprio e cópia externa criptografada opcional.
- **Acesso**: sem cadastro aberto. O admin cria as contas (CLI hoje, painel na etapa de administração) e a troca de senha é obrigatória no primeiro acesso.
- **Endereço**: `educacao.aviks.com.br`, um subdomínio (origem própria no navegador, cookies isolados), e não um caminho `/educacao`. É de uso restrito: não é linkado em lugar nenhum e há bloqueio de indexação (robots.txt, meta robots, X-Robots-Tag). Na VPS, a entrada HTTPS é um proxy já existente, que recebe uma regra de encaminhamento (ver docs/publicacao.md, 3a).
- **Stack**: Next.js + PostgreSQL com autenticação própria.

## Regras de negócio no banco (não só na interface)

| Regra | Onde |
|---|---|
| Fluxo editorial rascunho → em_revisao → aprovado → publicado (Formação) | trigger `check_content_status_transition` |
| Fluxo rascunho → em_revisao → aprovado → agendado → publicado (News) | trigger `news_check_editorial_flow` |
| Aula publicada ≤ 45 min (vídeo arredondado para cima + teoria + prática + revisão) | `check_lesson_publishable`, revalidado ao alterar trechos |
| Trecho de vídeo ≤ 30 min e dentro da duração do original | constraint `segments_max_30_minutes`, trigger `check_segment_within_resource` |
| Aula só publica com vídeos "verificados" e trechos validados | `check_lesson_publishable` |
| Vídeo "verificado" exige metadados, rubrica completa e ausência de falha grave | constraint `lesson_resources_verified_requirements` |
| Nota ponderada da rubrica (25/25/20/15/10/5) | coluna gerada `quality_score` |
| Edição do News só é aprovada com número, área, data, as 7 seções, fontes e capa com crédito e licença | `news_check_editorial_flow` |
| Numeração contínua: lacuna exige justificativa (`numbering_note`) | `news_check_editorial_flow` |
| Edição agendada aparece sozinha quando `publish_at` chega (sem job/cron) | RLS de `news_editions` |
| Trilha fica visível ao aluno quando publicada **ou** quando tem ao menos um curso publicado | `track_is_visible` (migration 20261115000100) |
| Aluno não lê gabarito (`is_correct`) nem grava a própria nota | privilégio por coluna + RLS |

## Segurança

- Autenticação própria: argon2id, sessão opaca em cookie httpOnly/SameSite=Lax/Secure; o banco guarda só o SHA-256 do token. Máximo de 8 falhas por e-mail a cada 15 min. Troca de senha encerra as outras sessões.
- A aplicação conecta como `educacao_app` (NOBYPASSRLS). Cada operação roda em `withUser`, que define `app.user_id` na transação; `auth.uid()` lê esse valor nas políticas. Sem usuário, nenhuma política libera dados pessoais.
- O schema `auth` não tem RLS: só o servidor acessa o banco (o navegador nunca fala com ele).
- Funções de permissão (`is_staff`, `is_admin`, `*_is_visible`) são `security definer` para evitar recursão de RLS.
- `grant_role_by_email` não é executável pelo papel da aplicação; use a CLI (dono do banco).
- Logout só por POST. Destino pós-login aceita apenas caminhos internos (sem open redirect).
- LGPD: o perfil guarda só nome, cargo opcional e o vínculo com o usuário de autenticação.

## Visibilidade da equipe

A RLS permite que admin/editor leiam rascunhos. Nas telas de aprendizagem (dashboard, News, biblioteca), as consultas filtram explicitamente o conteúdo publicado, para a equipe ver exatamente o que o aluno vê. A tela "Minha Trilha" mostra para a equipe todos os cursos, com o status editorial.

## Pendências conhecidas

- **Numeração do News**: o manual indica 068 como último número conhecido. O banco não cria nenhuma sequência; o número é definido na edição e confirmado contra o histórico antes da aprovação.
- Recuperação de senha por e-mail ainda não existe; hoje o admin gera nova senha provisória pela CLI (`reset-password`). Quando houver envio de e-mail, entra o fluxo "esqueci minha senha".
- Arquivos enviados ficam no volume `educacao_storage` e são servidos por `/arquivos/...` só para usuários logados. Entram no backup diário (`arquivos.tar.gz`).
- Telas de leitura de aula e de edição do News: etapas 3 a 5. Hoje o botão "Continuar aprendendo" leva à trilha e "Ler edição" leva ao arquivo do News.
- Painel administrativo: hoje só exibe indicadores. CRUD e fluxo de aprovação pela interface ficam na etapa de administração.
- Avaliações: telas de resolução e resultado prontas. A nota é calculada no banco (`submit_assessment`, security definer); o aluno não lê `is_correct` nem o comentário, e o gabarito comentado (`assessment_key`) só aparece depois do primeiro envio. Refazer é livre; vale a melhor nota. Certificados: só o schema (P1).
- O teste do banco usa PGlite, executando como `educacao_app`. O Dockerfile foi escrito e o build standalone passa localmente, mas a primeira construção da imagem acontece no servidor: acompanhe os logs.
- Estrelas e lojinha (16/11/2026, pedido do usuário): cada dia recebe uma estrela pelo número de seções concluídas — 4 ouro (10 moedas), 3 prata (6), 2 bronze (3), 1 azul de consideração (1). O saldo é derivado de `study_assignments` (`star_balance()`), menos as compras em `avatar_purchases`. Avatar homem/mulher em SVG (`src/components/avatar.tsx`) com cabeça, roupa, acessório e cenário. Catálogo em `src/lib/gamificacao/catalogo.ts`, por lotes temáticos (primeiro: Natal 2026). O preço vem sempre do catálogo no servidor; compras não podem ser apagadas pelo aluno.
- Vicks (16/11/2026): o avatar é o Vicks, um ser de geleia criado para a Aviks (desenho vetorial em `src/components/avatar.tsx`). Escolhas grátis: menino/menina, 8 penteados, 8 cores de corpo e 6 de cabelo. Roupas são recortadas no próprio corpo (clipPath) e ficam abaixo do rosto; chapéus se ajustam ao volume de cada penteado (`HAT`). Os avatares ilustrados anteriores foram removidos a pedido do usuário.
