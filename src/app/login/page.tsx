import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand";
import { SetupNotice } from "@/components/setup-notice";
import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { AuthForm } from "./auth-form";

export const metadata: Metadata = { title: "Entrar" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:flex">
        <Wordmark />
        <div className="max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-500">Gestão de rotina</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight">Sua rotina, um dia de cada vez.</h1>
          <p className="mt-4 text-lg text-white/75">Estudo, fé, inglês, leitura e treino no mesmo lugar, com estrelas para cada dia bem vivido.</p>
        </div>
        <p className="text-sm text-white/60">
          <span className="font-serif font-bold text-gold-500">Aviks News</span> · Conhecimento é poder.
        </p>
        <div aria-hidden className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full border border-gold-500/20" />
        <div aria-hidden className="pointer-events-none absolute -right-8 -bottom-8 size-64 rounded-full border border-gold-500/30" />
      </section>

      <section className="flex flex-col justify-center bg-canvas px-4 py-10 sm:px-8">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 rounded-xl bg-navy-900 px-5 py-4 lg:hidden">
            <Wordmark />
          </div>
          <Suspense fallback={<AuthForm next="/dashboard" />}>
            <LoginForm searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}

async function LoginForm({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const params = await searchParams;
  if (!isDatabaseConfigured()) return <SetupNotice inline />;
  // Sessão válida → direto para a plataforma (validação no servidor, sem laço com o proxy).
  const user = await getSessionUser();
  if (user) redirect(user.mustChangePassword ? "/trocar-senha" : "/dashboard");
  const next = typeof params.next === "string" ? params.next : "/dashboard";
  return <AuthForm next={next} />;
}
