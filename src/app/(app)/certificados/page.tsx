import type { Metadata } from "next";
import { Award } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { Card, EmptyState, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Certificados" };

type Certificate = {
  id: string;
  code: string;
  issued_at: Date;
  title: string;
};

export default async function CertificadosPage() {
  const ctx = await getSessionContext();
  const certificates = await withUser(ctx.userId, (tx) => tx<Certificate[]>`
    select ce.id, ce.code, ce.issued_at, coalesce(c.title, t.title) as title
    from public.certificates ce
    left join public.courses c on c.id = ce.course_id
    left join public.tracks t on t.id = ce.track_id
    where ce.user_id = ${ctx.userId}
    order by ce.issued_at desc`);

  return (
    <>
      <PageHeader
        eyebrow="Curso de Formação de CFO"
        title="Certificados"
        description="Certificados internos de curso livre, emitidos pela Aviks ao concluir módulos e o curso completo. Não equivalem a graduação ou pós-graduação."
      />
      {certificates.length === 0 ? (
        <EmptyState icon={Award} title="Nenhum certificado emitido">
          Ao concluir um módulo, seu certificado interno aparecerá aqui.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {certificates.map((c) => (
            <li key={c.id}>
              <Card>
                <h2 className="font-display font-bold text-navy-800">{c.title}</h2>
                <p className="mt-2 text-sm text-ink-soft">
                  Emitido em {new Intl.DateTimeFormat("pt-BR").format(c.issued_at)} · Código {c.code}
                </p>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
