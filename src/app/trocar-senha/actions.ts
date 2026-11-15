"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { sql } from "@/lib/db";
import { hashPassword, PASSWORD_MIN_LENGTH, verifyPassword } from "@/lib/password";
import { destroyOtherSessions, getSessionUser } from "@/lib/session";

export type ChangePasswordState = { error?: string };

const schema = z
  .object({
    current: z.string().min(1, "Informe a senha atual."),
    next: z.string().min(PASSWORD_MIN_LENGTH, `A nova senha deve ter pelo menos ${PASSWORD_MIN_LENGTH} caracteres.`).max(200),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { message: "A confirmação não confere com a nova senha.", path: ["confirm"] })
  .refine((d) => d.next !== d.current, { message: "A nova senha deve ser diferente da atual.", path: ["next"] });

export async function changePassword(_: ChangePasswordState, formData: FormData): Promise<ChangePasswordState> {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const parsed = schema.safeParse({ current: formData.get("current"), next: formData.get("next"), confirm: formData.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const db = sql();
  const [row] = await db<{ password_hash: string }[]>`select password_hash from auth.users where id = ${user.userId}`;
  if (!row || !(await verifyPassword(row.password_hash, parsed.data.current))) return { error: "Senha atual incorreta." };

  const hash = await hashPassword(parsed.data.next);
  await db`
    update auth.users
    set password_hash = ${hash}, must_change_password = false, password_changed_at = now()
    where id = ${user.userId}`;
  await destroyOtherSessions(user.userId, user.sessionId);

  redirect("/dashboard");
}
