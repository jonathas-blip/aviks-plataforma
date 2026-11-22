-- Nome do Vicks é público (aparece na busca de amigos e nos cards): qualquer pessoa logada pode ler.
drop policy if exists "nome do vicks: próprio" on public.vicks_names;
drop policy if exists "nome do vicks: público" on public.vicks_names;
create policy "nome do vicks: público" on public.vicks_names for select using (auth.uid() is not null);
