"use client";

import { useActionState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { signOutOtherDevices, type SessionsState } from "./actions";

export function SessionsForm({ otherSessions }: { otherSessions: number }) {
  const [state, action, pending] = useActionState<SessionsState, FormData>(signOutOtherDevices, {});
  return (
    <form action={action} className="space-y-3">
      <p className="text-sm text-ink-soft">
        {otherSessions === 0
          ? "Sua conta está aberta apenas neste aparelho."
          : `Sua conta também está aberta em ${otherSessions} outro(s) aparelho(s) ou navegador(es).`}
      </p>
      {state.message && (
        <p role="status" className="rounded-lg border border-success/30 bg-success/5 px-3 py-2 text-sm text-success">
          {state.message}
        </p>
      )}
      {otherSessions > 0 && (
        <button
          type="submit"
          disabled={pending}
          className="flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-semibold text-navy-800 hover:bg-mist disabled:opacity-70"
        >
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <LogOut className="size-4" aria-hidden />}
          Desconectar os outros aparelhos
        </button>
      )}
    </form>
  );
}
