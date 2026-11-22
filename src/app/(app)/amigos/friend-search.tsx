"use client";

import { useEffect, useState, useTransition } from "react";
import { Check, Loader2, Search, UserPlus } from "lucide-react";
import { Avatar } from "@/components/avatar";
import type { SearchResult } from "@/lib/data/social";
import { findPeople, requestFriend } from "../social-actions";

const LABEL = { amigo: "Já são amigos", enviado: "Convite enviado", recebido: "Te convidou: aceite abaixo", nenhuma: "" } as const;

/** Procura pelo nome do Vicks (ou da pessoa), por semelhança, e convida com um toque. */
export function FriendSearch() {
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [searching, startSearch] = useTransition();
  const [sending, startSend] = useTransition();
  const [sent, setSent] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = term.trim();
    if (t.length < 2) return;
    const h = setTimeout(() => startSearch(async () => setResults(await findPeople(t))), 350);
    return () => clearTimeout(h);
  }, [term]);

  return (
    <section className="rounded-3xl border border-line bg-surface p-5">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy-800">
        <Search className="size-5 text-gold-600" aria-hidden /> Procurar pelo nome do Vicks
      </h2>
      <div className="relative mt-3">
        <input value={term} onChange={(e) => { setTerm(e.target.value); if (e.target.value.trim().length < 2) setResults(null); }}
          placeholder="Digite o nome do Vicks ou da pessoa" aria-label="Nome do Vicks"
          className="min-h-12 w-full rounded-xl border-2 border-line px-4 pr-10 text-base focus:border-gold-500 focus:outline-none" />
        {searching && <Loader2 className="absolute top-3.5 right-3 size-5 animate-spin text-ink-soft" aria-hidden />}
      </div>
      {results && (
        results.length ? (
          <ul className="mt-3 divide-y divide-line">
            {results.map((r) => {
              const rel = (sent[r.user_id] === "enviado" ? "enviado" : sent[r.user_id] === "aceita" ? "amigo" : r.relation) as keyof typeof LABEL;
              return (
                <li key={r.user_id} className="flex items-center gap-3 py-2.5">
                  <div className="size-12 shrink-0 overflow-hidden rounded-full bg-gradient-to-b from-[#eef4fb] to-[#cfdcec] ring-2 ring-gold-500">
                    <Avatar look={{ ...r.look, equipped: { ...r.look.equipped, fundo: undefined } }} crop className="size-full" title={r.vicks_name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display font-bold text-navy-800">{r.vicks_name}</p>
                    <p className="truncate text-xs text-ink-soft">{r.full_name}</p>
                  </div>
                  {rel === "nenhuma" ? (
                    <button type="button" disabled={sending}
                      onClick={() => startSend(async () => { const res = await requestFriend(r.user_id); setSent((s) => ({ ...s, [r.user_id]: res })); })}
                      className="flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-navy-800 px-3 text-sm font-bold text-white disabled:opacity-60">
                      <UserPlus className="size-4" aria-hidden /> Convidar
                    </button>
                  ) : (
                    <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-green-700"><Check className="size-4" aria-hidden /> {LABEL[rel]}</span>
                  )}
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-ink-soft">Nenhum Vicks com esse nome. Confira a escrita ou mande o seu link de convite.</p>
        )
      )}
    </section>
  );
}
