import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, KeyRound, Smartphone, UserRound, MonitorSmartphone, ShieldCheck } from "lucide-react";
import { getSessionContext } from "@/lib/auth";
import { sql } from "@/lib/db";
import { Card, PageHeader } from "@/components/ui";
import { ProfileForm } from "./profile-form";
import { InstallApp } from "./install-app";
import { SessionsForm } from "./sessions-form";

export const metadata: Metadata = { title: "Configurações" };

const ROLE_LABEL: Record<string, string> = { admin: "Administrador", editor: "Editor", aluno: "Aluno" };

const formatDateTime = (d: Date | null) =>
  d ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "long", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(d) : "—";

export default async function ConfiguracoesPage() {
  const ctx = await getSessionContext();
  // Dados da conta (schema auth, acessado só pelo servidor).
  const [account] = await sql()<{ created_at: Date; last_login_at: Date | null; password_changed_at: Date | null; other_sessions: number }[]>`
    select u.created_at, u.last_login_at, u.password_changed_at,
           (select count(*)::int from auth.sessions s
             where s.user_id = u.id and s.id <> ${ctx.sessionId} and s.expires_at > now()) as other_sessions
    from auth.users u where u.id = ${ctx.userId}`;

  return (
    <>
      <PageHeader title="Configurações" description="Seus dados, segurança da conta e o app no celular." />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <SectionTitle icon={UserRound}>Dados pessoais</SectionTitle>
          <ProfileForm fullName={ctx.fullName ?? ""} jobTitle={ctx.jobTitle ?? ""} />
        </Card>

        <Card>
          <SectionTitle icon={ShieldCheck}>Conta</SectionTitle>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <Item label="E-mail de acesso" value={ctx.email} breakAll />
            <Item label="Perfil de acesso" value={ROLE_LABEL[ctx.isAdmin ? "admin" : ctx.isStaff ? "editor" : "aluno"]} />
            <Item label="Conta criada em" value={formatDateTime(account.created_at)} />
            <Item label="Último acesso" value={formatDateTime(account.last_login_at)} />
          </dl>
          <div className="mt-5 flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-soft">
              Senha alterada em: <span className="text-ink">{formatDateTime(account.password_changed_at)}</span>
            </p>
            <Link
              href="/trocar-senha"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-navy-800 hover:bg-mist"
            >
              <KeyRound className="size-4" aria-hidden /> Trocar senha
            </Link>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle icon={CalendarClock}>Plano de estudo diário</SectionTitle>
          <div className="flex flex-col gap-3 text-sm text-ink-soft sm:flex-row sm:items-center sm:justify-between">
            <p>Tempo por dia em cada seção: conhecimento específico, AVIKs News, espiritualidade e idiomas.</p>
            <Link
              href="/plano"
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-navy-800 hover:bg-mist"
            >
              <CalendarClock className="size-4" aria-hidden /> Ajustar tempo
            </Link>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle icon={Smartphone}>Instalar no celular</SectionTitle>
          <InstallApp />
        </Card>

        <Card className="lg:col-span-2">
          <SectionTitle icon={MonitorSmartphone}>Aparelhos conectados</SectionTitle>
          <SessionsForm otherSessions={account.other_sessions} />
          <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-ink-soft">
            Privacidade (LGPD): a AVIKs armazena apenas nome, cargo opcional, e-mail de acesso e seu progresso de estudo e leitura. A
            senha é guardada de forma irreversível (hash) e nunca fica visível para a plataforma.
          </p>
        </Card>
      </div>
    </>
  );
}

function SectionTitle({ icon: Icon, children }: { icon: typeof UserRound; children: React.ReactNode }) {
  return (
    <h2 className="mb-5 flex items-center gap-2 font-display text-lg font-semibold text-navy-800">
      <Icon className="size-5 text-gold-600" aria-hidden /> {children}
    </h2>
  );
}

function Item({ label, value, breakAll }: { label: string; value: string; breakAll?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-ink-soft">{label}</dt>
      <dd className={`mt-0.5 font-medium text-ink ${breakAll ? "break-all" : ""}`}>{value}</dd>
    </div>
  );
}
