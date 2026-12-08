import "server-only";
import { withUser, type Tx } from "@/lib/db";
import { ensureToday, getStudyPlan } from "@/lib/data/plano";

export type EditionCard = {
  id: string;
  edition_number: number | null;
  title: string;
  subtitle: string | null;
  introduction_md: string | null;
  publication_date: string | null;
  reading_time_minutes: number;
  topic_name: string | null;
  topic_slug: string | null;
  cover_url: string | null;
  cover_alt: string | null;
};

/**
 * Filtro explícito de visibilidade ao leitor (publicada, ou agendada cuja hora chegou).
 * A RLS já garante isso para alunos; o filtro garante que a equipe veja o mesmo que o leitor.
 */
export async function getCurrentEdition(userId: string) {
  const [edition] = await listEditions(userId, { limit: 1 });
  return edition ?? null;
}

export async function listEditions(userId: string, { query, topic, limit = 60 }: { query?: string; topic?: string; limit?: number }) {
  const pattern = query ? `%${query.replace(/[\\%_]/g, (c) => `\\${c}`)}%` : null;
  return withUser(userId, (tx) => tx<EditionCard[]>`
    select e.id, e.edition_number, e.title, e.subtitle, e.introduction_md,
           to_char(e.publication_date, 'YYYY-MM-DD') as publication_date, e.reading_time_minutes,
           t.name as topic_name, t.slug as topic_slug,
           coalesce(img.external_url, '/arquivos/news-images/' || img.storage_path) as cover_url,
           img.alt_text as cover_alt
    from public.news_editions e
    left join public.news_topics t on t.id = e.topic_id
    left join public.news_images img on img.edition_id = e.id and img.role = 'capa'
    where (e.editorial_status = 'publicado' or (e.editorial_status = 'agendado' and e.publish_at <= now()))
      and ${released(tx, userId)}
      and (${pattern}::text is null or e.title ilike ${pattern})
      and (${topic ?? null}::text is null or t.slug = ${topic ?? null})
    order by e.edition_number desc
    limit ${limit}`);
}

/**
 * Edições liberadas para a pessoa: só as que já entraram na rotina dela (as anteriores, para consulta, e a de hoje).
 * As próximas aparecem uma por dia, depois que a edição do dia é concluída.
 */
const released = (tx: Tx, userId: string) => tx`exists (
  select 1 from public.study_assignments a where a.user_id = ${userId} and a.area = 'news' and a.content_id = e.id)`;

/** Edição do dia na rotina da pessoa (cria o registro de hoje, se o News estiver na rotina). */
export async function getTodayEditionId(userId: string) {
  const plan = await getStudyPlan(userId);
  if (!plan?.news) return null;
  return ensureToday(userId, "news");
}

export async function listTopics(userId: string) {
  return withUser(userId, (tx) => tx<{ slug: string; name: string }[]>`select slug, name from public.news_topics order by name`);
}

export type EditionFull = EditionCard & {
  edition_type: string;
  /** Frase da imagem de compartilhar (motivacional, com contexto). */
  share_quote: string | null;
  central_question: string | null;
  personality_name: string | null;
  deep_dive_md: string;
  personality_md: string;
  curiosities_md: string;
  summary_md: string;
  life_lesson_md: string;
  next_step_md: string;
  cover_caption: string | null;
  cover_credit: string | null;
  cover_license: string | null;
  cover_source: string | null;
  sources: { source_title: string; organization_or_author: string; url: string | null; accessed_at: string }[];
};

/** Edição completa visível ao leitor, pelo número. */
export async function getEdition(userId: string, number: number) {
  return withUser(userId, async (tx) => {
    const [e] = await tx<Omit<EditionFull, "sources">[]>`
      select e.id, e.edition_number, e.edition_type, e.title, e.subtitle, e.central_question, e.personality_name,
             e.share_quote, e.introduction_md, e.deep_dive_md, e.personality_md, e.curiosities_md, e.summary_md, e.life_lesson_md, e.next_step_md,
             to_char(e.publication_date, 'YYYY-MM-DD') as publication_date, e.reading_time_minutes,
             t.name as topic_name, t.slug as topic_slug,
             img.external_url as cover_url, img.alt_text as cover_alt, img.caption as cover_caption,
             img.credit as cover_credit, img.license as cover_license, img.source_url as cover_source
      from public.news_editions e
      left join public.news_topics t on t.id = e.topic_id
      left join public.news_images img on img.edition_id = e.id and img.role = 'capa'
      where e.edition_number = ${number}
        and (e.editorial_status = 'publicado' or (e.editorial_status = 'agendado' and e.publish_at <= now()))
        and ${released(tx, userId)}`;
    if (!e) return null;
    const sources = await tx<EditionFull["sources"]>`
      select source_title, organization_or_author, url, to_char(accessed_at, 'DD/MM/YYYY') as accessed_at
      from public.news_sources where edition_id = ${e.id} order by position`;
    return { ...e, sources } as EditionFull;
  });
}

export function formatDate(date: string | null) {
  if (!date) return "Data a definir";
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}

export function plainExcerpt(md: string | null, max = 220) {
  if (!md) return "";
  const text = md.replace(/[#*_>`\[\]()!-]/g, "").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}
