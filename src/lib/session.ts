import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHash, randomBytes } from "node:crypto";
import { sql } from "@/lib/db";

/**
 * Sessões opacas no banco (segredo só no cookie httpOnly,
 * banco guarda apenas o hash). Expiração deslizante de 30 dias.
 */
export const SESSION_COOKIE = "educacao_session";
const SESSION_DAYS = 30;
const TOUCH_AFTER_MS = 24 * 60 * 60 * 1000;

const hashToken = (token: string) => createHash("sha256").update(token).digest();

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === "true" || process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}

export type SessionUser = {
  sessionId: string;
  userId: string;
  email: string;
  mustChangePassword: boolean;
};

export async function createSession(userId: string, userAgent: string | null) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  await sql()`
    insert into auth.sessions (user_id, token_hash, expires_at, user_agent)
    values (${userId}, ${hashToken(token)}, ${expires}, ${userAgent?.slice(0, 300) ?? null})`;
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(expires));
}

/** Usuário da sessão atual (ou null). Memorizado por requisição. */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;

  const [row] = await sql()<
    { session_id: string; user_id: string; email: string; must_change_password: boolean; last_seen_at: Date }[]
  >`
    select s.id as session_id, u.id as user_id, u.email, u.must_change_password, s.last_seen_at
    from auth.sessions s
    join auth.users u on u.id = s.user_id
    where s.token_hash = ${hashToken(token)}
      and s.expires_at > now()
      and u.disabled_at is null`;
  if (!row) return null;

  // Renova a validade no máximo uma vez por dia (o cookie é renovado no próximo login/troca de senha).
  if (Date.now() - row.last_seen_at.getTime() > TOUCH_AFTER_MS) {
    await sql()`
      update auth.sessions
      set last_seen_at = now(), expires_at = now() + make_interval(days => ${SESSION_DAYS})
      where id = ${row.session_id}`;
  }

  return { sessionId: row.session_id, userId: row.user_id, email: row.email, mustChangePassword: row.must_change_password };
});

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await sql()`delete from auth.sessions where token_hash = ${hashToken(token)}`;
  store.delete(SESSION_COOKIE);
}

/** Encerra as outras sessões do usuário (usado após troca de senha). */
export async function destroyOtherSessions(userId: string, keepSessionId: string) {
  await sql()`delete from auth.sessions where user_id = ${userId} and id <> ${keepSessionId}`;
}
