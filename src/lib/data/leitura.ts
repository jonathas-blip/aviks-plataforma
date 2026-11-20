import "server-only";
import { withUser } from "@/lib/db";
import { addDays, todaySP } from "@/lib/data/plano";

export type Book = {
  id: string;
  title: string;
  author: string | null;
  cover_url: string | null;
  total_pages: number | null;
  daily_goal: number;
  status: "lendo" | "concluido" | "pausado";
  started_at: string;
  finished_at: string | null;
  pages_read: number;
};

export type ReadingDay = { date: string; pages: number; met: boolean; isToday: boolean; future: boolean };

const mondayOf = (iso: string) => addDays(iso, -((new Date(`${iso}T12:00:00Z`).getUTCDay() + 6) % 7));

/** Tudo da Leitura Diária: livro atual, hoje, semana, sequência, livros do ano e totais. */
export async function getReading(userId: string) {
  const today = todaySP();
  const year = today.slice(0, 4);
  return withUser(userId, async (tx) => {
    const books = await tx<Book[]>`
      select b.id, b.title, b.author, b.cover_url, b.total_pages, b.daily_goal, b.status,
             to_char(b.started_at, 'YYYY-MM-DD') as started_at, to_char(b.finished_at, 'YYYY-MM-DD') as finished_at,
             coalesce((select sum(l.pages) from public.reading_logs l where l.book_id = b.id), 0)::int as pages_read
      from public.reading_books b where b.user_id = ${userId}
      order by (b.status = 'lendo') desc, coalesce(b.finished_at, b.started_at) desc`;
    const days = await tx<{ date: string; pages: number; goal: number }[]>`
      select to_char(log_date, 'YYYY-MM-DD') as date, sum(pages)::int as pages, max(goal)::int as goal
      from public.reading_logs where user_id = ${userId} group by log_date order by log_date`;
    const byDate = new Map(days.map((d) => [d.date, d]));
    const met = (d?: { pages: number; goal: number }) => !!d && d.pages >= d.goal;

    let streak = 0;
    let cursor = met(byDate.get(today)) ? today : addDays(today, -1);
    while (met(byDate.get(cursor))) {
      streak++;
      cursor = addDays(cursor, -1);
    }
    let best = 0;
    let run = 0;
    let prev: string | null = null;
    for (const d of days) {
      run = met(d) ? (prev && addDays(prev, 1) === d.date && run > 0 ? run + 1 : 1) : 0;
      best = Math.max(best, run);
      prev = d.date;
    }

    const monday = mondayOf(today);
    const week: ReadingDay[] = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(monday, i);
      const d = byDate.get(date);
      return { date, pages: d?.pages ?? 0, met: met(d), isToday: date === today, future: date > today };
    });

    const current = books.find((b) => b.status === "lendo") ?? null;
    return {
      today,
      current,
      todayPages: byDate.get(today)?.pages ?? 0,
      week,
      streak,
      bestStreak: best,
      daysMet: days.filter(met).length,
      pagesYear: days.filter((d) => d.date.startsWith(year)).reduce((s, d) => s + d.pages, 0),
      finishedYear: books.filter((b) => b.status === "concluido" && b.finished_at?.startsWith(year)),
      paused: books.filter((b) => b.status === "pausado"),
      finishedTotal: books.filter((b) => b.status === "concluido").length,
      year,
    };
  });
}
