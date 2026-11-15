#!/usr/bin/env node
// CLI administrativa da AVIKs Formação. Usa MIGRATION_DATABASE_URL (dono do banco).
//
//   node scripts/cli.mjs migrate                                 aplica as migrations pendentes (db/migrations)
//   node scripts/cli.mjs create-user <email> "<Nome>" [papel]     cria usuário com senha provisória (papel: aluno|editor|admin)
//   node scripts/cli.mjs grant-role <email> <papel>               concede papel a um usuário existente
//   node scripts/cli.mjs reset-password <email>                   gera nova senha provisória e encerra as sessões
//   node scripts/cli.mjs sync-content                            carrega content/ (News, Bíblia, Inglês) no banco
//
// Em desenvolvimento lê .env.local; no servidor as variáveis vêm do docker compose.
import postgres from "postgres";
import argon2 from "argon2";
import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { syncContent } from "./conteudo.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const envFile = join(root, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) {
  console.error("MIGRATION_DATABASE_URL não definida.");
  process.exit(1);
}
const sql = postgres(url, { max: 1, onnotice: () => {} });
const ROLES = ["aluno", "editor", "admin"];

/** Senha provisória legível: 4 blocos de 4 caracteres sem ambiguidades (ex.: kq7m-3xwp-…). */
function provisionalPassword() {
  const alphabet = "abcdefghjkmnpqrstuvwxyz23456789";
  const bytes = randomBytes(16);
  const chars = [...bytes].map((b) => alphabet[b % alphabet.length]).join("");
  return chars.match(/.{4}/g).join("-");
}

async function migrate() {
  const dir = join(root, "db", "migrations");
  await sql`create table if not exists public.schema_migrations (
    name text primary key, applied_at timestamptz not null default now())`;
  const applied = new Set((await sql`select name from public.schema_migrations`).map((r) => r.name));
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  let count = 0;
  for (const file of files) {
    if (applied.has(file)) continue;
    const body = readFileSync(join(dir, file), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`insert into public.schema_migrations (name) values (${file})`;
    });
    console.log(`  aplicada: ${file}`);
    count++;
  }
  console.log(count ? `${count} migration(s) aplicada(s).` : "Banco já está atualizado.");
}

async function createUser(email, name, role = "aluno") {
  if (!email || !name) throw new Error('Uso: create-user <email> "<Nome>" [aluno|editor|admin]');
  if (!ROLES.includes(role)) throw new Error(`Papel inválido: ${role}`);
  const normalized = email.trim().toLowerCase();
  const password = provisionalPassword();
  const hash = await argon2.hash(password, { type: argon2.argon2id });
  await sql.begin(async (tx) => {
    const [user] = await tx`
      insert into auth.users (email, password_hash, must_change_password, raw_user_meta_data)
      values (${normalized}, ${hash}, true, ${tx.json({ full_name: name })})
      returning id`;
    if (role !== "aluno") await tx`insert into public.user_roles (user_id, role_id) values (${user.id}, ${role})`;
  });
  console.log(`Usuário criado: ${normalized} (${role})`);
  console.log(`Senha provisória: ${password}`);
  console.log("No primeiro acesso a pessoa define a própria senha.");
}

async function grantRole(email, role) {
  if (!ROLES.includes(role)) throw new Error(`Papel inválido: ${role}`);
  await sql`select public.grant_role_by_email(${email.trim().toLowerCase()}, ${role})`;
  console.log(`Papel "${role}" concedido a ${email}.`);
}

async function resetPassword(email) {
  const password = provisionalPassword();
  const hash = await argon2.hash(password, { type: argon2.argon2id });
  const rows = await sql`
    update auth.users set password_hash = ${hash}, must_change_password = true
    where email = ${email.trim().toLowerCase()} returning id`;
  if (!rows.length) throw new Error(`Usuário ${email} não encontrado.`);
  await sql`delete from auth.sessions where user_id = ${rows[0].id}`;
  console.log(`Nova senha provisória de ${email}: ${password}`);
}

const [command, ...args] = process.argv.slice(2);
try {
  if (command === "migrate") await migrate();
  else if (command === "create-user") await createUser(...args);
  else if (command === "grant-role") await grantRole(...args);
  else if (command === "reset-password") await resetPassword(...args);
  else if (command === "sync-content") await syncContent(sql, root);
  else {
    console.log("Comandos: migrate | create-user <email> \"<Nome>\" [papel] | grant-role <email> <papel> | reset-password <email>");
    process.exitCode = command ? 1 : 0;
  }
} catch (e) {
  console.error(`Erro: ${e.message}`);
  process.exitCode = 1;
} finally {
  await sql.end();
}
