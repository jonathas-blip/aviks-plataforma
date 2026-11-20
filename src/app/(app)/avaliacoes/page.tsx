import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookCheck, ChevronRight, ClipboardCheck, Lock, Trophy } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { listAssessments, type AssessmentCard } from "@/lib/data/avaliacoes";
import { EmptyState, PageHeader } from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Avaliações" };

function Badge({ a }: { a: AssessmentCard }) {
  if (a.best_score === null) {
    const ready = a.lessons > 0 && a.lessons_done >= a.lessons;
    return (
      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold", ready ? "bg-gold-500 text-navy-950" : "bg-mist text-ink-soft")}>
        {ready ? <ClipboardCheck className="size-4" aria-hidden /> : <Lock className="size-4" aria-hidden />}
        {ready ? "Pronta para fazer" : "Recomendada ao fim do módulo"}
      </span>
    );
  }
  if (a.best_score >= 90)
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold text-navy-950">
        <Trophy className="size-4" aria-hidden /> Distinção · {a.best_score}
      </span>
    );
  if (a.best_score >= a.passing_score)
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">
        <Award className="size-4" aria-hidden /> Aprovado · {a.best_score}
      </span>
    );
  return <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/5 px-3 py-1 text-xs font-bold text-danger">Refazer · melhor nota {a.best_score}</span>;
}

export default async function AvaliacoesPage() {
  const ctx = await getSessionContext();
  const items = await listAssessments(ctx.userId);
  const passed = items.filter((a) => (a.best_score ?? -1) >= a.passing_score).length;

  return (
    <>
      <PageHeader
        eyebrow="Curso de Formação de CFO"
        title="Avaliações"
        description="Uma avaliação final por módulo, com cenários, cálculos e decisões. Depois de enviar, você vê a nota e o gabarito comentado — e pode refazer quantas vezes quiser."
      />
      {items.length === 0 ? (
        <EmptyState icon={ClipboardCheck} title="Nenhuma avaliação publicada">
          As avaliações aparecem aqui ao fim de cada módulo do Curso de Formação de CFO.
        </EmptyState>
      ) : (
        <>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-navy-100 px-3 py-1.5 text-sm font-semibold text-navy-800">
            <Trophy className="size-4 text-gold-600" aria-hidden /> {passed} de {items.length} módulo(s) aprovados
          </p>
          <ul className="grid gap-4 md:grid-cols-2">
            {items.map((a) => (
              <li key={a.id}>
                <Link
                  href={a.last_attempt_id ? `/avaliacoes/${a.id}/tentativa/${a.last_attempt_id}` : `/avaliacoes/${a.id}`}
                  className="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-lg sm:p-6"
                >
                  <p className="text-xs font-semibold tracking-[0.16em] text-gold-600 uppercase">Módulo {String(a.course_position).padStart(2, "0")}</p>
                  <h2 className="mt-1 font-display text-lg leading-snug font-bold text-navy-800">{a.course_title}</h2>
                  <div className="mt-3">
                    <Badge a={a} />
                  </div>
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-center text-xs text-ink-soft">
                    <div className="rounded-lg bg-mist px-2 py-2">
                      <dt>Questões</dt>
                      <dd className="mt-0.5 font-display text-lg font-bold text-navy-800 tabular-nums">{a.questions}</dd>
                    </div>
                    <div className="rounded-lg bg-mist px-2 py-2">
                      <dt className="inline-flex items-center gap-1"><BookCheck className="size-3.5" aria-hidden /> Aulas</dt>
                      <dd className="mt-0.5 font-display text-lg font-bold text-navy-800 tabular-nums">{a.lessons_done}/{a.lessons}</dd>
                    </div>
                    <div className="rounded-lg bg-mist px-2 py-2">
                      <dt>Tentativas</dt>
                      <dd className="mt-0.5 font-display text-lg font-bold text-navy-800 tabular-nums">{a.attempts}</dd>
                    </div>
                  </dl>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-navy-800 group-hover:underline">
                    {a.last_attempt_id ? "Ver resultado e gabarito" : "Fazer a avaliação"} <ChevronRight className="size-4" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
