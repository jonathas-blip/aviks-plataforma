import { connection, NextResponse } from "next/server";
import { isDatabaseConfigured, sql } from "@/lib/db";

/** Verificação de saúde para o Docker (healthcheck): aplicação no ar e banco respondendo. */
export async function GET() {
  await connection(); // sempre em tempo de execução, nunca pré-renderizado
  if (!isDatabaseConfigured()) return NextResponse.json({ ok: false, db: "não configurado" }, { status: 503 });
  try {
    await sql()`select 1`;
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, db: "indisponível" }, { status: 503 });
  }
}
