# Publica o main na VPS: rebase no servidor/main, push, rebuild do app e checagem.
# Uso: powershell -File scripts/publicar.ps1
# Mostra só o essencial: commit no ar, migrations aplicadas, linha do sincronizador e o /saude.
$ErrorActionPreference = "Continue"
if (git status --porcelain --untracked-files=no) { Write-Output "Há mudanças não commitadas: faça o commit antes de publicar."; exit 1 }
$key = "C:/Users/doda_/.ssh/aviks_ed25519"
$env:GIT_SSH_COMMAND = "ssh -i $key"

git fetch -q servidor
git rebase -q servidor/main 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Output "REBASE FALHOU: resolva os conflitos e rode de novo."; exit 1 }
git push -q servidor main 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Output "PUSH FALHOU."; exit 1 }
Write-Output ("No servidor/main: " + (git log --oneline -1 servidor/main))

$remote = "cd /opt/educacao && git pull --ff-only -q && " +
  "docker compose -f deploy/docker-compose.yml -f deploy/docker-compose.local.yml --env-file deploy/.env up -d --build app 2>&1 | tail -1 && " +
  "sleep 45 && docker logs --since 2m educacao-app 2>&1 | grep -E 'aplicada|sincronizado|rror' | tail -6; " +
  "echo saude: `$(curl -s -o /dev/null -w '%{http_code}' https://educacao.aviks.com.br/saude)"
ssh -i $key root@187.77.58.31 $remote

# Mantém o GitHub igual ao servidor (o robô do GitHub vê que a VPS já está neste commit e não refaz o build).
git push -q origin main 2>&1 | Out-Null
if ($LASTEXITCODE -ne 0) { Write-Output "AVISO: não consegui enviar ao GitHub (origin). Rode: git push origin main" }
else { Write-Output "GitHub atualizado." }
