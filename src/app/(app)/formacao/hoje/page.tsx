import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, CheckCircle2, Clock, FileText, GraduationCap, ListChecks, Target } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { formatLongDate, getFinanceDay, getStudyPlan } from "@/lib/data/plano";
import { BlockView, KIND } from "@/components/lesson-block";
import { CompleteButton } from "@/components/complete-button";
import { EditorialBody } from "@/components/editorial";
import { cn } from "@/lib/cn";
import { courseName } from "@/lib/rotina";

export const metadata: Metadata = { title: "Aula do dia" };

const code = (course: number, lesson: number) => `${String(course).padStart(2, "0")}.${lesson}`;

export default async function FormacaoHojePage() {
  const ctx = await getSessionContext();
  const plan = await getStudyPlan(ctx.userId);
  if (!plan) redirect("/plano");
  const day = await getFinanceDay(ctx.userId, plan);
  if (!day) redirect("/dashboard");

  const first = day.groups[0].lesson;
  const allBlocks = day.groups.flatMap((g) => g.blocks);

  return (
    <div className="mx-auto max-w-[48rem] space-y-6">
      <Link href="/dashboard" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-navy-800 hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Estudo de hoje
      </Link>

      {/* Capa */}
      <header className="relative overflow-hidden rounded-3xl bg-navy-900 text-white shadow-xl">
        {first.cover?.url && (
          // eslint-disable-next-line @next/next/no-img-element -- imagem editorial externa com crédito e licença registrados
          <img src={first.cover.url} alt={first.cover.alt ?? ""} className="absolute inset-0 size-full object-cover opacity-45" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0b1a2b] via-[#0b1a2b]/80 to-[#0b1a2b]/30" />
        <div className="relative p-5 pt-16 sm:p-8 sm:pt-28">
          <p className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold tracking-[0.14em] text-navy-950 uppercase">
            <GraduationCap className="size-4" aria-hidden /> {courseName(plan.course)}
          </p>
          <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-gold-500 uppercase sm:text-sm">
            Módulo {String(first.course_position).padStart(2, "0")} · {first.course_title}
          </p>
          <h1 className="mt-2 font-display text-[1.6rem] leading-tight font-bold sm:text-4xl">
            {day.groups.length > 1 ? "Aula do dia" : `Aula ${code(first.course_position, first.lesson_position)} — ${first.title}`}
          </h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur">
              <Clock className="size-4 text-gold-500" aria-hidden /> {day.minutes} min
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur">
              <ListChecks className="size-4 text-gold-500" aria-hidden /> {allBlocks.length} etapas
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur">{formatLongDate(day.date)}</span>
          </div>
          {first.cover?.credit && (
            <p className="mt-4 line-clamp-2 text-[11px] text-white/50" title={first.cover.caption}>
              Imagem: {first.cover.credit}
              {first.cover.license && ` · ${first.cover.license}`}
            </p>
          )}
        </div>
      </header>

      {/* Roteiro do dia */}
      <nav aria-label="Roteiro de hoje" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <p className="mb-3 font-display text-sm font-bold tracking-[0.14em] text-gold-600 uppercase">Roteiro de hoje</p>
        <ol className="space-y-2">
          {allBlocks.map((b, i) => {
            const k = KIND[b.kind];
            const Icon = k.icon;
            return (
              <li key={`${b.lessonId}-${b.index}`}>
                <a href={`#etapa-${i + 1}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-mist">
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", k.soft)}>
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-navy-800">{b.kind === "teoria" ? b.title : b.kind === "video" ? b.title : k.label}</span>
                    <span className="block text-xs text-ink-soft">Etapa {i + 1}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-ink-soft tabular-nums">{b.minutes} min</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {day.groups.map(({ lesson, blocks, totalBlocks }, gi) => {
          const stepOffset = day.groups.slice(0, gi).reduce((sum, g) => sum + g.blocks.length, 0);
          const firstIdx = blocks[0].index;
          const last = blocks[blocks.length - 1].index;
          return (
            <section key={lesson.id} className="space-y-5">
              <div className={cn("overflow-hidden rounded-2xl border border-line bg-surface", gi > 0 && "mt-10")}>
                {gi > 0 && lesson.cover?.url && (
                  // eslint-disable-next-line @next/next/no-img-element -- imagem editorial externa com crédito registrado
                  <img src={lesson.cover.url} alt={lesson.cover.alt ?? ""} className="aspect-[21/9] w-full object-cover" />
                )}
                <div className="p-5 sm:p-6">
                  <p className="text-xs font-bold tracking-[0.14em] text-gold-600 uppercase">
                    Aula {code(lesson.course_position, lesson.lesson_position)} ·{" "}
                    {firstIdx === 0 && last === totalBlocks - 1
                      ? "aula completa hoje"
                      : firstIdx === 0
                        ? `início · etapas 1 a ${last + 1} de ${totalBlocks}`
                        : `continuação · etapas ${firstIdx + 1} a ${last + 1} de ${totalBlocks}`}
                  </p>
                  <h2 className="mt-1 font-display text-xl leading-snug font-bold text-navy-800 sm:text-2xl">{lesson.title}</h2>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-mist" aria-hidden>
                    <div className="h-full rounded-full bg-gradient-to-r from-navy-800 to-gold-500" style={{ width: `${((last + 1) / totalBlocks) * 100}%` }} />
                  </div>
                  {firstIdx === 0 && lesson.objectives.length > 0 && (
                    <div className="mt-5 rounded-xl bg-navy-900 p-4 text-white">
                      <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-gold-500 uppercase">
                        <Target className="size-4" aria-hidden /> Ao final desta aula você será capaz de
                      </p>
                      <ul className="mt-3 space-y-2 text-[15px] text-white/90">
                        {lesson.objectives.map((o) => (
                          <li key={o} className="flex gap-2">
                            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-gold-500" aria-hidden /> {o}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              {blocks.map((b, bi) => (
                <BlockView key={`${b.lessonId}-${b.index}`} block={b} step={stepOffset + bi + 1} />
              ))}

              {last === totalBlocks - 1 && lesson.references_md && (
                <details className="rounded-2xl border border-line bg-surface px-5 py-4">
                  <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-navy-800">
                    <FileText className="size-4" aria-hidden /> Referências da aula
                  </summary>
                  <EditorialBody markdown={lesson.references_md} className="text-ink [&_p]:text-base" />
                </details>
              )}
            </section>
          );
        })}

      <div className="[&>div]:border-line [&>div]:bg-surface">
        <CompleteButton area="financeiro" contentId={day.contentId} completed={day.completed} />
      </div>
    </div>
  );
}
