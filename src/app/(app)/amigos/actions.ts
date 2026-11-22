"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";

export type FriendState = { ok?: string; error?: string };

const MSG: Record<string, FriendState> = {
  enviado: { ok: "Convite enviado! Quando a pessoa aceitar, vocês dois ganham Vicoins." },
  aceita: { ok: "Agora vocês são amigos! 🎉" },
  ja_amigos: { ok: "Vocês já são amigos." },
  ja_enviado: { ok: "Você já convidou essa pessoa. É só esperar ela aceitar." },
  invalido: { error: "Não deu para convidar essa pessoa." },
};

/** Convidar pelo e-mail de quem já usa a plataforma. */
export async function inviteByEmail(_prev: FriendState, form: FormData): Promise<FriendState> {
  const ctx = await getSessionContext();
  const email = z.string().trim().toLowerCase().email().safeParse(form.get("email"));
  if (!email.success) return { error: "Digite um e-mail válido." };
  const res = await withUser(ctx.userId, async (tx) => {
    const [u] = await tx<{ user_id: string }[]>`select user_id from public.friend_find(${email.data})`;
    if (!u) return "nao_achou";
    return (await tx<{ r: string }[]>`select public.friend_request(${u.user_id}) as r`)[0].r;
  });
  if (res === "nao_achou") return { error: "Ninguém com esse e-mail usa o Aviks ainda. Mande o seu link de convite para a pessoa se cadastrar." };
  revalidatePath("/amigos");
  return MSG[res] ?? MSG.invalido;
}

/** Aceitar o convite que veio pelo link (/amigos?de=...). */
export async function acceptLink(form: FormData) {
  const ctx = await getSessionContext();
  const de = z.string().uuid().parse(form.get("de"));
  await withUser(ctx.userId, (tx) => tx`select public.friend_request(${de})`);
  revalidatePath("/amigos");
}

/** Aceitar ou recusar pedido; cancelar pedido enviado; desfazer amizade. */
export async function respond(form: FormData) {
  const ctx = await getSessionContext();
  const id = z.coerce.number().int().positive().parse(form.get("id"));
  const accept = form.get("acao") === "aceitar";
  await withUser(ctx.userId, (tx) => tx`select public.friend_respond(${id}, ${accept})`);
  revalidatePath("/amigos");
}
