-- AVIKs — Jogos do Vicks pagam Vicoins pelo resultado (0 a 3 por partida), até 8 por dia somando todos os jogos.
-- Os Vicoins do dia ficam somados na mesma linha de vicks_play_rewards (que já entra no saldo); a aplicação
-- passa a atualizar essa linha, por isso precisa de update.
grant update on public.vicks_play_rewards to educacao_app;
