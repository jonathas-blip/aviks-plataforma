"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { finishedLessonsOfToday, todaySP, type Area } from "@/lib/data/plano";
import { COURSES, COURSE_SWITCH_PRICE, LANGUAGES, ROUTINE, ROUTINE_KEYS, fmtMinutes, type RoutineKey } from "@/lib/rotina";
import { langCode, langRange } from "@/lib/ingles/niveis";

export type PlanState = { error?: string };

const minutes = z.coerce.number().int().min(0, "Use 0 ou mais minutos.").max(240, "Máximo de 240 minutos por seção.");
const schema = z.object({
  available: z.coerce.number().int().min(10, "Informe pelo menos 10 minutos por dia.").max(720, "Máximo de 12 horas por dia."),
  course: z.enum(COURSES.filter((c) => c.ativo).map((c) => c.slug) as [string, ...string[]], { message: "Escolha um curso disponível." }),
  language: z.enum(LANGUAGES.filter((l) => l.ativo).map((l) => l.slug) as [string, ...string[]], { message: "Escolha um idioma disponível." }),
  financeiro: minutes,
  idiomas: minutes,
  news: minutes,
  espiritualidade: minutes,
  leitura: minutes,
  esporte: minutes,
}) satisfies z.ZodType<{ available: number; course: string; language: string } & Record<RoutineKey, number>>;

export async function savePlan(_: PlanState, formData: FormData): Promise<PlanState> {
  const ctx = await getSessionContext();
  const parsed = schema.safeParse(Object.fromEntries(["available", "course", "language", ...ROUTINE_KEYS].map((k) => [k, formData.get(k) ?? 0])));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;
  const chosen = ROUTINE_KEYS.filter((k) => p[k] > 0);
  if (!chosen.length) return { error: "Escolha pelo menos uma seção para a sua rotina." };
  const short = chosen.find((k) => p[k] < ROUTINE[k].min);
  if (short) return { error: `${ROUTINE[short].short} precisa de pelo menos ${ROUTINE[short].min} minutos por dia.` };
  const total = chosen.reduce((s, k) => s + p[k], 0);
  if (total > p.available) return { error: `A rotina soma ${fmtMinutes(total)}, mais que os ${fmtMinutes(p.available)} disponíveis. Tire uma seção ou aumente seu tempo.` };

  let placement = false;
  let blocked: string | null = null;
  try {
    placement = await withUser(ctx.userId, async (tx) => {
      // Troca de curso com o atual já em andamento custa Vicoins (o progresso de cada curso fica guardado).
      const [prev] = await tx<{ course: string; language: string }[]>`select course_slug as course, language from public.study_plans where user_id = ${ctx.userId} for update`;
      if (prev && prev.course !== p.course && p.financeiro > 0) {
        const [started] = await tx<{ ok: boolean }[]>`
          select exists (select 1 from public.study_assignments where user_id = ${ctx.userId} and area = 'financeiro' and completed_at is not null) as ok`;
        if (started.ok) {
          const [b] = await tx<{ balance: number }[]>`select balance from public.star_balance()`;
          if (b.balance < COURSE_SWITCH_PRICE) {
            blocked = `Trocar de curso custa ${COURSE_SWITCH_PRICE} Vicoins e você tem ${b.balance}. Que tal concluir o curso atual?`;
            return false;
          }
          await tx`insert into public.course_switches (user_id, from_course, to_course, price)
            values (${ctx.userId}, ${prev.course}, ${p.course}, ${COURSE_SWITCH_PRICE})`;
        }
      }
      // Troca de idioma (um por vez): mesma regra do curso, se o idioma atual já tem aula concluída.
      if (prev && langCode(prev.language) !== langCode(p.language) && p.idiomas > 0) {
        const [lo, hi] = langRange(langCode(prev.language));
        const [started] = await tx<{ ok: boolean }[]>`
          select exists (select 1 from public.study_assignments a join public.study_contents c on c.id = a.content_id
            where a.user_id = ${ctx.userId} and a.area = 'idiomas' and a.completed_at is not null
              and c.sequence >= ${lo} and c.sequence < ${hi}) as ok`;
        if (started.ok) {
          const [b] = await tx<{ balance: number }[]>`select balance from public.star_balance()`;
          // O saldo já desconta uma troca de curso feita agora mesmo (mesma transação); sem saldo, desfaz tudo.
          if (b.balance < COURSE_SWITCH_PRICE) {
            blocked = `Trocar de idioma custa ${COURSE_SWITCH_PRICE} Vicoins e você tem ${b.balance}. Que tal continuar o idioma atual?`;
            throw new Error("saldo");
          }
          await tx`insert into public.course_switches (user_id, from_course, to_course, price)
            values (${ctx.userId}, ${`idioma:${prev.language}`}, ${`idioma:${p.language}`}, ${COURSE_SWITCH_PRICE})`;
        }
        // A aula de hoje (não concluída) é recalculada no novo idioma.
        await tx`delete from public.study_assignments
          where user_id = ${ctx.userId} and area = 'idiomas' and study_date = ${todaySP()} and completed_at is null`;
      }
      await tx`
        insert into public.study_plans (user_id, financeiro_minutes, news_minutes, espiritualidade_minutes, idiomas_minutes,
                                        esporte_minutes, leitura_minutes, available_minutes, course_slug, language)
        values (${ctx.userId}, ${p.financeiro}, ${p.news}, ${p.espiritualidade}, ${p.idiomas}, ${p.esporte}, ${p.leitura}, ${p.available},
                ${p.course}, ${p.language})
        on conflict (user_id) do update set
          financeiro_minutes = excluded.financeiro_minutes, news_minutes = excluded.news_minutes,
          espiritualidade_minutes = excluded.espiritualidade_minutes, idiomas_minutes = excluded.idiomas_minutes,
          esporte_minutes = excluded.esporte_minutes, leitura_minutes = excluded.leitura_minutes,
          available_minutes = excluded.available_minutes, course_slug = excluded.course_slug, language = excluded.language`;
      if (p.idiomas === 0) return false;
      // Escolheu inglês e ainda não tem nível definido nem aulas feitas: segue direto para o teste de nível.
      const [st] = await tx<{ pending: boolean }[]>`
        select not exists (select 1 from public.english_enrollment where user_id = ${ctx.userId} and language = ${langCode(p.language)})
           and not exists (select 1 from public.study_assignments a join public.study_contents c on c.id = a.content_id
             where a.user_id = ${ctx.userId} and a.area = 'idiomas' and a.completed_at is not null
               and c.sequence >= ${langRange(langCode(p.language))[0]} and c.sequence < ${langRange(langCode(p.language))[1]}) as pending`;
      return st.pending;
    });
  } catch {
    if (blocked) return { error: blocked };
    return { error: "Não foi possível salvar. Tente novamente." };
  }
  if (blocked) return { error: blocked };
  revalidatePath("/dashboard");
  redirect(placement ? "/idiomas/nivelamento?inicio=1" : "/dashboard");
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
