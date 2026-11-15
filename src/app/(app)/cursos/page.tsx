import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { courseProgress, getMyLessonProgress, getTrack } from "@/lib/data/formacao";
import { ButtonLink, Card, EmptyState, PageHeader, ProgressBar } from "@/components/ui";

export const metadata: Metadata = { title: "Meus Cursos" };

/** Cursos com atividade do aluno (aulas iniciadas ou concluídas). */
export default async function MeusCursosPage() {
  const ctx = await getSessionContext();
  const [track, progress] = await Promise.all([getTrack(ctx.userId, { onlyPublished: true }), getMyLessonProgress(ctx.userId)]);
  const touched = new Set(progress.map((p) => p.lesson_id));
  const completed = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));
  const mine = (track?.courses ?? []).filter((c) => c.modules.some((m) => m.lessons.some((l) => touched.has(l.id))));

  return (
    <>
      <PageHeader eyebrow="Formação Executiva" title="Meus Cursos" description="Os cursos em que você já iniciou aulas, com o progresso de cada um." />
      {mine.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="Você ainda não iniciou nenhum curso"
          action={<ButtonLink href="/trilha">Explorar a trilha</ButtonLink>}
        >
          Quando você iniciar uma aula publicada, o curso correspondente aparecerá aqui.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {mine.map((c) => {
            const p = courseProgress(c, completed);
            return (
              <li key={c.id}>
                <Card>
                  <p className="text-xs uppercase tracking-wide text-ink-soft">Curso {c.position}</p>
                  <h2 className="mt-1 font-display text-lg font-bold text-navy-800">{c.title}</h2>
                  <div className="mt-4">
                    <ProgressBar value={p.percent} label={`${p.done}/${p.total} aulas`} />
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
