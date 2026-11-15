import type { Metadata } from "next";
import { ClipboardCheck } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { EmptyState, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Avaliações" };

export default async function AvaliacoesPage() {
  const ctx = await getSessionContext();
  const count = await withUser(ctx.userId, async (tx) => {
    const [r] = await tx<{ n: number }[]>`select count(*)::int as n from public.assessments where status = 'publicado'`;
    return r.n;
  });

  return (
    <>
      <PageHeader eyebrow="Formação Executiva" title="Avaliações" />
      <EmptyState icon={ClipboardCheck} title={count ? `${count} avaliação(ões) publicada(s)` : "Nenhuma avaliação publicada"}>
        As avaliações fazem parte da fase P1 da plataforma. O banco de dados já está preparado (questões, alternativas e tentativas); a
        resolução pelo aluno será liberada quando essa fase for implementada.
      </EmptyState>
    </>
  );
}
