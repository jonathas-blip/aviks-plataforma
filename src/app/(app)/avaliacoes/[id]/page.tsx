import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ClipboardCheck, ListChecks, Target } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getExam } from "@/lib/data/avaliacoes";
import { EditorialBody } from "@/components/editorial";
import { BackLink } from "@/components/back-link";
import { submitAssessment } from "../actions";
import { ExamForm } from "./exam-form";

export const metadata: Metadata = { title: "Avaliação" };

const LETTERS = "ABCDEFGH";

export default async function AvaliacaoPage({ params }: PageProps<"/avaliacoes/[id]">) {
  const { id } = await params;
  const ctx = await getSessionContext();
  const exam = await getExam(ctx.userId, id);
  if (!exam) notFound();

  return (
    <div className="mx-auto max-w-[48rem]">
      <BackLink href="/avaliacoes" label="Avaliações" />

      <header className="relative overflow-hidden rounded-3xl bg-navy-900 p-5 text-white shadow-xl sm:p-8">
        <div aria-hidden className="absolute -top-10 -right-10 size-48 rounded-full bg-gold-500/15" />
        <p className="relative inline-flex items-center gap-2 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold tracking-[0.14em] text-navy-950 uppercase">
          <ClipboardCheck className="size-4" aria-hidden /> Avaliação final
        </p>
        <p className="relative mt-4 text-xs font-semibold tracking-[0.16em] text-gold-500 uppercase sm:text-sm">
          Curso de Formação de CFO
        </p>
        <h1 className="relative mt-2 font-display text-[1.5rem] leading-tight font-bold sm:text-3xl">{exam.title.replace(/^Avaliação final — /, "")}</h1>
        <div className="relative mt-4 flex flex-wrap gap-2 text-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
            <ListChecks className="size-4 text-gold-500" aria-hidden /> {exam.questions.length} questões
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
            <Target className="size-4 text-gold-500" aria-hidden /> Nota mínima {exam.passing_score}
          </span>
        </div>
      </header>

      {exam.instructions && (
        <section className="mt-6 rounded-2xl border border-line bg-paper-2 p-5 sm:p-7">
          <EditorialBody markdown={exam.instructions} />
        </section>
      )}

      <ExamForm action={submitAssessment.bind(null, exam.id)} total={exam.questions.length}>
        <ol className="mt-8 space-y-6">
          {exam.questions.map((q) => (
            <li key={q.id}>
              <fieldset className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
                <legend className="sr-only">Questão {q.position}</legend>
                <p className="mb-3 inline-flex items-center rounded-full bg-navy-100 px-3 py-1 text-xs font-bold tracking-wide text-navy-800 uppercase">
                  Questão {q.position} de {exam.questions.length}
                </p>
                <EditorialBody markdown={q.prompt} className="text-[15px] [&_p]:my-2" />
                <div className="mt-4 space-y-2">
                  {q.options.map((o, i) => (
                    <label
                      key={o.id}
                      className="flex cursor-pointer items-start gap-3 rounded-xl border border-line px-4 py-3 text-[15px] leading-relaxed transition-colors hover:border-navy-700/40 hover:bg-mist has-[:checked]:border-gold-500 has-[:checked]:bg-gold-100"
                    >
                      <input type="radio" name={`q:${q.id}`} value={o.id} className="peer sr-only" />
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-sm font-bold text-navy-800 peer-checked:border-gold-500 peer-checked:bg-gold-500 peer-checked:text-navy-950 peer-focus-visible:ring-2 peer-focus-visible:ring-navy-700">
                        {LETTERS[i]}
                      </span>
                      <span className="min-w-0 [&_strong]:font-semibold">
                        <EditorialBody markdown={o.text} className="[&_p]:m-0" />
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </li>
          ))}
        </ol>
      </ExamForm>
    </div>
  );
}
