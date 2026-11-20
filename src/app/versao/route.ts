import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { connection } from "next/server";

/** Versão publicada (id do build). O app compara com a que carregou e recarrega quando sai versão nova. */
export async function GET() {
  await connection();
  let v = "dev";
  try {
    v = (await readFile(join(process.cwd(), ".next", "BUILD_ID"), "utf8")).trim();
  } catch {
    // Em desenvolvimento não há BUILD_ID: o app nunca recarrega sozinho.
  }
  return Response.json({ v }, { headers: { "cache-control": "no-store" } });
}
