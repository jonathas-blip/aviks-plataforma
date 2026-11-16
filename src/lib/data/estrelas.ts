import "server-only";
import { withUser, type Tx } from "@/lib/db";
import { todaySP } from "@/lib/data/plano";
import { DEFAULT_LOOK, ITEMS, tierFor, type AvatarLook, type Base, type BodyColor, type Hair, type HairColor, type Slot, type Tier } from "@/lib/gamificacao/catalogo";

export type Balance = { earned: number; spent: number; balance: number };

export async function readBalance(tx: Tx): Promise<Balance> {
  const [b] = await tx<Balance[]>`select earned, spent, balance from public.star_balance()`;
  return b;
}

export async function readLook(tx: Tx, userId: string): Promise<AvatarLook> {
  const [a] = await tx<{ base: Base; hair: Hair; color: BodyColor; hair_color: HairColor; equipped: Partial<Record<Slot, string>> }[]>`
    select base, hair, color, hair_color, equipped from public.avatars where user_id = ${userId}`;
  return a ? { base: a.base, hair: a.hair, color: a.color, hairColor: a.hair_color, equipped: a.equipped } : DEFAULT_LOOK;
}

/** Itens que a pessoa pode usar: os grátis e os comprados. */
export async function readOwned(tx: Tx, userId: string) {
  const rows = await tx<{ item_slug: string }[]>`select item_slug from public.avatar_purchases where user_id = ${userId}`;
  return new Set([...ITEMS.filter((i) => i.preco === 0).map((i) => i.slug), ...rows.map((r) => r.item_slug)]);
}

export type StarDay = { date: string; done: number; tier: Tier | null };

/** Calendário de um mês (AAAA-MM): seções concluídas e estrela de cada dia. */
export async function getStarMonth(userId: string, month: string) {
  const today = todaySP();
  const [y, m] = month.split("-").map(Number);
  const first = `${month}-01`;
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const last = `${month}-${String(daysInMonth).padStart(2, "0")}`;

  return withUser(userId, async (tx) => {
    const rows = await tx<{ date: string; done: number }[]>`
      select to_char(study_date, 'YYYY-MM-DD') as date, count(*) filter (where completed_at is not null)::int as done
      from public.study_assignments
      where user_id = ${userId} and study_date between ${first} and ${last}
      group by study_date`;
    const byDate = new Map(rows.map((r) => [r.date, r.done]));
    const days: StarDay[] = Array.from({ length: daysInMonth }, (_, i) => {
      const date = `${month}-${String(i + 1).padStart(2, "0")}`;
      const done = byDate.get(date) ?? 0;
      return { date, done, tier: tierFor(done) };
    });
    const [all] = await tx<{ ouro: number; prata: number; bronze: number; azul: number; first_month: string | null }[]>`
      with d as (
        select study_date, count(*) filter (where completed_at is not null)::int as done
        from public.study_assignments where user_id = ${userId} group by study_date
      )
      select count(*) filter (where done >= 4)::int as ouro, count(*) filter (where done = 3)::int as prata,
             count(*) filter (where done = 2)::int as bronze, count(*) filter (where done = 1)::int as azul,
             to_char(min(study_date), 'YYYY-MM') as first_month
      from d`;
    return {
      today,
      days,
      totals: { ouro: all.ouro, prata: all.prata, bronze: all.bronze, azul: all.azul },
      firstMonth: all.first_month ?? today.slice(0, 7),
      balance: await readBalance(tx),
      look: await readLook(tx, userId),
    };
  });
}

/** Resumo para o painel: estrela de hoje, saldo e avatar. */
export async function getStarSummary(userId: string) {
  const today = todaySP();
  return withUser(userId, async (tx) => {
    const [r] = await tx<{ done: number }[]>`
      select count(*) filter (where completed_at is not null)::int as done
      from public.study_assignments where user_id = ${userId} and study_date = ${today}`;
    return { today: tierFor(r?.done ?? 0), done: r?.done ?? 0, balance: await readBalance(tx), look: await readLook(tx, userId) };
  });
}

export async function getShop(userId: string) {
  return withUser(userId, async (tx) => ({
    balance: await readBalance(tx),
    look: await readLook(tx, userId),
    owned: [...(await readOwned(tx, userId))],
    gifts: (await tx<{ item_slug: string }[]>`select item_slug from public.avatar_purchases where user_id = ${userId} and price = 0`).map((r) => r.item_slug),
  }));
}
