import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { requireStaff } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Avaliações e sugestões" };

type Row = { id: number; rating: number; suggestion: string | null; course_idea: string | null; created_at: Date; name: string | null };

export default async function SugestoesPage() {
  const ctx = await requireStaff();
  const rows = await withUser(ctx.userId, (tx) => tx<Row[]>`
    select f.id, f.rating, f.suggestion, f.course_idea, f.created_at, p.full_name as name
    from public.feedback f left join public.profiles p on p.id = f.user_id
    order by f.created_at desc limit 300`);

  const avg = rows.length ? rows.reduce((s, r) => s + r.rating, 0) / rows.length : 0;
  const ideas = rows.filter((r) => r.course_idea);
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: rows.filter((r) => r.rating === n).length }));

  return (
    <>
      <Link href="/admin" className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-soft hover:text-navy-800">
        <ArrowLeft className="size-4" aria-hidden /> Administração
      </Link>
      <PageHeader eyebrow="Equipe Aviks" title="Avaliações e sugestões" description="O que os alunos mandaram pelo botão Avaliar e sugerir." />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-ink-soft">Nota média</p>
          <p className="mt-1 flex items-center gap-2 font-display text-3xl font-bold text-navy-800">
            {rows.length ? avg.toFixed(1) : "–"} <Star className="size-7 fill-gold-500 text-gold-500" aria-hidden />
          </p>
          <p className="mt-1 text-xs text-ink-soft">
            {rows.length} {rows.length === 1 ? "avaliação" : "avaliações"}
          </p>
        </Card>
        <Card className="sm:col-span-2">
          <p className="text-sm text-ink-soft">Distribuição</p>
          <ul className="mt-2 space-y-1.5">
            {dist.map(({ n, c }) => (
              <li key={n} className="flex items-center gap-2 text-sm">
                <span className="w-8 font-semibold text-navy-800 tabular-nums">{n}★</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                  <span className="block h-full rounded-full bg-gold-500" style={{ width: `${rows.length ? (c / rows.length) * 100 : 0}%` }} />
                </span>
                <span className="w-8 text-right tabular-nums text-ink-soft">{c}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {ideas.length > 0 && (
        <Card className="mt-4">
          <h2 className="font-display font-semibold text-navy-800">🎓 Ideias de curso ({ideas.length})</h2>
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-ink">
            {ideas.map((r) => (
              <li key={r.id}>
                {r.course_idea} <span className="text-ink-soft">— {r.name?.split(" ")[0] ?? "aluno"}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <h2 className="mt-8 font-display text-lg font-semibold text-navy-800">Tudo o que chegou</h2>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-ink-soft">Nada ainda. Quando alguém avaliar, aparece aqui.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-2xl border border-line bg-surface p-4 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-navy-800">{r.name ?? "Aluno"}</span>
                <span className="flex items-center gap-2">
                  <span className="flex gap-0.5" aria-label={`Nota ${r.rating} de 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={n <= r.rating ? "size-4 fill-gold-500 text-gold-500" : "size-4 text-line"} aria-hidden />
                    ))}
                  </span>
                  <span className="text-xs text-ink-soft">
                    {r.created_at.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" })}
                  </span>
                </span>
              </div>
              {r.suggestion && <p className="mt-2 whitespace-pre-line text-ink">💡 {r.suggestion}</p>}
              {r.course_idea && <p className="mt-2 whitespace-pre-line text-ink">🎓 {r.course_idea}</p>}
              {!r.suggestion && !r.course_idea && <p className="mt-2 text-ink-soft">Só a nota.</p>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
