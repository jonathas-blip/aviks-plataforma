"use server";

import { revalidatePath } from "next/cache";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";

/** Marca (ou desmarca) uma aula dos Vídeos de Impulso como concluída. */
export async function toggleImpulso(lessonId: string, done: boolean) {
  const ctx = await getSessionContext();
  await withUser(ctx.userId, async (tx) => {
    if (done) {
      await tx`
        insert into public.lesson_progress (user_id, lesson_id, status, completed_at)
        values (${ctx.userId}, ${lessonId}, 'concluida', now())
        on conflict (user_id, lesson_id) do update set status = 'concluida', completed_at = coalesce(public.lesson_progress.completed_at, now())`;
    } else {
      await tx`update public.lesson_progress set status = 'em_andamento', completed_at = null where user_id = ${ctx.userId} and lesson_id = ${lessonId}`;
    }
  });
  revalidatePath("/impulso");
  revalidatePath(`/impulso/${lessonId}`);
}
