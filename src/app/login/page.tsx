import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/brand";
import { SetupNotice } from "@/components/setup-notice";
import { Avatar } from "@/components/avatar";
import { redirect } from "next/navigation";
import { isDatabaseConfigured } from "@/lib/db";
import { getSessionUser } from "@/lib/session";
import { DEFAULT_LOOK } from "@/lib/gamificacao/catalogo";
import { AuthForm, type AuthMode } from "./auth-form";

export const metadata: Metadata = { title: "Entrar" };

const FEATURES = [
  ["📚", "Cursos"],
  ["🙏", "Fé"],
  ["🇺🇸", "Inglês"],
  ["💪", "Treino"],
  ["📖", "Leitura"],
  ["⭐", "Estrelas"],
] as const;

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <main className="relative min-h-dvh overflow-hidden bg-[radial-gradient(120%_80%_at_50%_0%,#234a6e_0%,#10243a_55%,#0b1a2b_100%)] text-white">
      {/* enfeites: anéis dourados e estrelinhas */}
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full border border-gold-500/20" />
      <div aria-hidden className="pointer-events-none absolute -top-10 -right-10 size-44 rounded-full border border-gold-500/30" />
      <div aria-hidden className="pointer-events-none absolute -bottom-32 -left-24 size-96 rounded-full border border-gold-500/15" />
      {[
        "top-[12%] left-[8%]",
        "top-[30%] right-[10%]",
        "top-[6%] left-[55%]",
        "bottom-[14%] right-[18%]",
      ].map((p, i) => (
        <span key={p} aria-hidden className={`vicks-twinkle pointer-events-none absolute text-gold-500/70 ${p}`} style={{ animationDelay: `${i * 0.7}s` }}>
          ✦
        </span>
      ))}

      <div className="relative mx-auto grid min-h-dvh w-full max-w-5xl items-center gap-8 px-4 py-8 lg:grid-cols-[1.1fr_1fr] lg:gap-12 lg:px-8">
        <section className="text-center lg:text-left">
          <div className="flex justify-center lg:justify-start">
            <Wordmark />
          </div>
          <div className="mx-auto mt-6 size-36 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] shadow-xl ring-4 ring-gold-500 sm:size-44 lg:mx-0">
            <Avatar look={{ ...DEFAULT_LOOK, equipped: { ...DEFAULT_LOOK.equipped, fundo: undefined } }} animated crop className="size-full" title="Vicks acenando" />
          </div>
          <p className="mt-5 text-xs font-semibold tracking-[0.2em] text-gold-500 uppercase">Gestão de rotina</p>
          <h1 className="mt-2 font-display text-3xl leading-tight font-bold sm:text-4xl">Sua rotina, um dia de cada vez.</h1>
          <p className="mx-auto mt-3 max-w-md text-base text-white/75 lg:mx-0">
            Estudo, fé, inglês, leitura e treino no mesmo lugar. Cada dia bem vivido vira estrela, e o Vicks cresce com você.
          </p>
          <ul className="mx-auto mt-5 flex max-w-md flex-wrap justify-center gap-2 lg:mx-0 lg:justify-start">
            {FEATURES.map(([emoji, label]) => (
              <li key={label} className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm font-semibold">
                <span aria-hidden>{emoji}</span> {label}
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-sm rounded-3xl bg-surface p-5 text-ink shadow-2xl ring-1 ring-gold-500/30 sm:p-6">
          <Suspense fallback={<AuthForm next="/dashboard" />}>
            <LoginForm searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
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
  const mode: AuthMode = params.modo === "cadastro" ? "cadastro" : "entrar";
  return <AuthForm next={next} mode={mode} />;
}
