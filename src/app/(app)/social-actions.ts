"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { searchPeople, type SearchResult } from "@/lib/data/social";
import { itemBySlug } from "@/lib/gamificacao/catalogo";

export type SimpleState = { ok?: string; error?: string };

/** Dar nome ao Vicks (único na plataforma). */
export async function setVicksName(_prev: SimpleState, form: FormData): Promise<SimpleState> {
  const ctx = await getSessionContext();
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 20) return { error: "O nome precisa ter de 2 a 20 letras." };
  const [r] = await withUser(ctx.userId, (tx) => tx<{ r: string }[]>`select public.vicks_set_name(${name}) as r`);
  if (r.r === "repetido") return { error: `Já existe um Vicks chamado "${name}". Escolha outro nome!` };
  if (r.r !== "ok") return { error: "Use só letras, números, espaço, ponto, hífen ou sublinhado." };
  revalidatePath("/", "layout");
  return { ok: name };
}

/** Busca de amigos pelo nome do Vicks (ou da pessoa). */
export async function findPeople(term: string): Promise<SearchResult[]> {
  const ctx = await getSessionContext();
  const t = z.string().trim().min(2).max(40).safeParse(term);
  return t.success ? searchPeople(ctx.userId, t.data) : [];
}

/** Convidar alguém achado na busca. */
export async function requestFriend(userId: string): Promise<string> {
  const ctx = await getSessionContext();
  const id = z.string().uuid().parse(userId);
  const [r] = await withUser(ctx.userId, (tx) => tx<{ r: string }[]>`select public.friend_request(${id}) as r`);
  revalidatePath("/amigos");
  return r.r;
}

const GIFT_MSG: Record<string, string> = {
  nao_amigo: "Vocês precisam ser amigos para trocar presentes.",
  sem_saldo: "Você não tem Vicoins suficientes para esse presente.",
  ja_tem: "O Vicks do seu amigo já tem essa roupinha (ou ela já está a caminho).",
  limite: "Você já mandou 10 presentes hoje. Amanhã tem mais!",
  invalido: "Não deu para mandar esse presente.",
};

/** Mandar presente: Vicoins ou um item da loja (o preço vem do catálogo). */
export async function sendGift(_prev: SimpleState, form: FormData): Promise<SimpleState> {
  const ctx = await getSessionContext();
  const to = z.string().uuid().parse(form.get("to"));
  const kind = z.enum(["vicoins", "item"]).parse(form.get("kind"));
  const message = String(form.get("message") ?? "").slice(0, 300);
  let coins = 0, slug: string | null = null, price = 0;
  if (kind === "vicoins") {
    coins = z.coerce.number().int().min(1).max(200).parse(form.get("coins"));
  } else {
    const item = itemBySlug(String(form.get("item") ?? ""));
    if (!item || item.preco <= 0) return { error: "Escolha uma roupinha da loja." };
    slug = item.slug; price = item.preco;
  }
  const [r] = await withUser(ctx.userId, (tx) => tx<{ r: string }[]>`select public.gift_send(${to}, ${kind}, ${coins}, ${slug}, ${price}, ${message}) as r`);
  if (r.r !== "ok") return { error: GIFT_MSG[r.r] ?? GIFT_MSG.invalido };
  revalidatePath("/amigos");
  revalidatePath("/estrelas");
  return { ok: "Presente enviado! 🎁 Ele aparece na caixa de mensagens do seu amigo." };
}

/** Mandar mensagem curta para um amigo. */
export async function sendMessage(_prev: SimpleState, form: FormData): Promise<SimpleState> {
  const ctx = await getSessionContext();
  const to = z.string().uuid().parse(form.get("to"));
  const body = String(form.get("body") ?? "").trim();
  if (!body) return { error: "Escreva a mensagem." };
  const [r] = await withUser(ctx.userId, (tx) => tx<{ r: string }[]>`select public.message_send(${to}, ${body.slice(0, 1000)}) as r`);
  if (r.r === "limite") return { error: "Muitas mensagens em pouco tempo. Tente daqui a pouco." };
  if (r.r !== "ok") return { error: "Não deu para mandar a mensagem." };
  return { ok: "Mensagem enviada! 💬" };
}

/** Abrir um presente recebido. */
export async function claimGift(form: FormData) {
  const ctx = await getSessionContext();
  const id = z.coerce.number().int().positive().parse(form.get("gift"));
  await withUser(ctx.userId, (tx) => tx`select public.gift_claim(${id})`);
  revalidatePath("/mensagens");
  revalidatePath("/", "layout");
}
