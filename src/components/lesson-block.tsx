import { BookOpenText, Briefcase, Clock, ExternalLink, PlayCircle, Sparkles, Target, type LucideIcon } from "lucide-react";
import type { Block, BlockKind } from "@/lib/data/formacao-dia";
import { EditorialBody } from "@/components/editorial";
import { cn } from "@/lib/cn";

/** Etapas de uma aula (teoria, vídeo, aplicação, caso, síntese) — usado na aula do dia e nos Vídeos de Impulso. */
export const KIND: Record<BlockKind, { label: string; icon: LucideIcon; color: string; soft: string }> = {
  teoria: { label: "Teoria Aviks", icon: BookOpenText, color: "bg-navy-800 text-white", soft: "bg-navy-100 text-navy-800" },
  video: { label: "Vídeo de apoio", icon: PlayCircle, color: "bg-[#b42318] text-white", soft: "bg-[#fde8e6] text-[#b42318]" },
  aplicacao: { label: "Aplicação prática", icon: Target, color: "bg-[#2f6b4f] text-white", soft: "bg-[#e3f1ea] text-[#2f6b4f]" },
  caso: { label: "Estudo de caso", icon: Briefcase, color: "bg-wine text-white", soft: "bg-[#f6e6e8] text-wine" },
  sintese: { label: "Síntese executiva", icon: Sparkles, color: "bg-gold-500 text-navy-950", soft: "bg-gold-100 text-gold-600" },
};

const ts = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export function BlockView({ block, step, videoLabel }: { block: Block; step: number; videoLabel?: string }) {
  const k = KIND[block.kind];
  const Icon = k.icon;
  return (
    <article id={`etapa-${step}`} className={cn("scroll-mt-20 overflow-hidden rounded-2xl border border-line bg-surface shadow-sm", block.kind === "sintese" && "border-2 border-gold-500")}>
      <header className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-6">
        <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", k.color)}>
          <Icon className="size-5" aria-hidden />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[11px] font-semibold tracking-[0.12em] text-ink-soft uppercase">Etapa {step}</span>
          <span className="block truncate font-display font-bold text-navy-800">
            {block.kind === "teoria" ? block.title : block.kind === "video" && videoLabel ? videoLabel : k.label}
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-1 rounded-full bg-mist px-2.5 py-1 text-xs font-semibold text-ink-soft tabular-nums">
          <Clock className="size-3.5" aria-hidden /> {block.minutes} min
        </span>
      </header>
      <div className="px-4 py-5 sm:px-6">
        {block.video ? (
          <>
            <h3 className="font-display text-lg font-bold text-navy-800">{block.title}</h3>
            <p className="mt-1 text-sm text-ink-soft">
              {block.video.title} · {block.video.author}
              {block.video.channel && ` · ${block.video.channel}`}
            </p>
            {block.video.externalId && (
              <div className="mt-4 aspect-video overflow-hidden rounded-xl bg-navy-950 shadow">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${block.video.externalId}?start=${block.video.start}&end=${block.video.end}&rel=0`}
                  title={block.video.title}
                  allow="encrypted-media; picture-in-picture; fullscreen"
                  loading="lazy"
                  className="size-full"
                />
              </div>
            )}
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
