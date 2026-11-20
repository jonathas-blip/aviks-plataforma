import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, BookOpen, CheckCircle2, ChevronRight, ClipboardCheck, Clock, GraduationCap, Layers, Lock, PlayCircle } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { CFO_MODULES, courseLessons, courseProgress, getMyLessonProgress, getTrack, type CourseSummary } from "@/lib/data/formacao";
import { listAssessments } from "@/lib/data/avaliacoes";
import { getFinanceBlockProgress } from "@/lib/data/plano";
import { EmptyState, PageHeader } from "@/components/ui";
import { BackLink } from "@/components/back-link";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Curso de Formação de CFO" };

const pad = (n: number) => String(n).padStart(2, "0");
const fmtMinutes = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h${m % 60 ? ` ${m % 60}min` : ""}` : `${m} min`);

type ModuleState = "concluido" | "andamento" | "disponivel" | "breve";

const STATE: Record<ModuleState, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  concluido: { label: "Concluído", className: "bg-success/10 text-success", icon: CheckCircle2 },
  andamento: { label: "Em andamento", className: "bg-gold-100 text-gold-600", icon: PlayCircle },
  disponivel: { label: "Disponível", className: "bg-navy-100 text-navy-800", icon: BookOpen },
  breve: { label: "Em produção", className: "bg-mist text-ink-soft", icon: Lock },
};

/**
 * O Curso de Formação de CFO é um único curso com 14 módulos.
 * (No banco, cada módulo da matriz é um registro de "curso" da trilha; aqui a trilha inteira é o curso.)
 */
export default async function MeusCursosPage() {
  const ctx = await getSessionContext();
  const [track, progress, assessments, blocks] = await Promise.all([
    getTrack(ctx.userId, { onlyPublished: true }),
    getMyLessonProgress(ctx.userId),
    listAssessments(ctx.userId),
    getFinanceBlockProgress(ctx.userId),
  ]);

  if (!track) {
    return (
      <>
        <PageHeader eyebrow="Meus Cursos" title="Curso de Formação de CFO" />
        <EmptyState icon={GraduationCap} title="Curso em produção editorial">
          Os módulos do Curso de Formação de CFO aparecem aqui assim que forem publicados.
        </EmptyState>
      </>
    );
  }

  const completed = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));
  const touched = new Set(progress.map((p) => p.lesson_id));
  const assessmentBy = new Map(assessments.map((a) => [a.course_position, a]));

  // Aulas publicadas por módulo; módulos ainda não publicados aparecem como "em produção".
  const byPosition = new Map(track.courses.map((c) => [c.position, c]));
  const modules = CFO_MODULES.map(({ position, title }) => {
    const c: CourseSummary = byPosition.get(position) ?? { id: `m${position}`, slug: `modulo-${position}`, title, status: "rascunho", position, curriculumTopics: [], modules: [] };
    const pub: CourseSummary = { ...c, modules: c.status === "publicado" ? c.modules : [] };
    const lessons = courseLessons(pub);
    const lessonsProg = courseProgress(pub, completed);
    // Avanço por etapas: o dia concluído já move a barra, mesmo com a aula pela metade.
    const steps = lessons.reduce((s, l) => {
      const b = blocks.byLesson.get(l.id);
      return { done: s.done + (completed.has(l.id) ? (b?.total ?? 0) : (b?.done ?? 0)), total: s.total + (b?.total ?? 0) };
    }, { done: 0, total: 0 });
    const prog = { ...lessonsProg, percent: steps.total ? (steps.done / steps.total) * 100 : lessonsProg.percent };
    const minutes = lessons.reduce((s, l) => s + l.minutes, 0);
    const started = lessons.some((l) => touched.has(l.id) || (blocks.byLesson.get(l.id)?.done ?? 0) > 0);
    const state: ModuleState =
      lessons.length === 0 ? "breve" : prog.done === prog.total ? "concluido" : started ? "andamento" : "disponivel";
    return { course: c, lessons, prog, minutes, state, assessment: assessmentBy.get(c.position) };
  });

  const total = modules.reduce((s, m) => s + m.lessons.length, 0);
  const done = modules.reduce((s, m) => s + m.prog.done, 0);
  const pct = blocks.total ? Math.round((blocks.done / blocks.total) * 100) : total ? Math.round((done / total) * 100) : 0;
  const available = modules.filter((m) => m.state !== "breve").length;
  const finished = modules.filter((m) => m.state === "concluido").length;
  const current = modules.find((m) => m.state === "andamento") ?? modules.find((m) => m.state === "disponivel");
  const passed = assessments.filter((a) => (a.best_score ?? -1) >= a.passing_score).length;

  return (
    <div className="space-y-6">
      <BackLink href="/cursos" label="Meus Cursos" />

      {/* O curso */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0b1a2b] via-[#10243a] to-[#1d3f63] p-5 text-white shadow-xl sm:p-7">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-gold-500/10 blur-2xl" />
        <div className="relative flex items-start gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gold-500 text-navy-950 shadow-lg sm:size-16">
            <GraduationCap className="size-8" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.18em] text-gold-500 uppercase">Curso livre · {modules.length} módulos</p>
            <h2 className="mt-1 font-display text-2xl leading-tight font-bold sm:text-3xl">Curso de Formação de CFO</h2>
            <p className="mt-2 line-clamp-3 max-w-2xl text-sm text-white/75">{track.description}</p>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-3 gap-2 sm:gap-3">
          <Pill value={`${finished}/${modules.length}`} label="módulos concluídos" />
          <Pill value={`${done}/${total}`} label="aulas concluídas" />
          <Pill value={`${passed}`} label={passed === 1 ? "avaliação aprovada" : "avaliações aprovadas"} />
        </div>

        <div className="relative mt-4">
          <div className="flex items-center justify-between text-xs text-white/70">
            <span>Progresso no curso</span>
            <span className="font-semibold text-white">{pct}%</span>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-xs text-white/60">
            {available} de {modules.length} módulos já publicados · os demais chegam ao longo da formação.
          </p>
        </div>

        <Link
          href="/formacao/hoje"
          className="relative mt-5 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gold-500 px-4 text-sm font-bold text-navy-950 transition-colors hover:bg-gold-100 sm:inline-flex"
        >
          {current ? `Continuar · Módulo ${pad(current.course.position)}` : "Abrir a aula de hoje"} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </section>

      {/* Módulos */}
      <section>
        <h2 className="mb-3 flex items-center gap-2 font-display text-lg font-bold text-navy-800">
          <Layers className="size-5 text-gold-600" aria-hidden /> Módulos do curso
        </h2>
        <ol className="space-y-3">
          {modules.map((m) => {
            const st = STATE[m.state];
            const Icon = st.icon;
            const modPct = Math.round(m.prog.percent);
            return (
              <li key={m.course.id}>
                <details className={cn("group rounded-2xl border bg-surface shadow-sm", m.state === "andamento" ? "border-gold-500" : "border-line", m.state === "breve" && "opacity-75")}>
                  <summary className="flex cursor-pointer list-none items-center gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
                    <span
                      className={cn(
                        "flex size-12 shrink-0 flex-col items-center justify-center rounded-xl font-display leading-none",
                        m.state === "concluido" ? "bg-success text-white" : m.state === "breve" ? "bg-mist text-ink-soft" : "bg-navy-800 text-gold-500",
                      )}
                    >
                      <span className="text-[9px] font-semibold tracking-wider uppercase opacity-80">Mód.</span>
                      <span className="text-lg font-bold">{pad(m.course.position)}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-[15px] leading-snug font-bold text-navy-800 sm:text-base">{m.course.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-soft">
                        <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-semibold", st.className)}>
                          <Icon className="size-3.5" aria-hidden /> {st.label}
                        </span>
                        {m.lessons.length > 0 && (
                          <>
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="size-3.5" aria-hidden /> {m.prog.done}/{m.lessons.length} aulas
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="size-3.5" aria-hidden /> {fmtMinutes(m.minutes)}
                            </span>
                          </>
                        )}
                      </span>
                      {m.lessons.length > 0 && (
                        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-mist">
                          <span className={cn("block h-full rounded-full", m.state === "concluido" ? "bg-success" : "bg-gold-500")} style={{ width: `${modPct}%` }} />
                        </span>
                      )}
                    </span>
                    <ChevronRight className="size-5 shrink-0 text-ink-soft transition-transform group-open:rotate-90" aria-hidden />
                  </summary>

                  <div className="border-t border-line px-4 pt-3 pb-4 sm:px-5">
                    {m.lessons.length > 0 ? (
                      <ul className="space-y-1.5">
                        {m.lessons.map((l) => {
                          const ok = completed.has(l.id);
                          return (
                            <li key={l.id} className="flex items-start gap-2.5 text-sm">
                              {ok ? (
                                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-label="Concluída" />
                              ) : (
                                <span aria-hidden className="mt-1 size-3 shrink-0 rounded-full border-2 border-line" />
                              )}
                              <span className={cn("min-w-0 flex-1", ok ? "text-ink-soft" : "text-ink")}>
                                <span className="font-semibold">
                                  Aula {pad(m.course.position)}.{l.position}
                                </span>{" "}
                                · {l.title}
                              </span>
                              <span className="shrink-0 text-xs text-ink-soft">
                                {!ok && (blocks.byLesson.get(l.id)?.done ?? 0) > 0
                                  ? `${blocks.byLesson.get(l.id)!.done}/${blocks.byLesson.get(l.id)!.total} etapas`
                                  : `${l.minutes} min`}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-sm text-ink-soft">Este módulo está em produção e aparece aqui assim que for publicado.</p>
                    )}

                    {m.course.curriculumTopics.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-semibold tracking-wide text-ink-soft uppercase">Temas do módulo</p>
                        <ul className="mt-2 flex flex-wrap gap-1.5">
                          {m.course.curriculumTopics.map((t) => (
                            <li key={t} className="rounded-full border border-line bg-mist px-2.5 py-1 text-xs text-ink">
                              {t}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {m.assessment && m.state !== "concluido" && m.assessment.best_score === null && (
                      <p className="mt-4 flex min-h-11 items-center gap-2 rounded-xl border border-line bg-mist px-3 text-sm text-ink-soft">
                        <Lock className="size-4" aria-hidden /> A avaliação final libera quando você concluir as aulas deste módulo.
                      </p>
                    )}
                    {m.assessment && (m.state === "concluido" || m.assessment.best_score !== null) && (
                      <Link
                        href={`/avaliacoes/${m.assessment.id}`}
                        className="mt-4 flex min-h-11 items-center gap-2 rounded-xl border border-gold-500/50 bg-gold-100 px-3 text-sm font-semibold text-navy-800 hover:border-gold-500"
                      >
                        {(m.assessment.best_score ?? -1) >= m.assessment.passing_score ? (
                          <Award className="size-4 text-success" aria-hidden />
                        ) : (
                          <ClipboardCheck className="size-4 text-gold-600" aria-hidden />
                        )}
                        Avaliação final do módulo
                        {m.assessment.best_score !== null && <span className="ml-auto text-xs text-ink-soft">melhor nota {m.assessment.best_score}</span>}
                      </Link>
                    )}
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

function Pill({ value, label }: { value: string; label: string }) {
  return (
    <div className="rounded-2xl bg-white/[0.07] px-3 py-3 ring-1 ring-white/10">
      <p className="font-display text-lg leading-tight font-bold tabular-nums sm:text-xl">{value}</p>
      <p className="text-[11px] leading-tight text-white/65 sm:text-xs">{label}</p>
    </div>
  );
}
