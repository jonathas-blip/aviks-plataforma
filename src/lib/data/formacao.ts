import "server-only";
import { withUser } from "@/lib/db";

export const TRACK_SLUG = "formacao-executiva";

export type LessonSummary = { id: string; title: string; position: number; minutes: number };
export type ModuleSummary = { id: string; title: string; position: number; lessons: LessonSummary[] };
export type CourseSummary = {
  id: string;
  slug: string;
  title: string;
  status: string;
  position: number;
  curriculumTopics: string[];
  modules: ModuleSummary[];
};

type Row = {
  course_position: number;
  course_id: string;
  slug: string;
  course_title: string;
  course_status: string;
  curriculum_topics: string[];
  module_id: string | null;
  module_title: string | null;
  module_position: number | null;
  module_status: string | null;
  lesson_id: string | null;
  lesson_title: string | null;
  lesson_position: number | null;
  lesson_status: string | null;
  base_minutes: number | null;
  video_seconds: number | null;
};

/** Mesmo cálculo da função SQL lesson_total_minutes: vídeo (arredondado para cima) + teoria + prática + revisão. */
export const lessonMinutes = (videoSeconds: number, baseMinutes: number) => Math.ceil(videoSeconds / 60) + baseMinutes;

/**
 * Trilha com cursos, módulos e aulas, sob as políticas de RLS do usuário.
 * `onlyPublished` filtra explicitamente o que o aluno enxerga — a equipe (que pela RLS vê rascunhos)
 * recebe assim a mesma visão do aluno nas telas de aprendizagem.
 */
export async function getTrack(userId: string, { onlyPublished }: { onlyPublished: boolean }) {
  return withUser(userId, async (tx) => {
    const [track] = await tx<{ id: string; title: string; description: string | null; status: string }[]>`
      select id, title, description, status from public.tracks where slug = ${TRACK_SLUG}`;
    if (!track) return null;

    const rows = await tx<Row[]>`
      select tc.position as course_position, c.id as course_id, c.slug, c.title as course_title, c.status::text as course_status,
             c.curriculum_topics,
             m.id as module_id, m.title as module_title, m.position as module_position, m.status::text as module_status,
             l.id as lesson_id, l.title as lesson_title, l.position as lesson_position, l.status::text as lesson_status,
             (l.theory_minutes + l.practice_minutes + l.review_minutes) as base_minutes,
             coalesce(seg.seconds, 0)::int as video_seconds
      from public.track_courses tc
      join public.courses c on c.id = tc.course_id
      left join public.modules m on m.course_id = c.id
      left join public.lessons l on l.module_id = m.id
      left join lateral (
        select sum(s.duration_seconds) as seconds from public.lesson_video_segments s where s.lesson_id = l.id
      ) seg on true
      where tc.track_id = ${track.id}
      order by tc.position, m.position nulls last, l.position nulls last`;

    const pub = (s: string | null) => !onlyPublished || s === "publicado";
    const courses = new Map<string, CourseSummary>();
    const modules = new Map<string, ModuleSummary>();

    for (const r of rows) {
      if (!pub(r.course_status)) continue;
      let course = courses.get(r.course_id);
      if (!course) {
        course = {
          id: r.course_id,
          slug: r.slug,
          title: r.course_title,
          status: r.course_status,
          position: r.course_position,
          curriculumTopics: r.curriculum_topics ?? [],
          modules: [],
        };
        courses.set(r.course_id, course);
      }
      if (!r.module_id || !pub(r.module_status)) continue;
      let mod = modules.get(r.module_id);
      if (!mod) {
        mod = { id: r.module_id, title: r.module_title!, position: r.module_position!, lessons: [] };
        modules.set(r.module_id, mod);
        course.modules.push(mod);
      }
      if (!r.lesson_id || !pub(r.lesson_status)) continue;
      mod.lessons.push({
        id: r.lesson_id,
        title: r.lesson_title!,
        position: r.lesson_position!,
        minutes: lessonMinutes(r.video_seconds ?? 0, r.base_minutes ?? 0),
      });
    }

    return { ...track, courses: [...courses.values()] };
  });
}

export type ProgressRow = { lesson_id: string; status: string; updated_at: Date; completed_at: Date | null };

export async function getMyLessonProgress(userId: string) {
  return withUser(userId, (tx) => tx<ProgressRow[]>`
    select lesson_id, status, updated_at, completed_at
    from public.lesson_progress
    where user_id = ${userId}
    order by updated_at desc`);
}

export function courseLessons(course: CourseSummary) {
  return course.modules.flatMap((m) => m.lessons.map((l) => ({ ...l, module: m })));
}

export function courseProgress(course: CourseSummary, completed: Set<string>) {
  const lessons = courseLessons(course);
  const done = lessons.filter((l) => completed.has(l.id)).length;
  return { total: lessons.length, done, percent: lessons.length ? (done / lessons.length) * 100 : 0 };
}

/** Curso em andamento: o da aula acessada mais recentemente; senão, o primeiro curso publicado com aulas pendentes. */
export function resolveCurrentStudy(courses: CourseSummary[], progress: ProgressRow[]) {
  const completed = new Set(progress.filter((p) => p.status === "concluida").map((p) => p.lesson_id));
  const lessonToCourse = new Map<string, CourseSummary>();
  for (const c of courses) for (const l of courseLessons(c)) lessonToCourse.set(l.id, c);

  const recent = progress.find((p) => lessonToCourse.has(p.lesson_id));
  const course =
    (recent && lessonToCourse.get(recent.lesson_id)) ??
    courses.find((c) => courseLessons(c).some((l) => !completed.has(l.id))) ??
    courses[0] ??
    null;
  if (!course) return { course: null, completed };

  const lessons = courseLessons(course);
  const next = lessons.find((l) => !completed.has(l.id)) ?? null;
  return { course, next, completed, progress: courseProgress(course, completed) };
}

/**
 * Os 14 módulos da Formação de CFO (matriz curricular, migration 20261114000600).
 * Ficam no código para que a pessoa veja o curso completo, inclusive os módulos ainda
 * não publicados (que a RLS esconde de alunos).
 */
export const CFO_MODULES: { position: number; title: string }[] = [
  "O Novo Papel do Executivo Financeiro",
  "Contabilidade Gerencial e Análise das Demonstrações Financeiras",
  "FP&A e Planejamento Financeiro",
  "Budget, Forecast e Rolling Forecast",
  "Modelagem Financeira e Cenários",
  "Finanças Corporativas e Valuation",
  "Capital de Giro e Gestão de Caixa",
  "Rentabilidade e Geração de Valor",
  "Estratégia Empresarial e Governança",
  "Gestão de Riscos e Estrutura de Capital",
  "Liderança e Influência Executiva",
  "Dados, BI e Inteligência Artificial em Finanças",
  "Comunicação com CEO e Conselho",
  "Projeto Integrador Executivo",
].map((title, i) => ({ position: i + 1, title }));
