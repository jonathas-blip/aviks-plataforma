import { withUser } from "@/lib/db";
import { DEFAULT_LOOK, type AvatarLook } from "@/lib/gamificacao/catalogo";
import { readLook } from "@/lib/data/estrelas";

/** Nome do Vicks da pessoa e quantas mensagens não lidas ela tem (para o layout: sino e tela de nome). */
export async function getShellSocial(userId: string) {
  return withUser(userId, async (tx) => {
    const [n] = await tx<{ name: string }[]>`select name from public.vicks_names where user_id = ${userId}`;
    const [u] = await tx<{ n: number }[]>`select count(*)::int as n from public.inbox_messages where recipient = ${userId} and read_at is null`;
    const look = n ? null : await readLook(tx, userId);
    return { vicksName: n?.name ?? null, unread: u?.n ?? 0, look };
  });
}

export type SearchResult = { user_id: string; vicks_name: string; full_name: string; look: AvatarLook; relation: "amigo" | "enviado" | "recebido" | "nenhuma" };

type LookCols = { base: string | null; hair: string | null; color: string | null; hair_color: string | null; equipped: Record<string, string> | null };
export const toLook = ({ base, hair, color, hair_color, equipped }: LookCols): AvatarLook =>
  base ? ({ base, hair, color, hairColor: hair_color, equipped: equipped ?? {} } as AvatarLook) : DEFAULT_LOOK;

export async function searchPeople(userId: string, term: string): Promise<SearchResult[]> {
  return withUser(userId, async (tx) => {
    const rows = await tx<(Omit<SearchResult, "look"> & LookCols)[]>`select * from public.friend_search(${term})`;
    return rows.map((r) => ({ user_id: r.user_id, vicks_name: r.vicks_name, full_name: r.full_name, relation: r.relation, look: toLook(r) }));
  });
}

export type InboxMessage = {
  id: number; kind: "mensagem" | "presente" | "amizade" | "sistema"; title: string; body: string | null;
  created_at: Date; read_at: Date | null; sender: string | null; friendship_id: number | null;
  gift_id: number | null; gift_kind: "vicoins" | "item" | null; gift_coins: number | null; gift_item: string | null; gift_claimed: Date | null;
  friendship_status: string | null;
};

export async function getInbox(userId: string) {
  return withUser(userId, async (tx) => {
    const rows = await tx<InboxMessage[]>`
      select m.id, m.kind, m.title, m.body, m.created_at, m.read_at, m.sender, m.friendship_id, m.gift_id,
        g.kind as gift_kind, g.coins as gift_coins, g.item_slug as gift_item, g.claimed_at as gift_claimed,
        f.status as friendship_status
      from public.inbox_messages m
      left join public.gifts g on g.id = m.gift_id
      left join public.friendships f on f.id = m.friendship_id
      where m.recipient = ${userId}
      order by m.created_at desc limit 100`;
    // Abrir a caixa marca como lidas as mensagens (presentes ficam "não lidos" até serem abertos).
    await tx`update public.inbox_messages set read_at = now() where recipient = ${userId} and read_at is null and kind <> 'presente'`;
    return rows;
  });
}
