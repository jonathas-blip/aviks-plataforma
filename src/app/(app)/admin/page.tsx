import type { Metadata } from "next";
import Link from "next/link";
import { requireStaff } from "@/lib/auth";
import { withUser } from "@/lib/db";
import { Card, PageHeader, StatusBadge } from "@/components/ui";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = { title: "Administração" };

const STATUSES = ["rascunho", "em_revisao", "aprovado", "publicado"] as const;
const NEWS_STATUSES = ["rascunho", "em_revisao", "aprovado", "agendado", "publicado"] as const;

function tally(rows: readonly { status: string }[], keys: readonly string[]) {
  const map = Object.fromEntries(keys.map((k) => [k, 0])) as Record<string, number>;
  for (const r of rows) map[r.status] = (map[r.status] ?? 0) + 1;
  return map;
}

export default async function AdminPage() {
  const ctx = await requireStaff();
  const { courses, modules, lessons, resources, editions, students, feedbacks } = await withUser(ctx.userId, async (tx) => ({
    feedbacks: (await tx<{ n: number }[]>`select count(*)::int as n from public.feedback`)[0].n,
    courses: await tx<{ status: string }[]>`select status::text from public.courses`,
    modules: await tx<{ status: string }[]>`select status::text from public.modules`,
    lessons: await tx<{ status: string }[]>`select status::text from public.lessons`,
    resources: await tx<{ status: string }[]>`select verification_status::text as status from public.lesson_resources`,
    editions: await tx<{ status: string }[]>`select editorial_status::text as status from public.news_editions`,
    // Alunos = usuários sem papel de equipe (todo usuário recebe "aluno" ao ser criado).
    students: (
      await tx<{ n: number }[]>`
        select count(*)::int as n from public.user_roles ur
        where ur.role_id = 'aluno'
          and not exists (select 1 from public.user_roles s where s.user_id = ur.user_id and s.role_id in ('admin', 'editor'))`
    )[0].n,
  }));

  const groups = [
    { title: "Cursos", data: tally(courses, STATUSES) },
    { title: "Módulos", data: tally(modules, STATUSES) },
    { title: "Aulas", data: tally(lessons, STATUSES) },
    { title: "Edições do Aviks News", data: tally(editions, NEWS_STATUSES) },
    { title: "Vídeos (curadoria)", data: tally(resources, ["pendente", "verificado", "reprovado", "indisponivel"]) },
  ];

  return (
    <>
      <PageHeader
        eyebrow="Equipe Aviks"
        title="Administração"
        description="Visão geral do estado editorial da plataforma. Conteúdo só chega aos alunos depois de aprovado e publicado."
      />
      {ctx.isAdmin && <AdminNav active="/admin" />}
      <p className="mb-6 rounded-lg border border-gold-500/40 bg-gold-100 px-4 py-3 text-sm text-ink">
        Etapa atual: painel de acompanhamento. As telas de criação e edição de cursos, aulas, vídeos e edições do News entram nas próximas
        etapas do plano.
      </p>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {groups.map((g) => (
          <Card key={g.title}>
            <h2 className="font-display font-semibold text-navy-800">{g.title}</h2>
            <ul className="mt-4 space-y-2">
              {Object.entries(g.data).map(([status, n]) => (
                <li key={status} className="flex items-center justify-between gap-3">
                  <StatusBadge status={status} />
                  <span className="font-display font-bold text-navy-800 tabular-nums">{n}</span>
                </li>
              ))}
            </ul>
          </Card>
        ))}
        <Card>
          <h2 className="font-display font-semibold text-navy-800">Alunos cadastrados</h2>
          <p className="mt-4 font-display text-3xl font-bold text-navy-800">{students}</p>
        </Card>
        <Link href="/admin/sugestoes" className="block rounded-2xl border-2 border-gold-500 bg-gold-100 p-5 hover:bg-gold-500/20 sm:p-6">
          <h2 className="font-display font-semibold text-navy-800">⭐ Avaliações e sugestões</h2>
          <p className="mt-4 font-display text-3xl font-bold text-navy-800">{feedbacks}</p>
          <p className="mt-1 text-sm text-ink-soft">Notas, melhorias e ideias de curso dos alunos ›</p>
        </Link>
      </div>
    </>
  );
}
