#!/bin/sh
# Primeira subida do PostgreSQL: papéis e banco da plataforma.
#  - educacao_owner: dono do banco (migrations e CLI administrativa).
#  - educacao_app:   usado pela aplicação; sem superusuário e sujeito à RLS.
set -e
psql -v ON_ERROR_STOP=1 --username postgres \
  -v owner_pw="$OWNER_PASSWORD" -v app_pw="$APP_PASSWORD" <<'SQL'
CREATE ROLE educacao_owner LOGIN PASSWORD :'owner_pw';
CREATE ROLE educacao_app LOGIN NOSUPERUSER NOBYPASSRLS PASSWORD :'app_pw';
CREATE DATABASE educacao OWNER educacao_owner ENCODING 'UTF8' TEMPLATE template0;
REVOKE ALL ON DATABASE educacao FROM PUBLIC;
GRANT CONNECT ON DATABASE educacao TO educacao_app;
SQL
