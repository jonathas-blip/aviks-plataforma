import { readFile, stat } from "node:fs/promises";
import { extname, join, resolve, sep } from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/session";

/**
 * Arquivos enviados (imagens do News, materiais das aulas), guardados no volume STORAGE_DIR.
 * Exige sessão válida e só serve as pastas conhecidas; caminhos fora delas são recusados.
 */
const BUCKETS = new Set(["news-images", "lesson-materials"]);
const TYPES: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".pdf": "application/pdf",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".csv": "text/csv; charset=utf-8",
};

export async function GET(_request: NextRequest, { params }: RouteContext<"/arquivos/[...path]">) {
  if (!(await getSessionUser())) return new NextResponse("Não autenticado", { status: 401 });

  const { path } = await params;
  const [bucket, ...rest] = path;
  const type = TYPES[extname(rest.at(-1) ?? "").toLowerCase()];
  if (!BUCKETS.has(bucket) || rest.length === 0 || !type || rest.some((p) => p === ".." || p.includes("\\"))) {
    return new NextResponse("Não encontrado", { status: 404 });
  }

  const base = resolve(process.env.STORAGE_DIR ?? join(process.cwd(), "storage"), bucket);
  const file = resolve(base, ...rest);
  if (!file.startsWith(base + sep)) return new NextResponse("Não encontrado", { status: 404 });

  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error();
    const body = await readFile(file);
    return new NextResponse(body, {
      headers: {
        "content-type": type,
        "content-length": String(info.size),
        "cache-control": "private, max-age=3600",
        "x-content-type-options": "nosniff",
        // SVG enviado não executa script ao ser aberto diretamente.
        "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src 'self'",
      },
    });
  } catch {
    return new NextResponse("Não encontrado", { status: 404 });
  }
}
