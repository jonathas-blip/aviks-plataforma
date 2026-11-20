import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, PlayCircle, Rocket, Sparkles } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getImpulso, impulsoThumb } from "@/lib/data/impulso";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Vídeos de Impulso" };

/** Lista dos Vídeos de Impulso: cada card é um vídeo que abre a mente + a aula elaborada em volta dele. */
export default async function ImpulsoPage() {
  const ctx = await getSessionContext();
  const lessons = await getImpulso(ctx.userId);
  const done = lessons.filter((l) => l.done).length;
  const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
  const next = lessons.find((l) => !l.done) ?? lessons[0];

  return (
    <div className="mx-auto max-w-[56rem] space-y-6">
      <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1a1033] via-[#3b1f6e] to-[#e2803a] p-5 text-white shadow-xl sm:p-8">
        <Rocket aria-hidden className="absolute -right-6 -bottom-8 size-44 rotate-12 text-white/10" />
        <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold tracking-[0.12em] text-navy-950 uppercase">
          <Sparkles className="size-4" aria-hidden /> Abrir a mente
        </span>
        <h1 className="mt-3 font-display text-[1.7rem] leading-tight font-bold sm:text-4xl">Vídeos de Impulso</h1>
        <p className="mt-2 max-w-xl text-[15px] text-white/85">
          Um vídeo que muda o jeito de pensar, e uma aula para transformar a inspiração em prática: mentalidade, propósito, disciplina, liderança e aprendizado contínuo.
        </p>
        <div className="mt-5 max-w-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-white/80">
            <span>
              {done} de {lessons.length} {lessons.length === 1 ? "impulso" : "impulsos"}
            </span>
            <span className="text-gold-500">{pct}%</span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-white/15">
            <div className="h-full rounded-full bg-gradient-to-r from-gold-600 to-gold-500" style={{ width: `${pct}%` }} />
          </div>
        </div>
        {next && (
          <Link
            href={`/impulso/${next.id}`}
            className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-5 text-sm font-bold text-[#3b1f6e] shadow hover:bg-white/90"
          >
            <PlayCircle className="size-5" aria-hidden /> {done === lessons.length ? "Rever o primeiro impulso" : "Assistir ao próximo impulso"}
          </Link>
        )}
      </header>

      {lessons.length === 0 ? (
        <p className="rounded-2xl border border-line bg-surface p-6 text-center text-ink-soft">Os primeiros impulsos estão chegando. Volte em breve!</p>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2">
          {lessons.map((l) => {
            const thumb = impulsoThumb(l.video?.externalId);
            return (
              <li key={l.id}>
                <Link
                  href={`/impulso/${l.id}`}
                  className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  <div className="relative aspect-video overflow-hidden bg-navy-900">
                    {thumb && (
                      // eslint-disable-next-line @next/next/no-img-element -- miniatura pública do YouTube
                      <img src={thumb} alt="" loading="lazy" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
                    )}
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                    <span className="absolute top-3 left-3 rounded-full bg-gold-500 px-2.5 py-1 text-xs font-bold text-navy-950">
                      Impulso {String(l.lesson_position).padStart(2, "0")}
                    </span>
                    {l.done && (
                      <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#2f6b4f] px-2.5 py-1 text-xs font-bold text-white">
                        <CheckCircle2 className="size-3.5" aria-hidden /> Concluído
                      </span>
                    )}
                    <span aria-hidden className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-14 items-center justify-center rounded-full bg-white/90 text-[#b42318] shadow-lg transition-transform group-hover:scale-110">
                        <PlayCircle className="size-8" />
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h2 className="font-display text-lg leading-snug font-bold text-navy-800">{l.title}</h2>
                    {l.video && (
                      <p className="mt-1 line-clamp-2 text-sm text-ink-soft">
                        🎬 {l.video.title}
                        {l.video.channel && ` · ${l.video.channel}`}
                      </p>
                    )}
                    <p className="mt-3 flex items-center gap-1 text-xs font-semibold text-ink-soft">
                      <Clock className="size-3.5" aria-hidden /> {l.minutes} min · vídeo + aula
                    </p>
                    <span
                      className={cn(
                        "mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-white",
                        l.done ? "bg-[#2f6b4f]" : "bg-[#3b1f6e] group-hover:bg-[#2a1550]",
                      )}
                    >
                      {l.done ? "Rever a aula" : "Assistir à aula"} <ArrowRight className="size-4" aria-hidden />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
