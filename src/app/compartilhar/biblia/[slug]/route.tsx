import { getSessionContext } from "@/lib/auth";
import { getStudyContent } from "@/lib/data/estudos";
import { firstSentences, firstVerse, plain, shareCard, shareFormat } from "@/lib/share-card";

/** Imagem para compartilhar o estudo bíblico do dia (primeiro versículo em destaque). */
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ctx = await getSessionContext();
  const c = await getStudyContent(ctx.userId, "espiritualidade", slug.slice(0, 120));
  if (!c) return new Response("Não encontrado", { status: 404 });
  const verse = firstVerse(c.body_md);
  return shareCard({
    eyebrow: "Caderno Bíblico",
    quote: verse?.text ?? firstSentences(plain(c.subtitle ?? c.title), 190),
    source: verse?.ref ?? c.kicker ?? c.title,
    accent: "#7a2232",
    format: shareFormat(req),
  });
}
