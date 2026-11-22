import { withUser } from "@/lib/db";
import { DEFAULT_LOOK, type AvatarLook } from "@/lib/gamificacao/catalogo";

/** Dados do painel do administrador (funções admin_* do banco; recusam quem não é admin). */
export type AdminUser = {
  user_id: string;
  full_name: string | null;
  email: string;
  created_at: Date;
  last_login_at: Date | null;
  last_seen_at: Date | null;
  is_admin: boolean;
  course_slug: string | null;
  language: string | null;
  lang_level: number | null;
  min_cursos: number | null;
  min_idiomas: number | null;
  min_news: number | null;
  min_biblia: number | null;
  min_leitura: number | null;
  min_esporte: number | null;
  done_7d: number;
  done_30d: number;
  active_days_30d: number;
  last_done: string | null;
  workouts_30d: number;
  reading_days_30d: number;
  tickets_open: number;
};

export type AreaStat = { area: string; users_with: number; users_active: number; completions: number };

export async function getAdminOverview(adminId: string) {
  return withUser(adminId, async (tx) => {
    const users = await tx<AdminUser[]>`select *, to_char(last_done, 'YYYY-MM-DD') as last_done from public.admin_users()`;
    const areas = await tx<AreaStat[]>`select * from public.admin_area_stats()`;
    const [t] = await tx<{ abertos: number; total: number }[]>`
      select count(*) filter (where status = 'aberto')::int as abertos, count(*)::int as total from public.support_tickets`;
    const [f] = await tx<{ n: number; media: number | null }[]>`
      select count(*)::int as n, round(avg(rating), 1)::float as media from public.feedback`;
    return { users, areas, tickets: t, feedback: f };
  });
}

export async function getAdminUser(adminId: string, userId: string) {
  return withUser(adminId, async (tx) => {
    const [user] = await tx<AdminUser[]>`select *, to_char(last_done, 'YYYY-MM-DD') as last_done from public.admin_users() where user_id = ${userId}`;
    if (!user) return null;
    const [v] = await tx<{ base: string | null; hair: string | null; color: string | null; hair_color: string | null; equipped: Record<string, string> | null;
      fome: number | null; energia: number | null; alegria: number | null; saude: number | null; sleeping: boolean | null; sick: boolean | null }[]>`
      select * from public.admin_user_vicks(${userId})`;
    const look: AvatarLook = v?.base
      ? ({ base: v.base, hair: v.hair, color: v.color, hairColor: v.hair_color, equipped: v.equipped ?? {} } as AvatarLook)
      : DEFAULT_LOOK;
    const tickets = await tx<{ id: number; subject: string; status: string; created_at: Date }[]>`
      select id, subject, status, created_at from public.support_tickets where user_id = ${userId} order by created_at desc limit 20`;
    const feedback = await tx<{ rating: number; suggestion: string | null; course_idea: string | null; created_at: Date }[]>`
      select rating, suggestion, course_idea, created_at from public.feedback where user_id = ${userId} order by created_at desc limit 10`;
    return { user, look, pet: v, tickets, feedback };
  });
}

export type Ticket = {
  id: number; user_id: string; subject: string; message: string; status: "aberto" | "respondido" | "fechado";
  reply: string | null; replied_at: Date | null; created_at: Date; full_name: string | null;
};

export async function getAllTickets(adminId: string) {
  return withUser(adminId, (tx) => tx<Ticket[]>`
    select t.*, p.full_name from public.support_tickets t left join public.profiles p on p.id = t.user_id
    order by (t.status = 'aberto') desc, t.created_at desc limit 300`);
}

export async function getMyTickets(userId: string) {
  return withUser(userId, (tx) => tx<Ticket[]>`
    select t.*, null::text as full_name from public.support_tickets t where t.user_id = ${userId} order by t.created_at desc limit 50`);
}
