"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext, requireAdmin } from "@/lib/auth";
import { withUser } from "@/lib/db";

export type TicketState = { ok?: boolean; error?: string };

const Novo = z.object({
  subject: z.string().trim().min(3, "Escreva o assunto (mínimo 3 letras).").max(120),
  message: z.string().trim().min(3, "Conte o que aconteceu.").max(4000),
});

/** Aluno abre um chamado (até 5 por dia). */
export async function openTicket(_prev: TicketState, form: FormData): Promise<TicketState> {
  const ctx = await getSessionContext();
  const parsed = Novo.safeParse({ subject: form.get("subject"), message: form.get("message") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Confira os campos." };
  const err = await withUser(ctx.userId, async (tx) => {
    const [n] = await tx<{ n: number }[]>`
      select count(*)::int as n from public.support_tickets where user_id = ${ctx.userId} and created_at > now() - interval '24 hours'`;
    if (n.n >= 5) return "Você já abriu 5 chamados hoje. Aguarde a resposta dos anteriores.";
    await tx`insert into public.support_tickets (user_id, subject, message) values (${ctx.userId}, ${parsed.data.subject}, ${parsed.data.message})`;
    return null;
  });
  if (err) return { error: err };
  revalidatePath("/ajuda");
  revalidatePath("/admin/chamados");
  return { ok: true };
}

/** Admin responde (e marca como respondido) ou fecha o chamado. */
export async function answerTicket(form: FormData) {
  const ctx = await requireAdmin();
  const id = z.coerce.number().int().positive().parse(form.get("id"));
  const acao = z.enum(["responder", "fechar", "reabrir"]).parse(form.get("acao"));
  const reply = z.string().trim().max(4000).parse(form.get("reply") ?? "");
  await withUser(ctx.userId, async (tx) => {
    if (acao === "responder" && reply) {
      await tx`update public.support_tickets set reply = ${reply}, replied_at = now(), status = 'respondido' where id = ${id}`;
    } else if (acao === "fechar") {
      await tx`update public.support_tickets set status = 'fechado' where id = ${id}`;
    } else if (acao === "reabrir") {
      await tx`update public.support_tickets set status = 'aberto' where id = ${id}`;
    }
  });
  revalidatePath("/admin/chamados");
  revalidatePath("/ajuda");
}
