"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { signIn, type AuthFormState } from "./actions";

export const inputClass =
  "mt-1.5 block w-full rounded-lg border border-line bg-surface px-3.5 py-3 text-base text-ink placeholder:text-ink-soft/60 focus:border-navy-700 focus:outline-none focus:ring-2 focus:ring-navy-700/20";

export function AuthForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(signIn, {});

  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-navy-800">Entrar na plataforma</h2>
      <p className="mt-1 text-sm text-ink-soft">Acesse sua rotina: estudos, fé, inglês e treinos.</p>

      <form action={action} className="mt-6 space-y-4" noValidate>
        <input type="hidden" name="next" value={next} />
        <label className="block text-sm font-medium text-ink">
          E-mail
          <input
            key={state.email ?? ""}
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            defaultValue={state.email}
            required
            className={inputClass}
          />
        </label>
        <label className="block text-sm font-medium text-ink">
          Senha
          <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
        </label>

        {state.error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-800 px-4 font-semibold text-white transition-colors hover:bg-navy-700 disabled:opacity-70"
        >
          {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
          Entrar
        </button>
      </form>

      <p className="mt-6 text-center text-sm leading-relaxed text-ink-soft">
        O acesso é criado pela equipe Aviks. Ainda não recebeu o seu? Fale com o administrador da plataforma.
      </p>
    </div>
  );
}
