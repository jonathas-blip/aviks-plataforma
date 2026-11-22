import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mail } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminUser } from "@/lib/data/admin";
import { COURSES, LANGUAGES, ROUTINE, type RoutineKey } from "@/lib/rotina";
import { Avatar } from "@/components/avatar";
import { Card } from "@/components/ui";

export const metadata: Metadata = { title: "Ficha do usuário" };

const fmt = (d: Date | string | null) => (d ? new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "–");
const fmtHora = (d: Date | null) => (d ? new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }) : "nunca");

export default async function FichaUsuarioPage({ params }: { params: Promise<{ id: string }> }) {
  const ctx = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const data = await getAdminUser(ctx.userId, id);
  if (!data) notFound();
  const { user: u, look, pet, tickets, feedback } = data;
  const c = COURSES.find((x) => x.slug === u.course_slug);
  const l = LANGUAGES.find((x) => x.slug === u.language);
  const minutos: [RoutineKey, number | null][] = [
    ["financeiro", u.min_cursos], ["idiomas", u.min_idiomas], ["news", u.min_news],
    ["espiritualidade", u.min_biblia], ["leitura", u.min_leitura], ["esporte", u.min_esporte],
  ];
  const totalMin = minutos.reduce((s, [, m]) => s + (m ?? 0), 0);

  return (
    <>
      <Link href="/admin/usuarios" className="mb-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-ink-soft hover:text-navy-800">
        <ArrowLeft className="size-4" aria-hidden /> Todos os usuários
      </Link>

      <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
        <Card className="text-center">
          <div className="mx-auto size-44 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] ring-4 ring-gold-500">
            <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} crop className="size-full" title={`Vicks de ${u.full_name ?? u.email}`} />
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-navy-800">{u.full_name ?? "Sem nome"}</h1>
          <a href={`mailto:${u.email}`} className="mt-1 inline-flex items-center gap-1 text-sm text-ink-soft hover:text-navy-800">
            <Mail className="size-4" aria-hidden /> {u.email}
          </a>
          {u.is_admin && <p className="mt-2"><span className="rounded-full bg-navy-800 px-3 py-1 text-xs font-bold text-white">Administrador</span></p>}
          {pet?.fome != null && (
            <ul className="mt-4 space-y-2 text-left text-xs">
              {[["🍎 Fome", pet.fome], ["⚡ Energia", pet.energia], ["😄 Alegria", pet.alegria], ["❤️ Saúde", pet.saude]].map(([k, v]) => (
                <li key={k as string}>
                  <div className="flex justify-between font-semibold text-navy-800"><span>{k}</span><span>{Math.round(Number(v))}%</span></div>
                  <div className="mt-1 h-2 rounded-full bg-mist"><div className="h-full rounded-full bg-gold-500" style={{ width: `${Number(v)}%` }} /></div>
                </li>
              ))}
              <li className="pt-1 text-center text-ink-soft">{pet.sleeping ? "😴 Dormindo" : pet.sick ? "🤒 Doente" : "Acordado"}</li>
            </ul>
          )}
        </Card>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Cadastro", fmt(u.created_at)],
              ["Último acesso", fmtHora(u.last_seen_at ?? u.last_login_at)],
              ["Conclusões (7 dias)", String(u.done_7d)],
              ["Dias ativos (30)", String(u.active_days_30d)],
              ["Conclusões (30 dias)", String(u.done_30d)],
              ["Última conclusão", fmt(u.last_done)],
              ["Treinos (30 dias)", String(u.workouts_30d)],
              ["Dias de leitura (30)", String(u.reading_days_30d)],
            ].map(([k, v]) => (
              <Card key={k}>
                <p className="text-xs text-ink-soft">{k}</p>
                <p className="mt-1 font-display text-lg font-bold text-navy-800">{v}</p>
              </Card>
            ))}
          </div>

          <Card>
            <h2 className="font-display text-lg font-semibold text-navy-800">Rotina {totalMin ? `(${totalMin} min por dia)` : ""}</h2>
            {u.min_cursos === null ? (
              <p className="mt-2 text-sm text-ink-soft">Ainda não montou a rotina.</p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {minutos.map(([k, m]) => (
                  <li key={k} className={`flex items-center justify-between rounded-xl px-3 py-2 text-sm ${m ? "bg-mist" : "bg-surface text-ink-soft line-through"}`}>
                    <span>{ROUTINE[k].emoji} {ROUTINE[k].short}
                      {k === "financeiro" && m && c ? <b className="ml-1 font-semibold">· {c.nome}</b> : null}
                      {k === "idiomas" && m && l ? <b className="ml-1 font-semibold">· {l.nome} N{u.lang_level ?? "?"}</b> : null}
                    </span>
                    <span className="tabular-nums">{m ? `${m} min` : "–"}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card>
            <h2 className="font-display text-lg font-semibold text-navy-800">Chamados</h2>
            {tickets.length ? (
              <ul className="mt-2 divide-y divide-line text-sm">
                {tickets.map((t) => (
                  <li key={t.id} className="flex justify-between gap-3 py-2">
                    <Link href={`/admin/chamados#chamado-${t.id}`} className="font-semibold text-navy-800 hover:underline">{t.subject}</Link>
                    <span className="shrink-0 text-ink-soft">{t.status} · {fmt(t.created_at)}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-ink-soft">Nenhum chamado.</p>}
          </Card>

          <Card>
            <h2 className="font-display text-lg font-semibold text-navy-800">Avaliações e sugestões</h2>
            {feedback.length ? (
              <ul className="mt-2 space-y-3 text-sm">
                {feedback.map((f, i) => (
                  <li key={i}>
                    <p className="text-gold-600">{"★".repeat(f.rating)}<span className="text-line">{"★".repeat(5 - f.rating)}</span> <span className="text-xs text-ink-soft">{fmt(f.created_at)}</span></p>
                    {f.suggestion && <p className="text-ink">💡 {f.suggestion}</p>}
                    {f.course_idea && <p className="text-ink">🎓 {f.course_idea}</p>}
                  </li>
                ))}
              </ul>
            ) : <p className="mt-2 text-sm text-ink-soft">Nenhuma avaliação.</p>}
          </Card>
        </div>
      </div>
    </>
  );
}
