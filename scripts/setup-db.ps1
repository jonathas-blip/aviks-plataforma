<#
.SYNOPSIS
  Prepara o PostgreSQL local para desenvolvimento da plataforma AVIKs.

.DESCRIPTION
  - Cria os papéis `educacao_owner` (dono do banco; roda migrations e a CLI) e
    `educacao_app` (usado pela aplicação; NOSUPERUSER NOBYPASSRLS, sujeito à RLS).
  - Cria o banco `educacao_dev`.
  - Grava .env.local (ignorado pelo git) com as duas conexões. Nenhum segredo fica no código.
  - Aplica as migrations.

  Idempotente: reaproveita as senhas existentes no .env.local.

.PARAMETER SuperuserPasswordFile
  Arquivo com a senha do superusuário `postgres` da instalação local do PostgreSQL.
  Padrão: .secrets\postgres-superuser.txt deste projeto (pasta ignorada pelo git).
#>
param(
  [string]$SuperuserPasswordFile = (Join-Path $PSScriptRoot '..\.secrets\postgres-superuser.txt'),
  [string]$PgBin = 'C:\Program Files\PostgreSQL\16\bin',
  [string]$Database = 'educacao_dev'
)

$ErrorActionPreference = 'Stop'
$root = Resolve-Path (Join-Path $PSScriptRoot '..')
$psql = Join-Path $PgBin 'psql.exe'
$envFile = Join-Path $root '.env.local'

function New-UrlSafeSecret([int]$bytes = 24) {
  $buffer = New-Object byte[] $bytes
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($buffer)
  return ([Convert]::ToBase64String($buffer) -replace '[+/=]', '')
}
function Invoke-Psql([string]$sql, [string]$db = 'postgres') {
  & $psql -U postgres -h localhost -d $db -v ON_ERROR_STOP=1 -q -c $sql
  if ($LASTEXITCODE -ne 0) { throw "psql falhou." }
}

if (-not (Test-Path $SuperuserPasswordFile)) { throw "Arquivo de senha do superusuário não encontrado: $SuperuserPasswordFile" }
$env:PGPASSWORD = (Get-Content $SuperuserPasswordFile -Raw).Trim()

$ownerPw = $null; $appPw = $null
if (Test-Path $envFile) {
  $content = Get-Content $envFile -Raw
  if ($content -match 'postgresql://educacao_owner:([^@]+)@') { $ownerPw = $Matches[1] }
  if ($content -match 'postgresql://educacao_app:([^@]+)@') { $appPw = $Matches[1] }
}
if (-not $ownerPw) { $ownerPw = New-UrlSafeSecret }
if (-not $appPw) { $appPw = New-UrlSafeSecret }

Invoke-Psql @"
DO `$`$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'educacao_owner') THEN
    CREATE ROLE educacao_owner LOGIN;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'educacao_app') THEN
    CREATE ROLE educacao_app LOGIN NOSUPERUSER NOBYPASSRLS;
  END IF;
END `$`$;
ALTER ROLE educacao_owner PASSWORD '$ownerPw';
ALTER ROLE educacao_app PASSWORD '$appPw';
"@

$exists = & $psql -U postgres -h localhost -d postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$Database'"
if ($exists -ne '1') {
  Invoke-Psql "CREATE DATABASE $Database OWNER educacao_owner ENCODING 'UTF8' TEMPLATE template0;"
}
Invoke-Psql "REVOKE ALL ON DATABASE $Database FROM PUBLIC; GRANT CONNECT ON DATABASE $Database TO educacao_app;"

@"
# Gerado por scripts/setup-db.ps1 — não versionar.
DATABASE_URL=postgresql://educacao_app:$appPw@localhost:5432/$Database
MIGRATION_DATABASE_URL=postgresql://educacao_owner:$ownerPw@localhost:5432/$Database
STORAGE_DIR=./storage
"@ | Set-Content -Path $envFile -Encoding utf8

Remove-Item Env:PGPASSWORD
Write-Host "Banco $Database pronto. .env.local gravado."

Push-Location $root
try { node scripts/cli.mjs migrate } finally { Pop-Location }
