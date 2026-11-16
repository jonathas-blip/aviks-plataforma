"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser, type Tx } from "@/lib/db";
import { todaySP } from "@/lib/data/plano";
import { placementResult } from "@/lib/ingles/nivelamento";
import { LEVELS, levelStart } from "@/lib/ingles/niveis";

export type PlacementOutcome = { ok: boolean; level: number; cefr: string; nome: string; score: number; byBand: number[] };

/** Grava o ponto de entrada e libera a aula de hoje (se ainda não foi concluída) para ser recalculada. */
async function place(tx: Tx, userId: string, level: number, score: number | null, method: "teste" | "iniciante") {
  // Se o nível indicado ainda está em produção, começa no nível publicado mais próximo abaixo dele.
  const [avail] = await tx<{ level: number | null }[]>`
    select max((sequence / 1000)::int) as level from public.study_contents
    where area = 'idiomas' and published and (sequence / 1000)::int <= ${level}`;
  const startLevel = avail?.level ?? 1;
  await tx`
    insert into public.english_enrollment (user_id, level, start_sequence, score, method, placed_at)
    values (${userId}, ${level}, ${levelStart(startLevel)}, ${score}, ${method}, now())
    on conflict (user_id) do update set level = excluded.level, start_sequence = excluded.start_sequence,
      score = excluded.score, method = excluded.method, placed_at = now()`;
  await tx`delete from public.study_assignments
    where user_id = ${userId} and area = 'idiomas' and study_date = ${todaySP()} and completed_at is null`;
}

const ANSWERS = z.record(z.string().max(10), z.number().int().min(-1).max(5));

export async function submitPlacement(raw: Record<string, number>): Promise<PlacementOutcome> {
  const ctx = await getSessionContext();
  const { level, byBand, score } = placementResult(ANSWERS.parse(raw));
  await withUser(ctx.userId, (tx) => place(tx, ctx.userId, level, score, "teste"));
  for (const p of ["/idiomas", "/dashboard"]) revalidatePath(p);
  const l = LEVELS.find((x) => x.n === level)!;
  return { ok: true, level, cefr: l.cefr, nome: l.nome, score, byBand };
}

export async function startAsBeginner(): Promise<PlacementOutcome> {
  const ctx = await getSessionContext();
  await withUser(ctx.userId, (tx) => place(tx, ctx.userId, 1, null, "iniciante"));
  for (const p of ["/idiomas", "/dashboard"]) revalidatePath(p);
  return { ok: true, level: 1, cefr: "A1", nome: "Starter", score: 0, byBand: [] };
}
