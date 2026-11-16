import "server-only";
import { withUser } from "@/lib/db";

/**
 * Avaliações finais de módulo da Formação Executiva.
 * O gabarito (is_correct + comentário) nunca é lido diretamente: a correção é feita por
 * public.submit_assessment e o gabarito comentado vem de public.assessment_key, que só
 * responde depois que a pessoa enviou pelo menos uma tentativa.
 */

export type AssessmentCard = {
  id: string;
  title: string;
  passing_score: number;
  course_position: number;
  course_title: string;
  questions: number;
  lessons: number;
  lessons_done: number;
  attempts: number;
  best_score: number | null;
  last_attempt_id: string | null;
};

export async function listAssessments(userId: string) {
  return withUser(userId, (tx) => tx<AssessmentCard[]>`
    select a.id, a.title, a.passing_score, tc.position::int as course_position, c.title as course_title,
           (select count(*)::int from public.questions q where q.assessment_id = a.id) as questions,
           (select count(*)::int from public.lessons l where l.module_id = m.id and l.status = 'publicado') as lessons,
           (select count(*)::int from public.lesson_progress p join public.lessons l on l.id = p.lesson_id
             where l.module_id = m.id and l.status = 'publicado' and p.user_id = ${userId} and p.status = 'concluida') as lessons_done,
           (select count(*)::int from public.assessment_attempts t
             where t.assessment_id = a.id and t.user_id = ${userId} and t.submitted_at is not null) as attempts,
           (select max(t.score) from public.assessment_attempts t
             where t.assessment_id = a.id and t.user_id = ${userId} and t.submitted_at is not null) as best_score,
           (select t.id from public.assessment_attempts t
             where t.assessment_id = a.id and t.user_id = ${userId} and t.submitted_at is not null
             order by t.submitted_at desc limit 1) as last_attempt_id
    from public.assessments a
    join public.modules m on m.id = a.module_id
    join public.courses c on c.id = m.course_id
    join public.track_courses tc on tc.course_id = c.id
    join public.tracks tr on tr.id = tc.track_id and tr.slug = 'formacao-executiva'
    where a.status = 'publicado'
    order by tc.position`);
}

export type ExamQuestion = { id: string; position: number; prompt: string; options: { id: string; position: number; text: string }[] };
export type Exam = { id: string; title: string; instructions: string | null; passing_score: number; course_position: number; course_title: string; questions: ExamQuestion[] };

async function loadExam(userId: string, assessmentId: string) {
  return withUser(userId, async (tx) => {
    const [a] = await tx<Omit<Exam, "questions">[]>`
      select a.id, a.title, a.instructions, a.passing_score, tc.position::int as course_position, c.title as course_title
      from public.assessments a
      join public.modules m on m.id = a.module_id
      join public.courses c on c.id = m.course_id
      join public.track_courses tc on tc.course_id = c.id
      where a.id = ${assessmentId} and a.status = 'publicado'`;
    if (!a) return null;
    const questions = await tx<Omit<ExamQuestion, "options">[]>`
      select id, position, prompt from public.questions where assessment_id = ${a.id} order by position`;
    const options = await tx<{ id: string; question_id: string; position: number; text: string }[]>`
      select id, question_id, position, text from public.question_options
      where question_id = any(${questions.map((q) => q.id)}::uuid[]) order by question_id, position`;
    return {
      ...a,
      questions: questions.map((q) => ({ ...q, options: options.filter((o) => o.question_id === q.id).map(({ id, position, text }) => ({ id, position, text })) })),
    } satisfies Exam;
  });
}

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);

export async function getExam(userId: string, assessmentId: string) {
  return isUuid(assessmentId) ? loadExam(userId, assessmentId) : null;
}

export type AttemptReview = {
  exam: Exam;
  attempt: { id: string; score: number; passed: boolean; submitted_at: Date; answers: Record<string, string> };
  key: Record<string, { correct: string | null; explanation: string | null }>;
  attemptNumber: number;
  bestScore: number;
};

/** Resultado de uma tentativa enviada, com o gabarito comentado. */
export async function getAttemptReview(userId: string, assessmentId: string, attemptId: string): Promise<AttemptReview | null> {
  if (!isUuid(assessmentId) || !isUuid(attemptId)) return null;
  const exam = await loadExam(userId, assessmentId);
  if (!exam) return null;
  return withUser(userId, async (tx) => {
    const [attempt] = await tx<AttemptReview["attempt"][]>`
      select id, score, passed, submitted_at, answers from public.assessment_attempts
      where id = ${attemptId} and assessment_id = ${assessmentId} and user_id = ${userId} and submitted_at is not null`;
    if (!attempt) return null;
    const rows = await tx<{ question_id: string; correct_option_id: string | null; explanation: string | null }[]>`
      select * from public.assessment_key(${assessmentId})`;
    const [stats] = await tx<{ n: number; best: number }[]>`
      select count(*) filter (where submitted_at <= ${attempt.submitted_at})::int as n, max(score)::int as best
      from public.assessment_attempts
      where assessment_id = ${assessmentId} and user_id = ${userId} and submitted_at is not null`;
    return {
      exam,
      attempt,
      key: Object.fromEntries(rows.map((r) => [r.question_id, { correct: r.correct_option_id, explanation: r.explanation }])),
      attemptNumber: stats.n,
      bestScore: stats.best,
    };
  });
}
