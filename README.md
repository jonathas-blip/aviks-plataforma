# Aviks — Educação Financeira Estratégica

Plataforma com dois produtos integrados:

- **Formação Executiva**: trilha com 14 cursos (curso → módulos → aulas), vídeos com curadoria auditável e trechos de até 30 min, aulas de 30 a 45 min e progresso individual.
- **Aviks News**: jornal diário de conhecimento com identidade editorial própria e fluxo rascunho → revisão → aprovação → agendamento → publicação.

Sistema independente, com infraestrutura própria. Endereço de uso restrito (não indexado): `educacao.aviks.com.br`. Publicação: [docs/publicacao.md](docs/publicacao.md).

## Stack

| Camada | Tecnologia |
|---|---|
| Aplicação | Next.js 16 (App Router, Cache Components, `output: standalone`) · React 19 · TypeScript · Tailwind CSS 4 |
| Banco | PostgreSQL 16 com Row-Level Security em todas as tabelas de negócio · driver `postgres` |
| Autenticação | Própria: senha com argon2id, sessão opaca em cookie httpOnly (hash SHA-256 no banco), limite de tentativas |
| Infra | Docker Compose: aplicação, PostgreSQL, backup diário, cópia externa criptografada (opcional) e Caddy (opcional) |

> No Next.js 16, `middleware.ts` passou a se chamar `proxy.ts`, e Cache Components vem ligado: dados por requisição ficam dentro de `<Suspense>`.

## Desenvolvimento (Windows)

Pré-requisitos: Node.js 22+ e PostgreSQL 16 instalado localmente.

```powershell
npm install
# senha do superusuário "postgres" local em .secrets\postgres-superuser.txt (pasta ignorada pelo git)
# cria os papéis, o banco educacao_dev e o .env.local, e aplica as migrations
powershell -ExecutionPolicy Bypass -File scripts\setup-db.ps1
# cria o seu usuário administrador (a senha provisória aparece na tela)
npm run cli -- create-user voce@email.com "Seu Nome" admin
npm run dev
```

O arquivo de senha também pode ser indicado com `-SuperuserPasswordFile <caminho>`.

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento (http://localhost:3000) |
| `npm run build` | Build de produção |
| `npm run typecheck` · `npm run lint` | Tipos e lint |
| `npm run test:db` | Aplica as migrations num PostgreSQL embutido (PGlite) e testa RLS e regras de negócio com o papel da aplicação |
| `npm run db:migrate` | Aplica migrations pendentes |
| `npm run cli -- create-user <email> "<Nome>" [aluno\|editor\|admin]` | Cria usuário com senha provisória |
| `npm run cli -- grant-role <email> <papel>` | Concede papel |
| `npm run cli -- reset-password <email>` | Nova senha provisória e encerra as sessões |

## Estrutura

```
db/migrations/         Schema, auth própria, regras de negócio (triggers) e RLS — fonte da verdade da segurança
scripts/cli.mjs        Migrations e administração de usuários (roda como dono do banco)
scripts/setup-db.ps1   Banco local de desenvolvimento
scripts/test-db.mjs    Testes do banco
deploy/                Dockerfile, docker-compose, init do PostgreSQL, backup, cópia externa e Caddyfile
src/proxy.ts           Redireciona visitantes sem cookie de sessão
src/lib/db.ts          Pool de conexões e withUser (transação com app.user_id para a RLS)
src/lib/session.ts     Sessões (criação, validação deslizante, encerramento)
src/lib/auth.ts        Contexto do usuário, papéis e guardas
src/lib/data/          Consultas da Formação e do News
src/app/login          Entrar · src/app/trocar-senha  Senha provisória → senha pessoal
src/app/(app)/         Área autenticada
docs/                  Decisões técnicas e guia de publicação
```

## Papéis

Papéis do banco: `educacao_owner` (dono; migrations e CLI) e `educacao_app` (aplicação; NOBYPASSRLS).

Papéis da plataforma:

- **admin**: tudo, inclusive conceder papéis e emitir certificados.
- **editor**: cria e revisa conteúdos da formação e do News.
- **aluno**: papel padrão; lê apenas conteúdo publicado e o próprio progresso.

Não há cadastro aberto: as contas são criadas pelo administrador, com troca de senha obrigatória no primeiro acesso.
