import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getStudyContent, type StudyContent } from "@/lib/data/estudos";
import { getTodayStatus, wasAssigned } from "@/lib/data/plano";
import { CompleteButton } from "@/components/complete-button";
import { EditorialBody, Masthead, PaperPage } from "@/components/editorial";

const MASTHEAD: Record<StudyContent["area"], { title: string; accent: string; lines: (c: StudyContent) => string[] }> = {
  espiritualidade: { title: "CADERNO DE", accent: "FORMAÇÃO BÍBLICA", lines: () => ["Estudo bíblico diário", "Conhecimento é poder"] },
  idiomas: {
    title: "AVIKs",
    accent: "IDIOMAS",
    lines: (c) => ["Inglês em 5 minutos · Nível intermediário", `Edição nº ${String(c.sequence).padStart(2, "0")} · Conhecimento é poder`],
  },
};

/** Leitura vertical de um conteúdo diário (Bíblia ou Inglês), com o botão "Concluído" quando é o conteúdo de hoje. */
export async function StudyReader({ area, slug, children }: { area: StudyContent["area"]; slug: string; children?: (c: StudyContent) => React.ReactNode }) {
  const ctx = await getSessionContext();
  const content = await getStudyContent(ctx.userId, area, slug);
  if (!content) notFound();
  if (!ctx.isStaff && !(await wasAssigned(ctx.userId, area, content.id))) notFound();
  const status = await getTodayStatus(ctx.userId, area, content.id);
  const m = MASTHEAD[area];
  const cover = content.extra.cover;

  return (
    <PaperPage>
      <Masthead title={m.title} accent={m.accent} lines={m.lines(content)} />
      <div className="text-center">
        {content.kicker && <p className="font-display text-sm font-bold tracking-[0.3em] text-wine uppercase">{content.kicker}</p>}
        <h1 className="mt-3 font-serif text-[1.85rem] leading-tight font-black text-navy-800 sm:text-[2.6rem]">{content.title}</h1>
        {content.subtitle && <p className="mx-auto mt-3 max-w-xl text-lg leading-relaxed text-sepia">{content.subtitle}</p>}
        <p className="mt-4 inline-flex items-center gap-1.5 text-sm text-sepia">
          <Clock className="size-4" aria-hidden /> {content.reading_minutes} min de leitura
        </p>
        <div aria-hidden className="mx-auto mt-6 flex items-center justify-center gap-3 text-gold-500">
          <span className="h-px w-20 bg-gold-500/60" /> ✦ <span className="h-px w-20 bg-gold-500/60" />
        </div>
      </div>
      {cover && (
        <figure className="my-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagem editorial externa com crédito e licença registrados */}
          <img src={cover.url} alt={cover.alt} className="aspect-[16/9] w-full rounded-lg bg-paper-3 object-cover sepia-[.12]" />
          <figcaption className="mt-2 text-sm text-sepia">
            {cover.caption} <span className="block text-xs">{cover.credit} · {cover.license}</span>
          </figcaption>
        </figure>
      )}
      <EditorialBody markdown={content.body_md} className="mt-8" />
      {children?.(content)}
      {status.isToday && <CompleteButton area={area} contentId={content.id} completed={status.completed} />}
    </PaperPage>
  );
}
