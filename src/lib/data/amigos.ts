import { withUser } from "@/lib/db";
import { DEFAULT_LOOK, type AvatarLook } from "@/lib/gamificacao/catalogo";

export type FriendRow = {
  friendship_id: number;
  kind: "amigo" | "recebido" | "enviado";
  friend_id: string;
  full_name: string;
  vicks_name: string | null;
  look: AvatarLook;
  course_slug: string | null;
  language: string | null;
  lang_level: number | null;
  min_cursos: number | null;
  min_idiomas: number | null;
  done_today: number;
  last_active: string | null;
  streak: number;
  both_today: boolean;
};

/** Marcos da parceria (dias seguidos da dupla) e os Vicoins de cada um (iguais à migration 20261122000200). */
export const STREAK_PRIZES = [
  { days: 3, coins: 5 },
  { days: 7, coins: 10 },
  { days: 14, coins: 20 },
  { days: 30, coins: 40 },
] as const;
export const FRIEND_COINS = 5;

/** Amigos e pedidos (também entrega os prêmios de amizade e parceria que a pessoa ganhou). */
export async function getFriends(userId: string): Promise<FriendRow[]> {
  return withUser(userId, async (tx) => {
    const rows = await tx<(Omit<FriendRow, "look" | "vicks_name"> & { base: string | null; hair: string | null; color: string | null; hair_color: string | null; equipped: Record<string, string> | null })[]>`
      select *, to_char(last_active, 'YYYY-MM-DD') as last_active from public.friends_overview()`;
    const ids = rows.map((r) => r.friend_id);
    const names = ids.length ? await tx<{ user_id: string; name: string }[]>`select user_id, name from public.vicks_names where user_id = any(${ids}::uuid[])` : [];
    const byId = new Map(names.map((n) => [n.user_id, n.name]));
    return rows.map(({ base, hair, color, hair_color, equipped, ...r }) => ({
      ...r,
      vicks_name: byId.get(r.friend_id) ?? null,
      look: base ? ({ base, hair, color, hairColor: hair_color, equipped: equipped ?? {} } as AvatarLook) : DEFAULT_LOOK,
    }));
  });
}

export async function getInviterName(userId: string, inviterId: string) {
  return withUser(userId, async (tx) => (await tx<{ n: string | null }[]>`select public.friend_name(${inviterId}) as n`)[0]?.n ?? null);
}
