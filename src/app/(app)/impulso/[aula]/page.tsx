import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, FileText, ListChecks, Rocket, RotateCcw, Target } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getImpulso, impulsoThumb } from "@/lib/data/impulso";
import { BlockView, KIND } from "@/components/lesson-block";
import { EditorialBody } from "@/components/editorial";
import { cn } from "@/lib/cn";
import { toggleImpulso } from "../actions";

export const metadata: Metadata = { title: "Vídeo de Impulso" };

export default async function ImpulsoAulaPage({ params }: PageProps<"/impulso/[aula]">) {
  const { aula } = await params;
  const ctx = await getSessionContext();
  const lessons = await getImpulso(ctx.userId);
  const i = lessons.findIndex((l) => l.id === aula);
  if (i < 0) notFound();
  const lesson = lessons[i];
  const next = lessons[i + 1];
  // No impulso, o vídeo abre a aula: primeiro assistir, depois aprofundar.
  const blocks = [...lesson.blocks.filter((b) => b.kind === "video"), ...lesson.blocks.filter((b) => b.kind !== "video")];
  const thumb = impulsoThumb(lesson.video?.externalId);
  const toggle = toggleImpulso.bind(null, lesson.id, !lesson.done);

  return (
    <div className="mx-auto max-w-[48rem] space-y-6">
      <Link href="/impulso" className="inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-navy-800 hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Vídeos de Impulso
      </Link>

      <header className="relative overflow-hidden rounded-3xl bg-[#1a1033] text-white shadow-xl">
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element -- miniatura pública do YouTube
          <img src={thumb} alt="" className="absolute inset-0 size-full object-cover opacity-40" />
        )}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#1a1033] via-[#1a1033]/85 to-[#3b1f6e]/40" />
        <div className="relative p-5 pt-16 sm:p-8 sm:pt-28">
          <p className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold tracking-[0.14em] text-navy-950 uppercase">
            <Rocket className="size-4" aria-hidden /> Impulso {String(lesson.lesson_position).padStart(2, "0")}
          </p>
          <h1 className="mt-3 font-display text-[1.6rem] leading-tight font-bold sm:text-4xl">{lesson.title}</h1>
          <div className="mt-4 flex flex-wrap gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur">
              <Clock className="size-4 text-gold-500" aria-hidden /> {lesson.minutes} min
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 backdrop-blur">
              <ListChecks className="size-4 text-gold-500" aria-hidden /> {blocks.length} etapas
            </span>
            {lesson.done && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#2f6b4f] px-3 py-1.5">
                <CheckCircle2 className="size-4" aria-hidden /> Concluído
              </span>
            )}
          </div>
        </div>
      </header>

      {lesson.objectives.length > 0 && (
        <div className="rounded-2xl bg-navy-900 p-4 text-white sm:p-5">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-gold-500 uppercase">
            <Target className="size-4" aria-hidden /> Ao final deste impulso você será capaz de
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

      <nav aria-label="Roteiro do impulso" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <p className="mb-3 font-display text-sm font-bold tracking-[0.14em] text-gold-600 uppercase">Roteiro</p>
        <ol className="space-y-2">
          {blocks.map((b, n) => {
            const k = KIND[b.kind];
            const Icon = k.icon;
            return (
              <li key={b.index}>
                <a href={`#etapa-${n + 1}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-mist">
                  <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-full", k.soft)}>
                    <Icon className="size-[18px]" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-navy-800">
                      {b.kind === "video" ? `O vídeo: ${b.title}` : b.kind === "teoria" ? b.title : k.label}
                    </span>
                    <span className="block text-xs text-ink-soft">Etapa {n + 1}</span>
                  </span>
                  <span className="shrink-0 text-xs font-semibold text-ink-soft tabular-nums">{b.minutes} min</span>
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

      {blocks.map((b, n) => (
        <BlockView key={b.index} block={b} step={n + 1} videoLabel="O vídeo de impulso" />
      ))}

      {lesson.references_md && (
        <details className="rounded-2xl border border-line bg-surface px-5 py-4">
          <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-navy-800">
            <FileText className="size-4" aria-hidden /> Referências
          </summary>
          <EditorialBody markdown={lesson.references_md} className="text-ink [&_p]:text-base" />
        </details>
      )}

      <div className="space-y-3 rounded-3xl border-2 border-gold-500 bg-surface p-5 text-center">
        <p className="font-display text-lg font-bold text-navy-800">{lesson.done ? "Impulso concluído! 🚀" : "Assistiu e fez a aplicação prática?"}</p>
        <form action={toggle}>
          <button
            type="submit"
            className={cn(
              "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-bold sm:w-auto",
              lesson.done ? "border border-line text-ink-soft hover:bg-mist" : "bg-gold-500 text-navy-950 hover:bg-gold-600",
            )}
          >
            {lesson.done ? (
              <>
                <RotateCcw className="size-4" aria-hidden /> Desmarcar
              </>
            ) : (
              <>
                <CheckCircle2 className="size-5" aria-hidden /> Marcar impulso como concluído
              </>
            )}
          </button>
        </form>
        {next && (
          <Link href={`/impulso/${next.id}`} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#3b1f6e] hover:underline">
            Próximo: {next.title} <ArrowRight className="size-4" aria-hidden />
          </Link>
        )}
      </div>
    </div>
  );
}
