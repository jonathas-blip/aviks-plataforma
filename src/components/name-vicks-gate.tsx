"use client";

import { useActionState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { Avatar } from "@/components/avatar";
import type { AvatarLook } from "@/lib/gamificacao/catalogo";
import { setVicksName, type SimpleState } from "@/app/(app)/social-actions";

/** Tela obrigatória: todo Vicks precisa de um nome único (é por ele que os amigos acham a pessoa). */
export function NameVicksGate({ look }: { look: AvatarLook }) {
  const [state, action, pending] = useActionState<SimpleState, FormData>(setVicksName, {});
  if (state.ok) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/85 p-4" role="dialog" aria-modal="true" aria-labelledby="nome-vicks-titulo">
      <form action={action} className="vicks-pop w-full max-w-sm rounded-3xl border-2 border-gold-500 bg-surface p-6 text-center shadow-2xl">
        <div className="mx-auto size-32 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] ring-4 ring-gold-500">
          <Avatar look={{ ...look, equipped: { ...look.equipped, fundo: undefined } }} animated crop className="size-full" title="Seu Vicks" />
        </div>
        <p className="mt-4 flex items-center justify-center gap-1 text-xs font-bold tracking-widest text-gold-600 uppercase">
          <Sparkles className="size-4" aria-hidden /> Novidade
        </p>
        <h2 id="nome-vicks-titulo" className="mt-1 font-display text-2xl font-bold text-navy-800">Como vai se chamar o seu Vicks?</h2>
        <p className="mt-2 text-sm text-ink-soft">
          O nome é único no mundo Vicks: é por ele que seus amigos vão te encontrar para mandar convites e presentes.
        </p>
        <input name="name" required minLength={2} maxLength={20} autoFocus placeholder="Ex.: Vicks Turbo" aria-label="Nome do Vicks"
          className="mt-4 min-h-12 w-full rounded-xl border-2 border-line px-4 text-center font-display text-lg font-bold text-navy-800 focus:border-gold-500 focus:outline-none" />
        {state.error && <p className="mt-2 rounded-lg bg-wine/10 px-3 py-2 text-sm font-semibold text-wine">{state.error}</p>}
        <button disabled={pending} className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gold-500 font-display font-bold text-navy-950 hover:bg-gold-600 disabled:opacity-60">
          {pending && <Loader2 className="size-5 animate-spin" aria-hidden />} Batizar meu Vicks
        </button>
        <p className="mt-2 text-xs text-ink-soft">De 2 a 20 letras. Dá para trocar depois em Cuidar do Vicks.</p>
      </form>
    </div>
  );
}
