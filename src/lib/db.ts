import "server-only";
import postgres from "postgres";

/**
 * Conexão com o PostgreSQL como `educacao_app` (NOSUPERUSER, NOBYPASSRLS).
 * Toda consulta de negócio passa por `withUser`, que abre uma transação e informa ao banco
 * quem é o usuário (`app.user_id`). As políticas de RLS fazem o resto.
 */
const globalForDb = globalThis as unknown as { __aviksSql?: postgres.Sql };

/** Lido em tempo de execução (no build do Docker a variável não existe). */
export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL);

function createSql() {
  return postgres(process.env.DATABASE_URL!, {
    max: Number(process.env.DATABASE_POOL_SIZE ?? 5),
    idle_timeout: 30,
    connect_timeout: 10,
    prepare: true,
    transform: { undefined: null },
  });
}

/** Pool único por processo (evita múltiplos pools no hot reload do desenvolvimento). */
export function sql() {
  if (!isDatabaseConfigured()) throw new Error("DATABASE_URL não configurada.");
  globalForDb.__aviksSql ??= createSql();
  return globalForDb.__aviksSql;
}

export type Tx = postgres.TransactionSql;

/** Executa `fn` numa transação com a identidade do usuário aplicada às políticas de RLS. */
export async function withUser<T>(userId: string | null, fn: (tx: Tx) => Promise<T>): Promise<T> {
  return sql().begin(async (tx) => {
    await tx`select set_config('app.user_id', ${userId ?? ""}, true)`;
    return fn(tx);
  }) as Promise<T>;
}
