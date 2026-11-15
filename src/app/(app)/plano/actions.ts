"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { finishedLessonsOfToday, todaySP, type Area } from "@/lib/data/plano";

export type PlanState = { error?: string };

const minutes = z.coerce.number().int().min(0, "Use 0 ou mais minutos.").max(240, "Máximo de 240 minutos por seção.");
const schema = z
  .object({ financeiro: minutes, news: minutes, espiritualidade: minutes, idiomas: minutes })
  .refine((p) => p.financeiro + p.news + p.espiritualidade + p.idiomas > 0, "Defina tempo para pelo menos uma seção.");

export async function savePlan(_: PlanState, formData: FormData): Promise<PlanState> {
  const ctx = await getSessionContext();
  const parsed = schema.safeParse(Object.fromEntries(["financeiro", "news", "espiritualidade", "idiomas"].map((k) => [k, formData.get(k)])));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;
  try {
    await withUser(ctx.userId, (tx) => tx`
      insert into public.study_plans (user_id, financeiro_minutes, news_minutes, espiritualidade_minutes, idiomas_minutes)
      values (${ctx.userId}, ${p.financeiro}, ${p.news}, ${p.espiritualidade}, ${p.idiomas})
      on conflict (user_id) do update set
        financeiro_minutes = excluded.financeiro_minutes, news_minutes = excluded.news_minutes,
        espiritualidade_minutes = excluded.espiritualidade_minutes, idiomas_minutes = excluded.idiomas_minutes`);
  } catch {
    return { error: "Não foi possível salvar. Tente novamente." };
  }
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

const AREA = z.enum(["financeiro", "news", "espiritualidade", "idiomas"]);

/** Marca o conteúdo de hoje como concluído. Amanhã a seção avança para o próximo conteúdo. */
export async function completeToday(area: Area, contentId: string, done: boolean) {
  const ctx = await getSessionContext();
  const a = AREA.parse(area);
  const id = z.uuid().parse(contentId);
  const today = todaySP();
  await withUser(ctx.userId, async (tx) => {
    await tx`
      update public.study_assignments set completed_at = ${done ? new Date() : null}
      where user_id = ${ctx.userId} and area = ${a} and study_date = ${today} and content_id = ${id}`;
    if (a === "news" && done) {
      await tx`
        insert into public.news_reading_progress (user_id, edition_id, progress_percent, completed_at)
        values (${ctx.userId}, ${id}, 100, now())
        on conflict (user_id, edition_id) do update set progress_percent = 100, completed_at = coalesce(public.news_reading_progress.completed_at, now()), last_read_at = now()`;
    }
    if (a === "financeiro") {
      for (const lessonId of await finishedLessonsOfToday(tx, ctx.userId, today)) {
        if (done) {
          await tx`
            insert into public.lesson_progress (user_id, lesson_id, status, completed_at)
            values (${ctx.userId}, ${lessonId}, 'concluida', now())
            on conflict (user_id, lesson_id) do update set status = 'concluida', completed_at = coalesce(public.lesson_progress.completed_at, now())`;
        } else {
          await tx`update public.lesson_progress set status = 'em_andamento', completed_at = null where user_id = ${ctx.userId} and lesson_id = ${lessonId}`;
        }
      }
    }
  });
  revalidatePath("/", "layout");
}
