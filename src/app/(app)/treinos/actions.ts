"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { todaySP } from "@/lib/data/plano";
import { readBalance, readLook } from "@/lib/data/estrelas";
import { DEFAULT_LOOK, itemBySlug, kitBySlug } from "@/lib/gamificacao/catalogo";
import { GREEN_COINS, sportBySlug } from "@/lib/gamificacao/treinos";

export type WorkoutResult = { ok: boolean; message: string };

const SLUG = z.string().max(40).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);

const refresh = () => {
  for (const p of ["/treinos", "/dashboard", "/estrelas", "/loja", "/armario"]) revalidatePath(p);
};

/**
 * Marca ou desmarca um esporte (a pessoa pode praticar vários).
 * O primeiro esporte marcado na vida dá o kit do Vicks de graça; os outros kits ficam na loja.
 */
export async function toggleSport(slug: string): Promise<WorkoutResult> {
  const ctx = await getSessionContext();
  const sport = sportBySlug(SLUG.parse(slug));
  if (!sport) return { ok: false, message: "Modalidade não encontrada." };
  const kit = kitBySlug(sport.kit);

  const result = await withUser(ctx.userId, async (tx) => {
    const [prev] = await tx<{ sports: string[]; free_kit: string | null }[]>`
      select sports, free_kit from public.workout_profiles where user_id = ${ctx.userId} for update`;
    const current = prev?.sports ?? [];
    if (current.includes(sport.slug)) {
      if (current.length === 1) return { ok: false, message: "Mantenha pelo menos um esporte marcado." };
      const sports = current.filter((s) => s !== sport.slug);
      await tx`update public.workout_profiles set sports = ${sports}, sport = ${sports[0]} where user_id = ${ctx.userId}`;
      return { ok: true, message: `${sport.nome} saiu da sua lista.` };
    }
    const sports = [...current, sport.slug];
    const giveKit = !prev?.free_kit && kit;
    await tx`
      insert into public.workout_profiles (user_id, sport, sports, free_kit)
      values (${ctx.userId}, ${sports[0]}, ${sports}, ${giveKit ? kit.slug : null})
      on conflict (user_id) do update set sports = excluded.sports, sport = excluded.sport,
        free_kit = coalesce(public.workout_profiles.free_kit, excluded.free_kit)`;
    if (!giveKit) return { ok: true, message: `${sport.nome} entrou na sua lista. O kit dele está na loja.` };

    // Kit grátis: registra as peças com preço zero e veste o Vicks.
    for (const s of kit.itens)
      await tx`insert into public.avatar_purchases (user_id, item_slug, price) values (${ctx.userId}, ${s}, 0)
        on conflict (user_id, item_slug) do nothing`;
    await tx`insert into public.avatars (user_id, base, hair, color, hair_color, equipped)
      values (${ctx.userId}, ${DEFAULT_LOOK.base}, ${DEFAULT_LOOK.hair}, ${DEFAULT_LOOK.color}, ${DEFAULT_LOOK.hairColor}, ${tx.json(DEFAULT_LOOK.equipped)})
      on conflict (user_id) do nothing`;
    const look = await readLook(tx, ctx.userId);
    const equipped = { ...look.equipped };
    for (const s of kit.itens) {
      const item = itemBySlug(s);
      if (item) equipped[item.slot] = item.slug;
    }
    await tx`update public.avatars set equipped = ${tx.json(equipped)} where user_id = ${ctx.userId}`;
    return { ok: true, message: `${sport.nome}! Você ganhou o ${kit.nome} e ele já está no armário do Vicks.` };
  });
  refresh();
  return result;
}

/** Check-in de hoje: um por dia, vale uma estrela verde. */
export async function checkIn(slug?: string): Promise<WorkoutResult> {
  const ctx = await getSessionContext();
  const today = todaySP();
  const result = await withUser(ctx.userId, async (tx) => {
    const [p] = await tx<{ sport: string; sports: string[] }[]>`select sport, sports from public.workout_profiles where user_id = ${ctx.userId}`;
    const chosen = slug ? sportBySlug(SLUG.parse(slug)) : sportBySlug(p?.sport);
    if (!chosen) return { ok: false, message: "Escolha sua modalidade antes do check-in." };
    const rows = await tx`
      insert into public.workout_checkins (user_id, checkin_date, sport) values (${ctx.userId}, ${today}, ${chosen.slug})
      on conflict (user_id, checkin_date) do nothing returning 1`;
    if (!rows.length) return { ok: true, message: "O treino de hoje já está registrado." };
    return { ok: true, message: `Treino registrado! +1 estrela verde (${GREEN_COINS} Vicoins).` };
  });
  refresh();
  return result;
}

/** Desfaz o check-in de hoje (por engano). Dias anteriores não podem ser alterados. */
export async function undoCheckIn(): Promise<WorkoutResult> {
  const ctx = await getSessionContext();
  const today = todaySP();
  const result = await withUser(ctx.userId, async (tx) => {
    // As Vicoins da estrela verde podem já ter sido gastas na loja: nesse caso, não desfaz.
    const { balance } = await readBalance(tx);
    if (balance < GREEN_COINS) return { ok: false, message: "Os Vicoins deste treino já foram usados na loja, então o check-in fica registrado." };
    await tx`delete from public.workout_checkins where user_id = ${ctx.userId} and checkin_date = ${today}`;
    return { ok: true, message: "Check-in de hoje desfeito." };
  });
  refresh();
  return result;
}
