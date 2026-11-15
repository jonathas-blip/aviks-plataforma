#!/bin/sh
# Backup diário (03:00): banco da plataforma, papéis e arquivos enviados.
# Mantém KEEP_DAYS dias no volume "backups". Para cópia fora do servidor, ative o perfil "offsite".
set -u
until pg_isready -q; do sleep 5; done

run_backup() {
  stamp=$(date +%Y-%m-%d_%H%M)
  dir="/backups/$stamp"
  mkdir -p "$dir"
  if pg_dump -Fc -d educacao -f "$dir/educacao.dump"; then
    echo "$(date) backup ok: educacao"
  else
    echo "$(date) FALHA no backup: educacao"
  fi
  pg_dumpall --globals-only > "$dir/papeis.sql"
  tar -czf "$dir/arquivos.tar.gz" -C /data storage 2>/dev/null || true
  find /backups -mindepth 1 -maxdepth 1 -type d -mtime "+${KEEP_DAYS}" -exec rm -rf {} +
}

while true; do
  if [ "$(date +%H%M)" = "0300" ]; then
    run_backup
    sleep 61
  fi
  sleep 30
done
