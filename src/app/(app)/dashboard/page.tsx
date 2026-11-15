import type { Metadata } from "next";
import { ArrowRight, Clock, GraduationCap, Newspaper } from "lucide-react";
import { firstName, getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { getMyLessonProgress, getTrack, courseLessons, resolveCurrentStudy } from "@/lib/data/formacao";
import { formatDate, getCurrentEdition, plainExcerpt } from "@/lib/data/news";
import { ButtonLink, Card, ProgressBar, Stat } from "@/components/ui";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const ctx = await getSessionContext();
  const [track, progress, edition, editionsRead] = await Promise.all([
    getTrack(ctx.userId, { onlyPublished: true }),
    getMyLessonProgress(ctx.userId),
    getCurrentEdition(ctx.userId),
    withUser(ctx.userId, async (tx) => {
      const [r] = await tx<{ n: number }[]>`
        select count(*)::int as n from public.news_reading_progress where user_id = ${ctx.userId} and completed_at is not null`;
      return r.n;
    }),
  ]);

  const courses = track?.courses ?? [];
  const study = resolveCurrentStudy(courses, progress);
  const allLessons = courses.flatMap(courseLessons);
  const completedLessons = allLessons.filter((l) => study.completed.has(l.id));
  const studiedMinutes = completedLessons.reduce((s, l) => s + l.minutes, 0);
  const trackPercent = allLessons.length ? (completedLessons.length / allLessons.length) * 100 : 0;

  return (
    <>
      <header className="mb-8">
        <p className="text-sm text-ink-soft">Olá, {firstName(ctx)}.</p>
        <h1 className="mt-1 font-display text-2xl font-bold text-navy-800 sm:text-3xl lg:text-4xl">Bem-vindo à sua evolução executiva.</h1>
        <p className="mt-2 text-[15px] text-ink-soft sm:text-base">Desenvolva conhecimento. Amplie sua visão. Transforme decisões.</p>
      </header>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* Área 1 — Minha Formação Executiva */}
        <Card className="flex flex-col">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-600">
            <GraduationCap className="size-4" aria-hidden /> Minha Formação Executiva
          </div>

          {study.course ? (
            <>
              <p className="mt-4 text-sm text-ink-soft">Curso {study.course.position} da trilha</p>
              <h2 className="mt-1 font-display text-xl font-bold text-navy-800 sm:text-2xl">{study.course.title}</h2>
              {study.next ? (
                <dl className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-ink-soft">Módulo atual</dt>
                    <dd className="mt-1 font-medium text-ink">{study.next.module.title}</dd>
                  </div>
                  <div>
                    <dt className="text-xs uppercase tracking-wide text-ink-soft">Próxima aula</dt>
                    <dd className="mt-1 font-medium text-ink">{study.next.title}</dd>
                    <dd className="mt-1 flex items-center gap-1 text-sm text-ink-soft">
                      <Clock className="size-3.5" aria-hidden /> {study.next.minutes} min de estudo
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="mt-4 text-sm text-ink-soft">
                  {courseLessons(study.course).length === 0
                    ? "As aulas deste curso estão em produção editorial."
                    : "Você concluiu todas as aulas publicadas deste curso."}
                </p>
              )}
              <div className="mt-6 space-y-4">
                {study.progress && <ProgressBar value={study.progress.percent} label="Progresso no curso" />}
                <ProgressBar value={trackPercent} label="Progresso na trilha" tone="gold" />
              </div>
              <div className="mt-auto pt-6">
                <ButtonLink href={`/trilha#curso-${study.course.slug}`}>
                  Continuar aprendendo <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              </div>
            </>
          ) : (
            <div className="mt-4 flex flex-1 flex-col">
              <h2 className="font-display text-xl font-bold text-navy-800">Trilha em produção editorial</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                A Formação Executiva reúne 14 cursos. Eles aparecerão aqui assim que forem produzidos, revisados e publicados — nenhum conteúdo é
                liberado sem aprovação editorial.
              </p>
              <div className="mt-auto pt-6">
                <ButtonLink href="/trilha" variant="secondary">
                  Ver a matriz da trilha <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
              </div>
            </div>
          )}
        </Card>

        {/* Área 2 — AVIKs News: Conhecimento de Hoje (identidade editorial própria) */}
        <section className="flex flex-col overflow-hidden rounded-2xl border border-paper-3 bg-paper-2">
          <div className="bg-navy-800 px-5 py-4 text-center sm:px-6">
            <p className="font-serif text-xl font-black tracking-wide text-white">
              AVIKs <span className="text-gold-500">NEWS</span>
            </p>
            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-gold-500">Conhecimento é poder</p>
          </div>
          <div className="flex flex-1 flex-col p-5 sm:p-6">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-sepia">
              <Newspaper className="size-4" aria-hidden /> Conhecimento de hoje
            </p>
            {edition ? (
              <>
                {edition.cover_url && (
                  // eslint-disable-next-line @next/next/no-img-element -- imagens editoriais de origens diversas, com crédito registrado
                  <img
                    src={edition.cover_url}
                    alt={edition.cover_alt ?? ""}
                    className="mt-4 aspect-[16/7] w-full rounded-lg object-cover"
                  />
                )}
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-sepia">
                  Edição nº {edition.edition_number} · {formatDate(edition.publication_date)} · {edition.topic_name}
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold leading-snug text-navy-800 sm:text-2xl">{edition.title}</h2>
                {edition.subtitle && <p className="mt-1 text-ink-soft">{edition.subtitle}</p>}
                <p className="mt-3 text-sm leading-relaxed text-ink">{plainExcerpt(edition.introduction_md)}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
                  <span className="flex items-center gap-1 text-sm text-sepia">
                    <Clock className="size-4" aria-hidden /> {edition.reading_time_minutes} min de leitura
                  </span>
                  <ButtonLink href="/news" variant="primary">
                    Ler edição <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              </>
            ) : (
              <div className="mt-4 flex flex-1 flex-col">
                <h2 className="font-serif text-xl font-bold text-navy-800">Nenhuma edição publicada ainda</h2>
                <p className="mt-2 text-sm leading-relaxed text-ink">
                  O AVIKs News é um jornal diário de conhecimento. A primeira edição aparecerá aqui quando for aprovada e publicada pela equipe
                  editorial.
                </p>
                <div className="mt-auto pt-6">
                  <ButtonLink href="/news" variant="secondary">
                    Ir para o AVIKs News <ArrowRight className="size-4" aria-hidden />
                  </ButtonLink>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      <h2 className="mt-10 mb-4 font-display text-lg font-semibold text-navy-800">Seus indicadores</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <Stat label="Aulas concluídas" value={completedLessons.length} hint={`de ${allLessons.length} publicadas`} />
        <Stat label="Tempo de estudo" value={`${studiedMinutes} min`} hint="em aulas concluídas" />
        <Stat label="Progresso na trilha" value={`${Math.round(trackPercent)}%`} />
        <Stat label="Edições lidas" value={editionsRead} hint="AVIKs News" />
      </div>
    </>
  );
}
