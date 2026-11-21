import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { readLook } from "@/lib/data/estrelas";
import { PageHeader } from "@/components/ui";
import { FeedbackForm } from "./feedback-form";

export const metadata: Metadata = { title: "Avaliar e sugerir" };

type Sent = { id: number; rating: number; suggestion: string | null; course_idea: string | null; created_at: Date };

export default async function AvaliarPage() {
  const ctx = await getSessionContext();
  const { look, sent } = await withUser(ctx.userId, async (tx) => ({
    look: await readLook(tx, ctx.userId),
    sent: await tx<Sent[]>`select id, rating, suggestion, course_idea, created_at from public.feedback
      where user_id = ${ctx.userId} order by created_at desc limit 10`,
  }));

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Sua opinião vale ouro"
        title="Avaliar e sugerir"
        description="Conte o que achou da Aviks, o que podemos melhorar e que curso você quer ver por aqui. A equipe lê tudo."
      />
      <FeedbackForm look={look} />

      {sent.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold text-navy-800">O que você já mandou</h2>
          <ul className="mt-3 space-y-3">
            {sent.map((f) => (
              <li key={f.id} className="rounded-2xl border border-line bg-surface p-4 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex gap-0.5" aria-label={`Nota ${f.rating} de 5`}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={n <= f.rating ? "size-4 fill-gold-500 text-gold-500" : "size-4 text-line"} aria-hidden />
                    ))}
                  </span>
                  <span className="text-xs text-ink-soft">{f.created_at.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" })}</span>
                </div>
                {f.suggestion && <p className="mt-2 whitespace-pre-line text-ink">💡 {f.suggestion}</p>}
                {f.course_idea && <p className="mt-2 whitespace-pre-line text-ink">🎓 {f.course_idea}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
