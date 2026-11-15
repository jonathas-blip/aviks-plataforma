import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { BookOpenText, Briefcase, Clock, ExternalLink, FileText, PlayCircle, Sparkles, Target, type LucideIcon } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { formatLongDate, getFinanceDay, getStudyPlan } from "@/lib/data/plano";
import type { Block, BlockKind } from "@/lib/data/formacao-dia";
import { CompleteButton } from "@/components/complete-button";
import { EditorialBody } from "@/components/editorial";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Formação Executiva · Aula do dia" };

const KIND: Record<BlockKind, { label: string; icon: LucideIcon }> = {
  teoria: { label: "Teoria AVIKs", icon: BookOpenText },
  video: { label: "Vídeo de apoio", icon: PlayCircle },
  aplicacao: { label: "Aplicação prática", icon: Target },
  caso: { label: "Estudo de caso", icon: Briefcase },
  sintese: { label: "Síntese executiva", icon: Sparkles },
};

const ts = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export default async function FormacaoHojePage() {
  const ctx = await getSessionContext();
  const plan = await getStudyPlan(ctx.userId);
  if (!plan) redirect("/plano");
  const day = await getFinanceDay(ctx.userId, plan);
  if (!day) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-[46rem]">
      <header className="mb-8">
        <p className="text-sm font-semibold tracking-[0.14em] text-gold-600 uppercase">Formação Executiva · {formatLongDate(day.date)}</p>
        <h1 className="mt-2 font-display text-[1.7rem] leading-tight font-bold text-navy-800 sm:text-3xl">Aula do dia</h1>
        <p className="mt-2 flex items-center gap-1.5 text-ink-soft">
          <Clock className="size-4" aria-hidden /> {day.minutes} min de estudo · {day.groups.reduce((s, g) => s + g.blocks.length, 0)} etapas
        </p>
      </header>

      {day.groups.map(({ lesson, blocks, totalBlocks }) => {
        const first = blocks[0].index;
        const last = blocks[blocks.length - 1].index;
        return (
          <section key={lesson.id} className="mb-10">
            <div className="rounded-2xl bg-navy-900 px-5 py-5 text-white sm:px-6">
              <p className="text-xs font-semibold tracking-[0.16em] text-gold-500 uppercase">
                Curso {String(lesson.course_position).padStart(2, "0")} · {lesson.course_title}
              </p>
              <h2 className="mt-2 font-display text-xl leading-snug font-bold sm:text-2xl">
                Aula {String(lesson.course_position).padStart(2, "0")}.{lesson.lesson_position} — {lesson.title}
              </h2>
              <p className="mt-2 text-sm text-white/70">
                {first === 0 && last === totalBlocks - 1
                  ? "Aula completa hoje"
                  : first === 0
                    ? `Início da aula · etapas 1 a ${last + 1} de ${totalBlocks}`
                    : `Continuação · etapas ${first + 1} a ${last + 1} de ${totalBlocks}`}
              </p>
              {first === 0 && lesson.objectives.length > 0 && (
                <div className="mt-4 border-t border-white/15 pt-4">
                  <p className="text-xs font-semibold tracking-[0.14em] text-gold-500 uppercase">Ao final desta aula você será capaz de</p>
                  <ul className="mt-2 space-y-1.5 text-[15px] text-white/90">
                    {lesson.objectives.map((o) => (
                      <li key={o} className="flex gap-2">
                        <span aria-hidden className="text-gold-500">✓</span> {o}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {blocks.map((b) => (
              <BlockView key={`${b.lessonId}-${b.index}`} block={b} />
            ))}

            {last === totalBlocks - 1 && lesson.references_md && (
              <details className="mt-6 rounded-xl border border-line bg-surface px-5 py-4">
                <summary className="flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-navy-800">
                  <FileText className="size-4" aria-hidden /> Referências da aula
                </summary>
                <EditorialBody markdown={lesson.references_md} className="text-[15px] [&_p]:text-base" />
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

function BlockView({ block }: { block: Block }) {
  const k = KIND[block.kind];
  const Icon = k.icon;
  return (
    <article className={cn("mt-6 rounded-2xl border border-line bg-surface", block.kind === "sintese" && "border-2 border-gold-500")}>
      <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 sm:px-6">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-gold-600 uppercase">
          <Icon className="size-4" aria-hidden /> {block.kind === "teoria" ? block.title : k.label}
        </p>
        <span className="shrink-0 text-xs font-semibold text-ink-soft tabular-nums">{block.minutes} min</span>
      </header>
      <div className="px-5 py-5 sm:px-6">
        {block.video ? (
          <>
            <h3 className="font-display text-lg font-bold text-navy-800">{block.title}</h3>
            <p className="mt-1 text-sm text-ink-soft">
              {block.video.title} · {block.video.author}
              {block.video.channel && ` · ${block.video.channel}`}
            </p>
            {block.video.externalId ? (
              <div className="mt-4 aspect-video overflow-hidden rounded-lg bg-navy-950">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${block.video.externalId}?start=${block.video.start}&end=${block.video.end}&rel=0`}
                  title={block.video.title}
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  loading="lazy"
                  className="size-full"
                />
              </div>
            ) : null}
            <p className="mt-3 text-sm text-ink-soft">
              Trecho: {ts(block.video.start)} a {ts(block.video.end)}
              {block.video.objective && ` · ${block.video.objective}`}
            </p>
            <a
              href={`${block.video.url}${block.video.url.includes("?") ? "&" : "?"}t=${block.video.start}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-4 text-sm font-semibold text-navy-800 hover:bg-mist"
            >
              Abrir no YouTube <ExternalLink className="size-4" aria-hidden />
            </a>
          </>
        ) : (
          <EditorialBody
            markdown={block.markdown ?? ""}
            className="text-ink [&_h2]:text-[1.35rem] [&_h2]:sm:text-2xl [&_h3]:text-navy-700 [&_p]:text-[1.03rem] [&_li]:text-[1.03rem]"
          />
        )}
      </div>
    </article>
  );
}
