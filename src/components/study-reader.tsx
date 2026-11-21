import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getStudyContent, type StudyContent } from "@/lib/data/estudos";
import { getTodayStatus, wasAssigned } from "@/lib/data/plano";
import { CompleteButton } from "@/components/complete-button";
import { ShareButtons } from "@/components/share-buttons";
import { EditorialBody, Masthead, PaperPage } from "@/components/editorial";
import { BackLink } from "@/components/back-link";

import { LESSONS_PER_LEVEL, langOfSeq, levelOf } from "@/lib/ingles/niveis";

const MASTHEAD: Record<StudyContent["area"], { title: string; accent: string; lines: (c: StudyContent) => string[] }> = {
  espiritualidade: { title: "CADERNO DE", accent: "FORMAÇÃO BÍBLICA", lines: () => ["Estudo bíblico diário", "Conhecimento é poder"] },
  idiomas: {
    title: "Aviks",
    accent: "Idiomas",
    lines: (c) => {
      const l = levelOf(c.sequence);
      const fr = langOfSeq(c.sequence) === "frances";
      return [fr ? "Aviks Français · do zero ao B1" : "Aviks English · do básico ao avançado", l ? `Nível ${l.n} (${l.cefr}) · Aula ${c.sequence % 1000} de ${LESSONS_PER_LEVEL}` : "Conhecimento é poder"];
    },
  },
};

/** Leitura vertical de um conteúdo diário (Bíblia ou Inglês), com o botão "Concluído" quando é o conteúdo de hoje. */
export async function StudyReader({
  area,
  slug,
  children,
  before,
}: {
  area: StudyContent["area"];
  slug: string;
  children?: (c: StudyContent) => React.ReactNode;
  before?: (c: StudyContent) => React.ReactNode;
}) {
  const ctx = await getSessionContext();
  const content = await getStudyContent(ctx.userId, area, slug);
  if (!content) notFound();
  if (!ctx.isStaff && !(await wasAssigned(ctx.userId, area, content.id))) notFound();
  const status = await getTodayStatus(ctx.userId, area, content.id);
  const m = MASTHEAD[area];
  const cover = content.extra.cover;
  const [intro, rest] = splitIntro(content.body_md, !!before);

  return (
    <PaperPage>
      <BackLink />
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
      {content.extra.chapter && <BibleChapter chapter={content.extra.chapter} />}
      {/* Instruções de estudo (bloco :::destaque inicial) vêm antes do material extra (ex.: diálogo em áudio). */}
      {intro && <EditorialBody markdown={intro} className="mt-8" />}
      {before?.(content)}
      <EditorialBody markdown={rest} className="mt-8" />
      {children?.(content)}
      {area === "espiritualidade" && (
        <ShareButtons imageUrl={`/compartilhar/biblia/${content.slug}`} fileName={`aviks-${content.slug}`} title={content.title} />
      )}
      {status.isToday && <CompleteButton area={area} contentId={content.id} completed={status.completed} />}
    </PaperPage>
  );
}

/** Separa o bloco ":::destaque" do início do texto (como estudar), para exibi-lo antes do material extra. */
function splitIntro(md: string, enabled: boolean): [string | null, string] {
  if (!enabled) return [null, md];
  const m = md.match(/^\s*:::destaque[^\n]*\r?\n[\s\S]*?\r?\n:::[ \t]*(\r?\n|$)/);
  return m ? [m[0], md.slice(m[0].length)] : [null, md];
}

/** Capítulo completo para ler antes do estudo (palavras entre colchetes = acréscimos do tradutor, em itálico). */
function BibleChapter({ chapter }: { chapter: NonNullable<StudyContent["extra"]["chapter"]> }) {
  return (
    <section aria-labelledby="leitura-capitulo" className="my-10 rounded-xl border-2 border-gold-500/60 bg-[#fbf7ee] px-5 py-6 sm:px-7">
      <p className="text-xs font-bold tracking-[0.2em] text-wine uppercase">Antes do estudo</p>
      <h2 id="leitura-capitulo" className="mt-1 font-serif text-2xl font-bold text-navy-800">
        Leia {chapter.ref} completo
      </h2>
      <p className="mt-1 text-sm text-sepia">Leia devagar, de preferência em voz alta. Depois siga para o estudo.</p>
      <div className="mt-5 space-y-2 font-serif text-[1.08rem] leading-[1.8] text-[#2a2118] sm:text-lg">
        {chapter.verses.map(([n, text]) => (
          <p key={n}>
            <sup className="mr-1 font-sans text-xs font-bold text-gold-600">{n}</sup>
            {text.split(/(\[[^\]]+\])/).map((part, i) =>
              part.startsWith("[") ? (
                <em key={i} className="text-sepia">
                  {part.slice(1, -1)}
                </em>
              ) : (
                part
              ),
            )}
          </p>
        ))}
      </div>
      <p className="mt-5 border-t border-paper-3 pt-3 text-xs leading-relaxed text-sepia">
        Texto: {chapter.translation}. {chapter.credit}{" "}
        <a href={chapter.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
          Fonte
        </a>
        . Palavras em itálico foram acrescentadas pelos tradutores para dar sentido à frase.
      </p>
    </section>
  );
}
