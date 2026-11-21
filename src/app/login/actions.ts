"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { sql } from "@/lib/db";
import { getDummyHash, hashPassword, PASSWORD_MIN_LENGTH, verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

export type AuthFormState = { error?: string; email?: string };

const MAX_FAILURES = 8;
const WINDOW_MINUTES = 15;

const credentials = z.object({
  email: z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(254),
  password: z.string().min(1, "Informe sua senha.").max(200),
});

/** Só aceita caminhos internos como destino pós-login (evita open redirect). */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/dashboard";
}

export type SignUpState = { error?: string; name?: string; email?: string };

const SIGNUPS_PER_HOUR = 60;

const signUpData = z
  .object({
    name: z.string().trim().min(2, "Informe seu nome.").max(80),
    email: z.string().trim().toLowerCase().email("Informe um e-mail válido.").max(254),
    password: z.string().min(PASSWORD_MIN_LENGTH, `A senha precisa ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`).max(200),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "As duas senhas não são iguais.", path: ["confirm"] });

/** Cadastro aberto: a pessoa cria a própria conta com o e-mail dela e já entra (papel aluno). */
export async function signUp(_: SignUpState, formData: FormData): Promise<SignUpState> {
  const name = String(formData.get("name") ?? "").slice(0, 80);
  const typedEmail = String(formData.get("email") ?? "").slice(0, 254);
  // Campo escondido que só robô preenche.
  if (formData.get("site")) return { error: "Não foi possível criar a conta.", name, email: typedEmail };
  const parsed = signUpData.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message, name, email: typedEmail };
  const { email, password } = parsed.data;
  const db = sql();

  const [{ recent }] = await db<{ recent: number }[]>`
    select count(*)::int as recent from auth.users where created_at > now() - interval '1 hour'`;
  if (recent >= SIGNUPS_PER_HOUR) return { error: "Muitos cadastros agora. Tente de novo daqui a pouco.", name, email };

  const [exists] = await db`select 1 from auth.users where email = ${email}`;
  if (exists) return { error: "Este e-mail já tem conta. Use a aba Entrar com a sua senha.", name, email };

  const hash = await hashPassword(password);
  const [user] = await db<{ id: string }[]>`
    insert into auth.users (email, password_hash, must_change_password, raw_user_meta_data)
    values (${email}, ${hash}, false, ${db.json({ full_name: parsed.data.name })})
    on conflict (email) do nothing
    returning id`;
  if (!user) return { error: "Este e-mail já tem conta. Use a aba Entrar com a sua senha.", name, email };

  await db`insert into auth.login_attempts (email, succeeded) values (${email}, true)`;
  await db`update auth.users set last_login_at = now() where id = ${user.id}`;
  await createSession(user.id, (await headers()).get("user-agent"));
  redirect("/dashboard");
}

export async function signIn(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = credentials.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const typedEmail = String(formData.get("email") ?? "").slice(0, 254);
  if (!parsed.success) return { error: parsed.error.issues[0].message, email: typedEmail };
  const { email, password } = parsed.data;
  const db = sql();

  const [{ failures }] = await db<{ failures: number }[]>`
    select count(*)::int as failures from auth.login_attempts
    where email = ${email} and not succeeded and created_at > now() - make_interval(mins => ${WINDOW_MINUTES})`;
  if (failures >= MAX_FAILURES) {
    return { error: `Muitas tentativas sem sucesso. Aguarde ${WINDOW_MINUTES} minutos e tente novamente.`, email };
  }

  const [user] = await db<{ id: string; password_hash: string; disabled_at: Date | null; must_change_password: boolean }[]>`
    select id, password_hash, disabled_at, must_change_password from auth.users where email = ${email}`;
  const valid = await verifyPassword(user?.password_hash ?? (await getDummyHash()), password);
  const ok = Boolean(user && valid && !user.disabled_at);

  await db`insert into auth.login_attempts (email, succeeded) values (${email}, ${ok})`;
  if (!ok) return { error: "E-mail ou senha incorretos.", email };

  await db`update auth.users set last_login_at = now() where id = ${user!.id}`;
  await createSession(user!.id, (await headers()).get("user-agent"));

  redirect(user!.must_change_password ? "/trocar-senha" : safeNext(formData.get("next")));
}
