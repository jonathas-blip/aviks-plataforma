import type { Metadata } from "next";
import { ExternalLink, Library } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { Card, EmptyState, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Biblioteca e Materiais" };

type Material = {
  id: string;
  title: string;
  kind: string;
  url: string | null;
  description: string | null;
  source: string | null;
  lesson_title: string;
};

const KIND_LABEL: Record<string, string> = {
  pdf: "PDF",
  planilha: "Planilha",
  artigo: "Artigo",
  link: "Link",
  modelo: "Modelo",
  outro: "Material",
};

export default async function BibliotecaPage() {
  const ctx = await getSessionContext();
  // Somente materiais de aulas publicadas (a equipe vê o mesmo que o aluno nesta tela).
  const materials = await withUser(ctx.userId, (tx) => tx<Material[]>`
    select m.id, m.title, m.kind, m.url, m.description, m.source, l.title as lesson_title
    from public.lesson_materials m
    join public.lessons l on l.id = m.lesson_id
    where l.status = 'publicado' and public.lesson_is_visible(l.id) and m.url is not null
    order by m.title`);

  return (
    <>
      <PageHeader
        eyebrow="Curso de Formação de CFO"
        title="Biblioteca e Materiais"
        description="Materiais complementares das aulas publicadas: modelos, planilhas, artigos e referências."
      />
      {materials.length === 0 ? (
        <EmptyState icon={Library} title="Nenhum material disponível ainda">
          Os materiais aparecem aqui quando as aulas a que pertencem forem publicadas.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {materials.map((m) => (
            <li key={m.id}>
              <Card className="h-full">
                <p className="text-xs font-semibold uppercase tracking-wide text-gold-600">{KIND_LABEL[m.kind] ?? m.kind}</p>
                <h2 className="mt-1 font-display font-bold text-navy-800">{m.title}</h2>
                {m.description && <p className="mt-2 text-sm text-ink-soft">{m.description}</p>}
                <p className="mt-2 text-xs text-ink-soft">Aula: {m.lesson_title}</p>
                {m.source && <p className="mt-1 text-xs text-ink-soft">Fonte: {m.source}</p>}
                <a
                  href={m.url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy-800 hover:underline"
                >
                  Abrir material <ExternalLink className="size-4" aria-hidden />
                </a>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
