"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";

/** Envia as respostas (campo "q:<questão>" = alternativa). A nota é calculada no banco. */
export async function submitAssessment(assessmentId: string, formData: FormData) {
  const ctx = await getSessionContext();
  const id = z.uuid().parse(assessmentId);
  const answers: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    const q = key.startsWith("q:") ? key.slice(2) : null;
    if (q && z.uuid().safeParse(q).success && typeof value === "string" && z.uuid().safeParse(value).success) answers[q] = value;
  }
  const [result] = await withUser(ctx.userId, (tx) => tx<{ attempt_id: string }[]>`
    select attempt_id from public.submit_assessment(${id}, ${tx.json(answers)})`);
  revalidatePath("/avaliacoes");
  redirect(`/avaliacoes/${id}/tentativa/${result.attempt_id}`);
}
