# Roda uma consulta no banco de PRODUÇÃO (psql como postgres, saída compacta).
# Uso: powershell -File scripts/sql-prod.ps1 "select count(*) from news_editions;"
#      powershell -File scripts/sql-prod.ps1 -Arquivo caminho/consulta.sql
# Só para leitura/diagnóstico. Mudanças de dados vão em migration (db/migrations), nunca por aqui.
param([string]$Sql, [string]$Arquivo)
if ($Arquivo) { $Sql = Get-Content $Arquivo -Raw }
if (-not $Sql) { Write-Output "Informe a consulta."; exit 1 }
$Sql | ssh -i C:/Users/doda_/.ssh/aviks_ed25519 root@187.77.58.31 "docker exec -i educacao-postgres psql -U postgres -d educacao -At -v ON_ERROR_STOP=1"
