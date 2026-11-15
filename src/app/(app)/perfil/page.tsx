import type { Metadata } from "next";
import { getSessionContext } from "@/lib/auth";
import { Card, PageHeader } from "@/components/ui";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "Meu Perfil" };

const ROLE_LABEL: Record<string, string> = { admin: "Administrador", editor: "Editor", aluno: "Aluno" };

export default async function PerfilPage() {
  const ctx = await getSessionContext();
  return (
    <>
      <PageHeader title="Meu Perfil" description="Seus dados de identificação na plataforma." />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <Card>
          <h2 className="mb-4 font-display text-lg font-semibold text-navy-800">Dados pessoais</h2>
          <ProfileForm fullName={ctx.fullName ?? ""} jobTitle={ctx.jobTitle ?? ""} />
        </Card>
        <Card>
          <h2 className="font-display text-lg font-semibold text-navy-800">Conta</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="text-ink-soft">E-mail de acesso</dt>
              <dd className="mt-0.5 font-medium break-all text-ink">{ctx.email}</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Perfil de acesso</dt>
              <dd className="mt-0.5 font-medium text-ink">{ctx.roles.map((r) => ROLE_LABEL[r] ?? r).join(", ")}</dd>
            </div>
          </dl>
          <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-ink-soft">
            Privacidade (LGPD): a AVIKs armazena apenas nome, cargo opcional, e-mail de acesso e seu progresso de estudo e leitura. A senha é
            gerenciada pelo serviço de autenticação e nunca fica visível para a plataforma.
          </p>
        </Card>
      </div>
    </>
  );
}
