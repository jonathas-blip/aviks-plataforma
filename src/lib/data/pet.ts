import "server-only";
import { withUser, type Tx } from "@/lib/db";
import { CONSUMABLES, START, advance, careCoins, type PetState } from "@/lib/gamificacao/pet";

const POTION_SLUGS = CONSUMABLES.filter((c) => c.tipo === "pocao").map((c) => c.slug);

type Row = { fome: string; energia: string; alegria: string; saude: string; sleeping: boolean; hurt: boolean; sick: boolean; updated_at: Date };

const spDay = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" });

/**
 * Estado atual do Vicks (cria na primeira vez). Trava a linha, avança as barras até agora, grava o estado e soma o
 * bem-estar de cada hora em vicks_care_days (base da nota semanal). Como grava sempre, nenhuma hora conta duas vezes.
 */
export async function readPet(tx: Tx, userId: string): Promise<PetState> {
  await tx`insert into public.vicks_state (user_id, fome, energia, alegria, saude)
    values (${userId}, ${START.fome}, ${START.energia}, ${START.alegria}, ${START.saude}) on conflict (user_id) do nothing`;
  const [r] = await tx<Row[]>`select fome, energia, alegria, saude, sleeping, hurt, sick, updated_at from public.vicks_state where user_id = ${userId} for update`;
  const days = new Map<string, { hours: number; sum: number }>();
  const pet = advance(
    {
      fome: Number(r.fome),
      energia: Number(r.energia),
      alegria: Number(r.alegria),
      saude: Number(r.saude),
      sleeping: r.sleeping,
      hurt: r.hurt,
      sick: r.sick,
      updatedAt: r.updated_at.toISOString(),
    },
    new Date(),
    (at, hours, score) => {
      const d = spDay.format(at);
      const cur = days.get(d) ?? { hours: 0, sum: 0 };
      cur.hours += hours;
      cur.sum += hours * score;
      days.set(d, cur);
    },
  );
  for (const [day, v] of days) {
    if (v.hours <= 0) continue;
    await tx`insert into public.vicks_care_days (user_id, day, hours, score_sum) values (${userId}, ${day}, ${v.hours}, ${v.sum})
      on conflict (user_id, day) do update set hours = vicks_care_days.hours + excluded.hours, score_sum = vicks_care_days.score_sum + excluded.score_sum`;
  }
  await savePet(tx, userId, pet);
  return pet;
}

export async function savePet(tx: Tx, userId: string, s: PetState) {
  await tx`update public.vicks_state set fome = ${s.fome}, energia = ${s.energia}, alegria = ${s.alegria}, saude = ${s.saude},
    sleeping = ${s.sleeping}, hurt = ${s.hurt}, sick = ${s.sick}, updated_at = ${s.updatedAt} where user_id = ${userId}`;
}

export async function getPet(userId: string) {
  return withUser(userId, (tx) => readPet(tx, userId));
}

/** Segunda-feira da semana passada (São Paulo), no formato AAAA-MM-DD. */
function lastWeekStart(now = new Date()) {
  const today = new Date(`${spDay.format(now)}T12:00:00Z`);
  const dow = (today.getUTCDay() + 6) % 7; // 0 = segunda
  today.setUTCDate(today.getUTCDate() - dow - 7);
  return today.toISOString().slice(0, 10);
}

export type CareReport = { weekStart: string; score: number; coins: number };

/** Nota do cuidado da semana passada, se ainda não foi resgatada (null se não há horas registradas). */
export async function readCareReport(tx: Tx, userId: string): Promise<CareReport | null> {
  const weekStart = lastWeekStart();
  const [done] = await tx`select 1 from public.vicks_care_rewards where user_id = ${userId} and week_start = ${weekStart}`;
  if (done) return null;
  const [w] = await tx<{ hours: string | null; sum: string | null }[]>`
    select sum(hours) as hours, sum(score_sum) as sum from public.vicks_care_days
    where user_id = ${userId} and day >= ${weekStart}::date and day < ${weekStart}::date + 7`;
  const hours = Number(w?.hours ?? 0);
  if (hours < 1) return null;
  const score = Math.round(Number(w.sum) / hours);
  return { weekStart, score, coins: careCoins(score) };
}

/** Ranking de um jogo: `score` é o placar (Toque rápido) ou a rodada alcançada (Ache o diferente). */
export type GameRank = { pos: number; nome: string; score: number; seconds: number; is_me: boolean };
export type GameBoard = { mine: { score: number; seconds: number } | null; ranking: GameRank[] };

/** Recorde da pessoa e os 10 melhores do Toque rápido, do Ache o diferente e da Memória (por tempo). */
export async function getGameBoards(userId: string): Promise<{ tap: GameBoard; odd: GameBoard; memory: GameBoard }> {
  return withUser(userId, async (tx) => {
    const [t] = await tx<{ score: number; seconds: number }[]>`
      select best_score as score, best_seconds as seconds from public.vicks_tap_records where user_id = ${userId}`;
    const tr = await tx<GameRank[]>`select pos, nome, best_score as score, best_seconds as seconds, is_me from public.vicks_tap_ranking()`;
    const [o] = await tx<{ score: number; seconds: number }[]>`
      select best_level as score, best_seconds as seconds from public.vicks_odd_records where user_id = ${userId}`;
    const or = await tx<GameRank[]>`select pos, nome, best_level as score, best_seconds as seconds, is_me from public.vicks_odd_ranking()`;
    // Memória: o recorde é o MENOR tempo; `score` aqui são as jogadas da partida mais rápida.
    const [m] = await tx<{ score: number; seconds: number }[]>`
      select best_moves as score, best_seconds as seconds from public.vicks_memory_records where user_id = ${userId}`;
    const mr = await tx<GameRank[]>`select pos, nome, best_moves as score, best_seconds as seconds, is_me from public.vicks_memory_ranking()`;
    return { tap: { mine: t ?? null, ranking: [...tr] }, odd: { mine: o ?? null, ranking: [...or] }, memory: { mine: m ?? null, ranking: [...mr] } };
  });
}

export async function getCareReport(userId: string) {
  return withUser(userId, (tx) => readCareReport(tx, userId));
}

/** Poções já usadas hoje (dia de São Paulo): cada uma vale no máximo uma vez por dia. */
export async function readPotionsToday(tx: Tx, userId: string): Promise<string[]> {
  const rows = await tx<{ item_slug: string }[]>`select distinct item_slug from public.vicks_uses
    where user_id = ${userId} and item_slug = any(${POTION_SLUGS})
      and (created_at at time zone 'America/Sao_Paulo')::date = (now() at time zone 'America/Sao_Paulo')::date`;
  return rows.map((r) => r.item_slug);
}

export async function getPotionsToday(userId: string) {
  return withUser(userId, (tx) => readPotionsToday(tx, userId));
}

/** Vicoins já ganhos hoje nos jogos (para mostrar quanto falta até o limite do dia). */
export async function getPlayCoinsToday(userId: string) {
  return withUser(userId, async (tx) => {
    const [r] = await tx<{ coins: number }[]>`select coins from public.vicks_play_rewards
      where user_id = ${userId} and day = (now() at time zone 'America/Sao_Paulo')::date`;
    return r?.coins ?? 0;
  });
}
