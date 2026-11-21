-- Juliana fez o nivelamento de francês e ficou no Nível 3 (B1), mas como o N3 ainda não tinha aulas
-- publicadas o ponto de entrada ficou em 21001. Agora que o N3 existe, ela é recolocada na aula 23001,
-- e a aula de hoje (21001, ainda não concluída) passa a ser a 23001.
update public.english_enrollment
   set start_sequence = 23001, placed_at = now()
 where user_id = 'a0fe042f-bc99-4621-8ba5-2dbe13ee0338' and language = 'frances' and start_sequence < 23001;

update public.study_assignments a
   set content_id = c.id
  from public.study_contents c
 where c.sequence = 23001
   and a.user_id = 'a0fe042f-bc99-4621-8ba5-2dbe13ee0338' and a.area = 'idiomas'
   and a.study_date = date '2026-11-21' and a.completed_at is null
   and a.content_id in (select id from public.study_contents where sequence < 23001 and sequence >= 21001);
