"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { sql } from "@/lib/db";
import { getDummyHash, verifyPassword } from "@/lib/password";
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
