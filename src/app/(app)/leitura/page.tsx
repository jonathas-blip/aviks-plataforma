import type { Metadata } from "next";
import { BookOpen, Flame, Library, Trophy } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getReading } from "@/lib/data/leitura";
import { READING_COINS } from "@/lib/gamificacao/leitura";
import { BookCover } from "@/components/book-cover";
import { StarIcon } from "@/components/avatar";
import { cn } from "@/lib/cn";
import { FinishButton, GoalEditor, LogPages, NewBookForm, ResumeButton } from "./reading-controls";

export const metadata: Metadata = { title: "Leitura Diária" };

const WEEK = ["S", "T", "Q", "Q", "S", "S", "D"];
const fmt = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" });

export default async function LeituraPage() {
  const ctx = await getSessionContext();
  const r = await getReading(ctx.userId);
  const b = r.current;
  const progress = b?.total_pages ? Math.min(100, Math.round((b.pages_read / b.total_pages) * 100)) : null;
  const daysLeft = b?.total_pages && b.daily_goal ? Math.max(0, Math.ceil((b.total_pages - b.pages_read) / b.daily_goal)) : null;

  return (
    <div className="mx-auto max-w-[52rem] space-y-6">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a1a63] via-[#4b2fa0] to-[#7b5ce0] p-5 text-white shadow-xl sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <p className="relative text-xs font-semibold tracking-[0.18em] text-white/80 uppercase">Leitura Diária</p>
        {b ? (
          <div className="relative mt-3 flex gap-4">
            <BookCover title={b.title} author={b.author} url={b.cover_url} className="w-24 shrink-0 sm:w-28" />
            <div className="min-w-0">
              <h1 className="font-display text-xl leading-tight font-bold sm:text-2xl">{b.title}</h1>
              {b.author && <p className="mt-0.5 text-sm text-white/80">{b.author}</p>}
              <p className="mt-2 text-sm text-white/85">
                {b.pages_read} páginas lidas{b.total_pages ? ` de ${b.total_pages}` : ""} · meta de {b.daily_goal} por dia
              </p>
              {progress !== null && (
                <>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full rounded-full bg-white" style={{ width: `${progress}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-white/75">
                    {progress}% · {daysLeft === 0 ? "última página à vista!" : `cerca de ${daysLeft} ${daysLeft === 1 ? "dia" : "dias"} no seu ritmo`}
                  </p>
                </>
              )}
            </div>
          </div>
        ) : (
          <h1 className="relative mt-1 font-display text-2xl font-bold">Que livro você está lendo?</h1>
        )}

        <div className="relative mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <Pill icon={Flame} value={`${r.streak}`} label={r.streak === 1 ? "dia de leitura seguido" : "dias de leitura seguidos"} />
          <Pill icon={BookOpen} value={`${r.pagesYear}`} label={`páginas em ${r.year}`} />
          <Pill icon={Trophy} value={`${r.finishedYear.length}`} label={r.finishedYear.length === 1 ? `livro em ${r.year}` : `livros em ${r.year}`} />
        </div>

        <div className="relative mt-4 flex items-center justify-between gap-1 rounded-2xl bg-white/10 px-2 py-3 sm:px-4">
          {r.week.map((d, i) => (
            <div key={d.date} className="flex flex-1 flex-col items-center gap-1.5">
              <span className={cn("text-[11px] font-semibold", d.isToday ? "text-white" : "text-white/70")}>{WEEK[i]}</span>
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-xs font-bold",
                  d.met ? "bg-white/25" : d.pages > 0 ? "bg-white/15" : d.future ? "bg-white/5 text-white/40" : "bg-white/10 text-white/70",
                  d.isToday && "ring-2 ring-white",
                )}
                title={d.pages ? `${d.pages} páginas` : undefined}
              >
                {d.met ? <StarIcon tier="leitura" className="size-7" /> : d.pages > 0 ? d.pages : Number(d.date.slice(8))}
              </span>
            </div>
          ))}
        </div>

        {b && (
          <div className="relative mt-5">
            <LogPages bookId={b.id} todayPages={r.todayPages} goal={b.daily_goal} />
          </div>
        )}
      </section>

      {b ? (
        <section className="space-y-4 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
          <GoalEditor goal={b.daily_goal} />
          <FinishButton bookId={b.id} title={b.title} />
          <details className="group">
            <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-[#4b2fa0]">Começar outro livro</summary>
            <div className="mt-3">
              <p className="mb-3 text-sm text-ink-soft">O livro atual fica pausado e você pode retomá-lo depois.</p>
              <NewBookForm />
            </div>
          </details>
        </section>
      ) : (
        <section className="rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-5">
          <p className="mb-4 text-sm text-ink-soft">
            Cadastre o livro, defina quantas páginas quer ler por dia e registre a leitura. Cada dia com a meta cumprida vale uma estrela de leitura (+{READING_COINS} Vicoins).
          </p>
          <NewBookForm />
        </section>
      )}

      {r.paused.length > 0 && (
        <section>
          <h2 className="mb-3 font-display text-lg font-bold text-navy-800">Pausados</h2>
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {r.paused.map((p) => (
              <li key={p.id} className="flex flex-col gap-1.5">
                <BookCover title={p.title} author={p.author} url={p.cover_url} />
                <p className="line-clamp-2 text-xs font-semibold text-navy-800">{p.title}</p>
                <ResumeButton bookId={p.id} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <Library className="size-5 text-[#6d28d9]" aria-hidden /> Minhas leituras de {r.year}
        </h2>
        {r.finishedYear.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-surface p-5 text-center text-sm text-ink-soft">
            Os livros que você concluir este ano aparecem aqui, como uma estante.
          </p>
        ) : (
          <ol className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {r.finishedYear.map((f, i) => (
              <li key={f.id} className="flex flex-col gap-1.5">
                <div className="relative">
                  <BookCover title={f.title} author={f.author} url={f.cover_url} />
                  <span className="absolute -top-2 -left-2 flex size-7 items-center justify-center rounded-full bg-gold-500 text-xs font-bold text-navy-950 shadow">{r.finishedYear.length - i}</span>
                </div>
                <p className="line-clamp-2 text-xs font-semibold text-navy-800">{f.title}</p>
                {f.finished_at && <p className="text-[11px] text-ink-soft">concluído em {fmt(f.finished_at)}</p>}
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function Pill({ icon: Icon, value, label }: { icon: typeof Flame; value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 px-3 py-3 ring-1 ring-white/15">
      <Icon className="size-5 text-white/90" aria-hidden />
      <p className="mt-1 font-display text-lg leading-tight font-bold tabular-nums sm:text-xl">{value}</p>
      <p className="text-[11px] leading-tight text-white/75 sm:text-xs">{label}</p>
    </div>
  );
}
