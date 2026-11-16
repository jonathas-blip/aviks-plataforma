import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Award, CheckCircle2, Lightbulb, RotateCcw, Trophy, XCircle } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getAttemptReview } from "@/lib/data/avaliacoes";
import { EditorialBody } from "@/components/editorial";
import { BackLink } from "@/components/back-link";
import { ButtonLink } from "@/components/ui";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Resultado da avaliação" };

const LETTERS = "ABCDEFGH";

function medal(score: number, passing: number) {
  if (score >= 90) return { label: "Aprovado com distinção", icon: Trophy, ring: "#c9a227", text: "Domínio do módulo. Siga em frente com confiança." };
  if (score >= passing) return { label: "Aprovado", icon: Award, ring: "#2f6b4f", text: "Bom domínio. Leia os comentários das questões que errou antes de seguir." };
  return { label: "Ainda não aprovado", icon: RotateCcw, ring: "#b42318", text: "Revise as aulas indicadas nos comentários e tente de novo — a nota que vale é a melhor." };
}

function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 120 120" className="size-32 shrink-0 sm:size-36" role="img" aria-label={`Nota ${score} de 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="10" />
      <circle
        cx="60" cy="60" r={r} fill="none" stroke={color} strokeWidth="10" strokeLinecap="round"
        strokeDasharray={`${(c * score) / 100} ${c}`} transform="rotate(-90 60 60)"
      />
      <text x="60" y="60" textAnchor="middle" dominantBaseline="central" fill="#fff" fontSize="34" fontWeight="700">{score}</text>
      <text x="60" y="86" textAnchor="middle" fill="rgba(255,255,255,.7)" fontSize="11">de 100</text>
    </svg>
  );
}

export default async function TentativaPage({ params }: PageProps<"/avaliacoes/[id]/tentativa/[tentativa]">) {
  const { id, tentativa } = await params;
  const ctx = await getSessionContext();
  const review = await getAttemptReview(ctx.userId, id, tentativa);
  if (!review) notFound();
  const { exam, attempt, key } = review;
  const correct = exam.questions.filter((q) => key[q.id]?.correct && attempt.answers[q.id] === key[q.id].correct).length;
  const m = medal(attempt.score, exam.passing_score);

  return (
    <div className="mx-auto max-w-[48rem]">
      <BackLink href="/avaliacoes" label="Avaliações" />

      <header className="relative overflow-hidden rounded-3xl bg-navy-900 p-5 text-white shadow-xl sm:p-8">
        <div className="flex flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
          <ScoreRing score={attempt.score} color={m.ring} />
          <div className="min-w-0">
            <p className="text-xs font-semibold tracking-[0.16em] text-gold-500 uppercase">
              Módulo {String(exam.course_position).padStart(2, "0")} · Tentativa {review.attemptNumber}
            </p>
            <p className="mt-2 inline-flex items-center gap-2 font-display text-2xl font-bold sm:text-3xl">
              <m.icon className="size-7 text-gold-500" aria-hidden /> {m.label}
            </p>
            <p className="mt-2 text-white/85">
              {correct} de {exam.questions.length} questões certas · nota mínima {exam.passing_score} · sua melhor nota: {review.bestScore}
            </p>
            <p className="mt-2 text-sm text-white/70">{m.text}</p>
          </div>
        </div>
      </header>

      <div className="mt-5 flex flex-wrap gap-2">
        <ButtonLink href={`/avaliacoes/${exam.id}`} variant="secondary">
          <RotateCcw className="size-4" aria-hidden /> Refazer a avaliação
        </ButtonLink>
        <ButtonLink href="/dashboard">Voltar para o estudo de hoje</ButtonLink>
      </div>

      <h2 className="mt-10 mb-4 border-b-2 border-gold-500/60 pb-2 font-display text-sm font-bold tracking-[0.22em] text-wine uppercase">Gabarito comentado</h2>

      <ol className="space-y-6">
        {exam.questions.map((q) => {
          const chosen = attempt.answers[q.id];
          const right = key[q.id]?.correct;
          const ok = Boolean(chosen) && chosen === right;
          return (
            <li key={q.id} className={cn("rounded-2xl border bg-surface p-5 sm:p-6", ok ? "border-success/40" : "border-danger/30")}>
              <p className={cn("mb-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase", ok ? "bg-success/10 text-success" : "bg-danger/5 text-danger")}>
                {ok ? <CheckCircle2 className="size-4" aria-hidden /> : <XCircle className="size-4" aria-hidden />}
                Questão {q.position} · {ok ? "Certa" : chosen ? "Errada" : "Sem resposta"}
              </p>
              <EditorialBody markdown={q.prompt} className="text-[15px] [&_p]:my-2" />
              <ul className="mt-4 space-y-2">
                {q.options.map((o, i) => {
                  const isRight = o.id === right;
                  const isChosen = o.id === chosen;
                  return (
                    <li
                      key={o.id}
                      className={cn(
                        "flex items-start gap-3 rounded-xl border px-4 py-3 text-[15px] leading-relaxed",
                        isRight ? "border-success/50 bg-success/10" : isChosen ? "border-danger/40 bg-danger/5" : "border-line opacity-75",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-bold",
                          isRight ? "border-success bg-success text-white" : isChosen ? "border-danger bg-danger text-white" : "border-line text-navy-800",
                        )}
                      >
                        {LETTERS[i]}
                      </span>
                      <span className="min-w-0 flex-1">
                        <EditorialBody markdown={o.text} className="[&_p]:m-0" />
                        {(isRight || isChosen) && (
                          <span className={cn("mt-1 block text-xs font-semibold", isRight ? "text-success" : "text-danger")}>
                            {isRight && isChosen ? "Sua resposta — correta" : isRight ? "Resposta correta" : "Sua resposta"}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {key[q.id]?.explanation && (
                <div className="mt-4 rounded-xl border-l-4 border-gold-500 bg-gold-100/60 px-4 py-3">
                  <p className="mb-1 inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-gold-600 uppercase">
                    <Lightbulb className="size-4" aria-hidden /> Comentário do professor
                  </p>
                  <EditorialBody markdown={key[q.id].explanation!} className="text-[15px] [&_p]:my-2" />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
