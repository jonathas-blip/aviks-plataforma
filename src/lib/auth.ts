import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { withUser } from "@/lib/db";
import { getSessionUser } from "@/lib/session";

export type Role = "admin" | "editor" | "aluno";

export type SessionContext = {
  userId: string;
  sessionId: string;
  email: string;
  fullName: string | null;
  jobTitle: string | null;
  roles: Role[];
  isStaff: boolean;
  isAdmin: boolean;
};

/**
 * Usuário autenticado + perfil + papéis. Memorizado por requisição.
 * Sem sessão → /login. Senha provisória → /trocar-senha.
 */
export const getSessionContext = cache(async (): Promise<SessionContext> => {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.mustChangePassword) redirect("/trocar-senha");

  const { profile, roles } = await withUser(user.userId, async (tx) => {
    const [profile] = await tx<{ full_name: string | null; job_title: string | null }[]>`
      select full_name, job_title from public.profiles where id = ${user.userId}`;
    const roleRows = await tx<{ role_id: Role }[]>`select role_id from public.user_roles where user_id = ${user.userId}`;
    return { profile, roles: roleRows.map((r) => r.role_id) };
  });

  return {
    userId: user.userId,
    sessionId: user.sessionId,
    email: user.email,
    fullName: profile?.full_name ?? null,
    jobTitle: profile?.job_title ?? null,
    roles,
    isStaff: roles.includes("admin") || roles.includes("editor"),
    isAdmin: roles.includes("admin"),
  };
});

export async function requireStaff() {
  const ctx = await getSessionContext();
  if (!ctx.isStaff) redirect("/dashboard");
  return ctx;
}

/** Painel do administrador: só o papel admin (editores e alunos não veem). */
export async function requireAdmin() {
  const ctx = await getSessionContext();
  if (!ctx.isAdmin) redirect("/dashboard");
  return ctx;
}

export function firstName(ctx: Pick<SessionContext, "fullName" | "email">) {
  const base = ctx.fullName?.trim() || ctx.email.split("@")[0];
  return base.split(/\s+/)[0];
}
