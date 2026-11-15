# Publicação da plataforma AVIKs

A plataforma é um sistema independente, com infraestrutura própria em Docker:

```
                         ┌──────────────────── servidor (Docker) ────────────────────┐
 educacao.aviks.com.br ─▶│ proxy HTTPS ──(rede educacao_borda)──▶ educacao-app:3000  │
                         │                                            │               │
                         │                     (rede interna) ◀───────┘               │
                         │ educacao-postgres (banco "educacao", sem porta exposta)    │
                         │ educacao-backup   (03:00: banco + arquivos, 14 dias)       │
                         │ educacao-offsite  (opcional: cópia criptografada S3/R2/B2) │
                         └────────────────────────────────────────────────────────────┘
```

- O banco só é acessível pela rede interna. Nenhum outro sistema do servidor o enxerga.
- O proxy HTTPS alcança só a aplicação, pela rede `educacao_borda`.
- Uso restrito: o endereço não é divulgado. `robots.txt`, a meta tag `robots` e o cabeçalho `X-Robots-Tag` impedem a indexação por buscadores.

## 1. Preparar

```bash
git clone <URL-DESTE-REPOSITORIO> /opt/educacao && cd /opt/educacao
cp deploy/.env.example deploy/.env && nano deploy/.env
```

Preencha `DOMINIO=educacao.aviks.com.br` e gere as senhas com
`openssl rand -base64 48 | tr -d '/+=' | cut -c1-40`.

> Guarde uma cópia do `deploy/.env` fora do servidor (gerenciador de senhas).

## 2. Subir

```bash
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
docker compose -f deploy/docker-compose.yml logs -f app
```

Na primeira subida, o PostgreSQL cria os papéis e o banco (`deploy/postgres-init`). Depois a aplicação aplica as
migrations e sobe.

## 3. HTTPS

O DNS do endereço precisa apontar para o servidor.

### a) O servidor já tem um proxy HTTPS nas portas 80/443 (caso atual da VPS)

O proxy existente precisa:

1. **compartilhar uma rede com a aplicação**. Há duas formas:
   - o proxy entra na rede `educacao_borda` (no compose dele: `networks: [..., educacao_borda]`, com
     `educacao_borda: {external: true}`); ou
   - a aplicação entra numa rede que o proxy já usa. Para isso crie, só no servidor, o arquivo
     `deploy/docker-compose.local.yml` (ignorado pelo git):

     ```yaml
     networks:
       borda:
         name: <rede-do-proxy>
         external: true
     ```

     e acrescente `-f deploy/docker-compose.local.yml` aos comandos `docker compose`.

2. **encaminhar o endereço**. No `Caddyfile` do proxy, *acima* de qualquer bloco curinga (`https://` ou `*.dominio`):

   ```
   educacao.aviks.com.br {
   	encode zstd gzip
   	header {
   		Strict-Transport-Security "max-age=31536000; includeSubDomains"
   		-Server
   	}
   	reverse_proxy educacao-app:3000
   }
   ```

   O Caddy prioriza o endereço exato sobre o curinga e emite o certificado no primeiro acesso.

Ordem: suba esta plataforma primeiro (ela cria a rede `educacao_borda`) e só depois recarregue o proxy.

### b) Servidor sem outro proxy

Use o proxy próprio da plataforma (Caddy com Let's Encrypt):

```bash
docker compose -f deploy/docker-compose.yml --env-file deploy/.env --profile proxy up -d --build
```

## 4. Criar o administrador

```bash
docker compose -f deploy/docker-compose.yml exec app node scripts/cli.mjs create-user voce@email.com "Seu Nome" admin
```

A senha provisória aparece na tela, e a troca é obrigatória no primeiro acesso. Outros comandos:

```bash
docker compose -f deploy/docker-compose.yml exec app node scripts/cli.mjs create-user aluno@email.com "Nome do Aluno"
docker compose -f deploy/docker-compose.yml exec app node scripts/cli.mjs grant-role pessoa@email.com editor
docker compose -f deploy/docker-compose.yml exec app node scripts/cli.mjs reset-password pessoa@email.com
```

## 5. Atualizar

```bash
cd /opt/educacao && git pull
docker compose -f deploy/docker-compose.yml --env-file deploy/.env up -d --build
```

## 6. Backup

- **Local**: todo dia às 03:00, `educacao-backup` gera o dump do banco, os papéis e um `.tar.gz` dos arquivos
  enviados, no volume `educacao_backups`. Mantém `BACKUP_KEEP_DAYS` dias.
- **Fora do servidor (recomendado)**: preencha as variáveis `OFFSITE_*` e `BACKUP_PASSPHRASE` e suba com
  `--profile offsite`. Às 04:00 os backups são enviados criptografados (rclone crypt) para o bucket.

Restaurar o banco:

```bash
docker compose -f deploy/docker-compose.yml exec -T postgres pg_restore -U postgres -d educacao --clean < educacao.dump
```

Teste uma restauração pelo menos uma vez antes de colocar alunos.
