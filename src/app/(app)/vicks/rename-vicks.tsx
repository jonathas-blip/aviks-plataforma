"use client";

import { useActionState, useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { setVicksName, type SimpleState } from "../social-actions";

/** Nome do Vicks com o lápis para trocar (o nome continua único na plataforma). */
export function RenameVicks({ name }: { name: string | null }) {
  const [editing, setEditing] = useState(false);
  const [state, action, pending] = useActionState<SimpleState, FormData>(async (p: SimpleState, f: FormData) => {
    const r = await setVicksName(p, f);
    if (r.ok) setEditing(false);
    return r;
  }, {});
  const shown = state.ok ?? name;
  if (!editing) {
    return (
      <p className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-navy-800">
        <span aria-hidden>🏷️</span> {shown ?? "Seu Vicks ainda não tem nome"}
        <button type="button" onClick={() => setEditing(true)} aria-label="Trocar o nome do Vicks" className="flex size-11 items-center justify-center rounded-full text-ink-soft hover:bg-mist">
          <Pencil className="size-4" />
        </button>
      </p>
    );
  }
  return (
    <form action={action} className="mb-4 flex flex-wrap items-center gap-2">
      <input name="name" defaultValue={shown ?? ""} required minLength={2} maxLength={20} autoFocus aria-label="Novo nome do Vicks"
        className="min-h-11 min-w-0 flex-1 rounded-xl border-2 border-line px-3 font-display font-bold text-navy-800" />
      <button disabled={pending} className="flex min-h-11 items-center gap-1 rounded-xl bg-navy-800 px-4 text-sm font-bold text-white">
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden />} Salvar
      </button>
      <button type="button" onClick={() => setEditing(false)} className="min-h-11 px-2 text-sm text-ink-soft">Cancelar</button>
      {state.error && <p className="w-full text-sm font-semibold text-wine">{state.error}</p>}
    </form>
  );
}
