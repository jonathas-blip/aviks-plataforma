"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser, type Tx } from "@/lib/db";
import { todaySP, userLanguage } from "@/lib/data/plano";
import { placementResult } from "@/lib/ingles/nivelamento";
import { LANGS, langRange, levelStart, type LanguageCode } from "@/lib/ingles/niveis";

export type PlacementOutcome = { ok: boolean; level: number; cefr: string; nome: string; score: number; byBand: number[]; lang: LanguageCode };

/** Grava o ponto de entrada e libera a aula de hoje (se ainda não foi concluída) para ser recalculada. */
async function place(tx: Tx, userId: string, lang: LanguageCode, level: number, score: number | null, method: "teste" | "iniciante") {
  // Se o nível indicado ainda está em produção, começa no nível publicado mais próximo abaixo dele.
  const [lo, hi] = langRange(lang);
  const [avail] = await tx<{ level: number | null }[]>`
    select max(((sequence % 10000) / 1000)::int) as level from public.study_contents
    where area = 'idiomas' and published and sequence >= ${lo} and sequence < ${hi} and ((sequence % 10000) / 1000)::int <= ${level}`;
  const startLevel = avail?.level ?? 1;
  await tx`
    insert into public.english_enrollment (user_id, language, level, start_sequence, score, method, placed_at)
    values (${userId}, ${lang}, ${level}, ${levelStart(startLevel, lang)}, ${score}, ${method}, now())
    on conflict (user_id, language) do update set level = excluded.level, start_sequence = excluded.start_sequence,
      score = excluded.score, method = excluded.method, placed_at = now()`;
  await tx`delete from public.study_assignments
    where user_id = ${userId} and area = 'idiomas' and study_date = ${todaySP()} and completed_at is null`;
}

const ANSWERS = z.record(z.string().max(10), z.number().int().min(-1).max(5));

function outcome(lang: LanguageCode, level: number, score: number, byBand: number[]): PlacementOutcome {
  const l = LANGS[lang].levels.find((x) => x.n === level)!;
  return { ok: true, level, cefr: l.cefr, nome: l.nome, score, byBand, lang };
}

export async function submitPlacement(raw: Record<string, number>): Promise<PlacementOutcome> {
  const ctx = await getSessionContext();
  const answers = ANSWERS.parse(raw);
  const res = await withUser(ctx.userId, async (tx) => {
    const lang = await userLanguage(tx, ctx.userId);
    const r = placementResult(answers, lang);
    await place(tx, ctx.userId, lang, r.level, r.score, "teste");
    return outcome(lang, r.level, r.score, r.byBand);
  });
  for (const p of ["/idiomas", "/dashboard"]) revalidatePath(p);
  return res;
}

export async function startAsBeginner(): Promise<PlacementOutcome> {
  const ctx = await getSessionContext();
  const res = await withUser(ctx.userId, async (tx) => {
    const lang = await userLanguage(tx, ctx.userId);
    await place(tx, ctx.userId, lang, 1, null, "iniciante");
    return outcome(lang, 1, 0, []);
  });
  for (const p of ["/idiomas", "/dashboard"]) revalidatePath(p);
  return res;
}
