"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";

export type FeedbackState = { ok?: boolean; error?: string };

/** Limite por pessoa para o canal não virar spam. */
const MAX_PER_DAY = 5;

const schema = z.object({
  rating: z.coerce.number().int().min(1, "Escolha de 1 a 5 estrelas.").max(5),
  suggestion: z.string().trim().max(2000, "A sugestão pode ter até 2000 letras."),
  course_idea: z.string().trim().max(1000, "A ideia de curso pode ter até 1000 letras."),
});

/** Salva a avaliação (nota, sugestão de melhoria e ideia de curso). */
export async function sendFeedback(_prev: FeedbackState, form: FormData): Promise<FeedbackState> {
  const ctx = await getSessionContext();
  const parsed = schema.safeParse({
    rating: form.get("rating") ?? 0,
    suggestion: form.get("suggestion") ?? "",
    course_idea: form.get("course_idea") ?? "",
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Confira os campos." };
  const { rating, suggestion, course_idea } = parsed.data;

  const r = await withUser(ctx.userId, async (tx) => {
    const [{ n }] = await tx<{ n: number }[]>`
      select count(*)::int as n from public.feedback where user_id = ${ctx.userId} and created_at > now() - interval '1 day'`;
    if (n >= MAX_PER_DAY) return { error: "Você já mandou várias avaliações hoje. Obrigado! Amanhã dá para mandar mais." };
    await tx`insert into public.feedback (user_id, rating, suggestion, course_idea)
      values (${ctx.userId}, ${rating}, ${suggestion || null}, ${course_idea || null})`;
    return { ok: true };
  });
  revalidatePath("/avaliar");
  revalidatePath("/admin/sugestoes");
  return r;
}
