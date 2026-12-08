import { getSessionContext } from "@/lib/auth";
import { getEdition } from "@/lib/data/news";
import { firstSentences, plain, shareCard, shareFormat } from "@/lib/share-card";

/** Imagem para compartilhar a edição do Aviks News (frase da lição de vida). */
export async function GET(req: Request, { params }: { params: Promise<{ numero: string }> }) {
  const { numero } = await params;
  const n = Number(numero);
  if (!Number.isInteger(n) || n <= 0) return new Response("Não encontrado", { status: 404 });
  const ctx = await getSessionContext();
  const e = await getEdition(ctx.userId, n);
  if (!e) return new Response("Não encontrado", { status: 404 });
  // Frase própria da edição (motivacional, com contexto); sem ela, a primeira frase do "Professor de vida".
  const quote = e.share_quote || firstSentences(plain(e.life_lesson_md), 190) || e.central_question || e.title;
  return shareCard({ eyebrow: "Aviks News", quote, source: `Edição nº ${e.edition_number} · ${e.title}`, accent: "#8a6a2f", format: shareFormat(req) });
}
