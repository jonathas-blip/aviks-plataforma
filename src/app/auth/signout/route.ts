import { NextResponse, type NextRequest } from "next/server";
import { destroySession } from "@/lib/session";

/** Encerra a sessão. Apenas POST e apenas a partir do próprio site (proteção contra CSRF). */
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return new NextResponse("Origem não permitida", { status: 403 });
  }
  await destroySession();
  return NextResponse.redirect(new URL("/login", request.url), { status: 303 });
}
