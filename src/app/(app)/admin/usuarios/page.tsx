import type { Metadata } from "next";
import Link from "next/link";
import { Activity, ChevronRight, LifeBuoy, Star, Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { getAdminOverview, type AdminUser } from "@/lib/data/admin";
import { COURSES, LANGUAGES, ROUTINE, type RoutineKey } from "@/lib/rotina";
import { Card, PageHeader } from "@/components/ui";
import { AdminNav } from "../admin-nav";

export const metadata: Metadata = { title: "Painel do administrador" };

const DAY = 86_400_000;
const ago = (d: Date | null) => {
  if (!d) return "nunca";
  const days = Math.floor((Date.now() - new Date(d).getTime()) / DAY);
  return days <= 0 ? "hoje" : days === 1 ? "ontem" : `há ${days} dias`;
};
const lastSeen = (u: AdminUser) => u.last_seen_at ?? u.last_login_at;
const activeIn = (u: AdminUser, days: number) => {
  const d = lastSeen(u);
  return !!d && Date.now() - new Date(d).getTime() < days * DAY;
};
const AREA_KEY: Record<string, RoutineKey> = {
  financeiro: "financeiro", idiomas: "idiomas", news: "news", espiritualidade: "espiritualidade", leitura: "leitura", esporte: "esporte",
};
const courseName = (s: string | null) => COURSES.find((c) => c.slug === s);
const langName = (s: string | null) => LANGUAGES.find((l) => l.slug === s);

function Bar({ label, emoji, value, max, detail }: { label: string; emoji: string; value: number; max: number; detail: string }) {
  const pct = max ? Math.round((value / max) * 100) : 0;
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-semibold text-navy-800">
          <span aria-hidden>{emoji}</span> {label}
        </span>
        <span className="text-ink-soft tabular-nums">{detail}</span>
      </div>
      <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-mist">
        <div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-600" style={{ width: `${Math.max(pct, value ? 4 : 0)}%` }} />
      </div>
    </li>
  );
}

export default async function AdminUsuariosPage() {
  const ctx = await requireAdmin();
  const { users, areas, tickets, feedback } = await getAdminOverview(ctx.userId);

  const total = users.length;
  const ativos7 = users.filter((u) => activeIn(u, 7)).length;
  const ativos30 = users.filter((u) => activeIn(u, 30)).length;
  const comRotina = users.filter((u) => u.min_cursos !== null).length;

  // Adesão por seção: quem escolheu e quem concluiu algo nos últimos 30 dias.
  const areaRows = areas
    .map((a) => ({ ...a, key: AREA_KEY[a.area] }))
    .filter((a) => a.key)
    .sort((a, b) => b.users_active - a.users_active || b.users_with - a.users_with);
  const maxArea = Math.max(1, ...areaRows.map((a) => a.users_with));

  // Cursos e idiomas escolhidos (só quem tem a seção na rotina).
  const porCurso = COURSES.map((c) => ({ ...c, n: users.filter((u) => u.course_slug === c.slug && (u.min_cursos ?? 0) > 0).length }))
    .filter((c) => c.n).sort((a, b) => b.n - a.n);
  const porIdioma = LANGUAGES.map((l) => ({
    ...l,
    n: users.filter((u) => u.language === l.slug && (u.min_idiomas ?? 0) > 0).length,
    niveis: [1, 2, 3, 4, 5, 6].map((n) => users.filter((u) => u.language === l.slug && (u.min_idiomas ?? 0) > 0 && u.lang_level === n).length),
  })).filter((l) => l.n);
  const maxEscolha = Math.max(1, ...porCurso.map((c) => c.n), ...porIdioma.map((l) => l.n));

  // Tamanho da rotina mais comum.
  const tempos = users.filter((u) => u.min_cursos !== null).map((u) =>
    (u.min_cursos ?? 0) + (u.min_idiomas ?? 0) + (u.min_news ?? 0) + (u.min_biblia ?? 0) + (u.min_leitura ?? 0) + (u.min_esporte ?? 0));
  const faixas = [
    { label: "Até 1h", n: tempos.filter((t) => t <= 60).length },
    { label: "1h a 2h", n: tempos.filter((t) => t > 60 && t <= 120).length },
    { label: "Mais de 2h", n: tempos.filter((t) => t > 120).length },
  ];

  return (
    <>
      <PageHeader eyebrow="Só você vê" title="Painel do administrador" description="Todos os usuários da plataforma, o que cada um usa e o que mais engaja." />
      <AdminNav active="/admin/usuarios" badge={tickets.abertos} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { icon: Users, label: "Usuários", value: total, sub: `${comRotina} com rotina montada` },
          { icon: Activity, label: "Ativos na semana", value: ativos7, sub: `${ativos30} no mês` },
          { icon: LifeBuoy, label: "Chamados abertos", value: tickets.abertos, sub: `${tickets.total} no total`, href: "/admin/chamados" },
          { icon: Star, label: "Nota média", value: feedback.media ?? "–", sub: `${feedback.n} avaliações`, href: "/admin/sugestoes" },
        ].map((k) => {
          const body = (
            <Card className="h-full">
              <k.icon className="size-5 text-gold-600" aria-hidden />
              <p className="mt-2 font-display text-3xl font-bold text-navy-800 tabular-nums">{k.value}</p>
              <p className="text-sm font-semibold text-navy-800">{k.label}</p>
              <p className="text-xs text-ink-soft">{k.sub}</p>
            </Card>
          );
          return k.href ? <Link key={k.label} href={k.href} className="block">{body}</Link> : <div key={k.label}>{body}</div>;
        })}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-lg font-semibold text-navy-800">Adesão por seção da rotina</h2>
          <p className="text-sm text-ink-soft">Barra = quantos escolheram a seção · número = quem concluiu algo nos últimos 30 dias</p>
          <ul className="mt-4 space-y-4">
            {areaRows.map((a) => (
              <Bar key={a.area} label={ROUTINE[a.key].short} emoji={ROUTINE[a.key].emoji} value={a.users_with} max={maxArea}
                detail={`${a.users_with} escolheram · ${a.users_active} ativos · ${a.completions} conclusões`} />
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-display text-lg font-semibold text-navy-800">Cursos e idiomas escolhidos</h2>
          <p className="text-sm text-ink-soft">O que as pessoas colocaram na rotina</p>
          <ul className="mt-4 space-y-4">
            {porCurso.map((c) => <Bar key={c.slug} label={c.nome} emoji={c.emoji} value={c.n} max={maxEscolha} detail={`${c.n} ${c.n === 1 ? "pessoa" : "pessoas"}`} />)}
            {porIdioma.map((l) => (
              <Bar key={l.slug} label={l.nome} emoji={l.emoji} value={l.n} max={maxEscolha}
                detail={`${l.n} · ${l.niveis.map((n, i) => (n ? `N${i + 1}: ${n}` : "")).filter(Boolean).join(" · ") || "sem nível"}`} />
            ))}
            {!porCurso.length && !porIdioma.length && <li className="text-sm text-ink-soft">Ninguém montou a rotina ainda.</li>}
          </ul>
          <h3 className="mt-6 text-sm font-semibold text-navy-800">Tempo de rotina escolhido</h3>
          <div className="mt-2 grid grid-cols-3 gap-2">
            {faixas.map((f) => (
              <div key={f.label} className="rounded-xl bg-mist p-3 text-center">
                <p className="font-display text-xl font-bold text-navy-800">{f.n}</p>
                <p className="text-xs text-ink-soft">{f.label}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <h2 className="mt-8 mb-3 font-display text-lg font-semibold text-navy-800">Todos os usuários ({total})</h2>
      <ul className="space-y-2">
        {users.map((u) => {
          const c = courseName(u.course_slug);
          const l = langName(u.language);
          return (
            <li key={u.user_id}>
              <Link href={`/admin/usuarios/${u.user_id}`} className="flex min-h-16 items-center gap-3 rounded-2xl border border-line bg-surface p-3 hover:border-navy-800">
                <span className={`size-3 shrink-0 rounded-full ${activeIn(u, 2) ? "bg-green-500" : activeIn(u, 7) ? "bg-gold-500" : "bg-line"}`} aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-navy-800">
                    {u.full_name ?? u.email} {u.is_admin && <span className="ml-1 rounded-full bg-navy-800 px-2 py-0.5 text-[10px] font-bold text-white uppercase">admin</span>}
                    {u.tickets_open ? <span className="ml-1 rounded-full bg-wine px-2 py-0.5 text-[10px] font-bold text-white">{u.tickets_open} chamado</span> : null}
                  </p>
                  <p className="truncate text-xs text-ink-soft">
                    {u.min_cursos === null ? "Ainda sem rotina" : [c && (u.min_cursos ?? 0) > 0 && `${c.emoji} ${c.nome}`, l && (u.min_idiomas ?? 0) > 0 && `${l.emoji} N${u.lang_level ?? "?"}`].filter(Boolean).join(" · ") || "Rotina sem curso nem idioma"}
                  </p>
                </div>
                <div className="shrink-0 text-right text-xs">
                  <p className="font-semibold text-navy-800 tabular-nums">{u.done_7d} na semana</p>
                  <p className="text-ink-soft">visto {ago(lastSeen(u))}</p>
                </div>
                <ChevronRight className="size-4 shrink-0 text-ink-soft" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
