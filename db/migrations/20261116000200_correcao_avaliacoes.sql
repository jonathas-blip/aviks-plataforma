-- AVIKs — Migration: correção das avaliações no servidor e gabarito comentado após o envio.
--
-- O aluno nunca lê is_correct nem o comentário antes de enviar. O envio passa por
-- public.submit_assessment (security definer), que corrige e grava a tentativa com a nota.
-- O gabarito comentado (public.assessment_key) só é devolvido à equipe ou a quem já enviou
-- pelo menos uma tentativa daquela avaliação.

-- O comentário da questão revela a resposta: deixa de ser legível diretamente.
revoke select on public.questions from educacao_app;
grant select (id, assessment_id, position, prompt, created_at) on public.questions to educacao_app;

create or replace function public.submit_assessment(p_assessment uuid, p_answers jsonb)
returns table (attempt_id uuid, score integer, passed boolean, correct integer, total integer)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_user    uuid := auth.uid();
  v_passing integer;
  v_total   integer;
  v_correct integer;
  v_score   integer;
  v_id      uuid;
begin
  if v_user is null then
    raise exception 'sessão ausente' using errcode = '42501';
  end if;
  select a.passing_score into v_passing from public.assessments a where a.id = p_assessment and a.status = 'publicado';
  if v_passing is null then
    raise exception 'avaliação indisponível' using errcode = 'P0002';
  end if;
  if jsonb_typeof(coalesce(p_answers, '{}'::jsonb)) <> 'object' then
    raise exception 'respostas inválidas' using errcode = '22023';
  end if;

  select count(*) into v_total from public.questions q where q.assessment_id = p_assessment;
  select count(*) into v_correct
  from public.questions q
  join public.question_options o on o.question_id = q.id and o.is_correct
  where q.assessment_id = p_assessment
    and (p_answers ->> q.id::text) = o.id::text;

  v_score := case when v_total = 0 then 0 else round(100.0 * v_correct / v_total)::integer end;

  -- Guarda só respostas que pertencem a questões desta avaliação.
  insert into public.assessment_attempts (assessment_id, user_id, answers, score, passed, started_at, submitted_at)
  values (
    p_assessment, v_user,
    coalesce((select jsonb_object_agg(q.id::text, p_answers -> q.id::text)
              from public.questions q
              where q.assessment_id = p_assessment and p_answers ? q.id::text), '{}'::jsonb),
    v_score, v_score >= v_passing, now(), now())
  returning id into v_id;

  return query select v_id, v_score, v_score >= v_passing, v_correct, v_total;
end;
$$;

create or replace function public.assessment_key(p_assessment uuid)
returns table (question_id uuid, correct_option_id uuid, explanation text)
language sql
stable
security definer
set search_path = public
as $$
  select q.id, o.id, q.explanation
  from public.questions q
  left join public.question_options o on o.question_id = q.id and o.is_correct
  where q.assessment_id = p_assessment
    and (
      public.is_staff()
      or exists (
        select 1 from public.assessment_attempts t
        where t.assessment_id = p_assessment and t.user_id = auth.uid() and t.submitted_at is not null
      )
    )
  order by q.position;
$$;

revoke all on function public.submit_assessment(uuid, jsonb) from public;
revoke all on function public.assessment_key(uuid) from public;
grant execute on function public.submit_assessment(uuid, jsonb) to educacao_app;
grant execute on function public.assessment_key(uuid) to educacao_app;
