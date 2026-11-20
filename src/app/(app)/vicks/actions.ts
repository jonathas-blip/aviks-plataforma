"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { readPet, savePet } from "@/lib/data/pet";
import { GOAL_JOY, KICKS, PLAY_ENERGY, apply, consumableBySlug, type PetState } from "@/lib/gamificacao/pet";

export type PetResult = { ok: boolean; message: string; pet?: PetState };

const refresh = () => {
  for (const p of ["/vicks", "/dashboard", "/loja", "/estrelas"]) revalidatePath(p);
};

/** Dar comida (mercado) ou remédio (farmácia): custa Vicoins e mexe nas barras. */
export async function giveItem(slug: string): Promise<PetResult> {
  const ctx = await getSessionContext();
  const item = consumableBySlug(z.string().max(40).parse(slug));
  if (!item) return { ok: false, message: "Item não encontrado." };
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId, true);
    if (pet.sleeping) return { ok: false, message: "Shhh… o Vicks está dormindo. Acorde ele primeiro." };
    if (item.tipo === "mercado" && pet.fome >= 98) return { ok: false, message: "O Vicks está de barriga cheia!" };
    const [b] = await tx<{ balance: number }[]>`select balance from public.star_balance()`;
    if (b.balance < item.preco) return { ok: false, message: `Faltam ${item.preco - b.balance} Vicoins para ${item.nome.toLowerCase()}.` };
    await tx`insert into public.vicks_uses (user_id, item_slug, price) values (${ctx.userId}, ${item.slug}, ${item.preco})`;
    const next = { ...pet, ...apply(pet, item.efeito) };
    await savePet(tx, ctx.userId, next);
    return { ok: true, message: `${item.emoji} Nham! Obrigado pelo ${item.nome.toLowerCase()}!`, pet: next };
  });
  refresh();
  return r;
}

/** Colocar para dormir ou acordar. */
export async function toggleSleep(): Promise<PetResult> {
  const ctx = await getSessionContext();
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId, true);
    const next = { ...pet, sleeping: !pet.sleeping };
    await savePet(tx, ctx.userId, next);
    return { ok: true, message: next.sleeping ? "Boa noite, Vicks! 😴" : "Bom dia! O Vicks acordou. ☀️", pet: next };
  });
  refresh();
  return r;
}

/** Fim de uma partida de chute a gol: gols viram alegria, a partida gasta energia. */
export async function finishMatch(goals: number): Promise<PetResult> {
  const ctx = await getSessionContext();
  const g = z.number().int().min(0).max(KICKS).parse(goals);
  const r = await withUser(ctx.userId, async (tx) => {
    const pet = await readPet(tx, ctx.userId, true);
    if (pet.sleeping) return { ok: false, message: "O Vicks está dormindo." };
    if (pet.energia < PLAY_ENERGY) return { ok: false, message: "O Vicks está sem energia para jogar. Deixe ele dormir um pouco." };
    const next = { ...pet, ...apply(pet, { energia: -PLAY_ENERGY, alegria: g * GOAL_JOY + 3 }) };
    await savePet(tx, ctx.userId, next);
    return { ok: true, message: g >= 4 ? `Golaço! ${g} gols, o Vicks está radiante!` : `${g} ${g === 1 ? "gol" : "gols"}! O Vicks adorou brincar.`, pet: next };
  });
  refresh();
  return r;
}
