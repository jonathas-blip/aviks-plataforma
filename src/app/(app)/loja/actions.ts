"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser, type Tx } from "@/lib/db";
import { readBalance, readLook, readOwned } from "@/lib/data/estrelas";
import { readPresence } from "@/lib/data/conquistas";
import { MONTH_GIFT_CHECKINS } from "@/lib/gamificacao/conquistas";
import { BASES, BODY_COLORS, DEFAULT_LOOK, HAIR_COLORS, HAIRS, hairPriceFor, hairSlug, itemBySlug, ownsHair, kitBySlug, kitPriceFor, type AvatarLook, type Base, type BodyColor, type Hair, type HairColor } from "@/lib/gamificacao/catalogo";

export type ShopResult = { ok: boolean; message: string };

/** Garante a linha do avatar e a trava até o fim da transação (compras simultâneas não gastam o mesmo saldo). */
async function lockAvatar(tx: Tx, userId: string) {
  await tx`insert into public.avatars (user_id, base, hair, color, hair_color, equipped)
    values (${userId}, ${DEFAULT_LOOK.base}, ${DEFAULT_LOOK.hair}, ${DEFAULT_LOOK.color}, ${DEFAULT_LOOK.hairColor}, ${tx.json(DEFAULT_LOOK.equipped)})
    on conflict (user_id) do nothing`;
  await tx`select 1 from public.avatars where user_id = ${userId} for update`;
}

async function saveLook(tx: Tx, userId: string, look: AvatarLook) {
  await tx`update public.avatars set base = ${look.base}, hair = ${look.hair}, color = ${look.color}, hair_color = ${look.hairColor}, equipped = ${tx.json(look.equipped)} where user_id = ${userId}`;
}

const done = () => {
  revalidatePath("/loja");
  revalidatePath("/armario");
  revalidatePath("/vicks");
  revalidatePath("/estrelas");
  revalidatePath("/dashboard");
};

/** Presente do mês: com 23 check-ins de presença no mês, uma roupa ou um cenário de graça (um por mês). */
export async function claimMonthlyGift(slug: string): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const item = itemBySlug(z.string().max(60).parse(slug));
  if (!item || (item.slot !== "roupa" && item.slot !== "fundo")) return { ok: false, message: "O presente do mês vale para uma roupa ou um cenário." };
  const result = await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    const p = await readPresence(tx, ctx.userId);
    if (p.giftTaken) return { ok: false, message: "Você já escolheu o presente deste mês." };
    if (p.monthCount < MONTH_GIFT_CHECKINS) return { ok: false, message: `Faltam ${MONTH_GIFT_CHECKINS - p.monthCount} check-ins neste mês para ganhar o presente.` };
    if ((await readOwned(tx, ctx.userId)).has(item.slug)) return { ok: false, message: "Você já tem este item. Escolha outro." };
    await tx`insert into public.avatar_purchases (user_id, item_slug, price) values (${ctx.userId}, ${item.slug}, 0)`;
    await tx`insert into public.monthly_gifts (user_id, month, item_slug) values (${ctx.userId}, ${p.today.slice(0, 7)}, ${item.slug})`;
    const look = await readLook(tx, ctx.userId);
    await saveLook(tx, ctx.userId, { ...look, equipped: { ...look.equipped, [item.slot]: item.slug } });
    return { ok: true, message: `Presente do mês: ${item.nome} é seu! Já está no seu Vicks.` };
  });
  done();
  return result;
}

/** Compra um item com Vicoins (preço vem do catálogo, nunca do navegador) e já o veste. */
export async function buyItem(slug: string): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const item = itemBySlug(z.string().max(60).parse(slug));
  if (!item) return { ok: false, message: "Item não encontrado." };
  const result = await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    if ((await readOwned(tx, ctx.userId)).has(item.slug)) return { ok: true, message: "Você já tem este item." };
    const { balance } = await readBalance(tx);
    if (balance < item.preco) return { ok: false, message: `Faltam ${item.preco - balance} Vicoins. Conclua as seções de hoje para ganhar mais estrelas.` };
    await tx`insert into public.avatar_purchases (user_id, item_slug, price) values (${ctx.userId}, ${item.slug}, ${item.preco})`;
    const look = await readLook(tx, ctx.userId);
    await saveLook(tx, ctx.userId, { ...look, equipped: { ...look.equipped, [item.slot]: item.slug } });
    return { ok: true, message: `${item.nome} é seu! Já está no seu avatar.` };
  });
  done();
  return result;
}

/** Veste (ou tira) um item que a pessoa já possui. */
export async function equipItem(slug: string, wear: boolean): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const item = itemBySlug(z.string().max(60).parse(slug));
  if (!item) return { ok: false, message: "Item não encontrado." };
  const result = await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    if (!(await readOwned(tx, ctx.userId)).has(item.slug)) return { ok: false, message: "Compre o item antes de usar." };
    const look = await readLook(tx, ctx.userId);
    const equipped = { ...look.equipped };
    if (wear) equipped[item.slot] = item.slug;
    else delete equipped[item.slot];
    await saveLook(tx, ctx.userId, { ...look, equipped });
    return { ok: true, message: wear ? `Vestindo: ${item.nome}.` : `${item.nome} guardado.` };
  });
  done();
  return result;
}

const LOOK = z.object({
  base: z.enum(Object.keys(BASES) as [Base, ...Base[]]),
  hair: z.enum(Object.keys(HAIRS) as [Hair, ...Hair[]]),
  color: z.enum(Object.keys(BODY_COLORS) as [BodyColor, ...BodyColor[]]),
  hairColor: z.enum(Object.keys(HAIR_COLORS) as [HairColor, ...HairColor[]]),
});

/** Monta o Vicks: menino/menina, cor do corpo e do cabelo (grátis) e penteados já comprados. */
export async function setAppearance(change: Partial<z.infer<typeof LOOK>>): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const result = await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    const look = await readLook(tx, ctx.userId);
    const p = LOOK.safeParse({ base: look.base, hair: look.hair, color: look.color, hairColor: look.hairColor, ...change });
    if (!p.success) return { ok: false, message: "Opção inválida." };
    if (p.data.hair !== look.hair && !ownsHair(await readOwned(tx, ctx.userId), p.data.hair))
      return { ok: false, message: "Compre o penteado antes de usar." };
    await saveLook(tx, ctx.userId, { ...look, ...p.data });
    return { ok: true, message: "Vicks atualizado." };
  });
  done();
  return result;
}

/** Compra um penteado com Vicoins (preço do catálogo) e já o usa. */
export async function buyHair(hair: string): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const p = LOOK.shape.hair.safeParse(hair);
  if (!p.success) return { ok: false, message: "Penteado não encontrado." };
  const h = p.data;
  const result = await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    const look = await readLook(tx, ctx.userId);
    const owned = await readOwned(tx, ctx.userId);
    if (!ownsHair(owned, h)) {
      const price = hairPriceFor(owned, h);
      const { balance } = await readBalance(tx);
      if (balance < price) return { ok: false, message: `Faltam ${price - balance} Vicoins. Conclua as seções de hoje para ganhar mais estrelas.` };
      await tx`insert into public.avatar_purchases (user_id, item_slug, price) values (${ctx.userId}, ${hairSlug(h)}, ${price})
        on conflict (user_id, item_slug) do nothing`;
    }
    await saveLook(tx, ctx.userId, { ...look, hair: h });
    const gift = !ownsHair(owned, h) && hairPriceFor(owned, h) === 0;
    return { ok: true, message: gift ? `Presente! ${HAIRS[h]} é o seu primeiro penteado, de graça.` : `Penteado ${HAIRS[h]} é seu! Já está no seu Vicks.` };
  });
  done();
  return result;
}

/** Compra um kit completo (peças que faltam) e veste todas as peças. */
export async function buyKit(slug: string): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const kit = kitBySlug(z.string().max(60).parse(slug));
  if (!kit) return { ok: false, message: "Kit não encontrado." };
  const result = await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    const owned = await readOwned(tx, ctx.userId);
    const price = kitPriceFor(kit, owned);
    if (price > 0) {
      const { balance } = await readBalance(tx);
      if (balance < price) return { ok: false, message: `Faltam ${price - balance} Vicoins para o ${kit.nome}.` };
      await tx`insert into public.avatar_purchases (user_id, item_slug, price) values (${ctx.userId}, ${kit.slug}, ${price})
        on conflict (user_id, item_slug) do update set price = public.avatar_purchases.price + excluded.price`;
      for (const s of kit.itens.filter((s) => !owned.has(s)))
        await tx`insert into public.avatar_purchases (user_id, item_slug, price) values (${ctx.userId}, ${s}, 0) on conflict do nothing`;
    }
    const look = await readLook(tx, ctx.userId);
    const equipped = { ...look.equipped };
    for (const s of kit.itens) {
      const item = itemBySlug(s);
      if (item) equipped[item.slot] = item.slug;
    }
    await saveLook(tx, ctx.userId, { ...look, equipped });
    return { ok: true, message: price > 0 ? `${kit.nome} é seu! Já está vestido.` : `Vestindo o ${kit.nome}.` };
  });
  done();
  return result;
}
