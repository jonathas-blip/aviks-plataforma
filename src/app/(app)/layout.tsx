import { Suspense } from "react";
import { connection } from "next/server";
import { AppShell } from "@/components/app-shell";
import { AutoUpdate } from "@/components/auto-update";
import { SetupNotice } from "@/components/setup-notice";
import { ShellSkeleton } from "@/components/shell-skeleton";
import { getSessionContext } from "@/lib/auth";
import { getShellSocial } from "@/lib/data/social";
import { NameVicksGate } from "@/components/name-vicks-gate";
import { isDatabaseConfigured } from "@/lib/db";

const ROLE_LABEL = { admin: "Administrador", editor: "Editor", aluno: "Aluno" } as const;

/**
 * Com Cache Components (Next 16), dados por requisição (cookies/sessão) precisam ficar dentro de <Suspense>.
 * O esqueleto do layout é enviado imediatamente; a área autenticada é transmitida em seguida.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <AuthenticatedShell>{children}</AuthenticatedShell>
    </Suspense>
  );
}

async function AuthenticatedShell({ children }: { children: React.ReactNode }) {
  // Sempre em tempo de requisição: no build não há banco, e o aviso de configuração não pode virar página estática.
  await connection();
  const ctx = isDatabaseConfigured() ? await getSessionContext() : null;
  if (!ctx) return <SetupNotice />;
  const mainRole = ctx.isAdmin ? "admin" : ctx.isStaff ? "editor" : "aluno";
  const social = await getShellSocial(ctx.userId);
  return (
    <AppShell userName={ctx.fullName ?? ctx.email} userEmail={ctx.email} roleLabel={ROLE_LABEL[mainRole]} isAdmin={ctx.isAdmin} unread={social.unread}>
      <AutoUpdate />
      {!social.vicksName && social.look && <NameVicksGate look={social.look} />}
      {children}
    </AppShell>
  );
}
