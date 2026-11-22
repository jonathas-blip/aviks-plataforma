"use client";

import { useActionState, useState } from "react";
import { LifeBuoy, Loader2, Send } from "lucide-react";
import { openTicket, type TicketState } from "./actions";

/** Formulário de abrir chamado, com o Vicks dando força. */
export function TicketForm() {
  const [state, action, pending] = useActionState<TicketState, FormData>(openTicket, {});
  const [dismissed, setDismissed] = useState<TicketState | null>(null);

  if (state.ok && dismissed !== state) {
    return (
      <div className="rounded-3xl border-2 border-gold-500 bg-gold-100 p-6 text-center">
        <p className="text-4xl" aria-hidden>📨</p>
        <h2 className="mt-2 font-display text-xl font-bold text-navy-800">Chamado enviado!</h2>
        <p className="mt-1 text-sm text-ink">A equipe Aviks responde por aqui mesmo. A resposta aparece na lista abaixo.</p>
        <button type="button" onClick={() => setDismissed(state)} className="mt-4 min-h-11 rounded-xl bg-navy-800 px-5 font-semibold text-white">
          Abrir outro chamado
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="rounded-3xl bg-navy-800 p-5 text-white sm:p-6">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold">
        <LifeBuoy className="size-5 text-gold-500" aria-hidden /> Abrir um chamado
      </h2>
      <p className="mt-1 text-sm text-white/80">Algo não funcionou, ficou confuso ou você precisa de ajuda? Conte para a gente.</p>
      <label className="mt-4 block text-sm font-semibold" htmlFor="subject">Assunto</label>
      <input id="subject" name="subject" required minLength={3} maxLength={120} placeholder="Ex.: a aula de hoje não abriu"
        className="mt-1 min-h-12 w-full rounded-xl border-0 bg-white px-4 text-base text-ink" />
      <label className="mt-3 block text-sm font-semibold" htmlFor="message">O que aconteceu?</label>
      <textarea id="message" name="message" required minLength={3} maxLength={4000} rows={5}
        placeholder="Quanto mais detalhes, mais rápido a gente resolve (em qual tela, o que você tocou, o que apareceu)."
        className="mt-1 w-full rounded-xl border-0 bg-white px-4 py-3 text-base text-ink" />
      {state.error && <p className="mt-2 rounded-lg bg-wine/90 px-3 py-2 text-sm">{state.error}</p>}
      <button type="submit" disabled={pending}
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-500 font-display font-bold text-navy-950 hover:bg-gold-600 disabled:opacity-60">
        {pending ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-5" aria-hidden />} Enviar chamado
      </button>
    </form>
  );
}
