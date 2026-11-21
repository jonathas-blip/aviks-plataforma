import "server-only";
import { LANGS, LESSONS_PER_LEVEL, langCode, langRange, levelStart, type LanguageCode } from "@/lib/ingles/niveis";
import { withUser, type Tx } from "@/lib/db";
import { getTrack, courseLessons } from "@/lib/data/formacao";
import { loadPublishedTrack, mixesLessons, packDay, positionOf, type Span } from "@/lib/data/formacao-dia";
import { trackOf } from "@/lib/rotina";

export type Area = "financeiro" | "news" | "espiritualidade" | "idiomas";
export const AREAS: Area[] = ["financeiro", "news", "espiritualidade", "idiomas"];

export const AREA_INFO: Record<Area, { label: string; short: string; description: string; defaultMinutes: number }> = {
  financeiro: {
    label: "Conhecimento específico",
    short: "Financeiro",
    description: "Curso de Formação de CFO: 14 módulos, distribuídos pelo seu tempo diário.",
    defaultMinutes: 30,
  },
  news: {
    label: "Atualização diária de conhecimento",
    short: "Aviks News",
    description: "Uma edição por dia do jornal de conhecimento.",
    defaultMinutes: 10,
  },
  espiritualidade: {
    label: "Espiritualidade",
    short: "Caderno Bíblico",
    description: "Caderno de Formação Bíblica: um capítulo por dia.",
    defaultMinutes: 10,
  },
  idiomas: {
    label: "Aviks Idiomas",
    short: "Idiomas",
    description: "Inglês ou francês, um por vez: escuta, prática, pronúncia e conversa com IA.",
    defaultMinutes: 30,
  },
};

/** Minutos por seção (as 4 de estudo + esporte e leitura) e o tempo disponível informado no cadastro. */
export type StudyPlan = Record<Area, number> & { esporte: number; leitura: number; available: number | null; course: string; language: string };

/** Data de hoje no fuso de São Paulo (YYYY-MM-DD). */
export function todaySP(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function formatLongDate(isoDate: string) {
  const text = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${isoDate}T12:00:00Z`),
  );
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export async function getStudyPlan(userId: string): Promise<StudyPlan | null> {
  return withUser(userId, async (tx) => {
    const [row] = await tx<StudyPlan[]>`
      select financeiro_minutes as financeiro, news_minutes as news,
             espiritualidade_minutes as espiritualidade, idiomas_minutes as idiomas,
             esporte_minutes as esporte, leitura_minutes as leitura, available_minutes as available,
             course_slug as course, language
      from public.study_plans where user_id = ${userId}`;
    return row ?? null;
  });
}

// ---------------------------------------------------------------------------
// Sequência de conteúdos de cada seção
// ---------------------------------------------------------------------------
type SeqItem = { id: string; sequence?: number };

/** Idioma escolhido na rotina (inglês ou francês; um por vez). */
export async function userLanguage(tx: Tx, userId: string): Promise<LanguageCode> {
  const [p] = await tx<{ language: string }[]>`select language from public.study_plans where user_id = ${userId}`;
  return langCode(p?.language);
}

/** Ordem completa dos conteúdos publicados de uma seção. */
async function sequenceOf(tx: Tx, userId: string, area: Area): Promise<SeqItem[]> {
  if (area === "financeiro") {
    const track = await getTrack(userId, { onlyPublished: true });
    return (track?.courses ?? []).flatMap(courseLessons).map((l) => ({ id: l.id }));
  }
  if (area === "news") {
    return tx<SeqItem[]>`
      select id from public.news_editions
      where editorial_status = 'publicado' or (editorial_status = 'agendado' and publish_at <= now())
      order by edition_number`;
  }
  if (area === "idiomas") {
    const [lo, hi] = langRange(await userLanguage(tx, userId));
    return tx<SeqItem[]>`
      select id, sequence from public.study_contents
      where area = 'idiomas' and published and sequence >= ${lo} and sequence < ${hi} order by sequence`;
  }
  return tx<SeqItem[]>`
    select id, sequence from public.study_contents where area = ${area} and published order by sequence`;
}

type AssignmentRow = { content_id: string | null; completed_at: Date | null; study_date: string; span?: Span | null };

/** Financeiro: o trecho do dia é montado com as etapas que cabem no tempo da pessoa. */
/** Trilha do curso escolhido na rotina (seção Cursos). */
export async function userTrack(tx: Tx, userId: string) {
  const [p] = await tx<{ course: string }[]>`select course_slug as course from public.study_plans where user_id = ${userId}`;
  return trackOf(p?.course);
}

async function resolveFinance(tx: Tx, userId: string, today: string, minutes: number): Promise<AssignmentRow> {
  const [current] = await tx<AssignmentRow[]>`
    select content_id, completed_at, to_char(study_date, 'YYYY-MM-DD') as study_date, span
    from public.study_assignments where user_id = ${userId} and area = 'financeiro' and study_date = ${today}`;
  if (current?.completed_at) return current;

  const { flat } = await loadPublishedTrack(tx, await userTrack(tx, userId));
  // Trecho de hoje já montado no curso atual: mantém. Se a pessoa trocou de curso hoje, remonta.
  // Trecho antigo que emendava aulas pela metade é remontado pela regra nova (uma aula por vez).
  if (current?.span && positionOf(flat, current.span.from) >= 0 && !mixesLessons(flat, current.span)) return current;
  if (current?.span && positionOf(flat, current.span.from) >= 0) {
    const span = packDay(flat, positionOf(flat, current.span.from), minutes);
    const [row] = await tx<AssignmentRow[]>`
      update public.study_assignments set content_id = ${span?.from.lesson ?? null}, span = ${span ? tx.json(span) : null}
      where user_id = ${userId} and area = 'financeiro' and study_date = ${today} and completed_at is null
      returning content_id, completed_at, to_char(study_date, 'YYYY-MM-DD') as study_date, span`;
    return row ?? current;
  }

  // Último dia deste curso (cada curso guarda o seu ponto; trocar e voltar retoma de onde parou).
  const recent = await tx<AssignmentRow[]>`
    select content_id, completed_at, to_char(study_date, 'YYYY-MM-DD') as study_date, span
    from public.study_assignments
    where user_id = ${userId} and area = 'financeiro' and study_date < ${today} and span is not null
    order by study_date desc limit 120`;
  const last = recent.find((r) => r.span && positionOf(flat, r.span.from) >= 0);

  let start = 0;
  if (last?.span) {
    const pos = last.completed_at ? positionOf(flat, last.span.to) : positionOf(flat, last.span.from);
    start = pos < 0 ? 0 : last.completed_at ? pos + 1 : pos;
  }
  const span = packDay(flat, start, minutes);
  const contentId = span?.from.lesson ?? null;

  const [row] = await tx<AssignmentRow[]>`
    insert into public.study_assignments (user_id, area, study_date, content_id, span)
    values (${userId}, 'financeiro', ${today}, ${contentId}, ${span ? tx.json(span) : null})
    on conflict (user_id, area, study_date) do update set content_id = excluded.content_id, span = excluded.span
      where public.study_assignments.completed_at is null
    returning content_id, completed_at, to_char(study_date, 'YYYY-MM-DD') as study_date, span`;
  return row ?? current ?? { content_id: contentId, completed_at: null, study_date: today, span };
}

/**
 * Conteúdo do dia de uma seção. Cria o registro de hoje na primeira visita:
 * - sem histórico → primeiro conteúdo;
 * - último conteúdo concluído → o próximo;
 * - último conteúdo não concluído → repete.
 */
/**
 * Idiomas: quem foi indicado para um nível ainda em produção começou num nível abaixo. Quando a primeira aula do
 * nível indicado é publicada, a pessoa sobe para ele (como o resultado do teste promete). A aula de hoje ainda não
 * concluída do nível de baixo é trocada pela do nível certo.
 */
async function catchUpLevel(tx: Tx, userId: string, today: string) {
  const lang = await userLanguage(tx, userId);
  const [e] = await tx<{ level: number; start_sequence: number }[]>`
    select level, start_sequence from public.english_enrollment where user_id = ${userId} and language = ${lang}`;
  if (!e) return;
  const target = levelStart(e.level, lang);
  if (e.start_sequence >= target) return;
  const [ok] = await tx<{ ok: boolean }[]>`
    select exists (select 1 from public.study_contents where area = 'idiomas' and published and sequence = ${target}) as ok`;
  if (!ok.ok) return;
  await tx`update public.english_enrollment set start_sequence = ${target} where user_id = ${userId} and language = ${lang}`;
  await tx`delete from public.study_assignments a using public.study_contents c
    where c.id = a.content_id and a.user_id = ${userId} and a.area = 'idiomas' and a.study_date = ${today}
      and a.completed_at is null and c.sequence < ${target}`;
}

async function resolveArea(tx: Tx, userId: string, area: Area, today: string): Promise<AssignmentRow> {
  if (area === "idiomas") await catchUpLevel(tx, userId, today);
  const [current] = await tx<AssignmentRow[]>`
    select content_id, completed_at, to_char(study_date, 'YYYY-MM-DD') as study_date
    from public.study_assignments where user_id = ${userId} and area = ${area} and study_date = ${today}`;
  if (current?.content_id) return current;

  const seq = await sequenceOf(tx, userId, area);
  // Idiomas: o último dia do idioma atual (cada idioma guarda o seu ponto; trocar e voltar retoma de onde parou).
  const lang = area === "idiomas" ? await userLanguage(tx, userId) : null;
  const [lo, hi] = lang ? langRange(lang) : [0, 0];
  const [last] = lang
    ? await tx<(AssignmentRow & { sequence?: number })[]>`
        select a.content_id, a.completed_at, to_char(a.study_date, 'YYYY-MM-DD') as study_date, c.sequence
        from public.study_assignments a join public.study_contents c on c.id = a.content_id
        where a.user_id = ${userId} and a.area = 'idiomas' and a.study_date < ${today}
          and c.sequence >= ${lo} and c.sequence < ${hi}
        order by a.study_date desc limit 1`
    : await tx<(AssignmentRow & { sequence?: number })[]>`
        select content_id, completed_at, to_char(study_date, 'YYYY-MM-DD') as study_date
        from public.study_assignments
        where user_id = ${userId} and area = ${area} and study_date < ${today} and content_id is not null
        order by study_date desc limit 1`;

  // Idiomas: o teste de nivelamento define o ponto de entrada. Vale para quem ainda não tem histórico,
  // refez o teste depois da última aula ou ficou abaixo do ponto de entrada (nível indicado acabou de ser publicado).
  let placedStart: number | null = null;
  if (lang) {
    const [e] = await tx<{ start_sequence: number; placed: string }[]>`
      select start_sequence, to_char(placed_at at time zone 'America/Sao_Paulo', 'YYYY-MM-DD') as placed
      from public.english_enrollment where user_id = ${userId} and language = ${lang}`;
    if (e && (!last || e.placed > last.study_date || (last.sequence ?? 0) < e.start_sequence)) placedStart = e.start_sequence;
  }

  let contentId: string | null;
  if (placedStart !== null) contentId = (seq.find((s) => (s.sequence ?? 0) >= placedStart) ?? seq[0])?.id ?? null;
  else if (!last) contentId = seq[0]?.id ?? null;
  else if (!last.completed_at) contentId = last.content_id;
  else {
    const idx = seq.findIndex((s) => s.id === last.content_id);
    const next = idx >= 0 ? seq[idx + 1] : seq[0];
    contentId = next?.id ?? null;
    // Inglês: não pula de nível enquanto o nível atual não tiver todas as aulas (ainda em produção).
    if (area === "idiomas" && idx >= 0 && next?.sequence && seq[idx].sequence) {
      const cur = seq[idx].sequence!;
      const curLevel = Math.floor(cur / 1000);
      if (Math.floor(next.sequence / 1000) > curLevel && cur % 1000 < LESSONS_PER_LEVEL) contentId = null;
    }
  }

  const [row] = await tx<AssignmentRow[]>`
    insert into public.study_assignments (user_id, area, study_date, content_id)
    values (${userId}, ${area}, ${today}, ${contentId})
    on conflict (user_id, area, study_date) do update set content_id = excluded.content_id
      where public.study_assignments.content_id is null
    returning content_id, completed_at, to_char(study_date, 'YYYY-MM-DD') as study_date`;
  return row ?? current ?? { content_id: contentId, completed_at: null, study_date: today };
}

/** Garante o conteúdo de hoje de uma seção (ex.: ao abrir o News antes do painel). Retorna o id ou null. */
export async function ensureToday(userId: string, area: "news" | "espiritualidade" | "idiomas") {
  return withUser(userId, async (tx) => (await resolveArea(tx, userId, area, todaySP())).content_id);
}

export type TodayItem = {
  area: Area;
  minutes: number;
  contentId: string | null;
  completed: boolean;
  kicker: string | null;
  title: string | null;
  subtitle: string | null;
  href: string | null;
  readingMinutes: number | null;
  repeated: boolean;
  image: string | null;
};

/** As 4 seções de hoje, já resolvidas. */
export async function getToday(userId: string, plan: StudyPlan): Promise<{ date: string; items: TodayItem[] }> {
  const today = todaySP();
  return withUser(userId, async (tx) => {
    const items: TodayItem[] = [];
    for (const area of AREAS) {
      const base: TodayItem = {
        area,
        minutes: plan[area],
        contentId: null,
        completed: false,
        kicker: null,
        title: null,
        subtitle: null,
        href: null,
        readingMinutes: null,
        repeated: false,
        image: null,
      };
      if (plan[area] === 0) {
        items.push(base);
        continue;
      }
      // Inglês: quem nunca estudou e ainda não fez o nivelamento começa pelo teste rápido de nível.
      if (area === "idiomas") {
        const lang = langCode(plan.language);
        const [lo, hi] = langRange(lang);
        const [st] = await tx<{ enrolled: boolean; history: boolean }[]>`
          select exists (select 1 from public.english_enrollment where user_id = ${userId} and language = ${lang}) as enrolled,
                 exists (select 1 from public.study_assignments a join public.study_contents c on c.id = a.content_id
                         where a.user_id = ${userId} and a.area = 'idiomas' and c.sequence >= ${lo} and c.sequence < ${hi}) as history`;
        if (!st.enrolled && !st.history) {
          const L = LANGS[lang];
          items.push({
            ...base,
            kicker: `${L.brand} · cerca de 10 minutos`,
            title: "Teste rápido de nível",
            subtitle: `Descubra em que nível do curso de ${L.name} (${L.levels[0].cefr} a ${L.levels[L.levels.length - 1].cefr}) você deve começar.`,
            href: "/idiomas/nivelamento",
          });
          continue;
        }
      }
      const a = area === "financeiro" ? await resolveFinance(tx, userId, today, plan.financeiro) : await resolveArea(tx, userId, area, today);
      base.contentId = a.content_id;
      base.completed = Boolean(a.completed_at);
      if (a.content_id) {
        const [prev] = await tx<{ n: number }[]>`
          select count(*)::int as n from public.study_assignments
          where user_id = ${userId} and area = ${area} and content_id = ${a.content_id} and study_date < ${today}`;
        base.repeated = prev.n > 0;
        Object.assign(base, await describe(tx, area, a.content_id));
        if (area === "financeiro" && a.span) {
          base.href = "/formacao/hoje";
          base.readingMinutes = a.span.minutes;
        }
      }
      items.push(base);
    }
    return { date: today, items };
  });
}

async function describe(tx: Tx, area: Area, id: string) {
  if (area === "news") {
    const [e] = await tx<{ edition_number: number; title: string; subtitle: string | null; reading_time_minutes: number; topic: string | null; image: string | null }[]>`
      select e.edition_number, e.title, e.subtitle, e.reading_time_minutes, t.name as topic,
             (select external_url from public.news_images i where i.edition_id = e.id and i.role = 'capa') as image
      from public.news_editions e left join public.news_topics t on t.id = e.topic_id where e.id = ${id}`;
    if (!e) return {};
    return {
      kicker: `Edição nº ${e.edition_number}${e.topic ? ` · ${e.topic}` : ""}`,
      title: e.title,
      subtitle: e.subtitle,
      href: `/news/${e.edition_number}`,
      readingMinutes: e.reading_time_minutes,
      image: e.image,
    };
  }
  if (area === "financeiro") {
    const [l] = await tx<{ title: string; code: string | null; course: string; minutes: number; image: string | null }[]>`
      select l.title, l.code, c.title as course, public.lesson_total_minutes(l.id) as minutes, l.cover->>'url' as image
      from public.lessons l join public.modules m on m.id = l.module_id join public.courses c on c.id = m.course_id
      where l.id = ${id}`;
    if (!l) return {};
    return { kicker: `${l.code ? `Aula ${l.code} · ` : ""}${l.course}`, title: l.title, subtitle: null, href: `/aula/${id}`, readingMinutes: l.minutes, image: l.image };
  }
  const [c] = await tx<{ kicker: string | null; title: string; subtitle: string | null; slug: string; reading_minutes: number; image: string | null }[]>`
    select kicker, title, subtitle, slug, reading_minutes, extra->'cover'->>'url' as image from public.study_contents where id = ${id}`;
  if (!c) return {};
  return { kicker: c.kicker, title: c.title, subtitle: c.subtitle, href: `/${area}/${c.slug}`, readingMinutes: c.reading_minutes, image: c.image };
}

/** Situação de um conteúdo no plano de hoje (para o botão "Concluí"). */
export async function getTodayStatus(userId: string, area: Area, contentId: string) {
  const today = todaySP();
  return withUser(userId, async (tx) => {
    const [row] = await tx<{ completed_at: Date | null }[]>`
      select completed_at from public.study_assignments
      where user_id = ${userId} and area = ${area} and study_date = ${today} and content_id = ${contentId}`;
    return row ? { isToday: true, completed: Boolean(row.completed_at) } : { isToday: false, completed: false };
  });
}

/** O conteúdo já foi designado a esta pessoa (hoje ou antes)? Evita adiantar conteúdos futuros. */
export async function wasAssigned(userId: string, area: Area, contentId: string) {
  return withUser(userId, async (tx) => {
    const [row] = await tx<{ ok: boolean }[]>`
      select exists (select 1 from public.study_assignments
        where user_id = ${userId} and area = ${area} and content_id = ${contentId}) as ok`;
    return row.ok;
  });
}

/** Histórico da seção: conteúdos já designados, do mais recente para o mais antigo. */
export async function getHistory(userId: string, area: "espiritualidade" | "idiomas") {
  return withUser(userId, (tx) => tx<{ slug: string; kicker: string | null; title: string; subtitle: string | null; completed: boolean; last_date: string }[]>`
    select c.slug, c.kicker, c.title, c.subtitle,
           bool_or(a.completed_at is not null) as completed,
           to_char(max(a.study_date), 'YYYY-MM-DD') as last_date
    from public.study_assignments a
    join public.study_contents c on c.id = a.content_id
    where a.user_id = ${userId} and a.area = ${area}
    group by c.id, c.slug, c.kicker, c.title, c.subtitle, c.sequence
    order by c.sequence desc`);
}

/** Trecho de hoje da Formação Executiva: etapas, aulas envolvidas e situação. */
export async function getFinanceDay(userId: string, plan: StudyPlan) {
  const today = todaySP();
  return withUser(userId, async (tx) => {
    const a = await resolveFinance(tx, userId, today, plan.financeiro || 30);
    if (!a.span) return null;
    const { flat, lessons } = await loadPublishedTrack(tx, await userTrack(tx, userId));
    const from = positionOf(flat, a.span.from);
    const to = positionOf(flat, a.span.to);
    if (from < 0 || to < 0) return null;
    const blocks = flat.slice(from, to + 1);
    const lessonIds = [...new Set(blocks.map((b) => b.lessonId))];
    const info = new Map(lessons.map((l) => [l.id, l]));
    const totals = new Map<string, number>();
    for (const b of flat) totals.set(b.lessonId, (totals.get(b.lessonId) ?? 0) + 1);
    return {
      date: today,
      contentId: a.content_id!,
      completed: Boolean(a.completed_at),
      minutes: a.span.minutes,
      groups: lessonIds.map((id) => ({
        lesson: info.get(id)!,
        totalBlocks: totals.get(id) ?? 0,
        blocks: blocks.filter((b) => b.lessonId === id),
      })),
    };
  });
}

/**
 * Progresso por etapas num curso (trilha): soma as etapas dos dias concluídos.
 * Mostra o avanço mesmo quando a aula ainda não terminou (cada dia cobre só algumas etapas).
 * Dias de outro curso não contam: as etapas deles não existem na sequência desta trilha.
 */
export async function getFinanceBlockProgress(userId: string, track = "formacao-executiva") {
  return withUser(userId, async (tx) => {
    const { flat } = await loadPublishedTrack(tx, track);
    const days = await tx<{ span: Span }[]>`
      select span from public.study_assignments
      where user_id = ${userId} and area = 'financeiro' and completed_at is not null and span is not null`;
    const studied = new Set<number>();
    for (const { span } of days) {
      const from = positionOf(flat, span.from);
      const to = positionOf(flat, span.to);
      if (from < 0 || to < 0) continue;
      for (let i = from; i <= to; i++) studied.add(i);
    }
    const byLesson = new Map<string, { done: number; total: number }>();
    flat.forEach((b, i) => {
      const cur = byLesson.get(b.lessonId) ?? { done: 0, total: 0 };
      cur.total++;
      if (studied.has(i)) cur.done++;
      byLesson.set(b.lessonId, cur);
    });
    return { byLesson, done: studied.size, total: flat.length };
  });
}

/** Ao concluir o dia do financeiro: aulas cuja última etapa foi estudada ficam concluídas. */
export async function finishedLessonsOfToday(tx: Tx, userId: string, today: string) {
  const [a] = await tx<{ span: Span | null }[]>`
    select span from public.study_assignments where user_id = ${userId} and area = 'financeiro' and study_date = ${today}`;
  if (!a?.span) return [];
  const { flat } = await loadPublishedTrack(tx, await userTrack(tx, userId));
  const from = positionOf(flat, a.span.from);
  const to = positionOf(flat, a.span.to);
  if (from < 0 || to < 0) return [];
  return flat
    .slice(from, to + 1)
    .filter((b, i) => {
      const next = flat[from + i + 1];
      return !next || next.lessonId !== b.lessonId;
    })
    .map((b) => b.lessonId)
    .filter((id, i, arr) => arr.indexOf(id) === i);
}

// ---------------------------------------------------------------------------
// Gamificação: sequência de dias, pontos, nível, semana e conquistas
// ---------------------------------------------------------------------------
export const POINTS_PER_SECTION = 10;
export const BONUS_FULL_DAY = 20;
export const POINTS_PER_LEVEL = 150;

type DayRecord = { date: string; planned: number; done: number };

export const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

export async function getStudyStats(userId: string) {
  const today = todaySP();
  return withUser(userId, async (tx) => {
    const days = await tx<DayRecord[]>`
      select to_char(study_date, 'YYYY-MM-DD') as date,
             count(*) filter (where content_id is not null)::int as planned,
             count(*) filter (where completed_at is not null)::int as done
      from public.study_assignments where user_id = ${userId}
      group by study_date order by study_date`;
    const byDate = new Map(days.map((d) => [d.date, d]));

    // Dia ativo = ao menos uma seção da rotina concluída: aula/estudo, treino ou meta de leitura do dia.
    const extra = await tx<{ date: string }[]>`
      select to_char(checkin_date, 'YYYY-MM-DD') as date from public.workout_checkins where user_id = ${userId}
      union
      select to_char(log_date, 'YYYY-MM-DD') from public.reading_logs where user_id = ${userId}
      group by log_date having sum(pages) >= max(goal)`;
    const active = new Set([...days.filter((d) => d.done > 0).map((d) => d.date), ...extra.map((e) => e.date)]);

    // Sequência: dias ativos seguidos (hoje conta quando já houver conclusão).
    let streak = 0;
    let cursor = active.has(today) ? today : addDays(today, -1);
    while (active.has(cursor)) {
      streak++;
      cursor = addDays(cursor, -1);
    }

    let bestStreak = 0;
    let run = 0;
    let prev: string | null = null;
    for (const date of [...active].sort()) {
      run = prev && addDays(prev, 1) === date ? run + 1 : 1;
      bestStreak = Math.max(bestStreak, run);
      prev = date;
    }

    const sections = days.reduce((sum, d) => sum + d.done, 0);
    const fullDays = days.filter((d) => d.planned > 0 && d.done >= d.planned).length;
    const points = sections * POINTS_PER_SECTION + fullDays * BONUS_FULL_DAY;

    // Semana atual (segunda a domingo).
    const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7;
    const monday = addDays(today, -dow);
    const week = Array.from({ length: 7 }, (_, i) => {
      const date = addDays(monday, i);
      const r = byDate.get(date);
      return { date, planned: r?.planned ?? 0, done: r?.done ?? 0, isToday: date === today, future: date > today };
    });

    const [counts] = await tx<{ lessons: number; lessons_total: number; bible: number; english: number; news: number }[]>`
      select
        (select count(*)::int from public.lesson_progress where user_id = ${userId} and status = 'concluida') as lessons,
        (select count(*)::int from public.lessons where status = 'publicado') as lessons_total,
        (select count(distinct content_id)::int from public.study_assignments where user_id = ${userId} and area = 'espiritualidade' and completed_at is not null) as bible,
        (select count(distinct content_id)::int from public.study_assignments where user_id = ${userId} and area = 'idiomas' and completed_at is not null) as english,
        (select count(distinct content_id)::int from public.study_assignments where user_id = ${userId} and area = 'news' and completed_at is not null) as news`;

    const badges = [
      { id: "primeiro-passo", label: "Primeiro passo", hint: "Concluir a primeira seção", unlocked: sections >= 1 },
      { id: "dia-completo", label: "Dia completo", hint: "Concluir todas as seções de um dia", unlocked: fullDays >= 1 },
      { id: "sequencia-3", label: "3 dias seguidos", hint: "Estudar 3 dias seguidos", unlocked: bestStreak >= 3 },
      { id: "sequencia-7", label: "Semana de ouro", hint: "Estudar 7 dias seguidos", unlocked: bestStreak >= 7 },
      { id: "modulo-1", label: "Módulo 1", hint: "Concluir as 7 aulas do Módulo 1", unlocked: counts.lessons >= 7 },
      { id: "leitor", label: "Leitor voraz", hint: "Ler 10 edições do Aviks News", unlocked: counts.news >= 10 },
    ];

    return {
      streak,
      bestStreak,
      points,
      level: Math.floor(points / POINTS_PER_LEVEL) + 1,
      levelProgress: (points % POINTS_PER_LEVEL) / POINTS_PER_LEVEL,
      pointsToNext: POINTS_PER_LEVEL - (points % POINTS_PER_LEVEL),
      week,
      counts,
      badges,
    };
  });
}
