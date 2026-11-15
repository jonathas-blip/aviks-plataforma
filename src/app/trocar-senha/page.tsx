import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/brand";
import { PASSWORD_MIN_LENGTH } from "@/lib/password";
import { getSessionUser } from "@/lib/session";
import { ChangePasswordForm } from "./change-password-form";

export const metadata: Metadata = { title: "Trocar senha" };

export default function TrocarSenhaPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 rounded-xl bg-navy-900 px-5 py-4">
          <Wordmark />
        </div>
        <Suspense>
          <Content />
        </Suspense>
      </div>
    </main>
  );
}

async function Content() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return (
    <>
      <h1 className="font-display text-2xl font-bold text-navy-800">
        {user.mustChangePassword ? "Defina sua senha" : "Trocar senha"}
      </h1>
      <p className="mt-1 text-sm leading-relaxed text-ink-soft">
        {user.mustChangePassword
          ? "Você entrou com uma senha provisória. Crie uma senha pessoal para continuar."
          : "Ao salvar, as suas outras sessões abertas serão encerradas."}
      </p>
      <ChangePasswordForm minLength={PASSWORD_MIN_LENGTH} />
      {!user.mustChangePassword && (
        <Link href="/configuracoes" className="mt-4 flex min-h-11 items-center justify-center text-sm font-semibold text-navy-800 hover:underline">
          Voltar para Configurações
        </Link>
      )}
    </>
  );
}
