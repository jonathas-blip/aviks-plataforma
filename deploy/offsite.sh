#!/bin/sh
# Cópia diária (04:00) dos backups para armazenamento S3 compatível, criptografada pelo rclone (crypt).
# Sem as variáveis configuradas, o serviço apenas avisa e fica parado.
set -u

if [ -z "${S3_BUCKET:-}" ] || [ -z "${S3_ACCESS_KEY_ID:-}" ] || [ -z "${BACKUP_PASSPHRASE:-}" ]; then
  echo "$(date) offsite desligado: defina OFFSITE_BUCKET, OFFSITE_ACCESS_KEY_ID, OFFSITE_SECRET_ACCESS_KEY e BACKUP_PASSPHRASE."
  while true; do sleep 3600; done
fi

# Remotos configurados por variáveis de ambiente (sem arquivo de configuração no disco).
export RCLONE_CONFIG_DESTINO_TYPE=s3
export RCLONE_CONFIG_DESTINO_PROVIDER="$S3_PROVIDER"
export RCLONE_CONFIG_DESTINO_ENDPOINT="$S3_ENDPOINT"
export RCLONE_CONFIG_DESTINO_ACCESS_KEY_ID="$S3_ACCESS_KEY_ID"
export RCLONE_CONFIG_DESTINO_SECRET_ACCESS_KEY="$S3_SECRET_ACCESS_KEY"
export RCLONE_CONFIG_CIFRADO_TYPE=crypt
export RCLONE_CONFIG_CIFRADO_REMOTE="destino:$S3_BUCKET/educacao"
RCLONE_CONFIG_CIFRADO_PASSWORD=$(rclone obscure "$BACKUP_PASSPHRASE")
export RCLONE_CONFIG_CIFRADO_PASSWORD

run_offsite() {
  if rclone copy /backups cifrado: --transfers 2; then
    echo "$(date) offsite ok"
  else
    echo "$(date) FALHA no offsite"
  fi
  rclone delete cifrado: --min-age "${KEEP_REMOTE_DAYS}d" --rmdirs || true
}

while true; do
  if [ "$(date +%H%M)" = "0400" ]; then
    run_offsite
    sleep 61
  fi
  sleep 30
done
