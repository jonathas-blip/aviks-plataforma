"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { changePassword, type ChangePasswordState } from "./actions";
import { inputClass } from "../login/auth-form";

export function ChangePasswordForm({ minLength }: { minLength: number }) {
  const [state, action, pending] = useActionState<ChangePasswordState, FormData>(changePassword, {});
  return (
    <form action={action} className="mt-6 space-y-4" noValidate>
      <label className="block text-sm font-medium text-ink">
        Senha atual (ou provisória)
        <input name="current" type="password" autoComplete="current-password" required className={inputClass} />
      </label>
      <label className="block text-sm font-medium text-ink">
        Nova senha
        <input name="next" type="password" autoComplete="new-password" minLength={minLength} required className={inputClass} />
        <span className="mt-1 block text-xs text-ink-soft">Mínimo de {minLength} caracteres. Prefira uma frase longa.</span>
      </label>
      <label className="block text-sm font-medium text-ink">
        Confirme a nova senha
        <input name="confirm" type="password" autoComplete="new-password" required className={inputClass} />
      </label>
      {state.error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/5 px-3 py-2 text-sm text-danger">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy-800 px-4 font-semibold text-white hover:bg-navy-700 disabled:opacity-70"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Salvar nova senha
      </button>
    </form>
  );
}
