import { NextResponse, type NextRequest } from "next/server";

const SESSION_COOKIE = "educacao_session";
// Arquivos que o navegador busca sem sessão (instalação do app, buscadores, monitoramento).
const PUBLIC_PATHS = ["/login", "/cadastro","/saude", "/robots.txt", "/manifest.webmanifest", "/sw.js", "/versao"];

/**
 * Checagem otimista: sem cookie de sessão → /login.
 * A validação real da sessão acontece no servidor (getSessionContext) e a autorização no banco (RLS).
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some((p) => path === p || path.startsWith(`${p}/`));
  if (isPublic || request.cookies.has(SESSION_COOKIE)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = path && path !== "/" ? `?next=${encodeURIComponent(path)}` : "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
