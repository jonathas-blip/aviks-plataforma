-- Aviks Français: o nível (teste de nivelamento) passa a ser guardado por idioma.
-- Quem troca de idioma e depois volta retoma o nível e o ponto de cada um.
-- As aulas de francês ficam em study_contents (area idiomas) com sequência 20000 + nível × 1000 + aula.

alter table public.english_enrollment
  add column if not exists language text not null default 'ingles' check (language in ('ingles', 'frances'));

do $$
begin
  if exists (select 1 from pg_constraint where conname = 'english_enrollment_pkey'
             and array_length(conkey, 1) = 1) then
    alter table public.english_enrollment drop constraint english_enrollment_pkey;
    alter table public.english_enrollment add constraint english_enrollment_pkey primary key (user_id, language);
  end if;
end $$;

-- Nível 1..7 continua valendo (francês usa 1..4).
