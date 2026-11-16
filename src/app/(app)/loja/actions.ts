"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser, type Tx } from "@/lib/db";
import { readBalance, readLook, readOwned } from "@/lib/data/estrelas";
import { DEFAULT_LOOK, itemBySlug, type AvatarLook } from "@/lib/gamificacao/catalogo";

export type ShopResult = { ok: boolean; message: string };

/** Garante a linha do avatar e a trava até o fim da transação (compras simultâneas não gastam o mesmo saldo). */
async function lockAvatar(tx: Tx, userId: string) {
  await tx`insert into public.avatars (user_id, base, hair, skin, equipped)
    values (${userId}, ${DEFAULT_LOOK.base}, ${DEFAULT_LOOK.hair}, ${DEFAULT_LOOK.skin}, ${tx.json(DEFAULT_LOOK.equipped)})
    on conflict (user_id) do nothing`;
  await tx`select 1 from public.avatars where user_id = ${userId} for update`;
}

async function saveLook(tx: Tx, userId: string, look: AvatarLook) {
  await tx`update public.avatars set base = ${look.base}, hair = ${look.hair}, skin = ${look.skin}, equipped = ${tx.json(look.equipped)} where user_id = ${userId}`;
}

const done = () => {
  revalidatePath("/loja");
  revalidatePath("/estrelas");
  revalidatePath("/dashboard");
};

/** Compra um item com moedas-estrela (preço vem do catálogo, nunca do navegador) e já o veste. */
export async function buyItem(slug: string): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const item = itemBySlug(z.string().max(60).parse(slug));
  if (!item) return { ok: false, message: "Item não encontrado." };
  const result = await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    if ((await readOwned(tx, ctx.userId)).has(item.slug)) return { ok: true, message: "Você já tem este item." };
    const { balance } = await readBalance(tx);
    if (balance < item.preco) return { ok: false, message: `Faltam ${item.preco - balance} moedas. Conclua as seções de hoje para ganhar mais estrelas.` };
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
  base: z.enum(["homem", "mulher"]),
  hair: z.enum(["liso", "afro"]),
  skin: z.enum(["tom1", "tom2", "tom3", "tom4", "tom5"]),
});

/** Escolhe o avatar (homem/mulher), o cabelo e o tom de pele. Grátis. */
export async function setAppearance(base: string, hair: string, skin: string): Promise<ShopResult> {
  const ctx = await getSessionContext();
  const p = LOOK.parse({ base, hair, skin });
  await withUser(ctx.userId, async (tx) => {
    await lockAvatar(tx, ctx.userId);
    const look = await readLook(tx, ctx.userId);
    await saveLook(tx, ctx.userId, { ...look, base: p.base, hair: p.hair, skin: p.skin });
  });
  done();
  return { ok: true, message: "Avatar atualizado." };
}
