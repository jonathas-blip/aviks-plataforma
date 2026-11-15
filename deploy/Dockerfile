# AVIKs Formação — imagem do servidor (Next.js standalone).
# Construída a partir da raiz do repositório: docker compose -f deploy/docker-compose.yml build
FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-bookworm-slim
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates tzdata \
 && rm -rf /var/lib/apt/lists/*
ENV TZ=America/Sao_Paulo \
    NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    STORAGE_DIR=/data/storage

WORKDIR /app
# Servidor standalone + arquivos estáticos
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build /app/public ./public
# Migrations e CLI administrativa (postgres e argon2 já vêm no standalone)
COPY --from=build /app/db ./db
COPY --from=build /app/scripts/cli.mjs /app/scripts/conteudo.mjs ./scripts/
COPY --from=build /app/content ./content
COPY --from=build /app/node_modules/postgres ./node_modules/postgres
COPY --from=build /app/node_modules/argon2 ./node_modules/argon2
COPY --from=build /app/node_modules/node-gyp-build ./node_modules/node-gyp-build
COPY --from=build /app/node_modules/@phc ./node_modules/@phc

RUN mkdir -p /data/storage && chown -R node:node /data
USER node
EXPOSE 3000
# Atualiza o banco e os conteúdos editoriais antes de subir (idempotente).
CMD ["sh", "-c", "node scripts/cli.mjs migrate && node scripts/cli.mjs sync-content && node server.js"]
