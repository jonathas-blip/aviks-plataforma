import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Clock } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { getEdition } from "@/lib/data/news";
import { getTodayStatus } from "@/lib/data/plano";
import { CompleteButton } from "@/components/complete-button";
import { ShareButtons } from "@/components/share-buttons";
import { EditorialBody, PaperPage } from "@/components/editorial";
import { BackLink } from "@/components/back-link";

export const metadata: Metadata = { title: "Aviks News" };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 border-b-2 border-gold-500/60 pb-2 font-display text-sm font-bold tracking-[0.22em] text-wine uppercase">{title}</h2>
      {children}
    </section>
  );
}

export default async function EdicaoPage({ params }: PageProps<"/news/[numero]">) {
  const { numero } = await params;
  const n = Number(numero);
  if (!Number.isInteger(n) || n <= 0) notFound();
  const ctx = await getSessionContext();
  const e = await getEdition(ctx.userId, n);
  if (!e) notFound();
  const status = await getTodayStatus(ctx.userId, "news", e.id);

  return (
    <PaperPage>
      <BackLink href="/news" label="Aviks News" />
      <header className="masthead -mx-4 mb-8 bg-navy-800 px-5 py-6 text-center sm:mx-0 sm:rounded-xl">
        <p className="font-serif text-[1.9rem] font-black tracking-wide text-white sm:text-5xl">
          Aviks <span className="text-gold-500">News</span>
        </p>
        <p className="mt-3 font-serif text-xl font-bold text-gold-500 sm:text-2xl">EDIÇÃO Nº {e.edition_number}</p>
        <div className="mx-auto mt-2 h-px w-24 bg-gold-500/70" />
        <p className="mt-2 text-[11px] font-semibold tracking-[0.26em] text-white/80 uppercase sm:text-xs">Atualização diária — Conhecimento é poder</p>
      </header>

      <div className="text-center">
        <p className="font-display text-xs font-bold tracking-[0.26em] text-wine uppercase">
          {e.edition_type === "estruturas" ? "Por Dentro das Estruturas" : e.edition_type === "especial" ? "Edição especial" : e.topic_name}
        </p>
        <h1 className="mt-3 font-serif text-[1.9rem] leading-tight font-black text-navy-800 sm:text-[2.7rem]">{e.title}</h1>
        {e.subtitle && <p className="mx-auto mt-3 max-w-xl text-lg leading-relaxed text-sepia">{e.subtitle}</p>}
        <p className="mt-4 flex items-center justify-center gap-3 text-sm text-sepia">
          <span className="inline-flex items-center gap-1">
            <Clock className="size-4" aria-hidden /> {e.reading_time_minutes} min de leitura
          </span>
        </p>
      </div>

      {e.cover_url && (
        <figure className="my-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagem editorial externa com crédito e licença registrados */}
          <img src={e.cover_url} alt={e.cover_alt ?? ""} className="aspect-[16/9] w-full rounded-lg bg-paper-3 object-cover sepia-[.12]" />
          <figcaption className="mt-2 text-sm text-sepia">
            {e.cover_caption}
            <span className="block text-xs">
              {e.cover_source ? (
                <a href={e.cover_source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                  {e.cover_credit}
                </a>
              ) : (
                e.cover_credit
              )}
              {e.cover_license && ` · ${e.cover_license}`}
            </span>
          </figcaption>
        </figure>
      )}

      {e.central_question && (
        <p className="my-6 border-y border-gold-500/50 py-4 text-center font-serif text-lg text-navy-800 italic">{e.central_question}</p>
      )}

      <EditorialBody markdown={e.introduction_md ?? ""} />
      <EditorialBody markdown={e.deep_dive_md} className="mt-10" />

      <Section title={`Personalidade do dia${e.personality_name ? ` · ${e.personality_name}` : ""}`}>
        <EditorialBody markdown={e.personality_md} />
      </Section>
      <Section title="Curiosidades & reflexões">
        <EditorialBody markdown={e.curiosities_md} />
      </Section>

      <aside className="mt-12 rounded-xl border-2 border-gold-500 bg-paper-2 px-5 py-6 sm:px-7">
        <p className="font-display text-sm font-bold tracking-[0.22em] text-wine uppercase">🧠 Resumo para fixação</p>
        <EditorialBody markdown={e.summary_md} className="mt-2" />
      </aside>

      <aside className="mt-8 rounded-xl bg-navy-800 px-5 py-6 sm:px-7">
        <p className="font-display text-sm font-bold tracking-[0.22em] text-gold-500 uppercase">Professor de vida</p>
        <EditorialBody markdown={e.life_lesson_md} className="mt-2 !text-white/90 print:!text-[#1b2430]" />
      </aside>

      <Section title="Próxima edição">
        <EditorialBody markdown={e.next_step_md} />
      </Section>

      {e.sources.length > 0 && (
        <section className="mt-12 border-t border-paper-3 pt-5 text-sm text-sepia">
          <p className="font-semibold tracking-wide uppercase">Fontes consultadas</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            {e.sources.map((s, i) => (
              <li key={i}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                    {s.source_title}
                  </a>
                ) : (
                  s.source_title
                )}{" "}
                — {s.organization_or_author}. Acesso em {s.accessed_at}.
              </li>
            ))}
          </ol>
        </section>
      )}

      <ShareButtons imageUrl={`/compartilhar/news/${e.edition_number}`} fileName={`aviks-news-${e.edition_number}`} title={`Aviks News · ${e.title}`} />
      {status.isToday && <CompleteButton area="news" contentId={e.id} completed={status.completed} />}
    </PaperPage>
  );
}
