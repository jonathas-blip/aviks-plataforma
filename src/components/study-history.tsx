import Link from "next/link";
import { CheckCircle2, Circle } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { formatLongDate, getHistory } from "@/lib/data/plano";
import { Masthead, PaperPage } from "@/components/editorial";

/** Histórico de uma seção diária: o que já foi estudado (e o de hoje), do mais recente ao mais antigo. */
export async function StudyHistory({ area, title, accent, lines, empty }: { area: "espiritualidade" | "idiomas"; title: string; accent: string; lines: string[]; empty: string }) {
  const ctx = await getSessionContext();
  const items = await getHistory(ctx.userId, area);
  return (
    <PaperPage>
      <Masthead title={title} accent={accent} lines={lines} />
      {items.length === 0 ? (
        <p className="py-10 text-center text-lg text-sepia">{empty}</p>
      ) : (
        <ol className="divide-y divide-paper-3 border-y border-paper-3">
          {items.map((it) => (
            <li key={it.slug}>
              <Link href={`/${area}/${it.slug}`} className="flex items-start gap-3 py-5 hover:bg-paper-2/60">
                {it.completed ? (
                  <CheckCircle2 className="mt-1 size-5 shrink-0 text-success" aria-label="Concluído" />
                ) : (
                  <Circle className="mt-1 size-5 shrink-0 text-sepia" aria-label="Em andamento" />
                )}
                <span className="min-w-0">
                  {it.kicker && <span className="block text-xs font-bold tracking-[0.2em] text-wine uppercase">{it.kicker}</span>}
                  <span className="mt-1 block font-serif text-xl leading-snug font-bold text-navy-800">{it.title}</span>
                  <span className="mt-1 block text-sm text-sepia">{formatLongDate(it.last_date)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </PaperPage>
  );
}
