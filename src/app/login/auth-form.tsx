"use client";

import { useActionState, useState } from "react";
import { Loader2, LogIn, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import { signIn, signUp, type AuthFormState, type SignUpState } from "./actions";

export const inputClass =
  "mt-1.5 block w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-base text-ink placeholder:text-ink-soft/60 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20";

const buttonClass =
  "flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 font-bold transition-colors disabled:opacity-70";

export type AuthMode = "entrar" | "cadastro";

/** Cartão de acesso: abas Entrar e Criar conta (cadastro aberto com o próprio e-mail). */
export function AuthForm({ next, mode: initial = "entrar" }: { next: string; mode?: AuthMode }) {
  const [mode, setMode] = useState<AuthMode>(initial);
  return (
    <div>
      <div role="tablist" aria-label="Acesso" className="grid grid-cols-2 gap-1 rounded-xl bg-mist p-1">
        {(
          [
            ["entrar", "Entrar"],
            ["cadastro", "Criar conta"],
          ] as const
        ).map(([m, label]) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn(
              "min-h-11 rounded-lg text-sm font-bold transition-colors",
              mode === m ? "bg-navy-800 text-white shadow" : "text-navy-800 hover:bg-white/70",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "entrar" ? <SignInForm next={next} onSignUp={() => setMode("cadastro")} /> : <SignUpForm />}
    </div>
  );
}

function ErrorBox({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <p role="alert" className="rounded-xl border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
      {text}
    </p>
  );
}

function SignInForm({ next, onSignUp }: { next: string; onSignUp: () => void }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signIn, {});
  return (
    <form action={action} className="mt-5 space-y-4" noValidate>
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm font-semibold text-ink">
        E-mail
        <input key={state.email ?? ""} name="email" type="email" autoComplete="email" inputMode="email" defaultValue={state.email} required className={inputClass} />
      </label>
      <label className="block text-sm font-semibold text-ink">
        Senha
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </label>
      <ErrorBox text={state.error} />
      <button type="submit" disabled={pending} className={cn(buttonClass, "bg-navy-800 text-white hover:bg-navy-700")}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogIn className="size-4" aria-hidden />}
        Entrar
      </button>
      <p className="text-center text-sm text-ink-soft">
        Primeira vez por aqui?{" "}
        <button type="button" onClick={onSignUp} className="font-bold text-gold-600 hover:underline">
          Crie sua conta grátis
        </button>
      </p>
    </form>
  );
}

function SignUpForm() {
  const [state, action, pending] = useActionState<SignUpState, FormData>(signUp, {});
  return (
    <form action={action} className="mt-5 space-y-4" noValidate>
      {/* armadilha para robôs: invisível para pessoas */}
      <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <label className="block text-sm font-semibold text-ink">
        Seu nome
        <input key={`n${state.name ?? ""}`} name="name" autoComplete="name" defaultValue={state.name} required className={inputClass} />
      </label>
      <label className="block text-sm font-semibold text-ink">
        E-mail
        <input key={`e${state.email ?? ""}`} name="email" type="email" autoComplete="email" inputMode="email" defaultValue={state.email} required className={inputClass} />
      </label>
      <label className="block text-sm font-semibold text-ink">
        Crie uma senha
        <input name="password" type="password" autoComplete="new-password" minLength={10} required placeholder="Pelo menos 10 caracteres" className={inputClass} />
      </label>
      <label className="block text-sm font-semibold text-ink">
        Repita a senha
        <input name="confirm" type="password" autoComplete="new-password" required className={inputClass} />
      </label>
      <ErrorBox text={state.error} />
      <button type="submit" disabled={pending} className={cn(buttonClass, "bg-gold-500 text-navy-950 hover:bg-gold-600")}>
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Sparkles className="size-4" aria-hidden />}
        Criar minha conta
      </button>
      <p className="text-center text-xs text-ink-soft">É grátis. Você já entra e ganha o seu Vicks.</p>
    </form>
  );
}
