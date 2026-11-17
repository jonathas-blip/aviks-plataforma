"use server";

import { revalidatePath } from "next/cache";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { todaySP } from "@/lib/data/plano";
import { readClaimed, readPresence, readStats } from "@/lib/data/conquistas";
import { evaluate } from "@/lib/gamificacao/conquistas";

export type RewardResult = { ok: boolean; message: string };

const refresh = () => {
  for (const p of ["/conquistas", "/dashboard", "/estrelas", "/loja", "/armario"]) revalidatePath(p);
};

/** Resgata os Vicoins de todas as conquistas atingidas e ainda não resgatadas (o valor vem do catálogo). */
export async function claimAchievements(): Promise<RewardResult> {
  const ctx = await getSessionContext();
  const result = await withUser(ctx.userId, async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext(${ctx.userId}))`;
    const list = evaluate(await readStats(tx, ctx.userId), await readClaimed(tx, ctx.userId)).filter((a) => a.claimable);
    if (!list.length) return { ok: true, message: "Nenhuma conquista nova para resgatar agora." };
    for (const a of list)
      await tx`insert into public.achievement_claims (user_id, badge_id, coins) values (${ctx.userId}, ${a.id}, ${a.coins})
        on conflict (user_id, badge_id) do nothing`;
    const coins = list.reduce((s, a) => s + a.coins, 0);
    return { ok: true, message: `+${coins} Vicoins! ${list.length === 1 ? `Conquista "${list[0].label}" resgatada.` : `${list.length} conquistas resgatadas.`}` };
  });
  refresh();
  return result;
}

/** Presença de hoje na plataforma (um check-in por dia). */
export async function checkInToday(): Promise<RewardResult> {
  const ctx = await getSessionContext();
  const today = todaySP();
  const result = await withUser(ctx.userId, async (tx) => {
    const rows = await tx`insert into public.daily_checkins (user_id, checkin_date) values (${ctx.userId}, ${today})
      on conflict (user_id, checkin_date) do nothing returning 1`;
    if (!rows.length) return { ok: true, message: "Presença de hoje já registrada." };
    const p = await readPresence(tx, ctx.userId);
    if (p.pending.length) return { ok: true, message: "Semana perfeita! Colete o seu bônus." };
    const left = p.days.filter((d) => !d.checked).length;
    return {
      ok: true,
      message: p.brokeThisWeek
        ? "Presença registrada! Esta semana já teve uma falta; na próxima, faça check-in todos os dias para ganhar o bônus."
        : `Presença registrada! Faltam ${left} ${left === 1 ? "dia" : "dias"} para o bônus de ${p.thisWeekBonus} Vicoins.`,
    };
  });
  refresh();
  return result;
}

/** Coleta o bônus das semanas perfeitas ainda não coletadas. */
export async function collectWeeklyBonus(): Promise<RewardResult> {
  const ctx = await getSessionContext();
  const result = await withUser(ctx.userId, async (tx) => {
    await tx`select pg_advisory_xact_lock(hashtext(${ctx.userId}))`;
    const { pending } = await readPresence(tx, ctx.userId);
    if (!pending.length) return { ok: false, message: "Ainda não há bônus para coletar. Faça check-in todos os dias da semana." };
    for (const w of pending)
      await tx`insert into public.weekly_bonus (user_id, week_start, coins) values (${ctx.userId}, ${w.week}, ${w.coins})
        on conflict (user_id, week_start) do nothing`;
    const coins = pending.reduce((s, w) => s + w.coins, 0);
    return { ok: true, message: `+${coins} Vicoins de bônus semanal! Continue sem falhar para o bônus crescer.` };
  });
  refresh();
  return result;
}
