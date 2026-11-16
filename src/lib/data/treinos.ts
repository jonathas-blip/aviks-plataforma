import "server-only";
import { withUser } from "@/lib/db";
import { addDays, todaySP } from "@/lib/data/plano";
import { readBalance, readLook } from "@/lib/data/estrelas";

export type WorkoutProfile = { sport: string; sports: string[]; freeKit: string | null };
export type WorkoutDay = { date: string; sport: string | null; isToday: boolean; future: boolean };

/** Semana atual (segunda a domingo) com o check-in de cada dia. */
function weekOf(today: string, byDate: Map<string, string>): WorkoutDay[] {
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
  const monday = addDays(today, -dow);
  return Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return { date, sport: byDate.get(date) ?? null, isToday: date === today, future: date > today };
  });
}

function streakOf(today: string, byDate: Map<string, string>) {
  let streak = 0;
  let cursor = byDate.has(today) ? today : addDays(today, -1);
  while (byDate.has(cursor)) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/** Tudo o que a tela de treinos precisa: modalidade, mês, semana, sequência, saldo e o Vicks. */
export async function getWorkouts(userId: string, month: string) {
  const today = todaySP();
  const [y, m] = month.split("-").map(Number);
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return withUser(userId, async (tx) => {
    const [p] = await tx<{ sport: string; sports: string[]; free_kit: string | null }[]>`
      select sport, sports, free_kit from public.workout_profiles where user_id = ${userId}`;
    const rows = await tx<{ date: string; sport: string }[]>`
      select to_char(checkin_date, 'YYYY-MM-DD') as date, sport from public.workout_checkins
      where user_id = ${userId} order by checkin_date`;
    const byDate = new Map(rows.map((r) => [r.date, r.sport]));
    const days: WorkoutDay[] = Array.from({ length: daysInMonth }, (_, i) => {
      const date = `${month}-${String(i + 1).padStart(2, "0")}`;
      return { date, sport: byDate.get(date) ?? null, isToday: date === today, future: date > today };
    });
    const monthCount = days.filter((d) => d.sport).length;
    return {
      today,
      profile: p ? ({ sport: p.sport, sports: p.sports.length ? p.sports : [p.sport], freeKit: p.free_kit } satisfies WorkoutProfile) : null,
      todaySport: byDate.get(today) ?? null,
      days,
      week: weekOf(today, byDate),
      streak: streakOf(today, byDate),
      total: rows.length,
      monthCount,
      firstMonth: rows[0]?.date.slice(0, 7) ?? today.slice(0, 7),
      balance: await readBalance(tx),
      look: await readLook(tx, userId),
    };
  });
}

/** Resumo para a tela inicial e o calendário de estrelas. */
export async function getWorkoutSummary(userId: string) {
  const today = todaySP();
  return withUser(userId, async (tx) => {
    const [p] = await tx<{ sport: string; sports: string[] }[]>`select sport, sports from public.workout_profiles where user_id = ${userId}`;
    const rows = await tx<{ date: string; sport: string }[]>`
      select to_char(checkin_date, 'YYYY-MM-DD') as date, sport from public.workout_checkins
      where user_id = ${userId} and checkin_date >= ${addDays(today, -60)}`;
    const byDate = new Map(rows.map((r) => [r.date, r.sport]));
    return { sport: p?.sport ?? null, sports: p ? (p.sports.length ? p.sports : [p.sport]) : [], today, todaySport: byDate.get(today) ?? null, week: weekOf(today, byDate), streak: streakOf(today, byDate) };
  });
}

/** Datas (AAAA-MM-DD) com check-in num mês, para o calendário de estrelas. */
export async function getWorkoutDates(userId: string, month: string) {
  return withUser(userId, async (tx) => {
    const rows = await tx<{ date: string }[]>`
      select to_char(checkin_date, 'YYYY-MM-DD') as date from public.workout_checkins
      where user_id = ${userId} and to_char(checkin_date, 'YYYY-MM') = ${month}`;
    const [all] = await tx<{ n: number }[]>`select count(*)::int as n from public.workout_checkins where user_id = ${userId}`;
    return { dates: new Set(rows.map((r) => r.date)), total: all.n };
  });
}
