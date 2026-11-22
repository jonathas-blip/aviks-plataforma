import "server-only";
import { withUser, type Tx } from "@/lib/db";
import { addDays, todaySP } from "@/lib/data/plano";
import { evaluate, weeklyBonusFor, type Stats } from "@/lib/gamificacao/conquistas";

const mondayOf = (iso: string) => addDays(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));

function bestRun(dates: string[]) {
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of dates) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

/** Números que as conquistas medem (sob a RLS da própria pessoa). */
export async function readStats(tx: Tx, userId: string): Promise<Stats> {
  const days = await tx<{ date: string; planned: number; done: number }[]>`
    select to_char(study_date, 'YYYY-MM-DD') as date,
           count(*) filter (where content_id is not null)::int as planned,
           count(*) filter (where completed_at is not null)::int as done
    from public.study_assignments where user_id = ${userId}
    group by study_date order by study_date`;
  const [c] = await tx<{ lessons: number; news: number; bible: number; english: number; assessments: number; items: number; books: number; plays: number }[]>`
    select
      (select count(*)::int from public.lesson_progress where user_id = ${userId} and status = 'concluida') as lessons,
      (select count(distinct content_id)::int from public.study_assignments where user_id = ${userId} and area = 'news' and completed_at is not null) as news,
      (select count(distinct content_id)::int from public.study_assignments where user_id = ${userId} and area = 'espiritualidade' and completed_at is not null) as bible,
      (select count(distinct content_id)::int from public.study_assignments where user_id = ${userId} and area = 'idiomas' and completed_at is not null) as english,
      (select count(*)::int from public.assessments a
         where exists (select 1 from public.assessment_attempts t
                       where t.assessment_id = a.id and t.user_id = ${userId} and t.submitted_at is not null and t.score >= a.passing_score)) as assessments,
      (select count(*)::int from public.avatar_purchases where user_id = ${userId}) as items,
      (select count(*)::int from public.reading_books where user_id = ${userId} and status = 'concluido') as books,
      (select coalesce(max(play_count), 0)::int from public.vicks_state where user_id = ${userId}) as plays`;
  const readingDays = await tx<{ date: string }[]>`
    select to_char(log_date, 'YYYY-MM-DD') as date from public.reading_logs where user_id = ${userId}
    group by log_date having sum(pages) >= max(goal) order by log_date`;
  const workouts = await tx<{ date: string }[]>`
    select to_char(checkin_date, 'YYYY-MM-DD') as date from public.workout_checkins where user_id = ${userId} order by checkin_date`;
  const presence = await tx<{ date: string }[]>`
    select to_char(checkin_date, 'YYYY-MM-DD') as date from public.daily_checkins where user_id = ${userId}`;
  const [social] = await tx<{ friends: number; best_partnership: number; gifts_sent: number }[]>`select * from public.my_social_stats()`;
  const weeks = new Map<string, number>();
  for (const p of presence) weeks.set(mondayOf(p.date), (weeks.get(mondayOf(p.date)) ?? 0) + 1);

  return {
    sections: days.reduce((s, d) => s + d.done, 0),
    fullDays: days.filter((d) => d.planned > 0 && d.done >= d.planned).length,
    studyStreak: bestRun(days.filter((d) => d.done > 0).map((d) => d.date)),
    lessons: c.lessons,
    assessments: c.assessments,
    news: c.news,
    bible: c.bible,
    english: c.english,
    workouts: workouts.length,
    workoutStreak: bestRun(workouts.map((w) => w.date)),
    perfectWeeks: [...weeks.values()].filter((n) => n >= 7).length,
    items: c.items,
    books: c.books,
    readingStreak: bestRun(readingDays.map((d) => d.date)),
    vicksPlays: c.plays,
    friends: social?.friends ?? 0,
    partnership: social?.best_partnership ?? 0,
    giftsSent: social?.gifts_sent ?? 0,
    // Mesma conta do nível em getStudyStats (plano.ts): 10 pontos por seção + 20 por dia completo, 150 por nível.
    level: Math.floor((days.reduce((s, d) => s + d.done, 0) * 10 + days.filter((d) => d.planned > 0 && d.done >= d.planned).length * 20) / 150) + 1,
  };
}

export async function readClaimed(tx: Tx, userId: string) {
  const rows = await tx<{ badge_id: string }[]>`select badge_id from public.achievement_claims where user_id = ${userId}`;
  return new Set(rows.map((r) => r.badge_id));
}

export async function getAchievements(userId: string) {
  return withUser(userId, async (tx) => evaluate(await readStats(tx, userId), await readClaimed(tx, userId)));
}

// ---------------------------------------------------------------------------
// Presença diária e bônus semanal
// ---------------------------------------------------------------------------

/**
 * Semana atual de presença e bônus. Uma semana (segunda a domingo) com check-in nos 7 dias é
 * "perfeita" e rende Vicoins; semanas perfeitas seguidas aumentam o bônus; uma falha zera a escada.
 */
export async function readPresence(tx: Tx, userId: string) {
  const today = todaySP();
  const monday = mondayOf(today);
  const rows = await tx<{ date: string }[]>`
    select to_char(checkin_date, 'YYYY-MM-DD') as date from public.daily_checkins where user_id = ${userId} order by checkin_date`;
  const claimedRows = await tx<{ week: string; coins: number }[]>`
    select to_char(week_start, 'YYYY-MM-DD') as week, coins from public.weekly_bonus where user_id = ${userId}`;
  const dates = new Set(rows.map((r) => r.date));
  const claimed = new Map(claimedRows.map((r) => [r.week, r.coins]));
  const perfect = (week: string) => Array.from({ length: 7 }, (_, i) => addDays(week, i)).every((d) => dates.has(d));

  // Semanas perfeitas seguidas que terminam em `week` (inclusive).
  const ladder = (week: string) => {
    let n = 0;
    let w = week;
    while (perfect(w)) {
      n++;
      w = addDays(w, -7);
    }
    return n;
  };

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(monday, i);
    return { date, checked: dates.has(date), isToday: date === today, future: date > today, missed: date < today && !dates.has(date) };
  });
  const brokeThisWeek = days.some((d) => d.missed);
  const previousLadder = ladder(addDays(monday, -7));
  const thisWeekBonus = weeklyBonusFor(previousLadder + 1);

  // Semanas perfeitas ainda não coletadas (a atual, se já completou os 7 dias, e anteriores).
  const pending = [...new Set(rows.map((r) => mondayOf(r.date)))]
    .filter((w) => !claimed.has(w) && perfect(w))
    .sort()
    .map((w) => ({ week: w, coins: weeklyBonusFor(ladder(w)) }));

  const month = today.slice(0, 7);
  const monthCount = rows.filter((r) => r.date.startsWith(month)).length;
  const [gift] = await tx<{ item_slug: string }[]>`select item_slug from public.monthly_gifts where user_id = ${userId} and month = ${month}`;
  return {
    today,
    monday,
    monthCount,
    giftTaken: gift?.item_slug ?? null,
    days,
    todayChecked: dates.has(today),
    brokeThisWeek,
    ladder: previousLadder + (perfect(monday) ? 1 : 0),
    thisWeekBonus,
    pending,
    totalWeeks: claimed.size,
  };
}

export async function getPresence(userId: string) {
  return withUser(userId, (tx) => readPresence(tx, userId));
}
