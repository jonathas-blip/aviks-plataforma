"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { todaySP } from "@/lib/data/plano";
import { READING_COINS, SUGGESTED_GOAL } from "@/lib/gamificacao/leitura";

export type ReadingResult = { ok: boolean; message: string };

const refresh = () => {
  for (const p of ["/leitura", "/dashboard", "/estrelas", "/loja", "/conquistas"]) revalidatePath(p);
};

/** Busca a capa no Open Library (título + autor). Sem resultado em 4 s, a tela usa uma capa desenhada. */
async function findCover(title: string, author: string | null) {
  try {
    const q = new URLSearchParams({ title, limit: "5", fields: "cover_i,title,author_name" });
    if (author) q.set("author", author);
    const res = await fetch(`https://openlibrary.org/search.json?${q}`, {
      signal: AbortSignal.timeout(4000),
      headers: { "User-Agent": "AviksGestaoDeRotina/1.0 (capas de livros)" },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { docs?: { cover_i?: number }[] };
    const id = data.docs?.find((d) => d.cover_i)?.cover_i;
    return id ? `https://covers.openlibrary.org/b/id/${id}-M.jpg` : null;
  } catch {
    return null;
  }
}

const NEW_BOOK = z.object({
  title: z.string().trim().min(1, "Informe o título do livro.").max(200),
  author: z.string().trim().max(200).optional(),
  totalPages: z.coerce.number().int().min(1).max(10000).optional(),
  dailyGoal: z.coerce.number().int().min(1).max(500).default(SUGGESTED_GOAL),
});

/** Cadastra o livro que a pessoa está lendo agora. O livro anterior em andamento fica pausado. */
export async function addBook(input: { title: string; author?: string; totalPages?: string; dailyGoal?: string }): Promise<ReadingResult> {
  const ctx = await getSessionContext();
  const parsed = NEW_BOOK.safeParse({
    title: input.title,
    author: input.author || undefined,
    totalPages: input.totalPages || undefined,
    dailyGoal: input.dailyGoal || undefined,
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Confira os dados do livro." };
  const b = parsed.data;
  const cover = await findCover(b.title, b.author ?? null);
  await withUser(ctx.userId, async (tx) => {
    await tx`update public.reading_books set status = 'pausado' where user_id = ${ctx.userId} and status = 'lendo'`;
    await tx`insert into public.reading_books (user_id, title, author, cover_url, total_pages, daily_goal, started_at)
      values (${ctx.userId}, ${b.title}, ${b.author ?? null}, ${cover}, ${b.totalPages ?? null}, ${b.dailyGoal}, ${todaySP()})`;
  });
  refresh();
  return { ok: true, message: cover ? "Livro cadastrado, com capa!" : "Livro cadastrado! Não achei a capa, então desenhei uma." };
}

/** Registra (ou corrige) as páginas lidas hoje no livro atual. */
export async function logPages(raw: number): Promise<ReadingResult> {
  const ctx = await getSessionContext();
  const pages = z.number().int().min(0).max(1000).parse(raw);
  const today = todaySP();
  const result = await withUser(ctx.userId, async (tx) => {
    const [book] = await tx<{ id: string; daily_goal: number }[]>`
      select id, daily_goal from public.reading_books where user_id = ${ctx.userId} and status = 'lendo' limit 1`;
    if (!book) return { ok: false, message: "Cadastre o livro que você está lendo." };
    // Se a estrela de hoje já foi ganha e os Vicoins já foram gastos, não deixa "desfazer" a meta.
    const [prev] = await tx<{ pages: number; goal: number }[]>`
      select pages, goal from public.reading_logs where user_id = ${ctx.userId} and log_date = ${today} and book_id = ${book.id}`;
    if (prev && prev.pages >= prev.goal && pages < prev.goal) {
      const [b] = await tx<{ balance: number }[]>`select balance from public.star_balance()`;
      if (b.balance < READING_COINS) return { ok: false, message: "Os Vicoins da leitura de hoje já foram usados na loja, então a meta fica registrada." };
    }
    await tx`insert into public.reading_logs (user_id, log_date, book_id, pages, goal)
      values (${ctx.userId}, ${today}, ${book.id}, ${pages}, ${book.daily_goal})
      on conflict (user_id, log_date, book_id) do update set pages = excluded.pages, goal = excluded.goal`;
    return pages >= book.daily_goal
      ? { ok: true, message: `Meta cumprida! +1 estrela de leitura (${READING_COINS} Vicoins).` }
      : { ok: true, message: `Registrado: ${pages} páginas. Faltam ${book.daily_goal - pages} para a meta de hoje.` };
  });
  refresh();
  return result;
}

/** Muda a meta diária do livro atual (vale a partir do próximo registro). */
export async function setGoal(raw: number): Promise<ReadingResult> {
  const ctx = await getSessionContext();
  const goal = z.number().int().min(1).max(500).parse(raw);
  await withUser(ctx.userId, (tx) => tx`update public.reading_books set daily_goal = ${goal} where user_id = ${ctx.userId} and status = 'lendo'`);
  refresh();
  return { ok: true, message: `Nova meta: ${goal} páginas por dia.` };
}

/** Marca o livro atual como concluído (vai para a lista de leituras do ano). */
export async function finishBook(id: string): Promise<ReadingResult> {
  const ctx = await getSessionContext();
  const bookId = z.string().uuid().parse(id);
  await withUser(ctx.userId, (tx) => tx`update public.reading_books set status = 'concluido', finished_at = ${todaySP()} where id = ${bookId} and user_id = ${ctx.userId}`);
  refresh();
  return { ok: true, message: "Parabéns! Livro concluído e guardado na sua lista do ano." };
}

/** Volta a ler um livro pausado (o atual, se houver, fica pausado). */
export async function resumeBook(id: string): Promise<ReadingResult> {
  const ctx = await getSessionContext();
  const bookId = z.string().uuid().parse(id);
  await withUser(ctx.userId, async (tx) => {
    await tx`update public.reading_books set status = 'pausado' where user_id = ${ctx.userId} and status = 'lendo'`;
    await tx`update public.reading_books set status = 'lendo' where id = ${bookId} and user_id = ${ctx.userId}`;
  });
  refresh();
  return { ok: true, message: "Leitura retomada." };
}
