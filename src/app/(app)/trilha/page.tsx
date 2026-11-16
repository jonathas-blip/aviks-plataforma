import type { Metadata } from "next";
import { BookOpen, Clock, Layers, Route } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { courseLessons, courseProgress, getMyLessonProgress, getTrack } from "@/lib/data/formacao";
import { Card, EmptyState, PageHeader, ProgressBar, StatusBadge } from "@/components/ui";

export const metadata: Metadata = { title: "Minha Trilha" };

export default async function TrilhaPage() {
  const ctx = await getSessionContext();
  // A equipe vê a matriz completa com o status editorial; o aluno vê apenas o que está publicado.
  const [track, progress] = await Promise.all([getTrack(ctx.userId, { onlyPublished: !ctx.isStaff }), getMyLessonProgress(ctx.userId)]);
  const completed = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));

  if (!track) {
    return (
      <>
        <PageHeader eyebrow="Formação de CFO" title="Minha Trilha" />
        {ctx.isStaff ? (
          <EmptyState icon={Route} title="Trilha não encontrada">
            A trilha de Formação Executiva não está cadastrada no banco de dados. Verifique se todas as migrations foram aplicadas.
          </EmptyState>
        ) : (
          <EmptyState icon={Route} title="Trilha em produção editorial">
            A Formação de CFO é um curso com 14 módulos. Eles aparecerão aqui assim que forem produzidos, revisados e publicados.
          </EmptyState>
        )}
      </>
    );
  }

  const published = track.courses.filter((c) => c.status === "publicado");
  const allPublishedLessons = published.flatMap(courseLessons);
  const trackDone = allPublishedLessons.filter((l) => completed.has(l.id)).length;

  return (
    <>
      <PageHeader eyebrow="Formação de CFO" title={track.title} description={track.description} />

      <Card className="mb-6">
        <div className="grid gap-5 sm:grid-cols-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-soft">Módulos no curso</p>
            <p className="mt-1 font-display text-2xl font-bold text-navy-800">{ctx.isStaff ? track.courses.length : published.length}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-soft">Módulos publicados</p>
            <p className="mt-1 font-display text-2xl font-bold text-navy-800">{published.length}</p>
          </div>
          <div className="sm:self-end">
            <ProgressBar value={allPublishedLessons.length ? (trackDone / allPublishedLessons.length) * 100 : 0} label="Progresso no curso" tone="gold" />
          </div>
        </div>
        {ctx.isStaff && (
          <p className="mt-5 rounded-lg bg-mist px-3 py-2 text-sm text-ink-soft">
            Visão da equipe: módulos em rascunho aparecem aqui com o status editorial, mas permanecem invisíveis para alunos até a publicação.
          </p>
        )}
      </Card>

      {track.courses.length === 0 ? (
        <EmptyState icon={BookOpen} title="Módulos em produção editorial">
          Os 14 módulos da Formação de CFO aparecerão aqui à medida que forem produzidos, revisados e publicados.
        </EmptyState>
      ) : (
        <ol className="space-y-4">
          {track.courses.map((course) => {
            const lessons = courseLessons(course);
            const prog = courseProgress(course, completed);
            const minutes = lessons.reduce((s, l) => s + l.minutes, 0);
            return (
              <li key={course.id} id={`curso-${course.slug}`} className="scroll-mt-24">
                <Card>
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy-800 font-display text-lg font-bold text-gold-500">
                      {course.position}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-lg font-bold text-navy-800 sm:text-xl">{course.title}</h2>
                        {ctx.isStaff && <StatusBadge status={course.status} />}
                      </div>
                      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
                        <span className="flex items-center gap-1">
                          <Layers className="size-4" aria-hidden /> Módulo {String(course.position).padStart(2, "0")}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="size-4" aria-hidden /> {lessons.length} aula(s)
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="size-4" aria-hidden /> {minutes} min
                        </span>
                      </p>
                      {course.curriculumTopics.length > 0 && (
                        <details className="group mt-3">
                          <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-navy-800">
                            Temas da matriz curricular ({course.curriculumTopics.length})
                          </summary>
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {course.curriculumTopics.map((t) => (
                              <li key={t} className="rounded-full border border-line bg-mist px-3 py-1 text-xs text-ink">
                                {t}
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                    <div className="w-full lg:w-56">
                      <ProgressBar value={prog.percent} label={`${prog.done}/${prog.total} aulas`} />
                    </div>
                  </div>
                </Card>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
