import "server-only";
import type { Tx } from "@/lib/db";

/**
 * Formação Executiva distribuída pelo tempo diário de cada pessoa.
 *
 * Cada aula vira uma sequência de ETAPAS com duração estimada:
 *   teoria (dividida pelas seções "## " em partes de até ~12 min) → vídeos (cada trecho) →
 *   aplicação prática → estudo de caso → síntese executiva.
 * O estudo do dia junta etapas consecutivas da trilha até completar os minutos definidos
 * (sempre pelo menos uma etapa; pode terminar uma aula e começar a seguinte no mesmo dia).
 */

export const READING_WPM = 170; // leitura técnica atenta, em português
const THEORY_PART_MAX = 12; // minutos por parte de teoria

export type BlockKind = "teoria" | "video" | "aplicacao" | "caso" | "sintese";

export type Block = {
  lessonId: string;
  index: number; // posição da etapa dentro da aula
  kind: BlockKind;
  title: string;
  minutes: number;
  markdown?: string;
  video?: { title: string; author: string | null; channel: string | null; url: string; externalId: string | null; start: number; end: number; objective: string | null };
};

export type LessonRow = {
  id: string;
  course_position: number;
  course_title: string;
  module_title: string;
  lesson_position: number;
  title: string;
  objectives: string[];
  theory_md: string | null;
  practice_md: string | null;
  case_study_md: string | null;
  executive_summary_md: string | null;
  references_md: string | null;
  practice_minutes: number;
  review_minutes: number;
  cover: { url: string; alt?: string; caption?: string; credit?: string; license?: string; source?: string } | null;
};

type SegmentRow = {
  lesson_id: string;
  position: number;
  title: string;
  start_seconds: number;
  end_seconds: number;
  learning_objective: string | null;
  resource_title: string;
  author: string | null;
  channel: string | null;
  url: string;
  external_id: string | null;
};

const words = (md: string) => md.replace(/[#>*_|`-]/g, " ").split(/\s+/).filter(Boolean).length;
const readMinutes = (md: string) => Math.max(1, Math.round(words(md) / READING_WPM));

/** Divide a teoria pelas seções "## " e agrupa em partes de até ~12 minutos de leitura. */
function theoryParts(md: string): { title: string; markdown: string; minutes: number }[] {
  const sections = md.split(/^(?=## )/m).map((s) => s.trim()).filter(Boolean);
  const parts: { title: string; markdown: string; minutes: number }[] = [];
  let current: string[] = [];
  let minutes = 0;
  for (const s of sections) {
    const m = readMinutes(s);
    if (current.length && minutes + m > THEORY_PART_MAX) {
      parts.push({ title: "", markdown: current.join("\n\n"), minutes });
      current = [];
      minutes = 0;
    }
    current.push(s);
    minutes += m;
  }
  if (current.length) parts.push({ title: "", markdown: current.join("\n\n"), minutes });
  return parts.map((p, i) => ({ ...p, title: parts.length > 1 ? `Teoria Aviks — parte ${i + 1} de ${parts.length}` : "Teoria Aviks" }));
}

export function lessonBlocks(lesson: LessonRow, segments: SegmentRow[]): Block[] {
  const blocks: Omit<Block, "index" | "lessonId">[] = [];
  if (lesson.theory_md) for (const p of theoryParts(lesson.theory_md)) blocks.push({ kind: "teoria", title: p.title, minutes: p.minutes, markdown: p.markdown });
  for (const s of segments) {
    blocks.push({
      kind: "video",
      title: s.title,
      minutes: Math.max(1, Math.ceil((s.end_seconds - s.start_seconds) / 60)),
      video: { title: s.resource_title, author: s.author, channel: s.channel, url: s.url, externalId: s.external_id, start: s.start_seconds, end: s.end_seconds, objective: s.learning_objective },
    });
  }
  // Leitura + tempo de execução/raciocínio de cada atividade.
  if (lesson.practice_md) blocks.push({ kind: "aplicacao", title: "Aplicação prática", minutes: Math.max(5, readMinutes(lesson.practice_md) + 3), markdown: lesson.practice_md });
  if (lesson.case_study_md) blocks.push({ kind: "caso", title: "Estudo de caso", minutes: readMinutes(lesson.case_study_md) + 2, markdown: lesson.case_study_md });
  if (lesson.executive_summary_md) blocks.push({ kind: "sintese", title: "Síntese executiva", minutes: Math.max(2, readMinutes(lesson.executive_summary_md)), markdown: lesson.executive_summary_md });
  return blocks.map((b, i) => ({ ...b, index: i, lessonId: lesson.id }));
}

/** Aulas publicadas da trilha, na ordem (curso → módulo → aula), com suas etapas. */
export async function loadPublishedTrack(tx: Tx, track = "formacao-executiva") {
  const lessons = await tx<LessonRow[]>`
    select l.id, tc.position as course_position, c.title as course_title, m.title as module_title, l.position as lesson_position,
           l.title, l.objectives, l.theory_md, l.practice_md, l.case_study_md, l.executive_summary_md, l.references_md,
           l.practice_minutes, l.review_minutes, l.cover
    from public.track_courses tc
    join public.tracks t on t.id = tc.track_id and t.slug = ${track}
    join public.courses c on c.id = tc.course_id and c.status = 'publicado'
    join public.modules m on m.course_id = c.id and m.status = 'publicado'
    join public.lessons l on l.module_id = m.id and l.status = 'publicado'
    order by tc.position, m.position, l.position`;
  const segments = lessons.length
    ? await tx<SegmentRow[]>`
        select s.lesson_id, s.position, s.part_title as title, s.start_seconds, s.end_seconds, s.learning_objective,
               r.title as resource_title, r.author, r.institution_or_channel as channel, r.original_url as url, r.external_id
        from public.lesson_video_segments s
        join public.lesson_resources r on r.id = s.resource_id
        where s.lesson_id = any(${lessons.map((l) => l.id)}::uuid[])
          and s.validation_status = 'verificado' and r.verification_status = 'verificado'
        order by s.lesson_id, s.position`
    : [];
  const byLesson = new Map<string, SegmentRow[]>();
  for (const s of segments) byLesson.set(s.lesson_id, [...(byLesson.get(s.lesson_id) ?? []), s]);
  const flat: Block[] = [];
  for (const l of lessons) flat.push(...lessonBlocks(l, byLesson.get(l.id) ?? []));
  return { lessons, flat };
}

export type Span = { from: { lesson: string; block: number }; to: { lesson: string; block: number }; minutes: number };

/**
 * Monta o trecho do dia a partir da posição `start` da sequência achatada.
 * Regra: o dia nunca mistura aulas pela metade. Começa na aula de `start` e vai até o fim dela (se a aula for
 * maior que o tempo do dia, continua amanhã na MESMA aula). Sobrando tempo, entra a próxima aula inteira.
 */
export function packDay(flat: Block[], start: number, minutes: number): Span | null {
  if (start >= flat.length) return null;
  const lesson = flat[start].lessonId;
  let end = start;
  let total = flat[start].minutes;
  // Dentro da aula: cabe com folga de 3 min; abaixo de 70% do tempo aceita passar até 25%
  // (um vídeo ou parte de teoria não pode ser cortado ao meio).
  const fits = (next: number) => total + next <= minutes + 3 || (total < minutes * 0.7 && total + next <= minutes * 1.25);
  while (end + 1 < flat.length && flat[end + 1].lessonId === lesson && fits(flat[end + 1].minutes)) {
    end++;
    total += flat[end].minutes;
  }
  // Terminou a aula e ainda há tempo: acrescenta aulas seguintes só se couberem inteiras.
  while (end + 1 < flat.length && flat[end].lessonId !== flat[end + 1].lessonId) {
    const next = flat[end + 1].lessonId;
    let last = end + 1;
    let size = 0;
    while (last < flat.length && flat[last].lessonId === next) size += flat[last++].minutes;
    if (total + size > minutes + 3) break;
    end = last - 1;
    total += size;
  }
  return { from: { lesson: flat[start].lessonId, block: flat[start].index }, to: { lesson: flat[end].lessonId, block: flat[end].index }, minutes: total };
}

/** O trecho começa no meio de uma aula e termina no meio de outra (regra antiga): precisa ser remontado. */
export function mixesLessons(flat: Block[], span: Span) {
  const from = positionOf(flat, span.from);
  const to = positionOf(flat, span.to);
  if (from < 0 || to < 0 || span.from.lesson === span.to.lesson) return false;
  const endsMidLesson = to + 1 < flat.length && flat[to + 1].lessonId === span.to.lesson;
  return endsMidLesson;
}

export const positionOf = (flat: Block[], p: { lesson: string; block: number }) => flat.findIndex((b) => b.lessonId === p.lesson && b.index === p.block);
